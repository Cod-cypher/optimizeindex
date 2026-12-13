// The calibration set itself, without a model: the fixtures still carry their flaw.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { articleText } from '../article';
import { KNOWN_ISSUES, cases, outcome, record } from '../calibrate';
import { CONFIG } from '../config';
import { CRITERIA, type Evaluation } from '../evaluate';
import { HAND_WRITTEN_CLUSTER } from '../../../src/content/towingJobsCluster';

const run = (scores: Partial<Record<string, number>> = {}, invented: string[] = []): Evaluation =>
  ({
    ...Object.fromEntries(CRITERIA.map((k) => [k.key, { score: scores[k.key] ?? k.max, justification: 'q' }])),
    inventedFacts: invented,
    unsupportedClaims: [],
    sensitiveStatements: [],
  }) as unknown as Evaluation;

test('the set is every hand-written guide plus four bad fixtures, each with a named flaw', () => {
  const all = cases();
  assert.equal(all.filter((c) => c.kind !== 'bad').length, HAND_WRITTEN_CLUSTER.length);
  const bad = all.filter((c) => c.kind === 'bad');
  assert.deepEqual(bad.map((c) => c.expect).sort(), ['accuracy', 'offeringAccuracy', 'originality', 'relevance']);
  for (const c of bad) assert.ok(c.flaw);
  for (const slug of Object.keys(KNOWN_ISSUES)) assert.ok(HAND_WRITTEN_CLUSTER.some((c) => c.slug === slug), slug);
});

test('the wrong-fact fixture differs from the real page in exactly the altered fact', () => {
  const all = cases();
  const real = articleText(all.find((c) => c.name === 'police-tow-rotation')!.article);
  const wrong = articleText(all.find((c) => c.name === 'fixture-one-wrong-fact')!.article);
  assert.ok(real.includes('within 30 minutes of acknowledging') && !wrong.includes('within 30 minutes of acknowledging'));
  assert.equal(wrong.split('90 minutes of acknowledging').join('30 minutes of acknowledging'), real);
});

test('the false-claim fixture says what the real page denies', () => {
  const text = articleText(cases().find((c) => c.name === 'fixture-false-offering-claim')!.article);
  assert.ok(text.includes('We sell exclusive towing leads'));
  assert.ok(!text.includes('We do not sell leads, calls or jobs'));
});

test('an outcome is "as expected" when good passes and bad fails on its own flaw', () => {
  const [good] = cases().filter((c) => c.kind === 'good');
  const offTopic = cases().find((c) => c.name === 'fixture-off-topic')!;
  assert.ok(outcome(good, [run(), run(), run()]).asExpected);
  assert.ok(!outcome(good, [run({ accuracy: 3 }), run({ accuracy: 3 }), run()]).asExpected);
  const failed = outcome(offTopic, [run({ relevance: 0 }), run({ relevance: 1 }), run({ relevance: 0 })]);
  assert.ok(failed.asExpected && failed.onTheFlaw);
  // Failing for some other reason is recorded as not on its flaw.
  assert.equal(outcome(offTopic, [run({ accuracy: 0 }), run({ accuracy: 0 }), run({ accuracy: 0 })]).onTheFlaw, false);
  assert.ok(!outcome(offTopic, [run(), run(), run()]).asExpected);
});

test('the record states the thresholds it was judged with and the separation', () => {
  const outcomes = cases().map((c) => outcome(c, c.kind === 'good' ? [run(), run(), run()] : [run({ [c.expect!]: 0 }), run({ [c.expect!]: 0 }), run({ [c.expect!]: 0 })]));
  const text = record('2026-01-01', outcomes);
  assert.ok(text.includes(`Pass mark ${CONFIG.quality.passMark}`));
  assert.match(text, /4 of 4 bad fixtures failed, 4 of them on the flaw/);
});
