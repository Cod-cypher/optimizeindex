/**
 * Small text measures shared by the checks, the backlog and the review.
 *
 * shingles() and jaccard() are the same measure scripts/verify-seo.ts applies
 * to the built towing pages (5-word shingles, Jaccard). That gate runs on the
 * rendered page and fails the build at 85%; the pipeline applies the measure
 * to a guide's own text, before anything is built, with a much lower limit.
 */

/** Words every title in this vertical shares; they say nothing about the topic. */
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'for', 'of', 'to', 'and', 'or', 'in', 'on', 'at', 'by', 'with', 'from', 'your', 'you', 'my', 'our',
  'is', 'are', 'it', 'do', 'does', 'can', 'how', 'what', 'why', 'when', 'which', 'get', 'getting', 'more',
  'tow', 'towing', 'company', 'companies', 'business', 'businesses', 'operator', 'operators', 'optimizeindex',
]);

const stem = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

/** The topic words of a phrase: lower case, no stop words, plurals folded. */
export function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w && !STOP_WORDS.has(w))
      .map(stem)
      .filter((w) => !STOP_WORDS.has(w)),
  );
}

/** Share of topic words two phrases have in common (0 to 1). */
export function overlap(a: string, b: string): number {
  const x = keywords(a);
  const y = keywords(b);
  if (!x.size || !y.size) return 0;
  const shared = [...x].filter((w) => y.has(w)).length;
  return shared / (x.size + y.size - shared);
}

export const words = (text: string) => text.split(/\s+/).filter(Boolean);
export const countWords = (text: string) => words(text).length;

export function shingles(text: string, n = 5): Set<string> {
  const w = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' '));
  return out;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const x of a) if (b.has(x)) shared += 1;
  return shared / (a.size + b.size - shared);
}

/** 5-gram similarity of two texts (0 to 1). */
export const similarity = (a: string, b: string) => jaccard(shingles(a), shingles(b));

export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const range = (min: number, max: number) => `${min} to ${max}`;

/** The middle value. With an even count, the lower of the two middle values. */
export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

/** Now, as the page dates are written everywhere else in this repo: ISO 8601 with the local offset. */
export function isoWithOffset(date = new Date()): string {
  const pad = (n: number) => String(Math.abs(n)).padStart(2, '0');
  const offset = -date.getTimezoneOffset();
  const local = new Date(date.getTime() + offset * 60_000).toISOString().slice(0, 19);
  return `${local}${offset >= 0 ? '+' : '-'}${pad(Math.trunc(offset / 60))}:${pad(offset % 60)}`;
}

/** ISO 8601 date-time with an explicit offset, the format scripts/prerender.ts requires. */
export const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export const DAY_MS = 24 * 60 * 60 * 1000;
