// The backlog's rules, without a model or the network.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CONFIG } from '../config';
import { OWN_NAMES } from '../facts';
import { decide, medianScores, needsRecheck, overlapReport, userPrompt } from '../overlap';
import { byQuery, chatQuestion, chatQuestionsFrom, forumTopic, isRealQuery, redditThreads, topicOf, topicsFrom, xenforoThreads, type Evidence } from '../research';
import { missingSources, staleSources, stateCoverage, wantedSources, worklist } from '../sources';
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

// ---- Sources added 2026-12-16: operator forums and the chat assistant --------

test('a forum thread title becomes a topic that names the trade', () => {
  assert.equal(forumTopic('How do I get more towing calls?'), 'how do i get more towing calls');
  // Found by searching the forum for the trade, but the title does not say so.
  assert.equal(forumTopic('Live Video GBP verification'), 'live video gbp verification for a towing company');
  assert.equal(forumTopic('Help!'), undefined);
  assert.equal(forumTopic(`${'a very long thread title '.repeat(6)}about towing`), undefined);
});

test('XenForo search results: one thread per address, with its replies', () => {
  const row = (href: string, title: string, minor: string) => `<h3 class="contentRow-title">\n<a href="${href}">${title}</a>\n</h3><ul><li>${minor}</li></ul>`;
  const html = [
    row('/threads/locksmith-and-the-towing-business.53620/', 'Locksmith and the <em class="textHighlight">Towing</em> Business', 'Thread</li><li>Replies: 22'),
    row('/threads/locksmith-and-the-towing-business.53620/post-1', 'Locksmith and the <em class="textHighlight">Towing</em> Business', 'Post'),
    row('/threads/reviews-missing.1/', 'Google listing with 482 reviews missing &amp; no reply', 'Thread</li><li>Replies: 1,204'),
    row('/members/someone.9/', 'A member, not a thread', ''),
  ].join('\n');
  const threads = xenforoThreads(html, 'forum.example');
  assert.deepEqual(
    threads.map((t) => [t.url, t.replies]),
    [
      ['https://forum.example/threads/locksmith-and-the-towing-business.53620/', 22],
      ['https://forum.example/threads/reviews-missing.1/', 1204],
    ],
  );
  assert.equal(threads[0].title, 'Locksmith and the Towing Business');
  assert.equal(threads[1].topic, 'google listing with 482 reviews missing & no reply for a towing company');
});

test('Reddit results: a post is kept when its title or its community names the trade', () => {
  const post = (title: string, subreddit: string, num_comments: number) => ({ data: { title, subreddit, num_comments, permalink: `/r/${subreddit}/comments/x/` } });
  const threads = redditThreads({ data: { children: [post('How do you win dealership accounts?', 'Towing', 14), post('Best pizza in town', 'food', 90), post('Starting a tow truck business', 'smallbusiness', 7)] } });
  assert.deepEqual(
    threads.map((t) => [t.topic, t.replies]),
    [
      ['how do you win dealership accounts for a towing company', 14],
      ['starting a tow truck business', 7],
    ],
  );
  assert.deepEqual(redditThreads(undefined), []);
});

test('a chat message is kept only as a short trade question with nothing personal in it', () => {
  assert.equal(chatQuestion('How do I get more towing calls from Google?'), 'how do i get more towing calls from google');
  for (const dropped of [
    'I need a tow truck right now', // not a question
    'how do i get more calls', // does not name the trade
    'can you call me about towing seo at 555 0100 2000', // a number
    'what does towing seo cost? email me bob@example.com', // an address
    "how can you help, i'm Dana from Acme Towing", // an introduction
    `how do i ${'really '.repeat(20)}get more towing calls`, // too long to be one question
  ]) {
    assert.equal(chatQuestion(dropped), undefined, dropped);
  }
  assert.deepEqual(
    chatQuestionsFrom([
      { content: 'How do I get more towing calls?', conversationId: 'a' },
      { content: 'how do i get more towing calls', conversationId: 'b' },
      { content: 'how do i get more towing calls?', conversationId: 'b' },
      { content: 'hello', conversationId: 'c' },
    ]),
    [{ question: 'how do i get more towing calls', conversations: 2 }],
  );
});

