// run.sh cannot be run end to end in a test (it needs GitHub and a dedicated clone),
// so these check what can be checked from here: it parses, and it keeps its promises
// about locking, the live checkout, limits and cleanup.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { HERE } from '../config';

const FILE = path.join(HERE, 'run.sh');
const script = readFileSync(FILE, 'utf8');

test('run.sh is valid bash', (t) => {
  const bash = spawnSync('bash', ['-n', FILE], { encoding: 'utf8' });
  if (bash.error) return t.skip('bash is not available here');
  assert.equal(bash.status, 0, bash.stderr);
});

test('run.sh has Unix line endings, or it would not start on the server', () => {
  assert.ok(!script.includes('\r\n'));
  assert.ok(script.startsWith('#!/usr/bin/env bash'));
});

test('one run at a time, and never in the live checkout', () => {
  assert.match(script, /flock -n 9/);
  assert.match(script, /refusing to run in the live checkout/);
});

test('it always returns to a clean main', () => {
  assert.match(script, /trap cleanup EXIT/);
  assert.match(script, /git checkout -q -f main/);
  assert.match(script, /git clean -q -fd "\$GENERATED"/);
});

test('limits come from config.json, not from the script', () => {
  assert.match(script, /cfg topics\.maxOpenPullRequests/);
  // No numeric limit is compared against in the script itself.
  assert.ok(!/-(ge|gt|le|lt) [0-9]+\b/.test(script));
});

test('pull requests are labelled by kind and opened against main, never pushed to it', () => {
  assert.match(script, /gh pr create --base main --head "\$branch" --label "\$2"/);
  assert.ok(!/git push[^\n]*\bmain\b/.test(script));
  assert.match(script, /NEW_LABEL="new-page"/);
});

test('state is saved through the state branch, and a dry run changes nothing', () => {
  assert.match(script, /seo:state -- pull/);
  assert.match(script, /would npm run --silent seo:state -- push/);
  assert.match(script, /DRY_RUN/);
});
