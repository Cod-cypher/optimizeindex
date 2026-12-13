/**
 * Collects evidence of what tow operators search for, so a guide is written
 * about a topic with real demand. Writes .seo-research/evidence.json.
 *
 *   npm run seo:research              refresh if the evidence is older than research.refreshAfterDays
 *   npm run seo:research -- --force   refresh now
 *   npm run seo:research -- --dry-run say what would be fetched; fetch and write nothing
 *
 * Sources, each optional (a source that fails is skipped and the rest still run):
 *   - Google Search Console: queries this site already appears for. Needs a
 *     service account key file (GSC_KEY_FILE, default ./gsc-key.json) whose
 *     account has been added as a user on the Search Console property.
 *   - Google autocomplete: what people type after a few seed phrases.
 *   - Competitor sitemaps: page topics on the sites listed in competitors.json.
 *
 * What this cannot tell you: search volume. Search Console gives impressions
 * only for queries the site already appears for; autocomplete and sitemaps
 * show that something is searched or written about, not how much. There is no
 * results-page or "People Also Ask" data here at all.
 */

import { createSign } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { HAND_WRITTEN_CLUSTER } from '../../src/content/towingJobsCluster';
import { SITE_ORIGIN } from '../../src/routes';
import { CONFIG, HERE, ROOT, flag, isMain } from './config';
import { DAY_MS } from './text';

export const EVIDENCE_FILE = path.join(ROOT, '.seo-research', 'evidence.json');

const R = CONFIG.research;
const UA = 'Mozilla/5.0 (compatible; seo-research/1.0)';
const SITE_HOST = new URL(SITE_ORIGIN).hostname;

/** Bump when the shape of evidence.json changes; older files are then refreshed. */
export const EVIDENCE_VERSION = 1;

export interface Evidence {
  version: number;
  generatedAt: string;
  searchConsole?: {
    site: string;
    days: number;
    /** One row per query, all its URLs added together. Sorted by impressions, highest first. */
    queries: { query: string; impressions: number; clicks: number; position: number; page: string }[];
    /** One row per query and URL, as Search Console reports it: which of our pages ranked, and where. */
    rows: PerformanceRow[];
  };
  competitors: { site: string; pages: { topic: string; url: string }[] }[];
  /** Each suggestion with the seed phrases that produced it. */
  suggestions: { suggestion: string; seeds: string[] }[];
  /** Sources that could not be read this time, with the reason. */
  problems: string[];
}

async function getJson(url: string, init?: RequestInit): Promise<any> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(R.requestTimeoutMs) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

// ---- Google Search Console -------------------------------------------------

const b64url = (data: string | Buffer) => Buffer.from(data).toString('base64url');