const extraEvidence: Evidence = {
  ...evidence,
  chat: { days: 180, questions: [{ question: 'how to get towing work from car auctions', conversations: 2 }] },
  forums: [
    {
      site: 'forum.example',
      threads: [
        { topic: 'towing company wrap ideas', title: 'Towing company wrap ideas', url: 'https://forum.example/threads/a.1/', replies: 2 },
        { topic: 'towing company uniforms', title: 'Towing company uniforms', url: 'https://forum.example/threads/b.2/', replies: 9 },
      ],
    },
    { site: 'other.example', threads: [{ topic: 'towing company wrap ideas', title: 'Towing company wrap ideas', url: 'https://other.example/threads/c.3/', replies: 1 }] },
  ],
};

test('chat and forum topics: their evidence, their thresholds and their place in the order', () => {
  const items = applyRules(collect(extraEvidence, []), pages, OWN_NAMES);
  // Asked in chat and also suggested by autocomplete: recorded once, as the chat question.
  const asked = items.filter((i) => i.targetQuery === 'how to get towing work from car auctions');
  assert.deepEqual(asked.map((i) => i.source), ['chat']);
  assert.match(evidenceLine(asked[0]), /2 conversation\(s\) over the last 180 days/);
  // The same title on two forums is one item; its replies are added together.
  const wraps = items.find((i) => i.targetQuery === 'towing company wrap ideas')!;
  assert.equal(wraps.evidence.threads?.length, 2);
  assert.equal(wraps.status, CONFIG.topics.minForumReplies <= 3 ? 'candidate' : 'below-threshold');
  assert.match(evidenceLine(wraps), /not a search/);
  // Forum topics are tried after everything else.
  const order = ranked(items).map((i) => i.source);
  assert.equal(order[order.length - 1], 'forum');
  assert.ok(order.indexOf('chat') < order.indexOf('competitor'));
  assert.match(summary(items), /operator forum/);
});

test('evidence collected before these sources existed still builds a backlog', () => {
  assert.equal(collect(evidence, []).some((i) => i.source === 'chat' || i.source === 'forum'), false);
});

test('the reading list: stale sources, documents still missing, coverage by state', () => {
  const source = (label: string, url: string, checkedAt: string, citedOn: string[] = []) => ({ id: label, label, url, supports: '', checkedAt, citedOn });
  const sources = [source('Agero: service providers', 'https://www.agero.com/x', '2026-01-10'), source('Florida Statutes 715.07', 'https://www.flsenate.gov/x', '2026-11-30', ['/towing-companies/florida'])];
  assert.deepEqual(staleSources(sources, 180, new Date('2026-12-16T00:00:00Z')).map((s) => s.label), ['Agero: service providers']);
  const wanted = [
    { what: 'Agero provider page', why: '', match: ['agero'] },
    { what: 'FMCSA rules', why: '', match: ['fmcsa'] },
  ];
  assert.deepEqual(missingSources(wanted, sources).map((w) => w.what), ['FMCSA rules']);
  assert.deepEqual(stateCoverage([{ slug: 'florida', state: 'Florida' }, { slug: 'georgia', state: 'Georgia' }], sources, [{ state: 'Georgia' }, { state: 'Georgia' }]), [
    { state: 'Florida', sources: 1, gaps: 0 },
    { state: 'Georgia', sources: 0, gaps: 2 },
  ]);
  // No entry carries an address, and the real list reads without error.
  for (const w of wantedSources()) assert.doesNotMatch(`${w.what} ${w.why}`, /https?:|www\./);
  assert.match(worklist(), /Rules nobody could confirm/);
});
