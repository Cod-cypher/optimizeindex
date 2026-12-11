/**
 * Proposes a refresh of one existing guide:  npm run seo:refresh
 *
 *   npm run seo:refresh                          refresh the guide that is most due, if any
 *   npm run seo:refresh -- --dry-run             print the new version and the report; write nothing
 *   npm run seo:refresh -- --page /towing-jobs/<slug>   refresh this guide (for testing)
 *   npm run seo:refresh -- --out-dir <dir>       also write slug.txt, title.txt and body.md there
 *
 * A guide is due when search demand it is not meeting has been recorded for it:
 *   - the backlog holds a Search Console query whose own page ranks poorly, or
 *     that overlaps the page by intent ("update candidates");
 *   - the weekly performance review found it at positions 8 to 20 with impressions;
 *   - you listed it in scripts/seo-daily/refresh-candidates.json.
 * Without Search Console access only the last of these can ever fire.
 *
 * A refresh is a generated file with the guide's own slug. It replaces the
 * guide; deleting the file brings the earlier version back. The heading, the
 * title, the address and the published date never change; every section a
 * hand-written link hangs from is kept; the sources a person verified are
 * kept; and the new version must score at least as high as the one it replaces.
 *
 * Exit codes as generate.ts: 0 written, 3 failed the gate (logged), 4 nothing due, 1 error.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { GENERATED_GUIDES } from '../../src/content/generated/index';
import { guidePath, titleFor, toTowingJobsChild, type GeneratedGuide } from '../../src/content/generatedGuide';
import { SOURCE_REGISTRY } from '../../src/content/sourceRegistry';
import { TOWING_JOBS_CLUSTER, type TowingJobsChild } from '../../src/content/towingJobsCluster';
import { SITE_ORIGIN, TOWING_JOBS_PATH } from '../../src/routes';
import { articleFromChild } from './article';
import { waitingTitles } from './backlog';
import { CONFIG, EVAL_MODEL, HERE, ROOT, WRITER_MODEL, args, flag, isMain, option } from './config';
import { gate } from './evaluate';
import { saveGuide, writePullRequest } from './generate';
import { client, describeError } from './llm';
import { loadDeclined, neverAgainTitles } from './memory';
import { StructuralFailure, factsReport, judgeWith, linksReport, writeAndJudge, type Judged } from './pipeline';
import { renderGuide } from './render';
import { buildReport } from './report';
import { score } from './score';
import { buildContext, handWrittenGuide, sitePages } from './site';
import { stateFile } from './state';
import { DAY_MS, countWords, isoWithOffset } from './text';
import { loadBacklog, underCap, type BacklogItem } from './topics';
import { wordCount } from './validate';
import { sitePrompt, type WriterAnswer } from './writer';

export interface RefreshCandidate {
  /** Path of the guide. */
  path: string;
  /** The searches it should serve better. */
  queries: string[];
  /** Why it is due, in words, for the report. */
  why: string;
  /** Impressions behind it, when known; candidates with more go first. */
  impressions: number;
  origin: 'manual list' | 'backlog' | 'performance review';
}

export interface RefreshLogEntry {
  path: string;
  date: string;
  outcome: 'opened' | 'failed';
}

export const MANUAL_FILE = path.join(HERE, 'refresh-candidates.json');
const logFile = () => stateFile('refresh-log.json');
/** Written by review.ts: guides the performance review found at positions it can improve. */
export const reviewCandidatesFile = () => stateFile('refresh-candidates.json');

const readJson = <T>(file: string, fallback: T): T => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback);

export const loadRefreshLog = (): RefreshLogEntry[] => readJson(logFile(), []);

/** Every guide with recorded demand it is not meeting, strongest first, one entry per guide. */
export function collectCandidates(manual: Omit<RefreshCandidate, 'origin' | 'impressions'>[], backlog: BacklogItem[], fromReview: RefreshCandidate[]): RefreshCandidate[] {
  const all: RefreshCandidate[] = manual.map((m) => ({ ...m, impressions: Infinity, origin: 'manual list' }));
  const byPage = new Map<string, BacklogItem[]>();
  for (const item of backlog) {
    if (item.status === 'update-candidate' && item.updates) byPage.set(item.updates, [...(byPage.get(item.updates) ?? []), item]);
  }
  for (const [page, items] of byPage) {
    const impressions = items.reduce((n, i) => n + (i.evidence.searchConsole?.impressions ?? 0), 0);
    all.push({
      path: page,
      queries: items.map((i) => i.targetQuery),
      why: `the backlog holds ${items.length} search quer${items.length > 1 ? 'ies' : 'y'} this page should answer and does not rank well for (${impressions} impressions in total): ${items.map((i) => i.reason).join(' | ')}`,
      impressions,
      origin: 'backlog',
    });
  }
  all.push(...fromReview);
  const seen = new Set<string>();
  return all
    .sort((a, b) => b.impressions - a.impressions)
    .filter((c) => (seen.has(c.path) ? false : (seen.add(c.path), true)));
}

