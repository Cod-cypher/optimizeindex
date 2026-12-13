import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { GeneratedGuide } from '../../../src/content/generatedGuide';
import { bannedClaimHits, runChecks, type ValidationContext } from '../validate';
import { baseContext, baseGuide } from './fixtures';

const failed = (g: GeneratedGuide, ctx: ValidationContext = baseContext()) => runChecks(g, ctx).filter((c) => !c.pass).map((c) => c.id);
const change = (edit: (g: GeneratedGuide) => void) => {
  const g = baseGuide();
  edit(g);
  return g;
};

test('the base guide passes every check', () => {
  const results = runChecks(baseGuide(), baseContext());
  assert.deepEqual(results.filter((c) => !c.pass).map((c) => `${c.id}: ${c.problems.join(' | ')}`), []);
});

test('every check reports what it measured and its limit', () => {
  for (const c of runChecks(baseGuide(), baseContext())) {
    assert.ok(c.measured && c.limit && c.name, `${c.id} has an empty column`);
  }
});

test('slug: format and collisions', () => {
  assert.ok(failed(change((g) => (g.slug = 'Towing_Call_Log'))).includes('slug'));
  assert.ok(failed(change((g) => (g.slug = 'paid-towing-leads'))).includes('slug'));
});

test('title: length is measured on the h1 plus the brand', () => {
  assert.ok(failed(change((g) => (g.h1 = 'Call Logs'))).includes('title'));
  assert.ok(failed(change((g) => (g.h1 = 'How to Keep a Towing Call Log That Every Shift Fills In'))).includes('title'));
});

test('title: the h1 may not name SEO or marketing, or carry the brand', () => {
  assert.ok(failed(change((g) => (g.h1 = 'Towing SEO Call Log for Operators'))).includes('title'));
  assert.ok(failed(change((g) => (g.h1 = 'Towing Marketing Call Log Basics'))).includes('title'));
  assert.ok(failed(change((g) => (g.h1 = 'Towing Call Log | OptimizeIndex'))).includes('title'));
});

test('title and description must be unique across the site', () => {
  assert.ok(failed(change((g) => (g.h1 = 'How to Get More Towing Jobs'))).includes('title-unique'));
  const ctx = baseContext();
  ctx.existing.push({ path: '/x', title: 'X | OptimizeIndex', description: baseGuide().description });
  assert.ok(failed(baseGuide(), ctx).includes('description-unique'));
});

test('description length', () => {
  assert.ok(failed(change((g) => (g.description = 'Too short.'))).includes('description-length'));
});

test('word count range', () => {
  assert.ok(failed(change((g) => g.sections.forEach((s) => (s.detail = s.detail.slice(0, 1))))).includes('word-count'));
});

test('sections: count, ids, answer length', () => {
  assert.ok(failed(change((g) => (g.sections = g.sections.slice(0, 2)))).includes('sections'));
  assert.ok(failed(change((g) => (g.sections[1].id = g.sections[0].id))).includes('sections'));
  assert.ok(failed(change((g) => (g.sections[0].answer = 'Write it down.'))).includes('sections'));
});

test('faqs: limits and no repeat of a section heading', () => {
  assert.ok(failed(change((g) => (g.faqs = g.faqs.slice(0, 1)))).includes('faqs'));
  assert.ok(failed(change((g) => (g.faqs[0].question = g.sections[0].question))).includes('faqs'));
});

test('plain text: markdown, HTML and web addresses are rejected', () => {
  assert.ok(failed(change((g) => (g.sections[0].detail[0] += ' See [the pillar](/towing-jobs).'))).includes('plain-text'));
  assert.ok(failed(change((g) => (g.lede += ' <b>Important.</b>'))).includes('plain-text'));
  assert.ok(failed(change((g) => (g.faqs[0].answer += ' Read more at towacademy.com.'))).includes('plain-text'));
  assert.ok(failed(change((g) => (g.sections[0].answer = `**Label.** ${g.sections[0].answer}`))).includes('plain-text'));
});

