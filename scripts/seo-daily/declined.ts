/**
 * A pull request the reviewer closed without merging is a rejection. This
 * records each one on the state branch (declined.json). What follows from it
 * differs by kind:
 *   - a closed new page: its topic is rejected for good and never written again;
 *   - a closed refresh: the page is left alone for refresh.cooldownDays from the
 *     day it was closed, like a completed refresh, and is then due again.
 * Remove an entry by hand to allow a retry sooner.
 *
 *   npm run seo:declined -- <file>             record them
 *   npm run seo:declined -- <file> --dry-run   say what would be recorded; write nothing
 *
 * <file> holds the output of:
 *   gh pr list --state closed --limit 200 --json number,title,body,mergedAt,closedAt,labels
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';

import { args, flag, isMain } from './config';
import { declinedFile, loadDeclined, type Declined } from './memory';

export interface ClosedPullRequest {
  number: number;
  title: string;
  body: string;
  mergedAt: string | null;
  closedAt: string | null;
  labels: { name: string }[];
}

export const NEW_PAGE_LABEL = 'new-page';
export const REFRESH_LABEL = 'refresh';

/** The value of a row in the report's two-column tables, e.g. "| Target query | towing call log |". */
const row = (body: string, name: string) => body.match(new RegExp(`^\\|\\s*${name}\\s*\\|\\s*(.+?)\\s*\\|\\s*$`, 'm'))?.[1];

/** What the closed-without-merging pull requests of the pipeline rejected. */
export function declinedFrom(prs: ClosedPullRequest[]): Declined {
  const declined: Declined = { topics: [], refreshes: [] };
  for (const pr of prs) {
    if (pr.mergedAt) continue;
    const labels = pr.labels.map((l) => l.name);
    const date = (pr.closedAt ?? '').slice(0, 10);
    if (labels.includes(REFRESH_LABEL)) {
      // The report's first table names the page by its full address.
      const p = row(pr.body, 'Page')?.match(/https?:\/\/[^/\s]+(\/[^\s|]*)/)?.[1];
      if (p) declined.refreshes.push({ path: p.replace(/(.)\/+$/, '$1'), title: pr.title, pr: pr.number, date });
    } else if (labels.includes(NEW_PAGE_LABEL)) {
      const title = pr.title.replace(/^New page:\s*/i, '');
      // A report without a "Target query" row (a topic given by hand) falls back to the title.
      declined.topics.push({ targetQuery: row(pr.body, 'Target query') ?? title, title, pr: pr.number, date });
    }
  }
  return declined;
}

/** Add newly closed pull requests to what is already recorded. Nothing is ever removed here. */
export function mergeDeclined(known: Declined, found: Declined): Declined {
  return {
    topics: [...known.topics, ...found.topics.filter((t) => !known.topics.some((k) => k.pr === t.pr))],
    refreshes: [...known.refreshes, ...found.refreshes.filter((r) => !known.refreshes.some((k) => k.pr === r.pr))],
  };
}

if (isMain(import.meta.url)) {
  const file = args.find((a) => !a.startsWith('--'));
  if (!file || !existsSync(file)) {
    console.error('usage: npm run seo:declined -- <file with the closed pull requests as JSON> [--dry-run]');
    process.exit(1);
  }
  const known = loadDeclined();
  const merged = mergeDeclined(known, declinedFrom(JSON.parse(readFileSync(file, 'utf8'))));
  const added = merged.topics.length + merged.refreshes.length - known.topics.length - known.refreshes.length;
  if (flag('--dry-run')) {
    console.log(`Dry run: ${added} closed pull request(s) would be newly recorded as rejections. Nothing was written.`);
  } else {
    writeFileSync(declinedFile(), JSON.stringify(merged, null, 2) + '\n');
    console.log(`seo declined: ${merged.topics.length} rejected topic(s), ${merged.refreshes.length} rejected refresh(es); ${added} newly recorded`);
  }
}
