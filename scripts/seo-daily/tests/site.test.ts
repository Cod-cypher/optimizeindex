// The page format against the real site: the cluster, the source list, llms.txt and the report.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { fill, guidePath, toTowingJobsChild, withGeneratedGuides, type GeneratedGuide } from '../../../src/content/generatedGuide';
import { SOURCE_REGISTRY } from '../../../src/content/sourceRegistry';
import { HAND_WRITTEN_CLUSTER } from '../../../src/content/towingJobsCluster';
import { CHILD_LINKS } from '../../../src/content/towingJobsCluster/links';
import { ROUTES } from '../../../src/routes';
import { LLMS_FILE, llmsLine, syncLlms } from '../llms';
import { buildReport, type RunReport } from '../report';
import { buildContext, sitePages } from '../site';
import { runChecks } from '../validate';
import { baseGuide } from './fixtures';

const hand = HAND_WRITTEN_CLUSTER.map((c) => c.slug);

test('the verified source list has unique ids and a checked date on every entry', () => {
  assert.ok(SOURCE_REGISTRY.length > 10);
  assert.equal(new Set(SOURCE_REGISTRY.map((s) => s.id)).size, SOURCE_REGISTRY.length);
  for (const s of SOURCE_REGISTRY) {
    assert.match(s.checkedAt, /^\d{4}-\d{2}-\d{2}$/, s.id);
    assert.ok(s.supports.length > 20 && s.citedOn.length > 0, s.id);
  }
});

test('the hand-written link map still points only at guides and sections that exist', () => {
  for (const [slug, map] of Object.entries(CHILD_LINKS)) {
    const guide = HAND_WRITTEN_CLUSTER.find((c) => c.slug === slug);
    assert.ok(guide, `links.ts has an entry for "${slug}", which is not a guide`);
    for (const id of Object.keys(map)) assert.ok(guide.sections.some((s) => s.id === id), `${slug} has no section "${id}"`);
  }
});

test('a generated guide becomes a cluster page with a derived title, filled placeholders and resolved sources', () => {
  const g = baseGuide();
  g.lede += ' It is part of {{service:gmb}} at {{legalName}}.';
  g.sourceIds = [SOURCE_REGISTRY[0].id];
  const child = toTowingJobsChild(g);
  assert.equal(child.title, `${g.h1} | OptimizeIndex`);
  assert.match(child.lede, /Google Business Profile.*Idea Brothers LLC/);
  assert.equal(child.sources?.[0].url, SOURCE_REGISTRY[0].url);
  assert.equal(child.links?.['part-1']?.[0].href, '/towing-jobs');
});

test('an unknown source or placeholder stops the build instead of shipping', () => {
  const g = baseGuide();
  g.sourceIds = ['nobody-checked-this'];
  assert.throws(() => toTowingJobsChild(g), /not in the verified source list/);
  assert.throws(() => fill('See {{stat:no-such-client}}.'), /names nothing/);
});

test('a generated guide joins the cluster; one with a hand-written slug replaces that guide in place', () => {
  const fresh = baseGuide();
  const refresh: GeneratedGuide = { ...baseGuide(), slug: hand[2], h1: HAND_WRITTEN_CLUSTER[2].h1, refresh: { date: '2026-12-01', queries: [] } };
  const cluster = withGeneratedGuides(HAND_WRITTEN_CLUSTER, [fresh, refresh]);
  assert.equal(cluster.length, HAND_WRITTEN_CLUSTER.length + 1);
  assert.equal(cluster[2].slug, hand[2]);
  assert.equal(cluster[2].generated, true);
  // A refresh adds to the sources a person verified; it cannot drop them.
  assert.ok((cluster[2].sources ?? []).length >= (HAND_WRITTEN_CLUSTER[2].sources ?? []).length);
  assert.equal(cluster.at(-1)?.slug, fresh.slug);
});

test('an inbound link is rendered on the older guide and disappears with the new one', () => {
  const g = baseGuide();
  const target = HAND_WRITTEN_CLUSTER[0];
  g.inboundLinks = [{ from: guidePath(target.slug), sectionId: target.sections[0].id, lead: 'A plain way to keep those records is in', anchor: 'our guide to a towing call log' }];
  const withIt = withGeneratedGuides(HAND_WRITTEN_CLUSTER, [g]);
  assert.equal(withIt[0].links?.[target.sections[0].id]?.[0].href, guidePath(g.slug));
  assert.equal(withGeneratedGuides(HAND_WRITTEN_CLUSTER, [])[0].links, undefined);
});

