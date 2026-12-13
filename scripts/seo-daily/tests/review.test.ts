// Refresh selection, the performance review and closed pull requests, without a model or the network.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { guidePath, type GeneratedGuide } from '../../../src/content/generatedGuide';
import { HAND_WRITTEN_CLUSTER } from '../../../src/content/towingJobsCluster';
import { CONFIG } from '../config';
import { declinedFrom, mergeDeclined, type ClosedPullRequest } from '../declined';
import { asWriterAnswer, collectCandidates, notDue, refreshTask, type RefreshCandidate } from '../refresh';
import { buildReport, type RunReport } from '../report';
import type { PerformanceRow } from '../research';
import { buildReviewReport, changesFor, lastReview, metricsFor, pauseReasons, proposalBody, proposalsFor, reviewDue, totals } from '../review';
import { buildContext } from '../site';
import type { BacklogItem } from '../topics';
import { runChecks } from '../validate';
import { GuideSchema } from '../writer';
import { baseGuide } from './fixtures';

const C = CONFIG.review;
const now = new Date('2026-12-10T06:00:00Z');
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();

// ---- Closed pull requests --------------------------------------------------

const newPageBody = buildReport({
  kind: 'new page',
  page: { url: 'https://optimizeindex.com/towing-jobs/towing-call-log', title: 'T', description: 'D', model: 'm', evaluatorModel: 'e' },
  topic: { targetQuery: 'towing call log', supportingQueries: [], source: 'manual list', evidence: 'none', exclusionsTested: ['x'] },
  overlap: { notRun: 'n' },
  checks: runChecks(baseGuide(), buildContext()),
  quality: { notRun: 'n' },
  claims: { notRun: 'n' },
  facts: { notRun: 'n' },
  links: { notRun: 'n' },
  refresh: { notRun: 'n' },
} satisfies RunReport);

const pr = (over: Partial<ClosedPullRequest>): ClosedPullRequest => ({ number: 1, title: 'New page: How to Keep a Towing Call Log', body: newPageBody, mergedAt: null, closedAt: '2026-12-01T10:00:00Z', labels: [{ name: 'new-page' }], ...over });

test('a new page closed without merging is a rejected topic, read from the report itself', () => {
  const d = declinedFrom([pr({})]);
  assert.deepEqual(d.topics, [{ targetQuery: 'towing call log', title: 'How to Keep a Towing Call Log', pr: 1, date: '2026-12-01' }]);
});

test('a merged pull request, or one that is not the pipeline\'s, is not a rejection', () => {
  assert.deepEqual(declinedFrom([pr({ mergedAt: '2026-12-01T10:00:00Z' }), pr({ labels: [{ name: 'bug' }] })]), { topics: [], refreshes: [] });
});

test('a closed refresh is recorded against its page, from the address in the report', () => {
  const body = newPageBody.replace('/towing-jobs/towing-call-log', '/towing-jobs/paid-towing-leads');
  const d = declinedFrom([pr({ number: 7, title: 'Refresh: Are Paid Towing Leads Worth Buying?', body, labels: [{ name: 'refresh' }] })]);
  assert.deepEqual(d.refreshes, [{ path: '/towing-jobs/paid-towing-leads', title: 'Refresh: Are Paid Towing Leads Worth Buying?', pr: 7, date: '2026-12-01' }]);
});

test('rejections accumulate and are never recorded twice', () => {
  const once = mergeDeclined({ topics: [], refreshes: [] }, declinedFrom([pr({})]));
  const twice = mergeDeclined(once, declinedFrom([pr({}), pr({ number: 2, title: 'New page: Another' })]));
  assert.deepEqual(twice.topics.map((t) => t.pr), [1, 2]);
});

// ---- Refresh ---------------------------------------------------------------

const leads = '/towing-jobs/paid-towing-leads';
const guides = HAND_WRITTEN_CLUSTER.map((c) => ({ path: guidePath(c.slug), h1: c.h1 }));
const state = (over: Partial<Parameters<typeof notDue>[1]> = {}) => ({ log: [], declined: [], openTitles: [], guides, ...over });