test('plain text: bold is allowed in a detail paragraph', () => {
  assert.ok(!failed(change((g) => (g.sections[0].detail[0] = `**The caller.** ${g.sections[0].detail[0]}`))).includes('plain-text'));
});

test('internal links must resolve to real pages', () => {
  assert.ok(failed(change((g) => (g.sections[0].links[0].href = '/towing-jobs/no-such-guide'))).includes('internal-links'));
  assert.ok(failed(change((g) => (g.sections[0].links[0].href = '/towing-jobs#measurement'))).includes('internal-links'));
  assert.ok(failed(change((g) => (g.sections[0].links[0].href = 'https://example.com/'))).includes('internal-links'));
  assert.ok(failed(change((g) => (g.sections[1].links = []))).includes('internal-links'));
});

test('inbound links: real guide, real section, one per guide, capped per guide', () => {
  const link = { from: '/towing-jobs/more-direct-towing-calls', sectionId: 'what-to-count', lead: 'A plain way to keep the records this section asks for is in', anchor: 'our guide to keeping a towing call log' };
  assert.ok(!failed(change((g) => (g.inboundLinks = [link]))).includes('inbound-links'));
  assert.ok(failed(change((g) => (g.inboundLinks = [{ ...link, sectionId: 'nope' }]))).includes('inbound-links'));
  assert.ok(failed(change((g) => (g.inboundLinks = [{ ...link, from: '/services' }]))).includes('inbound-links'));
  assert.ok(failed(change((g) => (g.inboundLinks = [link, link]))).includes('inbound-links'));
  assert.ok(failed(change((g) => (g.inboundLinks = [{ ...link, from: '/towing-jobs/paid-towing-leads', sectionId: 'vetting' }]))).includes('inbound-links'));
});

test('similarity: text lifted from a towing page fails', () => {
  const ctx = baseContext();
  ctx.towingPages = [{ path: '/towing-jobs', text: baseGuide().sections.flatMap((s) => [s.answer, ...s.detail]).join('\n') }];
  assert.ok(failed(baseGuide(), ctx).includes('similarity'));
});

test('sameness: headings repeating another guide fail', () => {
  const ctx = baseContext();
  ctx.recentPages = [{ path: '/towing-jobs/x', headings: baseGuide().sections.map((s) => s.question) }];
  assert.ok(failed(baseGuide(), ctx).includes('sameness'));
});

test('placeholders: must name a real service or result, and be listed', () => {
  assert.ok(failed(change((g) => (g.lede += ' We do this as part of {{service:nope}}.'))).includes('placeholders'));
  assert.ok(failed(change((g) => (g.lede += ' We do this as part of {{service:gmb}}.'))).includes('placeholders'));
  assert.ok(failed(change((g) => (g.serviceIds = ['gmb']))).includes('placeholders'));
  assert.ok(
    !failed(
      change((g) => {
        g.lede += ' We do this as part of {{service:gmb}}.';
        g.serviceIds = ['gmb'];
      }),
    ).includes('placeholders'),
  );
  assert.ok(failed(change((g) => (g.sections[0].question = 'What is {{legalName}}?'))).includes('placeholders'));
});

test('sources: only ids from the verified list', () => {
  assert.ok(failed(change((g) => (g.sourceIds = ['made-up-source']))).includes('sources'));
  assert.ok(!failed(change((g) => (g.sourceIds = ['florida-715-07']))).includes('sources'));
});

test('figures: a dollar amount, percentage or multiple needs a cited source that states it', () => {
  assert.ok(failed(change((g) => (g.sections[0].detail[0] += ' Motor clubs pay $45 a call.'))).includes('figures'));
  assert.ok(failed(change((g) => (g.sections[0].detail[0] += ' That lifts bookings by 30%.'))).includes('figures'));
  assert.ok(failed(change((g) => (g.sections[0].detail[0] += ' Cash calls pay 3-5x more.'))).includes('figures'));
});

