/**
 * Keeps public/llms.txt in step with the generated guides:  npm run seo:llms
 *
 *   npm run seo:llms               write the file if anything changed
 *   npm run seo:llms -- --dry-run  print what would change; write nothing
 *
 * llms.txt is hand-maintained, the chat assistant answers from it, and
 * scripts/verify-seo.ts fails the build when an indexable route is missing
 * from it or it links a page that does not exist. A generated guide therefore
 * needs one bullet there. The bullet is built by code from the guide's own
 * `llmsSummary`, so the two cannot drift, and it is the only line this script
 * ever adds, changes or removes: every hand-written line is left as it is.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { GENERATED_GUIDES } from '../../src/content/generated/index';
import { fill, guidePath, type GeneratedGuide } from '../../src/content/generatedGuide';
import { HAND_WRITTEN_CLUSTER } from '../../src/content/towingJobsCluster';
import { SITE_ORIGIN, TOWING_JOBS_PATH } from '../../src/routes';
import { ROOT, flag, isMain } from './config';

export const LLMS_FILE = path.join(ROOT, 'public', 'llms.txt');

const GUIDE_URL = `${SITE_ORIGIN}${TOWING_JOBS_PATH}/`;

/** The bullet for one guide. */
export const llmsLine = (g: GeneratedGuide) => `- [${g.h1}](${SITE_ORIGIN}${guidePath(g.slug)}): ${fill(g.llmsSummary)}`;

/** The slug a bullet links to, when it links to a guide under /towing-jobs/. */
function slugOf(line: string): string | undefined {
  const at = line.indexOf(GUIDE_URL);
  if (!line.startsWith('- [') || at < 0) return undefined;
  return line.slice(at + GUIDE_URL.length).match(/^[a-z0-9-]+/)?.[0];
}

/**
 * llms.txt with exactly one bullet per indexable generated guide.
 *
 * @param handWritten  Slugs of the hand-written guides. Their bullets are never touched,
 *                     also when a generated file refreshes one of them.
 */
export function syncLlms(text: string, guides: GeneratedGuide[], handWritten: string[]): string {
  const wanted = guides.filter((g) => !g.noindex && !handWritten.includes(g.slug));
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  // Drop every bullet for a guide that is neither hand-written nor wanted any more,
  // and every stale copy of a wanted one; they are added back below, in order.
  const lines = text.split(/\r?\n/).filter((line) => {
    const slug = slugOf(line);
    return !slug || handWritten.includes(slug);
  });
  if (!wanted.length) return lines.join(eol);
  let last = -1;
  lines.forEach((line, i) => {
    if (slugOf(line)) last = i;
  });
  if (last < 0) throw new Error('public/llms.txt has no bullet for a /towing-jobs/ guide to add the generated ones after');
  lines.splice(last + 1, 0, ...wanted.map(llmsLine));
  return lines.join(eol);
}

/** Why llms.txt is out of step with the generated guides, or an empty list. */
export function llmsProblems(text = readFileSync(LLMS_FILE, 'utf8')): string[] {
  const synced = syncLlms(text, GENERATED_GUIDES, HAND_WRITTEN_CLUSTER.map((c) => c.slug));
  if (synced === text) return [];
  const before = new Set(text.split(/\r?\n/));
  const after = new Set(synced.split(/\r?\n/));
  return [
    ...[...after].filter((l) => !before.has(l)).map((l) => `missing or out of date: ${l.slice(0, 110)}...`),
    ...[...before].filter((l) => !after.has(l)).map((l) => `no generated guide behind: ${l.slice(0, 110)}...`),
  ];
}

/**
 * Rewrite public/llms.txt after the pipeline changed the generated guides in
 * this process. The imported list is as it was when the process started, so
 * the caller says what it added, replaced or removed.
 */
export function syncLlmsFile(added: GeneratedGuide[] = [], removedSlugs: string[] = []): void {
  const gone = new Set([...removedSlugs, ...added.map((g) => g.slug)]);
  const guides = [...GENERATED_GUIDES.filter((g) => !gone.has(g.slug)), ...added];
  const text = readFileSync(LLMS_FILE, 'utf8');
  const synced = syncLlms(text, guides, HAND_WRITTEN_CLUSTER.map((c) => c.slug));
  if (synced !== text) writeFileSync(LLMS_FILE, synced);
}

if (isMain(import.meta.url)) {
  const text = readFileSync(LLMS_FILE, 'utf8');
  const problems = llmsProblems(text);
  if (!problems.length) {
    console.log('seo llms: public/llms.txt already matches the generated guides');
  } else if (flag('--dry-run')) {
    console.log(`seo llms: would change public/llms.txt\n${problems.map((p) => `  ${p}`).join('\n')}\nDry run: nothing was written.`);
  } else {
    writeFileSync(LLMS_FILE, syncLlms(text, GENERATED_GUIDES, HAND_WRITTEN_CLUSTER.map((c) => c.slug)));
    console.log(`seo llms: public/llms.txt updated\n${problems.map((p) => `  ${p}`).join('\n')}`);
  }
}
