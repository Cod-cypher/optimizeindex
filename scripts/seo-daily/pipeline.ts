/**
 * The write-check-judge loop shared by the new-page step and the refresh step.
 *
 *   writer -> structural checks -> (retry on failure, writer.structuralRetries times)
 *          -> evaluator, three runs -> gate in code
 *          -> (rewrite on the evaluator's feedback, writer.qualityRewrites times)
 *          -> pass, or rejected
 *
 * The model writes and scores. Everything that decides is here or in
 * validate.ts and evaluate.ts, from config.json.
 */

import { fill, guideFields, tokensIn, type GeneratedGuide } from '../../src/content/generatedGuide';
import { SOURCE_REGISTRY } from '../../src/content/sourceRegistry';
import { articleFromGuide } from './article';
import { CONFIG } from './config';
import { evaluateRuns, feedbackFor, gate, qualityReport, type Evaluation, type Verdict } from './evaluate';
import type { Client } from './llm';
import type { ClaimsReport, FactsReport, LinksReport, QualityReport } from './report';
import type { SitePage } from './site';
import { figures, problemsOf, runChecks, type CheckResult, type ValidationContext } from './validate';
import { askWriter, describeChange, userPrompt, type Previous, type WriterAnswer } from './writer';

export interface Draft {
  guide: GeneratedGuide;
  checks: CheckResult[];
  answer: WriterAnswer;
}

export interface WriteOptions {
  /** The site as the writer is told about it. */
  site: string;
  /** What to write. */
  task: string;
  /** Topics not to repeat. */
  avoid: string[];
  system?: string;
  /** Turns the model's answer into the stored guide: adds dates, the topic record, and anything code decides. */
  toGuide: (answer: WriterAnswer) => GeneratedGuide;
  context: ValidationContext;
  log?: (line: string) => void;
  /** The call to the writer. Replaced in tests; otherwise the model. */
  ask?: (prompt: string) => Promise<WriterAnswer>;
}

export class StructuralFailure extends Error {}

/** One guide that passes the structural checks, or a StructuralFailure after the allowed retries. */
export async function writeChecked(c: Client, o: WriteOptions, feedback?: Previous): Promise<Draft> {
  let previous = feedback;
  for (let attempt = 0; attempt <= CONFIG.writer.structuralRetries; attempt++) {
    const prompt = userPrompt(o.site, o.task, o.avoid, previous);
    const answer = await (o.ask ? o.ask(prompt) : askWriter(c, prompt, o.system));
    const guide = o.toGuide(answer);
    const checks = runChecks(guide, o.context);
    const errors = problemsOf(checks);
    if (!errors.length) return { guide, checks, answer };
    o.log?.(`Structural checks: ${checks.filter((k) => !k.pass).length} failed.\n${errors.map((e) => `  - ${e}`).join('\n')}`);
    previous = { answer, errors };
  }
  throw new StructuralFailure(`the guide still failed the structural checks after ${CONFIG.writer.structuralRetries} retry; nothing was written`);
}

export interface Judged {
  draft: Draft;
  runs: Evaluation[];
  verdict: Verdict;
  quality: QualityReport;
  claims: ClaimsReport;
  /** True when the gate is enforced and the last attempt still failed. */
  rejected: boolean;
  /** Why, in plain words. */
  failedOn: string[];
}

export interface JudgeOptions extends WriteOptions {
  judge: (guide: GeneratedGuide) => Promise<Evaluation[]>;
  /** For a refresh: the score of the page being replaced. The new version must reach it. */
  baseline?: { total: number; pass: boolean };
}

/** Why an evaluation fails: the gate's reasons, plus falling short of the page it would replace. */
function reasons(v: Verdict, baseline?: JudgeOptions['baseline']): string[] {
  return [...v.failedOn, ...(baseline && v.total < baseline.total ? [`total ${v.total} is under the ${baseline.total} scored by the page it would replace`] : [])];
}

/** Write a guide, score it, and rewrite it on the evaluator's feedback as often as config allows. */
export async function writeAndJudge(c: Client, o: JudgeOptions): Promise<Judged> {
  let draft = await writeChecked(c, o);
  let runs = await o.judge(draft.guide);
  let failedOn = reasons(gate(runs), o.baseline);
  let report = qualityReport(runs, 1, { baseline: o.baseline });
  const first = { guide: draft.guide, failedOn, runs };

  for (let attempt = 2; failedOn.length && CONFIG.quality.enforce && attempt <= 1 + CONFIG.writer.qualityRewrites; attempt++) {
    o.log?.(`Quality: ${gate(runs).total} of 100, FAIL (${failedOn.join('; ')}). Sending the feedback to the writer.`);
    draft = await writeChecked(c, o, { answer: draft.answer, errors: [...feedbackFor(runs), ...failedOn.filter((f) => f.includes('would replace'))] });
    runs = await o.judge(draft.guide);
    failedOn = reasons(gate(runs), o.baseline);
    const flagged = first.runs.flatMap((e) => [...e.inventedFacts, ...e.unsupportedClaims]);
    report = qualityReport(runs, attempt, { baseline: o.baseline, firstAttempt: { failedOn: first.failedOn.join('; '), changed: describeChange(first.guide, draft.guide, flagged) } });
  }

  const verdict = gate(runs);
  // The report's pass/fail includes the baseline rule, so the table and the decision agree.
  report.quality.pass = failedOn.length === 0;
  o.log?.(`Quality: ${verdict.total} of 100, ${failedOn.length ? `FAIL (${failedOn.join('; ')})${CONFIG.quality.enforce ? '' : '. The gate is not enforced, so the guide continues'}` : 'pass'}.`);
  return { draft, runs, verdict, quality: report.quality, claims: report.claims, rejected: CONFIG.quality.enforce && failedOn.length > 0, failedOn };
}

/** The standard judge: the guide as it will be rendered, against its own target query. */
export const judgeWith = (c: Client, otherPages: SitePage[], evidence: string) => (guide: GeneratedGuide) =>
  evaluateRuns(c, { article: articleFromGuide(guide), targetQuery: guide.targetQuery, evidence, otherPages });

/** Part 7 of the report: what the guide takes from the project's own data. */
export function factsReport(guide: GeneratedGuide, ctx: ValidationContext): FactsReport {
  const tokens = guideFields(guide).flatMap((f) => tokensIn(f.text));
  return {
    services: [...new Set(tokens.filter((t) => t.kind === 'service').map((t) => t.id))],
    stats: [...new Set(tokens.filter((t) => t.kind === 'stat').map((t) => `${t.id} (${fill(t.raw)})`))],
    sources: guide.sourceIds.map((id) => {
      const s = SOURCE_REGISTRY.find((x) => x.id === id);
      return { id, label: s?.label ?? '(unknown)', checkedAt: s?.checkedAt ?? '-' };
    }),
    figures: figures(guide, ctx),
  };
}

/** Part 8 of the report: links out, and each proposed hand-off shown against the section it follows. */
export function linksReport(guide: GeneratedGuide, pages: SitePage[]): LinksReport {
  return {
    out: guide.sections.flatMap((s) => s.links.map((l) => ({ ...l, section: s.id }))),
    inbound: (guide.inboundLinks ?? []).map((l) => {
      const section = pages.find((p) => p.path === l.from)?.sections?.find((s) => s.id === l.sectionId);
      return { ...l, sectionHeading: section?.question, sectionAnswer: section?.answer };
    }),
  };
}