async function googleToken(keyFile: string): Promise<string> {
  const key = JSON.parse(readFileSync(keyFile, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(
    JSON.stringify({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: key.token_uri, iat: now, exp: now + 600 }),
  )}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(key.private_key);
  const res = await getJson(key.token_uri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${b64url(signature)}` }),
  });
  return res.access_token;
}

const SITES_API = 'https://www.googleapis.com/webmasters/v3/sites';
export const defaultKeyFile = () => process.env.GSC_KEY_FILE || path.join(ROOT, 'gsc-key.json');

/** A signed-in connection to the site's Search Console property. */
export interface SearchConsoleSession {
  auth: { authorization: string };
  site: string;
}

export async function searchConsoleSession(keyFile = defaultKeyFile()): Promise<SearchConsoleSession> {
  const auth = { authorization: `Bearer ${await googleToken(keyFile)}` };
  let site = process.env.GSC_SITE;
  if (!site) {
    const sites: { siteUrl: string }[] = (await getJson(SITES_API, { headers: auth })).siteEntry ?? [];
    site = sites.find((s) => s.siteUrl.includes(SITE_HOST))?.siteUrl;
    if (!site) {
      const account = JSON.parse(readFileSync(keyFile, 'utf8')).client_email;
      throw new Error(`the service account can see no ${SITE_HOST} property. In Search Console, add ${account} under Settings > Users and permissions.`);
    }
  }
  return { auth, site };
}

export interface PerformanceRow {
  query: string;
  page: string;
  impressions: number;
  clicks: number;
  position: number;
}

/** A query a person typed: not too long, and not an automated lookup with search operators. */
export const isRealQuery = (query: string) => query.length <= R.maxQueryLength && !/site:|inurl:|intitle:/.test(query);

/** Search Console's rows for the last `days` days: one per query and URL of ours. */
export async function searchRows(session: SearchConsoleSession, days: number): Promise<PerformanceRow[]> {
  const day = (offset: number) => new Date(Date.now() - offset * DAY_MS).toISOString().slice(0, 10);
  const rows: { keys: [string, string]; impressions: number; clicks: number; position: number }[] =
    (
      await getJson(`${SITES_API}/${encodeURIComponent(session.site)}/searchAnalytics/query`, {
        method: 'POST',
        headers: { ...session.auth, 'content-type': 'application/json' },
        body: JSON.stringify({ startDate: day(days + R.searchConsoleLagDays), endDate: day(R.searchConsoleLagDays), dimensions: ['query', 'page'], rowLimit: R.searchConsoleRowLimit }),
      })
    ).rows ?? [];
  return rows
    .filter((r) => isRealQuery(r.keys[0]))
    .map((r) => ({
      query: r.keys[0],
      page: r.keys[1].replace(/^https?:\/\/[^/]+/, '').replace(/(.)\/+$/, '$1'),
      impressions: r.impressions,
      clicks: r.clicks,
      position: Math.round(r.position * 10) / 10,
    }));
}

/** Whether Google has a page in its index, from the URL Inspection API. `verdict` is PASS when it is indexed. */
export async function inspectUrl(session: SearchConsoleSession, url: string): Promise<{ verdict: string; coverage: string; lastCrawl?: string }> {
  const res = await getJson('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
    method: 'POST',
    headers: { ...session.auth, 'content-type': 'application/json' },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: session.site }),
  });
  const status = res.inspectionResult?.indexStatusResult ?? {};
  return { verdict: status.verdict ?? 'UNKNOWN', coverage: status.coverageState ?? 'unknown', lastCrawl: status.lastCrawlTime };
}

/** Per-URL rows folded into one row per query: totals, impression-weighted position, the page shown most. */
export function byQuery(rows: PerformanceRow[]): NonNullable<Evidence['searchConsole']>['queries'] {
  const map = new Map<string, { impressions: number; clicks: number; weighted: number; page: string; top: number }>();
  for (const r of rows) {
    const q = map.get(r.query) ?? { impressions: 0, clicks: 0, weighted: 0, page: r.page, top: 0 };
    q.impressions += r.impressions;
    q.clicks += r.clicks;
    q.weighted += r.position * r.impressions;
    if (r.impressions > q.top) {
      q.top = r.impressions;
      q.page = r.page;
    }
    map.set(r.query, q);
  }
  return [...map.entries()]
    .map(([query, q]) => ({ query, impressions: q.impressions, clicks: q.clicks, position: Math.round((q.weighted / Math.max(1, q.impressions)) * 10) / 10, page: q.page }))
    .sort((a, b) => b.impressions - a.impressions);
}

async function searchConsole(keyFile: string): Promise<Evidence['searchConsole']> {
  const session = await searchConsoleSession(keyFile);
  const rows = (await searchRows(session, R.searchConsoleDays)).sort((a, b) => b.impressions - a.impressions);
  const queries = byQuery(rows).slice(0, R.maxQueries);
  const kept = new Set(queries.map((q) => q.query));
  return { site: session.site, days: R.searchConsoleDays, queries, rows: rows.filter((r) => kept.has(r.query)) };
}

// ---- Competitor sitemaps ---------------------------------------------------

async function getText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(R.requestTimeoutMs) });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.text();
}

/** Words that mark a page as being about the towing trade. */
export const ABOUT_TOWING = /\b(tow|tows|towing|towed|wreckers?|roadside|winch|flatbed|rollback|impound|repossession|motor club|tow truck)\b/;

const locs = (xml: string) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));

/** A URL's last path segment as a topic: "/blog/how-to-get-towing-contracts/" -> "how to get towing contracts". */
export function topicOf(url: string): string | undefined {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return undefined;
  }
  const slug = pathname.split('/').filter(Boolean).pop();
  if (!slug) return undefined;
  return decodeURIComponent(slug).replace(/\.[a-z]+$/i, '').replace(/[-_]+/g, ' ').replace(/^\d+\s+/, '').trim().toLowerCase();
}

export function topicsFrom(urls: string[]): { topic: string; url: string }[] {
  const topics = new Map<string, string>();
  // Articles first, so they survive the cap.
  const rank = (u: string) => (/\/(blogs?|guides?|articles?|resources?|learn|insights?)\//i.test(u) ? 0 : 1);
  for (const url of [...urls].sort((a, b) => rank(a) - rank(b))) {
    const topic = topicOf(url);
    // Agencies write about every trade; keep only their towing pages.
    if (!topic || !ABOUT_TOWING.test(topic)) continue;
    if (!topics.has(topic)) topics.set(topic, url);
    if (topics.size >= R.maxTopicsPerCompetitor) break;
  }
  return [...topics].map(([topic, url]) => ({ topic, url }));
}

/** The sitemap addresses a robots.txt declares. */
export const sitemapsIn = (robots: string) => [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);

/**
 * A site's sitemap: /sitemap.xml where it exists, otherwise whatever its
 * robots.txt declares, otherwise /sitemap_index.xml. Several declared sitemaps
 * are treated as an index of them.
 */
async function rootSitemap(site: string): Promise<string> {
  try {
    return await getText(`https://${site}/sitemap.xml`);
  } catch (first) {
    const declared = await getText(`https://${site}/robots.txt`).then(sitemapsIn).catch(() => [] as string[]);
    if (declared.length === 1) return getText(declared[0]);
    if (declared.length > 1) return `<sitemapindex>${declared.map((u) => `<loc>${u.replace(/&/g, '&amp;')}</loc>`).join('')}</sitemapindex>`;
    return getText(`https://${site}/sitemap_index.xml`).catch(() => {
      throw first;
    });
  }
}

async function competitorTopics(site: string): Promise<{ topic: string; url: string }[]> {
  const root = await rootSitemap(site);
  let urls = locs(root);
  if (/<sitemapindex/i.test(root)) {
    // Posts and pages say what a site writes about; take those sitemaps first.
    const childRank = (u: string) => (/post|blog|article/i.test(u) ? 0 : /page/i.test(u) ? 1 : 2);
    const children = urls.sort((a, b) => childRank(a) - childRank(b)).slice(0, R.maxSitemapsPerCompetitor);
    urls = (await Promise.all(children.map((u) => getText(u).then(locs).catch(() => [] as string[])))).flat();
  }
  return topicsFrom(urls);
}

export const competitorSites = (): string[] => JSON.parse(readFileSync(path.join(HERE, 'competitors.json'), 'utf8')).sites;

// ---- Google autocomplete ---------------------------------------------------

/** Phrases an operator starts typing. Autocomplete finishes them. */
const BASE_SEEDS = [
  'how to get towing',
  'how to get more towing',
  'how to get tow truck',
  'towing company how to',
  'towing business how to',
  'tow truck business how to',
  'towing contracts',
  'towing accounts',
  'towing company google',
  'towing company website',
  'towing business customers',
  'roadside assistance business how to',
];

/**
 * What to ask autocomplete about: the searches our site already appears for,
 * the questions our guides already answer, and the base phrases above. Each
 * seed is tried as typed and with a trailing space, which makes Google suggest
 * the next word.
 */
export function autocompleteSeeds(searchConsoleQueries: string[]): string[] {
  const guides = HAND_WRITTEN_CLUSTER.map((c) => c.h1.replace(/\?$/, ''));
  const seeds = [...searchConsoleQueries.filter((q) => ABOUT_TOWING.test(q)).slice(0, R.maxSearchConsoleSeeds), ...guides, ...BASE_SEEDS];
  return [...new Set(seeds.map((x) => x.toLowerCase().trim()).filter(Boolean))];
}

async function autocomplete(seeds: string[]): Promise<Evidence['suggestions']> {
  const found = new Map<string, Set<string>>();
  for (const seed of seeds) {
    for (const typed of [seed, `${seed} `]) {
      const res = await getJson(`https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=${encodeURIComponent(typed)}`, { headers: { 'user-agent': UA } });
      for (const raw of (res[1] as string[]) ?? []) {
        const suggestion = raw.toLowerCase().trim();
        // The seed itself is not an expansion, and autocomplete drifts off the trade.
        if (suggestion === seed || !ABOUT_TOWING.test(suggestion)) continue;
        found.set(suggestion, (found.get(suggestion) ?? new Set()).add(seed));
      }
    }
  }
  return [...found].map(([suggestion, from]) => ({ suggestion, seeds: [...from] })).sort((x, y) => y.seeds.length - x.seeds.length);
}

// ---- Run -------------------------------------------------------------------

/** The saved evidence, or undefined if there is none, it is stale, or it was written by an older version. */
export function loadEvidence(): Evidence | undefined {
  if (!existsSync(EVIDENCE_FILE) || Date.now() - statSync(EVIDENCE_FILE).mtimeMs > R.staleAfterDays * DAY_MS) return undefined;
  const evidence: Evidence = JSON.parse(readFileSync(EVIDENCE_FILE, 'utf8'));
  return evidence.version === EVIDENCE_VERSION ? evidence : undefined;
}

/** The Search Console numbers for one query, as a sentence, or a statement that there are none. */
export function searchConsoleEvidence(query: string): string {
  const sc = loadEvidence()?.searchConsole;
  const row = sc?.queries.find((q) => q.query.toLowerCase() === query.toLowerCase());
  return row && sc ? `Search Console, last ${sc.days} days: ${row.impressions} impressions, ${row.clicks} clicks, average position ${row.position}.` : 'No Search Console data for this query.';
}

async function main() {
  const fresh = loadEvidence() && Date.now() - statSync(EVIDENCE_FILE).mtimeMs < R.refreshAfterDays * DAY_MS;
  const keyFile = defaultKeyFile();
  if (flag('--dry-run')) {
    console.log(
      [
        `Dry run: nothing was fetched and nothing was written.`,
        fresh && !flag('--force') ? `The evidence is less than ${R.refreshAfterDays} days old, so a real run would not refresh it without --force.` : 'A real run would collect:',
        `  Search Console: ${existsSync(keyFile) ? `last ${R.searchConsoleDays} days of queries, using ${path.relative(ROOT, keyFile)}` : `skipped, no key file at ${path.relative(ROOT, keyFile)}`}`,
        `  Autocomplete: ${autocompleteSeeds([]).length} seed phrases (plus up to ${R.maxSearchConsoleSeeds} Search Console queries), each asked twice`,
        `  Competitor sitemaps: ${competitorSites().join(', ') || 'none listed in competitors.json'}`,
      ].join('\n'),
    );
    return;
  }
  if (!flag('--force') && fresh) {
    console.log(`seo research: evidence is less than ${R.refreshAfterDays} days old; not refreshing (use --force)`);
    return;
  }

  const evidence: Evidence = { version: EVIDENCE_VERSION, generatedAt: new Date().toISOString(), competitors: [], suggestions: [], problems: [] };
  const reason = (e: unknown) => (e instanceof Error ? e.message : String(e));

  if (existsSync(keyFile)) {
    try {
      evidence.searchConsole = await searchConsole(keyFile);
    } catch (e) {
      evidence.problems.push(`Search Console: ${reason(e)}`);
    }
  } else {
    evidence.problems.push(`Search Console: no key file at ${path.relative(ROOT, keyFile)}`);
  }

  for (const site of competitorSites()) {
    try {
      evidence.competitors.push({ site, pages: await competitorTopics(site) });
    } catch (e) {
      evidence.problems.push(`Competitor ${site}: ${reason(e)}`);
    }
  }

  try {
    evidence.suggestions = await autocomplete(autocompleteSeeds(evidence.searchConsole?.queries.map((q) => q.query) ?? []));
  } catch (e) {
    evidence.problems.push(`Autocomplete: ${reason(e)}`);
  }

  mkdirSync(path.dirname(EVIDENCE_FILE), { recursive: true });
  writeFileSync(EVIDENCE_FILE, JSON.stringify(evidence, null, 2) + '\n');

  console.log(
    `seo research: ${evidence.searchConsole?.queries.length ?? 0} Search Console queries, ` +
      `${evidence.competitors.reduce((n, c) => n + c.pages.length, 0)} competitor topics from ${evidence.competitors.length} site(s), ` +
      `${evidence.suggestions.length} autocomplete suggestions`,
  );
  for (const p of evidence.problems) console.log(`  could not read: ${p}`);
}

if (isMain(import.meta.url)) {
  main().catch((e) => {
    console.error(`seo:research failed: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  });
}
