// The backlog's rules, without a model or the network.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CONFIG } from '../config';
import { OWN_NAMES } from '../facts';
import { decide, medianScores, needsRecheck, overlapReport, userPrompt } from '../overlap';
import { byQuery, isRealQuery, topicOf, topicsFrom, type Evidence } from '../research';
import { sitePages } from '../site';
import {
  EXCLUSIONS,
  afterCollision,
  applyClassification,
  applyRejections,
  applyRules,
  collect,
  evidenceLine,
  excludedBy,
  manualTopics,
  ranked,
  searchConsoleVerdict,
  summary,
  underCap,
  type BacklogItem,
  type KnownPage,
} from '../topics';

const [CONSUMER, EMPLOYMENT, LEGAL, MONEY, FIGURES, COMMERCIAL, DECIDED, OFF_TOPIC] = EXCLUSIONS;
const pages: KnownPage[] = sitePages();

test('operator questions are kept', () => {
  for (const q of [
    'how to get towing contracts with dealerships',
    'how to get more towing calls',
    'how to rank for towing near me',
    'how to get more google reviews for a towing company',
    'what to put on a towing company website',
    'how to get on aaa as a tow provider'.replace('aaa', 'a roadside network'),
    'towing company google business profile categories',
    'how to get impound contracts from apartment complexes',
  ]) {
    assert.equal(excludedBy(q, OWN_NAMES), undefined, q);
  }
});

test('a motorist is not our reader', () => {
  for (const q of ['towing near me', 'cheap tow truck near me', 'how much does a tow cost', 'my car was towed what do i do', 'how to get your car out of impound', '24 hour towing', 'emergency towing service','can they tow my car from an apartment']) {
    assert.equal(excludedBy(q), CONSUMER, q);
  }
});

test('employment, legal, money and figure questions are excluded', () => {
  assert.equal(excludedBy('tow truck driver jobs hiring'), EMPLOYMENT);
  assert.equal(excludedBy('how to become a tow truck driver'), EMPLOYMENT);
  assert.equal(excludedBy('how much do tow truck drivers make'), EMPLOYMENT);
  assert.equal(excludedBy('private property towing laws in texas'), LEGAL);
  assert.equal(excludedBy('towing company license requirements'), LEGAL);
  assert.equal(excludedBy('towing company liability for damage'), LEGAL);
  assert.equal(excludedBy('how to finance a tow truck'), MONEY);
  assert.equal(excludedBy('towing business tax write offs'), MONEY);
  assert.equal(excludedBy('how much do towing companies make'), FIGURES);
  assert.equal(excludedBy('motor club towing rates'), FIGURES);
  assert.equal(excludedBy('towing business profit margin'), FIGURES);
});

test('vendor, brand and agency searches belong elsewhere', () => {
  assert.equal(excludedBy('best towing dispatch software'), COMMERCIAL);
  assert.equal(excludedBy('towing seo company'), COMMERCIAL);
  assert.equal(excludedBy('agero towing sign up'), COMMERCIAL);
  assert.equal(excludedBy('tow trucks for sale'), COMMERCIAL);
  assert.equal(excludedBy('optimizeindex towing', OWN_NAMES), COMMERCIAL);
});

test('pages CLAUDE.md decided against stay decided', () => {
  assert.equal(excludedBy('how to get towing referrals from body shops'), DECIDED);
  assert.equal(excludedBy('ai answering service for towing companies'), DECIDED);
  assert.equal(excludedBy('how to hire tow truck drivers'), DECIDED);
  assert.equal(excludedBy('tow truck insurance cost'), MONEY);
  assert.equal(excludedBy('how to get more roadside assistance calls'), DECIDED);
});

test('anything not about the towing trade is off topic', () => {
  assert.equal(excludedBy('ai seo agency'), OFF_TOPIC);
  assert.equal(excludedBy('how to get more plumbing leads'), OFF_TOPIC);
});

test('manual list: comments and blanks are ignored', () => {
  assert.deepEqual(manualTopics('# a comment\n\nhow to get towing work from dealerships  # mine\n'), ['how to get towing work from dealerships']);
  // The same file checked out on Windows.
  assert.deepEqual(manualTopics('# a comment\r\n\r\n# Example:\r\nhow to get towing work from dealerships\r\n'), ['how to get towing work from dealerships']);
});