/**
 * Why a guide may not be refreshed now, or undefined when it may.
 * A completed refresh and a refresh the reviewer closed both start the cooldown;
 * a refresh that failed the quality gate starts the shorter retry wait.
 */
export function notDue(
  candidate: Pick<RefreshCandidate, 'path'>,
  state: { log: RefreshLogEntry[]; declined: { path: string; date: string }[]; openTitles: string[]; guides: { path: string; h1: string }[] },
  now = new Date(),
): string | undefined {
  const R = CONFIG.refresh;
  const guide = state.guides.find((g) => g.path === candidate.path);
  if (!guide) return `${candidate.path} is not a guide under ${TOWING_JOBS_PATH}/`;
  if (state.openTitles.some((t) => t.includes(guide.h1))) return 'a refresh of it is already waiting for review';
  const daysSince = (date: string) => (now.getTime() - new Date(date).getTime()) / DAY_MS;
  const last = (dates: string[]) => dates.sort().at(-1);
  const opened = last(state.log.filter((e) => e.path === candidate.path && e.outcome === 'opened').map((e) => e.date));
  if (opened && daysSince(opened) < R.cooldownDays) return `it was refreshed on ${opened}; not again for ${R.cooldownDays} days`;
  const closed = last(state.declined.filter((d) => d.path === candidate.path).map((d) => d.date));
  if (closed && daysSince(closed) < R.cooldownDays) return `a refresh of it was closed by the reviewer on ${closed}; not again for ${R.cooldownDays} days`;
  const failed = last(state.log.filter((e) => e.path === candidate.path && e.outcome === 'failed').map((e) => e.date));
  if (failed && daysSince(failed) < R.retryAfterDays) return `its last refresh failed the quality gate on ${failed}; not retried for ${R.retryAfterDays} days`;
  return undefined;
}

/** The current guide in the shape the writer returns, so the writer edits rather than starts over. */
export function asWriterAnswer(child: TowingJobsChild, generated?: GeneratedGuide): WriterAnswer {
  if (generated) {
    const { slug, h1, description, lede, llmsSummary, sections, faqs, sourceIds, serviceIds } = generated;
    return { slug, h1, description, lede, llmsSummary, sections, faqs, sourceIds, serviceIds, inboundLinks: [], evidence: '', descriptionChangeReason: '' };
  }
  return {
    slug: child.slug,
    h1: child.h1,
    description: child.description,
    lede: child.lede,
    llmsSummary: '',
    // Hand-written links live in links.ts and are kept by section id; they are not the writer's to change.
    sections: child.sections.map((s) => ({ id: s.id, question: s.question, answer: s.answer, detail: s.detail ?? [], links: [] })),
    faqs: child.faqs,
    sourceIds: (child.sources ?? []).map((s) => SOURCE_REGISTRY.find((r) => r.url === s.url)?.id).filter((id): id is string => Boolean(id)),
    serviceIds: [],
    inboundLinks: [],
    evidence: '',
    descriptionChangeReason: '',
  };
}

