/**
 * What the pipeline remembers not to try again.
 *
 * Two things end a topic for good: its page failed the quality gate after the
 * one rewrite (rejected.jsonl), or a person closed its pull request without
 * merging (declined.json, written by declined.ts). Both live on the state
 * branch. Delete an entry there to allow a retry.
 */

import { existsSync, readFileSync } from 'node:fs';

import { stateFile } from './state';
import { rejectedPages, type Rejected } from './topics';

export interface Declined {
  /** New-page topics the reviewer rejected. */
  topics: { targetQuery: string; title: string; pr: number; date: string }[];
  /** Pages whose refresh the reviewer rejected. */
  refreshes: { path: string; title: string; pr: number; date: string }[];
}

export const rejectedFile = () => stateFile('rejected.jsonl');
export const declinedFile = () => stateFile('declined.json');

export const rejected = (): Rejected[] => rejectedPages(rejectedFile());

export function loadDeclined(): Declined {
  return existsSync(declinedFile()) ? JSON.parse(readFileSync(declinedFile(), 'utf8')) : { topics: [], refreshes: [] };
}

/** Every topic that is never tried again, with the reason. */
export function neverAgain(): { targetQuery: string; reason: string }[] {
  return [
    ...rejected().map((r) => ({ targetQuery: r.targetQuery, reason: `failed the quality gate twice on ${r.date}` })),
    ...loadDeclined().topics.map((t) => ({ targetQuery: t.targetQuery, reason: `rejected by the reviewer: pull request #${t.pr} was closed on ${t.date}` })),
  ];
}

/** Their titles, for the writer's "do not repeat" list and the overlap check. */
export const neverAgainTitles = () => [...rejected().map((r) => r.title), ...loadDeclined().topics.map((t) => t.title)];