test('refresh candidates: your list first, then by recorded demand, one entry per guide', () => {
  const item = (q: string, page: string, impressions: number): BacklogItem => ({
    targetQuery: q,
    supportingQueries: [],
    source: 'search-console',
    evidence: { searchConsole: { days: 90, impressions, clicks: 0, position: 14, urls: [] } },
    status: 'update-candidate',
    updates: page,
    reason: 'ranks at 14',
  });
  const fromReview: RefreshCandidate[] = [{ path: leads, queries: ['x'], why: 'review', impressions: 500, origin: 'performance review' }];
  const list = collectCandidates(
    [{ path: '/towing-jobs/motor-club-towing', queries: ['motor club towing worth it'], why: 'mine' }],
    [item('buy towing leads', leads, 30), item('towing leads worth it', leads, 20), item('police rotation', '/towing-jobs/police-tow-rotation', 40)],
    fromReview,
  );
  assert.deepEqual(list.map((c) => [c.path, c.origin]), [
    ['/towing-jobs/motor-club-towing', 'manual list'],
    [leads, 'performance review'],
    ['/towing-jobs/police-tow-rotation', 'backlog'],
  ]);
});

test('refresh cooldown: not again for cooldownDays after a refresh, or after one the reviewer closed', () => {
  const R = CONFIG.refresh;
  assert.equal(notDue({ path: leads }, state(), now), undefined);
  assert.match(notDue({ path: leads }, state({ log: [{ path: leads, date: daysAgo(R.cooldownDays - 1).slice(0, 10), outcome: 'opened' }] }), now) ?? '', /refreshed on/);
  assert.equal(notDue({ path: leads }, state({ log: [{ path: leads, date: daysAgo(R.cooldownDays + 1).slice(0, 10), outcome: 'opened' }] }), now), undefined);
  assert.match(notDue({ path: leads }, state({ declined: [{ path: leads, date: daysAgo(10).slice(0, 10) }] }), now) ?? '', /closed by the reviewer/);
  assert.equal(notDue({ path: leads }, state({ declined: [{ path: leads, date: daysAgo(R.cooldownDays + 1).slice(0, 10) }] }), now), undefined);
});

test('refresh: a failed attempt waits retryAfterDays; an open one blocks; only guides qualify', () => {
  const R = CONFIG.refresh;
  assert.match(notDue({ path: leads }, state({ log: [{ path: leads, date: daysAgo(R.retryAfterDays - 1).slice(0, 10), outcome: 'failed' }] }), now) ?? '', /failed the quality gate/);
  assert.equal(notDue({ path: leads }, state({ log: [{ path: leads, date: daysAgo(R.retryAfterDays + 1).slice(0, 10), outcome: 'failed' }] }), now), undefined);
  assert.match(notDue({ path: leads }, state({ openTitles: ['Refresh: Are Paid Towing Leads Worth Buying?'] }), now) ?? '', /already waiting/);
  assert.match(notDue({ path: '/services' }, state(), now) ?? '', /not a guide/);
});

test('refresh: the current page is handed to the writer in the writer\'s own shape, with its verified sources', () => {
  const child = HAND_WRITTEN_CLUSTER.find((c) => c.slug === 'paid-towing-leads')!;
  const answer = GuideSchema.parse(asWriterAnswer(child));
  assert.equal(answer.sections.length, child.sections.length);
  assert.equal(answer.sourceIds.length, child.sources?.length);
  const ctx = buildContext('paid-towing-leads');
  const task = refreshTask(answer, { path: leads, queries: ['towing leads worth it'], why: 'w', impressions: 0, origin: 'manual list' }, ctx.refreshOf!.keepSectionIds, true);
  assert.ok(task.includes('must stay exactly "Are Paid Towing Leads Worth Buying?"'));
  for (const id of ctx.refreshOf!.keepSectionIds) assert.ok(task.includes(id), id);
  assert.ok(ctx.refreshOf!.keepSectionIds.includes('not-a-lead-seller'));
});

