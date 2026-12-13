/**
 * Builds the topic backlog from the collected search data:  npm run seo:topics
 *
 *   npm run seo:topics                  build, print the summary, save backlog.json
 *   npm run seo:topics -- --dry-run     build and print; save nothing
 *   npm run seo:topics -- --no-model    skip the model's classification (wording rules only)
 *
 * Reads .seo-research/evidence.json (written by `npm run seo:research`) and
 * seo/manual-topics.txt. SEO_AVOID may hold the titles of open pull requests,
 * one per line. The backlog is saved on the state branch when it is checked out.
 */

import { OWN_NAMES } from './facts';
import { flag, isMain } from './config';
import { client, describeError } from './llm';
import { loadEvidence } from './research';
import { neverAgain } from './memory';
import { sitePages } from './site';
import { stateFile } from './state';
import { buildBacklog, loadBacklog, manualTopicsPath, readManualTopics, saveBacklog, summary } from './topics';

/** Titles of pages waiting in open pull requests, passed in by the orchestrator. */
export const waitingTitles = () =>
  (process.env.SEO_AVOID || '')
    .split('\n')
    .map((t) => t.trim())
    .filter(Boolean);

async function main() {
  const dryRun = flag('--dry-run');
  const useModel = !flag('--no-model');
  const evidence = loadEvidence();
  if (!evidence) console.log(`No fresh search data (run \`npm run seo:research\`). Only ${manualTopicsPath()} can produce topics.`);

  const file = stateFile('backlog.json');
  const items = await buildBacklog(
    { evidence, manual: readManualTopics(), pages: sitePages(waitingTitles()), ownNames: OWN_NAMES, rejected: neverAgain() },
    useModel ? client() : undefined,
  );

  // A decision already made about a topic stays made: it was put in review, rejected, or
  // found to overlap an existing page by intent.
  for (const old of loadBacklog(file)) {
    if (old.status !== 'in-review' && old.status !== 'rejected' && !old.reason?.startsWith('intent overlap')) continue;
    const item = items.find((i) => i.targetQuery === old.targetQuery);
    if (item && item.status === 'candidate') Object.assign(item, { status: old.status, reason: old.reason, updates: old.updates });
  }

  if (evidence) console.log(`Search data collected ${evidence.generatedAt.slice(0, 10)}.${evidence.problems.length ? ` Not read: ${evidence.problems.join('; ')}` : ''}`);
  if (!useModel) console.log('Model classification skipped: only wording rules were applied.\n');
  console.log(summary(items));

  if (dryRun) {
    console.log('\nDry run: nothing was saved.');
  } else {
    saveBacklog(file, items);
    console.log(`\nSaved ${items.length} items to ${file}`);
  }
}

if (isMain(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(`seo:topics failed: ${describeError(error)}`);
    process.exit(1);
  });
}