const evidence: Evidence = {
  version: 1,
  generatedAt: '2026-12-01T00:00:00Z',
  searchConsole: {
    site: 'sc-domain:optimizeindex.com',
    days: 90,
    queries: [
      { query: 'how to get dealership towing contracts', impressions: 40, clicks: 1, position: 23, page: '/towing-jobs' },
      { query: 'towing seo', impressions: 300, clicks: 9, position: 12, page: '/towing-companies' },
      { query: 'police tow rotation list', impressions: 60, clicks: 2, position: 14, page: '/towing-jobs/police-tow-rotation' },
      { query: 'are paid towing leads worth it', impressions: 25, clicks: 3, position: 4, page: '/towing-jobs/paid-towing-leads' },
      { query: 'towing company website checklist', impressions: 2, clicks: 0, position: 40, page: '/towing-companies' },
    ],
    rows: [
      { query: 'how to get dealership towing contracts', page: '/towing-jobs', impressions: 40, clicks: 1, position: 23 },
      { query: 'towing seo', page: '/towing-companies', impressions: 300, clicks: 9, position: 12 },
      { query: 'police tow rotation list', page: '/towing-jobs/police-tow-rotation', impressions: 60, clicks: 2, position: 14 },
      { query: 'are paid towing leads worth it', page: '/towing-jobs/paid-towing-leads', impressions: 25, clicks: 3, position: 4 },
      { query: 'towing company website checklist', page: '/towing-companies', impressions: 2, clicks: 0, position: 40 },
    ],
  },
  suggestions: [
    { suggestion: 'how to get towing contracts with insurance companies', seeds: ['how to get towing', 'towing contracts'] },
    { suggestion: 'how to get towing clients fast', seeds: ['how to get towing'] },
    { suggestion: 'how to get towing work from car auctions', seeds: ['how to get towing', 'towing accounts'] },
  ],
  competitors: [
    { site: 'a.example', pages: [{ topic: 'towing company slogans', url: 'https://a.example/blog/towing-company-slogans' }] },
    { site: 'b.example', pages: [{ topic: 'towing company slogans', url: 'https://b.example/towing-company-slogans' }] },
  ],
  problems: [],
};

const built = () => applyRules(collect(evidence, ['how to get towing work from dealerships']), pages, OWN_NAMES);
const status = (items: BacklogItem[], q: string) => items.find((i) => i.targetQuery === q)?.status;

test('every item keeps its source and evidence', () => {
  const items = collect(evidence, ['how to get towing work from dealerships']);
  assert.equal(items.find((i) => i.source === 'manual')?.targetQuery, 'how to get towing work from dealerships');
  assert.equal(items.find((i) => i.targetQuery === 'towing seo')?.evidence.searchConsole?.impressions, 300);
  assert.deepEqual(items.find((i) => i.source === 'autocomplete')?.evidence.seeds, ['how to get towing', 'towing contracts']);
  assert.equal(items.find((i) => i.source === 'competitor')?.evidence.competitors?.length, 2);
  for (const i of items) assert.ok(evidenceLine(i).length > 20);
});

test('rules: exclusions, thresholds, covered and refresh candidates', () => {
  const items = built();
  assert.equal(status(items, 'how to get dealership towing contracts'), 'candidate');
  // A query our own page already ranks well for is covered.
  assert.equal(status(items, 'are paid towing leads worth it'), 'covered');
  // A query whose dedicated page ranks poorly is a refresh candidate, not a new page.
  const rotation = items.find((i) => i.targetQuery === 'police tow rotation list')!;
  assert.equal(rotation.status, 'update-candidate');
  assert.equal(rotation.updates, '/towing-jobs/police-tow-rotation');
  assert.equal(status(items, 'towing company website checklist'), 'below-threshold');
  assert.equal(status(items, 'how to get towing clients fast'), 'below-threshold');
  assert.equal(status(items, 'how to get towing contracts with insurance companies'), 'excluded');
  assert.equal(status(items, 'towing company slogans'), 'candidate');
});

test('candidates are tried by source, then by strength of evidence', () => {
  assert.deepEqual(
    ranked(built()).map((i) => i.source),
    ['manual', 'search-console', 'search-console', 'autocomplete', 'competitor'],
  );
});

test('Search Console verdict by URL', () => {
  const verdict = (position: number, page = '/towing-jobs/police-tow-rotation') => searchConsoleVerdict('police tow rotation list', [{ page, impressions: 50, position }], pages).status;
  assert.equal(verdict(CONFIG.topics.topPositionCovered), 'covered');
  assert.equal(verdict(CONFIG.topics.topPositionCovered + 1), 'update-candidate');
  assert.equal(verdict(30, '/towing-companies'), 'candidate');
});

test('classification: excluded by intent, and same questions folded into one topic', () => {
  const items = applyClassification(built(), [
    { query: 'how to get towing work from dealerships', intent: 'operator-guide', sameAs: '', angle: 'Who at a dealership buys towing and how to approach them.' },
    { query: 'how to get dealership towing contracts', intent: 'operator-guide', sameAs: 'how to get towing work from dealerships', angle: '' },
    { query: 'towing company slogans', intent: 'commercial', sameAs: '', angle: '' },
  ]);
  const main = items.find((i) => i.targetQuery === 'how to get towing work from dealerships')!;
  assert.deepEqual(main.supportingQueries, ['how to get dealership towing contracts']);
  assert.match(main.angle ?? '', /dealership/);
  assert.equal(status(items, 'how to get dealership towing contracts'), 'duplicate');
  assert.equal(status(items, 'towing company slogans'), 'excluded');
});

test('a rejected topic is never offered again, also as a supporting query', () => {
  const items = applyRejections(built(), [{ targetQuery: 'How to get dealership towing contracts', reason: 'closed by the reviewer' }]);
  assert.equal(status(items, 'how to get dealership towing contracts'), 'rejected');
});