test('refresh: a version that keeps the heading, date, linked sections and links passes; hand-written links count', () => {
  const child = HAND_WRITTEN_CLUSTER.find((c) => c.slug === 'paid-towing-leads')!;
  const answer = asWriterAnswer(child);
  const g: GeneratedGuide = {
    ...baseGuide(),
    slug: child.slug,
    h1: child.h1,
    description: child.description,
    published: child.published,
    sections: answer.sections,
    faqs: answer.faqs,
    lede: child.lede,
    sourceIds: answer.sourceIds,
  };
  const failed = runChecks(g, buildContext(child.slug)).filter((k) => !k.pass).map((k) => k.id);
  // The page is compared with every other page, not with itself, and its two hand-written links count.
  assert.deepEqual(failed, []);
  const dropped = { ...g, sections: g.sections.filter((s) => s.id !== 'not-a-lead-seller') };
  assert.ok(runChecks(dropped, buildContext(child.slug)).some((k) => k.id === 'kept-sections' && !k.pass));
});

// ---- Performance review ----------------------------------------------------

const guide = (slug: string, ageDays: number, over: Partial<GeneratedGuide> = {}) => ({ slug, h1: `Guide ${slug}`, targetQuery: slug.replace(/-/g, ' '), published: daysAgo(ageDays), noindex: false, ...over });
const rowFor = (slug: string, query: string, impressions: number, clicks: number, position: number): PerformanceRow => ({ query, page: slug.startsWith('/') ? slug : `/towing-jobs/${slug}`, impressions, clicks, position });
const others = [
  { path: '/towing-jobs/commercial-towing-accounts', title: 'How to Get Commercial Towing Accounts | OptimizeIndex', h1: 'How to Get Commercial Towing Accounts' },
  { path: '/towing-jobs', title: 'How to Get More Towing Jobs | OptimizeIndex', h1: 'How to Get More Towing Jobs' },
];

test('totals: impressions, clicks, weighted position and click-through rate', () => {
  const t = totals([rowFor('a', 'q1', 30, 3, 10), rowFor('a', 'q2', 10, 0, 30)]);
  assert.deepEqual([t.impressions, t.clicks, t.position, t.ctr], [40, 3, 15, 0.075]);
  assert.deepEqual(totals([]), { impressions: 0, clicks: 0, position: 0, ctr: 0 });
});

test('an old guide with almost no impressions: merged into a close page, otherwise noindex', () => {
  const m = metricsFor([guide('commercial-accounts-for-towing', C.oldAfterDays + 1, { h1: 'Commercial Towing Accounts for Dealers' }), guide('winch-out-call-log', C.oldAfterDays + 1)], [], [], now);
  const [a, b] = proposalsFor(m, [], others);
  assert.equal(a.kind, 'merge');
  assert.equal(a.kind === 'merge' && a.into, '/towing-jobs/commercial-towing-accounts');
  assert.equal(b.kind, 'noindex');
  // A young guide with no impressions is left alone.
  assert.deepEqual(proposalsFor(metricsFor([guide('young', C.oldAfterDays - 1)], [], [], now), [], others), []);
});

test('a refreshed hand-written guide is never merged away', () => {
  const m = metricsFor([guide('commercial-towing-accounts-x', C.oldAfterDays + 1, { h1: 'Commercial Towing Accounts' })], [], [], now);
  assert.equal(proposalsFor(m, [], others, () => false)[0].kind, 'noindex');
});

test('two of our pages shown for the same query: the weaker generated one is merged into the stronger', () => {
  const rows = [rowFor('dealer-accounts', 'dealership towing accounts', C.sameQueryMinImpressions, 0, 18), rowFor('/towing-jobs/commercial-towing-accounts', 'dealership towing accounts', C.sameQueryMinImpressions * 4, 2, 9)];
  const [p] = proposalsFor(metricsFor([guide('dealer-accounts', 40)], rows, rows, now), rows, others);
  assert.equal(p.kind, 'merge');
  assert.match(p.reason, /both pages are shown for "dealership towing accounts"/);
});

