/**
 * Builds the pull request description for a generated guide from the run's data.
 *
 * The layout is fixed and nothing here is written by a model. Every part must
 * be supplied: a stage that did not run is passed as { notRun: reason } and
 * printed as "Not run", never left out and never shown as passed. A missing
 * part throws, and the caller must then not open the pull request.
 */

import type { GeneratedInboundLink, GeneratedLink } from '../../src/content/generatedGuide';
import type { CheckResult, FigureFinding } from './validate';

export interface NotRun {
  notRun: string;
}

export interface TopicReport {
  targetQuery: string;
  supportingQueries: string[];
  /** "Search Console", "autocomplete", "competitor sitemap" or "manual list". */
  source: string;
  /** Impressions, average position and date range; or the seeds or sites behind it. */
  evidence: string;
  exclusionsTested: string[];
}

export interface OverlapReport {
  /** Similarity is 0 to 100, judged by a model: how much of the topic's question the page already answers. */
  closest: { path: string; score: number; reason: string; /** Present when it was judged more than once; `score` is then the median. */ runs?: number[] }[];
  /** A similarity at or above this rejects the topic. */
  limit: number;
  searchConsoleCheck: string;
}

export interface QualityReport {
  attempt: number;
  attempts: number;
  /** Each run's total. The gate decides on the medians. */
  runTotals: number[];
  /** `score` is the median of `runs`; the justification comes from a run that gave the median. */
  criteria: { name: string; runs: number[]; score: number; max: number; justification: string }[];
  total: number;
  passMark: number;
  floors: { name: string; score: string; min: string; pass: boolean }[];
  pass: boolean;
  /** False while the gate is switched off in config.json: a fail is reported but does not block. */
  enforced: boolean;
  /** On a later attempt: what the first failed on and what changed. */
  firstAttempt?: { failedOn: string; changed: string };
  /** For a refresh: the score of the page being replaced. */
  baseline?: { total: number; pass: boolean };
}

export interface ClaimsReport {
  /** Statements that contradict our own data, or assert something about us it does not contain. */
  invented: string[];
  unsupported: string[];
  /** Legal, regulatory, insurance, financial and platform-behaviour statements, supported or not. */
  sensitive: string[];
}

export interface FactsReport {
  /** Service ids named through placeholders. */
  services: string[];
  /** Client results named through placeholders. */
  stats: string[];
  /** The verified sources cited: id, label and the date a person last checked it. */
  sources: { id: string; label: string; checkedAt: string }[];
  figures: FigureFinding[];
}

export interface LinksReport {
  out: (GeneratedLink & { section: string })[];
  /** `sectionAnswer` is the older guide's section as it reads now, so the addition is shown in context. */
  inbound: (GeneratedInboundLink & { sectionHeading?: string; sectionAnswer?: string })[];
}

export interface RefreshReport {
  page: string;
  queries: string[];
  why: string;
  /** Present when the description changed; the heading and title never do. */
  description?: { before: string; after: string; reason: string };
  sectionsBefore: string[];
  sectionsAfter: string[];
  wordsBefore: number;
  wordsAfter: number;
}

export interface RunReport {
  kind: 'new page' | 'refresh';
  page: { url: string; title: string; description: string; model: string; evaluatorModel: string };
  topic: TopicReport | NotRun;
  overlap: OverlapReport | NotRun;
  checks: CheckResult[];
  quality: QualityReport | NotRun;
  claims: ClaimsReport | NotRun;
  facts: FactsReport | NotRun;
  links: LinksReport | NotRun;
  /** Only for a refresh; a new page passes { notRun }. */
  refresh: RefreshReport | NotRun;
}

const PARTS = ['page', 'topic', 'overlap', 'checks', 'quality', 'claims', 'facts', 'links', 'refresh'] as const;

const isNotRun = (part: unknown): part is NotRun => typeof part === 'object' && part !== null && 'notRun' in part;
const notRun = (part: NotRun) => `**Not run.** ${part.notRun}`;
// Keep table cells on one line; a pipe in the text is escaped so it does not split the cell.
const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const list = (items: string[], empty: string) => (items.length ? items.map((i) => `- ${i.replace(/\s+/g, ' ')}`).join('\n') : empty);

