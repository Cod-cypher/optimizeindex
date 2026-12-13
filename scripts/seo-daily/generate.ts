/**
 * Writes one new guide and saves it as src/content/generated/<slug>.json.
 *
 *   npm run seo:generate                       choose a topic from the backlog and write it
 *   npm run seo:generate -- --dry-run          print the guide and the report; write nothing
 *   npm run seo:generate -- --topic "..."      write about a given query (for testing; no backlog)
 *   npm run seo:generate -- --out-dir <dir>    also write slug.txt, title.txt and body.md
 *                                              there, for the pull request
 *
 * Exit codes: 0 a guide was written; 3 the topic failed the quality gate after
 * its rewrite and was rejected for good; 4 nothing to write this run (a cap, or
 * no topic that clears the checks); 1 an error.
 *
 * Needs ANTHROPIC_API_KEY. SEO_MODEL and SEO_EVAL_MODEL pick the models.
 * SEO_AVOID is a newline-separated list of titles waiting in open pull
 * requests; SEO_RECENT_PR_DATES the dates recent new-page pull requests were
 * opened. Both are set by run.sh.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { guidePath, titleFor, toTowingJobsChild, type GeneratedGuide } from '../../src/content/generatedGuide';
import { SITE_ORIGIN } from '../../src/routes';
import { waitingTitles } from './backlog';
import { CONFIG, EVAL_MODEL, ROOT, WRITER_MODEL, flag, isMain, option } from './config';
import { syncLlmsFile } from './llms';
import { client, describeError } from './llm';
import { neverAgainTitles, rejectedFile } from './memory';
import { intentOverlap, overlapReport, type OverlapResult } from './overlap';
import { StructuralFailure, factsReport, judgeWith, linksReport, writeAndJudge, type Judged } from './pipeline';
import { renderGuide } from './render';
import { buildReport } from './report';
import { searchConsoleEvidence } from './research';
import { buildContext, sitePages } from './site';
import { stateFile } from './state';
import { isoWithOffset } from './text';
import { EXCLUSIONS, SOURCE_NAMES, afterCollision, evidenceLine, excludedBy, loadBacklog, logRejected, ranked, saveBacklog, underCap, type BacklogItem } from './topics';
import { wordCount } from './validate';
import { sitePrompt, topicTask, type WriterAnswer } from './writer';

/** A run that correctly writes nothing: say why and stop. Exit code 4 tells the caller it is not an error. */
function nothingToWrite(reason: string): never {
  console.log(`No page written: ${reason}.`);
  process.exit(4);
}

const recentDates = (name: string) =>
  (process.env[name] || '')
    .split('\n')
    .map((d) => d.trim())
    .filter(Boolean);

/** Save a guide: the JSON file, the uncommitted index, and its llms.txt bullet. */
export function saveGuide(guide: GeneratedGuide): string {
  const file = path.join(ROOT, 'src', 'content', 'generated', `${guide.slug}.json`);
  writeFileSync(file, JSON.stringify(guide, null, 2) + '\n');
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build-generated-index.mjs')], { stdio: 'inherit' });
  syncLlmsFile([guide]);
  return file;
}

/** Write what run.sh needs to open the pull request. */
export function writePullRequest(outDir: string, slug: string, title: string, body: string): void {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, 'slug.txt'), slug);
  writeFileSync(path.join(outDir, 'title.txt'), title);
  writeFileSync(path.join(outDir, 'body.md'), body);
}