test('figures: a rule reference must be in a source the guide cites', () => {
  const add = (g: GeneratedGuide) => (g.sections[0].detail[0] += ' Florida Statutes section 715.07 covers the signs.');
  assert.ok(failed(change(add)).includes('figures'));
  assert.ok(
    !failed(
      change((g) => {
        add(g);
        g.sourceIds = ['florida-715-07'];
      }),
    ).includes('figures'),
  );
});

test('figures: no phone number or email in the text', () => {
  assert.ok(failed(change((g) => (g.faqs[0].answer += ' Call 202 810 7042.'))).includes('figures'));
  assert.ok(failed(change((g) => (g.faqs[0].answer += ' Write to someone@example.org.'))).includes('figures'));
});

test('banned claims: outcome guarantees fail even though our data says "guarantee"', () => {
  const facts = baseContext().factsText;
  assert.equal(bannedClaimHits(['We guarantee more calls within a month.'], facts)[0]?.category, 'guaranteed outcomes');
  assert.equal(bannedClaimHits(['Guaranteed rankings are a red flag.'], facts).length, 1);
  assert.equal(bannedClaimHits(['Nobody outside Google can promise a position.'], facts).length, 0);
});

test('banned claims: the real guarantee may be stated, a different one may not', () => {
  const facts = baseContext().factsText;
  assert.equal(bannedClaimHits(['There is a 15-day money-back guarantee.'], facts).length, 0);
  assert.ok(bannedClaimHits(['There is a 30-day money-back guarantee.'], facts).length > 0);
});

test('banned claims: services we do not offer, reviews about us, legal advice, rate figures', () => {
  const facts = baseContext().factsText;
  const category = (text: string) => bannedClaimHits([text], facts).map((h) => h.category);
  assert.ok(category('We sell exclusive towing leads in your county.').includes('services we do not offer'));
  assert.ok(category('We can get you on the police rotation.').includes('services we do not offer'));
  assert.ok(category('OptimizeIndex is an award-winning agency.').includes('reviews, ratings and testimonials about us'));
  assert.ok(category('It is legal to tow without notice.').includes('legal and regulatory advice'));
  assert.ok(category('ZipRecruiter puts driver pay higher.').includes('rate, pay and revenue figures'));
  assert.ok(category('You should carry at least a million in insurance.').includes('insurance and financial advice'));
  assert.ok(category('Triple your calls this winter.').includes('results promises'));
  assert.ok(category('We are a Google Partner.').includes('certifications and partnerships'));
});

test('banned claims: ordinary operator advice is not caught', () => {
  const facts = baseContext().factsText;
  for (const text of [
    'Ask for a review after every completed job and reply to each one.',
    'A certified operator in a quick-clearance program is paid for opening lanes fast.',
    'We do not sell leads, calls or jobs, and we do not run dispatch.',
    'Nobody can guarantee a call, a ranking or a figure.',
    'Check what your own state requires before relying on any of this.',
  ]) {
    assert.deepEqual(bannedClaimHits([text], facts), [], text);
  }
});

test('refresh: the heading, the published date and linked sections must be kept', () => {
  const ctx = baseContext();
  ctx.refreshOf = { h1: 'How to Keep a Towing Call Log', published: '2026-11-02T09:00:00+05:00', keepSectionIds: ['part-1'] };
  assert.deepEqual(failed(baseGuide(), ctx), []);
  assert.ok(failed(change((g) => (g.h1 = 'How to Keep a Better Towing Call Log')), ctx).includes('title'));
  assert.ok(failed(change((g) => (g.published = '2026-12-01T09:00:00+05:00')), ctx).includes('dates'));
  assert.ok(failed(change((g) => (g.sections[0].id = 'renamed')), ctx).includes('kept-sections'));
});

test('dates must be ISO 8601 with an offset', () => {
  assert.ok(failed(change((g) => (g.updated = '2026-11-02'))).includes('dates'));
});