test('positions it can improve from become a refresh; seen but not clicked becomes a new title', () => {
  const mid = [rowFor('a', 'q', C.refreshMinImpressions, 0, C.refreshPositionMin)];
  assert.equal(proposalsFor(metricsFor([guide('a', 40)], mid, mid, now), mid, others)[0].kind, 'refresh');
  const seen = [rowFor('b', 'q', C.lowCtrMinImpressions, 0, C.lowCtrMaxPosition - 5)];
  assert.equal(proposalsFor(metricsFor([guide('b', 40)], seen, seen, now), seen, others)[0].kind, 'retitle');
  const fine = [rowFor('c', 'q', C.lowCtrMinImpressions, 20, 3)];
  assert.deepEqual(proposalsFor(metricsFor([guide('c', 40)], fine, fine, now), fine, others), []);
});

test('pause: most recent guides unseen, or a guide still not indexed', () => {
  const recent = [guide('a', C.pauseMinAgeDays + 1), guide('b', C.pauseMinAgeDays + 1), guide('c', C.pauseMinAgeDays + 1)];
  const seenOne = [rowFor('a', 'q', 5, 0, 30)];
  assert.match(pauseReasons(metricsFor(recent, seenOne, seenOne, now))[0], /2 of the 3 guides/);
  const seenTwo = [...seenOne, rowFor('b', 'q', 5, 0, 30)];
  assert.deepEqual(pauseReasons(metricsFor(recent, seenTwo, seenTwo, now)), []);
  // Guides too young to judge do not count.
  assert.deepEqual(pauseReasons(metricsFor([guide('a', C.pauseMinAgeDays - 1)], [], [], now)), []);
  const index = { '/towing-jobs/a': { verdict: 'NEUTRAL', coverage: 'Crawled - currently not indexed' } };
  assert.match(pauseReasons(metricsFor([guide('a', C.unindexedAfterDays)], seenOne, seenOne, now, index))[0], /not indexed after/);
});

test('a merge deletes the file, adds a redirect and repoints links from other generated guides', () => {
  const a = { ...baseGuide(), slug: 'a' };
  const b = { ...baseGuide(), slug: 'b', sections: baseGuide().sections.map((s, i) => (i === 0 ? { ...s, links: [{ lead: 'The log itself is described in', anchor: 'the first guide', href: '/towing-jobs/a' }] } : s)) };
  const changes = changesFor({ kind: 'merge', path: '/towing-jobs/a', into: '/towing-jobs', reason: 'r' }, [a, b], { '/old': '/towing-jobs/a' }, 'NOW');
  assert.deepEqual(changes.remove, ['a']);
  assert.deepEqual(changes.redirects, { '/old': '/towing-jobs', '/towing-jobs/a': '/towing-jobs' });
  assert.deepEqual(changes.write.map((g) => g.slug), ['b']);
  assert.equal(changes.write[0].sections[0].links[0].href, '/towing-jobs');
});

test('a noindex keeps the file and marks it; nothing else changes', () => {
  const changes = changesFor({ kind: 'noindex', path: '/towing-jobs/towing-call-log', reason: 'r' }, [baseGuide()], {}, '2026-12-10T06:00:00+00:00');
  assert.equal(changes.write[0].noindex, true);
  assert.deepEqual([changes.remove, changes.redirects], [[], {}]);
});

test('the review report and a proposal body are fixed-layout and say what is not checked', () => {
  const rows = [rowFor('a', 'q', 40, 1, 12)];
  const m = metricsFor([guide('a', 40)], rows, rows, now);
  const proposals = proposalsFor(m, rows, others);
  const report = buildReviewReport('2026-12-10', m, proposals, ['reason to pause'], []);
  assert.ok(report.includes('| `/towing-jobs/a` | 40 | 40 / 40 | 1 / 1 | 12 | not checked |'));
  assert.ok(report.includes('**Pause proposed.**'));
  const body = proposalBody({ kind: 'noindex', path: '/towing-jobs/a', reason: 'r' }, m[0], ['It gets a noindex tag.']);
  assert.ok(body.includes('| Page | https://optimizeindex.com/towing-jobs/a |'));
  assert.ok(body.includes('## Not checked'));
});

test('the review runs when the last one is everyDays old', () => {
  assert.equal(lastReview(['review-2026-11-01.md', 'review-2026-12-03.md', 'README.md']), '2026-12-03');
  assert.ok(reviewDue(undefined, now));
  assert.ok(reviewDue('2026-12-03', now));
  assert.ok(!reviewDue('2026-12-04', now));
});
