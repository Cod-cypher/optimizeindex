/**
 * The reading list: which outside documents a person should read next.
 *
 *   npm run seo:sources
 *
 * A generated guide can state only what a verified source supports, so the
 * verified list (src/content/sourceRegistry.ts) decides what the pipeline can
 * write that nobody else has. This prints what would widen it:
 *
 *   1. Rules nobody could confirm (CONTENT_GAPS), by state.
 *   2. Verified sources read longer ago than sources.recheckAfterDays, oldest first.
 *   3. Documents worth having that the list has none of yet (source-worklist.json).
 *   4. How many verified sources and open gaps each state page has.
 *
 * It reads and prints. It fetches nothing and changes nothing: a source enters
 * the list the way it always has, when a person reads it and adds it to a
 * hand-written content file with a `checkedAt` date.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { SOURCE_REGISTRY, type RegisteredSource } from '../../src/content/sourceRegistry';
import { CONTENT_GAPS, TOWING_STATES } from '../../src/content/towing';
import { CONFIG, HERE, isMain } from './config';
import { DAY_MS } from './text';

export interface Wanted {
  /** The document, described. Never a web address: the person who reads it finds the first-party copy. */
  what: string;
  /** What it would let a guide say. */
  why: string;
  /** Words that, found in a verified source's label or address, mean the list already has one. */
  match: string[];
}

export const wantedSources = (): Wanted[] => JSON.parse(readFileSync(path.join(HERE, 'source-worklist.json'), 'utf8')).wanted;

/** Verified sources whose checked date is older than `days`, oldest first. */
export function staleSources(sources: RegisteredSource[], days: number, now = new Date()): RegisteredSource[] {
  const before = new Date(now.getTime() - days * DAY_MS).toISOString().slice(0, 10);
  return sources.filter((s) => s.checkedAt.slice(0, 10) < before).sort((a, b) => a.checkedAt.localeCompare(b.checkedAt));
}

/** The wanted documents no verified source answers to yet. */
export function missingSources(wanted: Wanted[], sources: Pick<RegisteredSource, 'label' | 'url'>[]): Wanted[] {
  const have = sources.map((s) => `${s.label} ${s.url}`.toLowerCase());
  return wanted.filter((w) => !w.match.some((m) => have.some((h) => h.includes(m.toLowerCase()))));
}

/** Per state: verified sources cited on its page or naming it, and its open gaps. */
export function stateCoverage(
  states: { slug: string; state: string }[],
  sources: Pick<RegisteredSource, 'label' | 'citedOn'>[],
  gaps: { state: string }[],
): { state: string; sources: number; gaps: number }[] {
  return states.map((s) => ({
    state: s.state,
    sources: sources.filter((src) => src.citedOn.includes(`/towing-companies/${s.slug}`) || src.label.toLowerCase().includes(s.state.toLowerCase())).length,
    gaps: gaps.filter((g) => g.state === s.state).length,
  }));
}

export function worklist(now = new Date()): string {
  const lines: string[] = [];
  const days = CONFIG.sources.recheckAfterDays;

  lines.push(`1. Rules nobody could confirm (${CONTENT_GAPS.length}). Reading the first-party document closes the gap and makes the rule citable.`);
  for (const state of [...new Set(CONTENT_GAPS.map((g) => g.state))]) {
    lines.push(`   ${state}`);
    for (const g of CONTENT_GAPS.filter((x) => x.state === state)) lines.push(`     - ${g.topic}`);
  }

  const stale = staleSources(SOURCE_REGISTRY, days, now);
  lines.push('', `2. Verified sources read more than ${days} days ago (${stale.length} of ${SOURCE_REGISTRY.length}). Statutes and platform pages change; re-read, then update checkedAt.`);
  for (const s of stale) lines.push(`     - ${s.checkedAt.slice(0, 10)}  ${s.label}  ${s.url}  (cited on ${s.citedOn.join(', ')})`);

  const missing = missingSources(wantedSources(), SOURCE_REGISTRY);
  lines.push('', `3. Documents the verified list has none of yet (${missing.length}).`);
  for (const w of missing) lines.push(`     - ${w.what}`, `         would support: ${w.why}`);

  lines.push('', '4. By state: verified sources, open gaps.');
  for (const c of stateCoverage(TOWING_STATES, SOURCE_REGISTRY, CONTENT_GAPS)) lines.push(`     ${c.state.padEnd(14)} ${String(c.sources).padStart(3)} sources  ${String(c.gaps).padStart(2)} gaps`);

  return lines.join('\n');
}

if (isMain(import.meta.url)) console.log(worklist());