/** The one stage this pipeline can never run. Printed in every report so it is never mistaken for done. */
export const SERP_NOT_RUN =
  'The pipeline has no results-page data, so nobody has looked at what ranks for the target query or what intent Google resolves it to. CLAUDE.md requires that before a page ships: search the target query, confirm the ranking pages are operator guides rather than towing companies, job boards or vendors, and add a row to the SERP validation record in CLAUDE.md in the commit that merges this.';

export function buildReport(run: RunReport): string {
  for (const part of PARTS) {
    if (run[part] === undefined || run[part] === null) throw new Error(`report part "${part}" is missing; the pull request must not be opened`);
  }
  if (!run.checks.length) throw new Error('report part "checks" is empty; the pull request must not be opened');

  const failed = run.checks.filter((c) => !c.pass);
  const out: string[] = [];

  out.push(`${run.kind === 'refresh' ? 'A proposed refresh of an existing guide' : 'A new guide'} from the SEO pipeline (writer \`${run.page.model}\`, evaluator \`${run.page.evaluatorModel}\`).

| | |
|---|---|
| Page | ${run.page.url} |
| Title | ${cell(run.page.title)} |
| Description | ${cell(run.page.description)} |

Merging publishes it on the next deploy. Closing this pull request without merging rejects it, and the pipeline remembers that.`);

  out.push('## 1. Topic');
  if (isNotRun(run.topic)) out.push(notRun(run.topic));
  else {
    out.push(`| | |
|---|---|
| Target query | ${cell(run.topic.targetQuery)} |
| Supporting queries | ${cell(run.topic.supportingQueries.join('; ') || 'none')} |
| Source | ${cell(run.topic.source)} |
| Evidence | ${cell(run.topic.evidence)} |
| Exclusions tested | ${cell(run.topic.exclusionsTested.join('; '))} |`);
  }

  out.push('## 2. Overlap');
  if (isNotRun(run.overlap)) out.push(notRun(run.overlap));
  else {
    out.push(`Closest existing pages:

| Page | Similarity (0 to 100) | Why |
|---|---|---|
${run.overlap.closest.map((c) => `| \`${cell(c.path)}\` | ${c.runs ? `${c.score} (median of ${c.runs.join(' / ')})` : c.score} | ${cell(c.reason)} |`).join('\n')}

A similarity of ${run.overlap.limit} or more would have rejected the topic.${
      run.overlap.closest.some((c) => c.runs) ? ' The first score was close to that limit, so the comparison was repeated and the median used.' : ''
    }

Search Console check: ${run.overlap.searchConsoleCheck}`);
  }

  out.push('## 3. Results-page (SERP) validation');
  out.push(notRun({ notRun: SERP_NOT_RUN }));

  out.push('## 4. Structural checks');
  out.push(`${failed.length ? `**${failed.length} of ${run.checks.length} failed.**` : `All ${run.checks.length} passed.`}

| Check | Measured | Limit | Result |
|---|---|---|---|
${run.checks.map((c) => `| ${cell(c.name)} | ${cell(c.measured)} | ${cell(c.limit)} | ${c.pass ? 'pass' : '**FAIL**'} |`).join('\n')}`);

  out.push('## 5. Quality scorecard');
  if (isNotRun(run.quality)) out.push(notRun(run.quality));
  else {
    const q = run.quality;
    out.push(`**${q.pass ? 'Pass' : 'FAIL'}: ${q.total} of 100** (pass mark ${q.passMark}). Attempt ${q.attempt} of ${q.attempts}. Scored ${q.runTotals.length} times; totals per run: ${q.runTotals.join(' / ')}. The decision uses the median of each criterion and of the total.${
      q.enforced ? '' : ' **The gate is not enforced yet**, so this result did not decide whether the pull request was opened.'
    }${q.baseline ? ` The page it replaces scored ${q.baseline.total}; a refresh must score at least as high.` : ''}

| Criterion | Each run | Median | Justification (from a median run) |
|---|---|---|---|
${q.criteria.map((c) => `| ${cell(c.name)} | ${c.runs.join(' / ')} | ${c.score} / ${c.max} | ${cell(c.justification)} |`).join('\n')}

| Floor | Score | Minimum | Result |
|---|---|---|---|
${q.floors.map((f) => `| ${cell(f.name)} | ${f.score} | ${f.min} | ${f.pass ? 'pass' : '**FAIL**'} |`).join('\n')}`);
    if (q.attempt > 1) {
      if (!q.firstAttempt) throw new Error('report part "quality.firstAttempt" is missing on a later attempt; the pull request must not be opened');
      out.push(`First attempt failed on: ${q.firstAttempt.failedOn}\n\nWhat changed: ${q.firstAttempt.changed}`);
    }
  }

  out.push('## 6. Claims to verify');
  if (isNotRun(run.claims)) out.push(notRun(run.claims));
  else {
    out.push(`Nothing below was checked against an outside source. The evaluator only lists; reading them is the reviewer's job.

Invented facts (contradict our own data, or say something about OptimizeIndex it does not contain):\n\n${list(run.claims.invented, 'None listed.')}

Unsupported claims:\n\n${list(run.claims.unsupported, 'None listed.')}

Statements about law and regulation, insurance, money, or how Google, a motor club or an agency behaves:\n\n${list(run.claims.sensitive, 'None listed.')}`);
  }

  out.push('## 7. Our own facts and sources');
  if (isNotRun(run.facts)) out.push(notRun(run.facts));
  else {
    const f = run.facts;
    out.push(`Services named: ${f.services.length ? f.services.map((i) => `\`${i}\``).join(', ') : 'none'}. Client results named: ${f.stats.length ? f.stats.map((i) => `\`${i}\``).join(', ') : 'none'}. Both are placeholders filled from \`src/data.ts\` on every build, so they follow the data.

Verified sources cited (the guide cannot add a source of its own):

${f.sources.length ? `| Id | Source | Last checked by a person |\n|---|---|---|\n${f.sources.map((s) => `| \`${s.id}\` | ${cell(s.label)} | ${s.checkedAt} |`).join('\n')}` : 'None. The page will say it is operator advice and lists no outside sources.'}

Figures and rule references typed into the text:

${list(f.figures.map((x) => `"${x.text}" (${x.kind}) in ${x.where}: ${x.supported ? 'found in a cited source' : '**not found in a cited source**'}`), 'None.')}`);
  }

  out.push('## 8. Links');
  if (isNotRun(run.links)) out.push(notRun(run.links));
  else {
    out.push(`Hand-offs out of the guide, each shown after the section named:\n\n${list(
      run.links.out.map((l) => `after \`${l.section}\`: ${l.lead} **${l.anchor}** → \`${l.href}\``),
      'None.',
    )}