test('the real site gives the checks a usable context', () => {
  const ctx = buildContext();
  assert.ok(ctx.isLinkablePath('/towing-jobs') && !ctx.isLinkablePath('/towing-onboarding') && !ctx.isLinkablePath('/nope'));
  assert.ok(ctx.towingPages.length >= 10 && ctx.towingPages.every((p) => p.text.length > 500));
  assert.ok(ctx.linkSources.length >= hand.length);
  assert.ok(ctx.factsText.includes('15-day money-back guarantee'));
  // The base guide links only to real pages, so it passes against the real site too.
  assert.deepEqual(runChecks(baseGuide(), ctx).filter((c) => !c.pass).map((c) => `${c.id}: ${c.problems[0]}`), []);
});

test('every indexable route is a page the topic stage can see', () => {
  const pages = sitePages(['A waiting page']);
  for (const r of ROUTES.filter((x) => !x.noindex)) assert.ok(pages.some((p) => p.path === r.path), r.path);
  assert.equal(pages.at(-1)?.kind, 'open pull request');
});

test('llms.txt: one bullet per generated guide, added after the last guide bullet, idempotent, removed with the guide', () => {
  // Start from the file without any generated-guide bullets, so the test holds
  // whether or not a generated guide has been published.
  const text = syncLlms(readFileSync(LLMS_FILE, 'utf8'), [], hand);
  const g = baseGuide();
  assert.equal(syncLlms(text, [], hand), text);
  const once = syncLlms(text, [g], hand);
  assert.ok(once.includes(llmsLine(g)));
  assert.equal(once.split(/\r?\n/).length, text.split(/\r?\n/).length + 1);
  assert.equal(syncLlms(once, [g], hand), once);
  assert.equal(syncLlms(once, [], hand), text);
  assert.equal(syncLlms(once, [{ ...g, noindex: true }], hand), text);
  // A refresh of a hand-written guide leaves that guide's hand-written bullet alone.
  assert.equal(syncLlms(text, [{ ...g, slug: hand[0] }], hand), text);
});

const report = (): RunReport => ({
  kind: 'new page',
  page: { url: 'https://optimizeindex.com/towing-jobs/towing-call-log', title: 'T | OptimizeIndex', description: 'D', model: 'm', evaluatorModel: 'e' },
  topic: { notRun: 'given by hand' },
  overlap: { notRun: 'given by hand' },
  checks: runChecks(baseGuide(), buildContext()),
  quality: { notRun: 'the evaluator is not built yet' },
  claims: { notRun: 'the evaluator is not built yet' },
  facts: { services: [], stats: [], sources: [], figures: [] },
  links: { out: [], inbound: [] },
  refresh: { notRun: 'this is a new page' },
});

test('report: a stage that did not run is printed as "Not run", never omitted', () => {
  const text = buildReport(report());
  for (const heading of ['## 1. Topic', '## 2. Overlap', '## 3. Results-page (SERP) validation', '## 4. Structural checks', '## 5. Quality scorecard', '## 6. Claims to verify', '## 7. Our own facts and sources', '## 8. Links', '## 9. Refresh']) {
    assert.ok(text.includes(heading), heading);
  }
  assert.equal((text.match(/\*\*Not run\.\*\*/g) ?? []).length, 6);
  assert.ok(text.includes('the evaluator is not built yet'));
});

test('report: a missing part throws, so no pull request is opened', () => {
  const broken = report() as Partial<RunReport>;
  delete broken.quality;
  assert.throws(() => buildReport(broken as RunReport), /"quality" is missing/);
  assert.throws(() => buildReport({ ...report(), checks: [] }), /"checks" is empty/);
});

test('report: a failed check is shown as FAIL in the table', () => {
  const g = baseGuide();
  g.sourceIds = ['nope'];
  const text = buildReport({ ...report(), checks: runChecks(g, buildContext()) });
  assert.match(text, /\*\*1 of \d+ failed\.\*\*/);
  assert.match(text, /\| Sources \|.*\*\*FAIL\*\* \|/);
});

test('the banned-claims list does not catch the hand-written pages, which say these things only to deny them', async () => {
  const { bannedClaimHits } = await import('../validate');
  const { businessFactsText } = await import('../facts');
  for (const p of sitePages().filter((x) => x.text)) {
    assert.deepEqual(bannedClaimHits([p.text], businessFactsText), [], p.path);
  }
});