async function main() {
  const dryRun = flag('--dry-run');
  const c = client();
  const now = isoWithOffset();
  const today = now.slice(0, 10);
  const waiting = waitingTitles();
  const avoid = [...waiting, ...neverAgainTitles()];
  const pages = sitePages(avoid);

  // ---- Topic ---------------------------------------------------------------
  const manualTopic = option('--topic');
  const backlogFile = stateFile('backlog.json');
  let backlog: BacklogItem[] = [];
  let chosen: { item: BacklogItem; overlap: OverlapResult } | undefined;
  if (manualTopic) {
    const excluded = excludedBy(manualTopic);
    if (excluded) nothingToWrite(`"${manualTopic}" is excluded: ${excluded}`);
  } else {
    const recent = recentDates('SEO_RECENT_PR_DATES');
    if (!underCap(recent, CONFIG.topics.weeklyCap)) nothingToWrite(`the cap of ${CONFIG.topics.weeklyCap} new pages in ${CONFIG.topics.capWindowDays} days is reached`);
    if (waiting.length >= CONFIG.topics.maxOpenPullRequests) nothingToWrite(`${waiting.length} pages are waiting for review (limit ${CONFIG.topics.maxOpenPullRequests})`);
    backlog = loadBacklog(backlogFile);
    if (!backlog.length) throw new Error('there is no backlog yet; run `npm run seo:topics` first');
    const candidates = ranked(backlog).slice(0, CONFIG.topics.selectionAttempts);
    for (const item of candidates) {
      const overlap = await intentOverlap(c, item, pages);
      if (!overlap.collision) {
        chosen = { item, overlap };
        break;
      }
      Object.assign(item, afterCollision(item, overlap.collision));
      console.error(`Topic "${item.targetQuery}" skipped: ${item.reason}`);
    }
    if (!dryRun) saveBacklog(backlogFile, backlog);
    if (!chosen) nothingToWrite(candidates.length ? `the ${candidates.length} strongest candidates all overlap existing pages` : 'no backlog item clears the demand threshold');
    console.error(`Topic: "${chosen.item.targetQuery}" (${SOURCE_NAMES[chosen.item.source]}). ${evidenceLine(chosen.item)}`);
  }
  const item = chosen?.item;
  const topic = item ?? { targetQuery: manualTopic!, supportingQueries: [], angle: undefined };
  const evidence = item ? evidenceLine(item) : searchConsoleEvidence(manualTopic!);

  // ---- Write, check, judge -------------------------------------------------
  const context = buildContext(undefined, avoid);
  const toGuide = (answer: WriterAnswer): GeneratedGuide => {
    // `evidence` and `descriptionChangeReason` are for the reviewer; they are not part of the page.
    const { evidence: _why, descriptionChangeReason: _unused, ...content } = answer;
    return {
      ...content,
      // Hand-offs from older guides are a later stage; until then none are stored.
      inboundLinks: [],
      published: now,
      updated: now,
      // The topic record is the backlog item's, not whatever the writer reports.
      targetQuery: topic.targetQuery,
      supportingQueries: topic.supportingQueries,
      topicSource: item ? SOURCE_NAMES[item.source] : 'given by hand',
      evidence: item?.evidence ?? {},
    };
  };

  let result: Judged;
  try {
    result = await writeAndJudge(c, {
      site: sitePrompt(pages),
      task: topicTask(topic),
      avoid,
      toGuide,
      context,
      judge: judgeWith(c, pages, evidence),
      log: (line) => console.error(line),
    });
  } catch (error) {
    if (!(error instanceof StructuralFailure)) throw error;
    // Not a rejection of the topic: the writer could not produce a valid file this time.
    console.error(error.message);
    nothingToWrite('the writer did not produce a guide that passes the structural checks; the topic stays in the backlog');
  }
  const { draft, quality, claims, rejected, failedOn } = result;
  const guide = draft.guide;

  // Render it once through the real template, so a guide that cannot be rendered never reaches a pull request.
  renderGuide(toTowingJobsChild(guide));

  const report = buildReport({
    kind: 'new page',
    page: { url: `${SITE_ORIGIN}${guidePath(guide.slug)}`, title: titleFor(guide.h1), description: guide.description, model: WRITER_MODEL, evaluatorModel: EVAL_MODEL },
    topic: item
      ? {
          targetQuery: item.targetQuery,
          supportingQueries: item.supportingQueries,
          source: SOURCE_NAMES[item.source],
          evidence,
          exclusionsTested: [...EXCLUSIONS, 'an existing page already ranks for it (Search Console, per URL)', 'shared-words overlap with an existing page'],
        }
      : { notRun: `The topic was given by hand with --topic, so no backlog item or search evidence stands behind it. Topic given: ${manualTopic}. Only the wording exclusions were applied. The writer's own stated reason, not verified: ${draft.answer.evidence}` },
    overlap: chosen
      ? overlapReport(chosen.overlap, chosen.item)
      : { notRun: 'The topic was given by hand with --topic, so the comparison by intent and the Search Console check did not run. Only the shared-words and shared-text tests in the table below ran.' },
    checks: draft.checks,
    quality,
    claims,
    facts: factsReport(guide, context),
    links: linksReport(guide, pages),
    refresh: { notRun: 'This is a new page, not a refresh.' },
  });

  const words = wordCount(guide);
  if (dryRun) {
    console.log(JSON.stringify(guide, null, 2));
    console.log(`\n--- Pull request description ---\n\n${report}`);
    console.log(`Dry run: ${guidePath(guide.slug)}, ${words} words. Nothing was written.${rejected ? ' This guide failed the quality gate after its rewrite and would be rejected.' : ''}`);
    return;
  }

  // Failed after the rewrite: no page, no pull request. The topic is logged with the
  // report a pull request would have carried, and is not tried again.
  if (rejected) {
    logRejected(rejectedFile(), { date: today, targetQuery: guide.targetQuery, title: guide.h1, slug: guide.slug, failedOn, report });
    if (item) {
      item.status = 'rejected';
      item.reason = `failed the quality gate twice on ${today}: ${failedOn.join('; ')}`;
      saveBacklog(backlogFile, backlog);
    }
    console.error(`Rejected: "${guide.h1}" failed the quality gate after its rewrite. Logged in ${path.relative(ROOT, rejectedFile())}; nothing was written.`);
    process.exit(3);
  }
  if (item) {
    item.status = 'in-review';
    item.reason = `pull request opened on ${today} for ${guidePath(guide.slug)}`;
    saveBacklog(backlogFile, backlog);
  }

  const file = saveGuide(guide);
  console.log(`Wrote ${path.relative(ROOT, file)} (${words} words), served at ${guidePath(guide.slug)}`);
  const outDir = option('--out-dir');
  if (outDir) writePullRequest(outDir, guide.slug, `New page: ${guide.h1}`, report);
}

if (isMain(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(`seo:generate failed: ${describeError(error)}`);
    process.exit(1);
  });
}