The pillar's hub block and every sibling guide's footer link to the guide automatically.

Hand-offs proposed in older guides. Each is one line shown after a section; nothing else on that page changes, and the line lives in this guide's file, so removing the guide removes it.\n\n${
      run.links.inbound.length
        ? run.links.inbound
            .map((l) => `- \`${l.from}\`, after the section "${cell(l.sectionHeading ?? l.sectionId)}":\n  \`\`\`diff\n    ${(l.sectionAnswer ?? '').replace(/\s+/g, ' ')}\n  + ${l.lead} [${l.anchor}].\n  \`\`\``)
            .join('\n')
        : 'None. No existing guide had a natural place for one.'
    }`);
  }

  out.push('## 9. Refresh');
  if (isNotRun(run.refresh)) out.push(notRun(run.refresh));
  else {
    const r = run.refresh;
    out.push(`| | |
|---|---|
| Page refreshed | \`${cell(r.page)}\` |
| Queries it should serve better | ${cell(r.queries.join('; ') || 'none recorded')} |
| Why it was chosen | ${cell(r.why)} |
| Words | ${r.wordsBefore} before, ${r.wordsAfter} after |
| Sections before | ${cell(r.sectionsBefore.join(' / '))} |
| Sections after | ${cell(r.sectionsAfter.join(' / '))} |

The heading, the title, the address and the published date are unchanged. ${
      r.description ? `The meta description changed.\n\n- Before: ${r.description.before}\n- After: ${r.description.after}\n- Reason given by the writer: ${r.description.reason}` : 'The meta description is unchanged.'
    }

Deleting the generated file brings the earlier version back.`);
  }

  return out.join('\n\n') + '\n';
}