export function refreshTask(current: WriterAnswer, candidate: RefreshCandidate, keepSectionIds: string[], hasHandLinks: boolean): string {
  return `Improve the existing guide at ${candidate.path} so that it serves these searches better: ${candidate.queries.join('; ') || 'the query in its own heading'}.

Why it was chosen: ${candidate.why}

Rules for improving a page that is already published:
- Return the whole guide, not a patch. Keep what is good; rewrite, add or cut where that makes the page answer those searches more fully and more directly. Do not pad: a refresh that is only longer is worse.
- The slug must stay "${current.slug}" and the heading must stay exactly "${current.h1}".
- Keep the meta description exactly as it is unless it no longer describes the page. If you change it, give the reason in descriptionChangeReason.
- ${keepSectionIds.length ? `Sections with these ids must stay, with the same id, because other pages' links hang from them: ${keepSectionIds.join(', ')}. You may improve their text.` : 'No section is tied to a link from elsewhere, so you may reorganise the sections.'}
- ${hasHandLinks ? 'This page has hand-written links that are placed by section id and are not shown to you. Return "links": [] for a section you keep; add a link only after a section you add.' : 'Keep the existing links unless one no longer fits.'}
- Every source the page cites today stays cited: a person verified it. You may cite further verified sources.
- Do not drop a fact the current page states from a verified source unless it is wrong.
- Return "inboundLinks": [].

The current guide:
${JSON.stringify(current, null, 2)}`;
}

function nothingDue(reason: string): never {
  console.log(`No refresh proposed: ${reason}.`);
  process.exit(4);
}

const recentDates = (name: string) =>
  (process.env[name] || '')
    .split('\n')
    .map((d) => d.trim())
    .filter(Boolean);

async function main() {
  const dryRun = flag('--dry-run');
  const now = isoWithOffset();
  const today = now.slice(0, 10);
  const guides = TOWING_JOBS_CLUSTER.map((c) => ({ path: guidePath(c.slug), h1: c.h1 }));
  const openTitles = recentDates('SEO_OPEN_REFRESH_TITLES');

  // ---- Which guide ---------------------------------------------------------
  // Git Bash on Windows rewrites a leading "/", so the path is taken from wherever it sits.
  const given = args.find((a) => a.includes(`${TOWING_JOBS_PATH}/`));
  const forced = flag('--page') && given ? given.slice(given.indexOf(`${TOWING_JOBS_PATH}/`)) : undefined;
  let candidate: RefreshCandidate | undefined;
  if (forced) {
    if (!guides.some((g) => g.path === forced)) throw new Error(`${forced} is not a guide under ${TOWING_JOBS_PATH}/`);
    candidate = { path: forced, queries: option('--query') ? [option('--query')!] : [], why: 'named by hand with --page', impressions: 0, origin: 'manual list' };
  } else {
    if (!underCap(recentDates('SEO_RECENT_REFRESH_DATES'), CONFIG.refresh.weeklyCap)) nothingDue(`the cap of ${CONFIG.refresh.weeklyCap} refresh in ${CONFIG.topics.capWindowDays} days is reached`);
    const candidates = collectCandidates(readJson(MANUAL_FILE, { pages: [] as Omit<RefreshCandidate, 'origin' | 'impressions'>[] }).pages, loadBacklog(stateFile('backlog.json')), readJson(reviewCandidatesFile(), []));
    if (!candidates.length) nothingDue('no guide has recorded search demand it is not meeting');
    const state = { log: loadRefreshLog(), declined: loadDeclined().refreshes, openTitles, guides };
    for (const c of candidates) {
      const reason = notDue(c, state);
      if (!reason) {
        candidate = c;
        break;
      }
      console.error(`${c.path} skipped: ${reason}`);
    }
    if (!candidate) nothingDue(`none of the ${candidates.length} candidate(s) is due`);
  }

  const slug = candidate.path.slice(TOWING_JOBS_PATH.length + 1);
  const current = TOWING_JOBS_CLUSTER.find((c) => c.slug === slug)!;
  const currentGenerated = GENERATED_GUIDES.find((g) => g.slug === slug);
  const hand = handWrittenGuide(slug);
  console.error(`Refresh: ${candidate.path} (${candidate.origin}). ${candidate.why}`);

  const c = client();
  const avoid = [...waitingTitles(), ...neverAgainTitles()];
  const pages = sitePages(avoid);
  const context = buildContext(slug, avoid);
  const targetQuery = candidate.queries[0] ?? currentGenerated?.targetQuery ?? current.h1.replace(/\?$/, '').toLowerCase();
  const evidence = candidate.impressions && Number.isFinite(candidate.impressions) ? `${candidate.impressions} Search Console impressions recorded for the queries it should serve.` : 'No search data was collected for this query.';

  // ---- The page as it stands sets the bar ------------------------------------
  const before = gate(await score(c, articleFromChild(current), targetQuery, evidence));
  console.error(`Current page: ${before.total} of 100 (${before.runTotals.join(' / ')}).`);

  const base = asWriterAnswer(current, currentGenerated);
  const toGuide = (answer: WriterAnswer): GeneratedGuide => {
    const { evidence: _e, descriptionChangeReason: reason, inboundLinks: _i, ...content } = answer;
    return {
      ...content,
      // Decided by code, whatever the writer returned.
      slug,
      h1: current.h1,
      description: reason.trim() ? content.description : current.description,
      llmsSummary: currentGenerated?.llmsSummary ?? content.llmsSummary,
      // A source the page cites today stays cited.
      sourceIds: [...new Set([...base.sourceIds, ...content.sourceIds])],
      published: current.published,
      updated: now,
      inboundLinks: currentGenerated?.inboundLinks ?? [],
      targetQuery,
      supportingQueries: candidate.queries.slice(1),
      topicSource: currentGenerated?.topicSource ?? 'hand-written page',
      evidence: currentGenerated?.evidence ?? {},
      refresh: { date: today, queries: candidate.queries },
    };
  };

  let result: Judged;
  try {
    result = await writeAndJudge(c, {
      site: sitePrompt(pages, candidate.path),
      task: refreshTask(base, candidate, context.refreshOf?.keepSectionIds ?? [], Boolean(hand)),
      avoid,
      toGuide,
      context,
      judge: judgeWith(c, pages, evidence),
      baseline: { total: before.total, pass: before.pass },
      log: (line) => console.error(line),
    });
  } catch (error) {
    if (!(error instanceof StructuralFailure)) throw error;
    console.error(error.message);
    nothingDue('the writer did not produce a version that passes the structural checks');
  }
  const { draft, quality, claims, rejected, failedOn } = result;
  const guide = draft.guide;
  renderGuide(toTowingJobsChild(guide, hand));

  const changedDescription = guide.description !== current.description;
  const report = buildReport({
    kind: 'refresh',
    page: { url: `${SITE_ORIGIN}${candidate.path}`, title: titleFor(guide.h1), description: guide.description, model: WRITER_MODEL, evaluatorModel: EVAL_MODEL },
    topic: { notRun: `A refresh has no new topic. The queries it is written for are in section 9. Origin: ${candidate.origin}.` },
    overlap: { notRun: 'A refresh replaces a page at its own address, so there is no other page to compare a new topic with. The shared-text test in the table below still ran against every other towing page.' },
    checks: draft.checks,
    quality,
    claims,
    facts: factsReport(guide, context),
    links: linksReport(guide, pages),
    refresh: {
      page: candidate.path,
      queries: candidate.queries,
      why: candidate.why,
      description: changedDescription ? { before: current.description, after: guide.description, reason: draft.answer.descriptionChangeReason } : undefined,
      sectionsBefore: current.sections.map((s) => s.question),
      sectionsAfter: guide.sections.map((s) => s.question),
      wordsBefore: countWords([current.lede, ...current.sections.flatMap((s) => [s.question, s.answer, ...(s.detail ?? [])]), ...current.faqs.flatMap((f) => [f.question, f.answer])].join(' ')),
      wordsAfter: wordCount(guide),
    },
  });

  if (dryRun) {
    console.log(JSON.stringify(guide, null, 2));
    console.log(`\n--- Pull request description ---\n\n${report}`);
    console.log(`Dry run: refresh of ${candidate.path}. Nothing was written.${rejected ? ' This version failed the quality gate after its rewrite and would not be proposed.' : ''}`);
    return;
  }

  const log = loadRefreshLog();
  if (rejected) {
    writeFileSync(logFile(), JSON.stringify([...log, { path: candidate.path, date: today, outcome: 'failed' }], null, 2) + '\n');
    console.error(`Refresh of ${candidate.path} failed the quality gate after its rewrite (${failedOn.join('; ')}). Logged; nothing was written.`);
    process.exit(3);
  }
  writeFileSync(logFile(), JSON.stringify([...log, { path: candidate.path, date: today, outcome: 'opened' }], null, 2) + '\n');
  const file = saveGuide(guide);
  console.log(`Wrote ${path.relative(ROOT, file)}: a refresh of ${candidate.path}`);
  const outDir = option('--out-dir');
  if (outDir) writePullRequest(outDir, guide.slug, `Refresh: ${guide.h1}`, report);
}

if (isMain(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(`seo:refresh failed: ${describeError(error)}`);
    process.exit(1);
  });
}
