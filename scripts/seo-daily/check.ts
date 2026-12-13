/**
 * Re-runs the structural checks on every published generated guide:  npm run seo:check
 *
 * Runs in CI on every pull request, and before every pipeline run, so a change
 * to the source of truth is caught on the guides that depend on it: a service
 * renamed or removed in src/data.ts, a source dropped from a hand-written page,
 * a page a guide links to deleted, a new banned phrase.
 *
 * Only the checks that depend on that source of truth, or on other pages still
 * existing, fail the run. The others (lengths, structure and so on) are
 * printed as warnings: their limits can change after a guide was published,
 * and a published guide is never edited automatically.
 *
 * There is nothing to write, so --dry-run changes nothing; it is accepted so
 * that every script in this folder takes the same flag.
 */

import { GENERATED_GUIDES } from '../../src/content/generated/index';
import { guidePath, toTowingJobsChild } from '../../src/content/generatedGuide';
import { buildContext, handWrittenGuide } from './site';
import { llmsProblems } from './llms';
import { runChecks } from './validate';

const BLOCKING = new Set(['placeholders', 'sources', 'figures', 'banned-claims', 'internal-links', 'inbound-links', 'kept-sections', 'dates', 'title']);

let blocking = 0;
let warnings = 0;
for (const guide of GENERATED_GUIDES) {
  const path = guidePath(guide.slug);
  try {
    // The same conversion the build does: an unknown source or placeholder throws here.
    toTowingJobsChild(guide, handWrittenGuide(guide.slug));
  } catch (e) {
    blocking++;
    console.log(`FAIL  ${path}  cannot be built: ${e instanceof Error ? e.message : String(e)}`);
  }
  for (const r of runChecks(guide, buildContext(guide.slug)).filter((c) => !c.pass)) {
    // A published guide occupies its own address; that is not a collision.
    if (r.id === 'slug') continue;
    const block = BLOCKING.has(r.id);
    block ? blocking++ : warnings++;
    console.log(`${block ? 'FAIL' : 'warn'}  ${path}  ${r.name}: ${r.measured} (limit: ${r.limit})`);
    for (const p of r.problems) console.log(`        ${p}`);
  }
}

for (const p of llmsProblems()) {
  blocking++;
  console.log(`FAIL  public/llms.txt  ${p}\n        run \`npm run seo:llms\``);
}

console.log(`seo check: ${GENERATED_GUIDES.length} generated guide(s), ${blocking} failure(s), ${warnings} warning(s)`);
if (blocking) process.exit(1);