test('after an intent collision: real demand becomes a refresh candidate, the rest is covered', () => {
  const items = built();
  const hit = { path: '/towing-jobs/commercial-towing-accounts', similarity: 82, reason: 'same buyers' };
  const sc = afterCollision(items.find((i) => i.targetQuery === 'how to get dealership towing contracts')!, hit);
  assert.equal(sc.status, 'update-candidate');
  assert.equal(sc.updates, hit.path);
  assert.equal(afterCollision(items.find((i) => i.source === 'competitor')!, hit).status, 'covered');
  assert.equal(afterCollision(items.find((i) => i.source === 'manual')!, { ...hit, path: '(open pull request) X' }).status, 'in-review');
});

test('overlap: decided at the limit, rechecked when close, median of the runs', () => {
  const limit = CONFIG.topics.intentOverlapMax;
  assert.equal(decide([{ path: '/a', similarity: limit, reason: '' }])?.path, '/a');
  assert.equal(decide([{ path: '/a', similarity: limit - 1, reason: '' }]), undefined);
  assert.ok(needsRecheck([{ similarity: limit - CONFIG.topics.intentOverlapRecheckWithin }]));
  assert.ok(!needsRecheck([{ similarity: limit - CONFIG.topics.intentOverlapRecheckWithin - 1 }]));
  const runs = [
    [{ path: '/a', similarity: 72, reason: 'r1' }, { path: '/b', similarity: 10, reason: '' }],
    [{ path: '/a', similarity: 64, reason: 'r2' }, { path: '/b', similarity: 20, reason: '' }],
    [{ path: '/a', similarity: 66, reason: 'r3' }, { path: '/b', similarity: 15, reason: '' }],
  ];
  const [a] = medianScores(runs);
  assert.deepEqual([a.similarity, a.reason, a.runs], [66, 'r3', [72, 64, 66]]);
  assert.equal(decide(medianScores(runs)), undefined);
});

test('overlap: every existing page and every open pull request is in the comparison', () => {
  const prompt = userPrompt({ targetQuery: 'q', supportingQueries: [], angle: undefined }, sitePages(['New page: A waiting guide']));
  for (const p of pages) assert.ok(prompt.includes(`${p.path} |`), p.path);
  assert.ok(prompt.includes('(open pull request) New page: A waiting guide'));
  assert.ok(prompt.includes('sections: '));
});

test('overlap report names the limit and the Search Console check', () => {
  const item = built().find((i) => i.targetQuery === 'how to get dealership towing contracts')!;
  const report = overlapReport({ scores: [{ path: '/towing-jobs/commercial-towing-accounts', similarity: 55, reason: 'related' }] }, item);
  assert.equal(report.limit, CONFIG.topics.intentOverlapMax);
  assert.match(report.searchConsoleCheck, /\/towing-jobs at position 23/);
});

test('caps count pull requests opened inside the window', () => {
  const now = new Date('2026-12-10T06:00:00Z');
  const days = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();
  assert.ok(underCap([days(1), days(3)], 3, now));
  assert.ok(!underCap([days(1), days(3), days(6)], 3, now));
  assert.ok(underCap([days(1), days(3), days(8)], 3, now));
  assert.ok(!underCap([days(2)], 1, now));
});

test('summary lists counts, exclusions and the ranked candidates', () => {
  const text = summary(built());
  assert.ok(text.includes('Candidates, in the order they would be tried (5)'));
  assert.ok(text.includes('Update candidates'));
  for (const x of EXCLUSIONS) assert.ok(text.includes(x), x);
});

test('research helpers: real queries, sitemap topics, per-query totals', () => {
  assert.ok(isRealQuery('how to get towing contracts'));
  assert.ok(!isRealQuery('site:optimizeindex.com towing'));
  assert.equal(topicOf('https://x.example/blog/how-to-get-towing-contracts/'), 'how to get towing contracts');
  assert.deepEqual(topicsFrom(['https://x.example/blog/plumber-seo/', 'https://x.example/blog/towing-company-marketing-ideas/']).map((t) => t.topic), ['towing company marketing ideas']);
  const [q] = byQuery([
    { query: 'q', page: '/a', impressions: 30, clicks: 1, position: 10 },
    { query: 'q', page: '/b', impressions: 10, clicks: 0, position: 30 },
  ]);
  assert.deepEqual([q.impressions, q.clicks, q.position, q.page], [40, 1, 15, '/a']);
});

test('a sitemap is also found through robots.txt', async () => {
  const { sitemapsIn } = await import('../research');
  assert.deepEqual(sitemapsIn('User-agent: *\nDisallow: /admin\nSitemap: https://x.example/sitemap_index.xml\nsitemap: https://x.example/news.xml\n'), ['https://x.example/sitemap_index.xml', 'https://x.example/news.xml']);
  assert.deepEqual(sitemapsIn('User-agent: *\nAllow: /'), []);
});
