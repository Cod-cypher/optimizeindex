// The template renders a generated guide, and escapes what a model wrote.

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toTowingJobsChild } from '../../../src/content/generatedGuide';
import { renderGuide, textOf } from '../render';
import { baseGuide } from './fixtures';

test('a generated guide renders through the towing-jobs template', () => {
  const html = renderGuide(toTowingJobsChild(baseGuide()));
  const text = textOf(html);
  assert.ok(text.includes('How to Keep a Towing Call Log'));
  assert.ok(text.includes('Does a call log need software?'));
  assert.ok(html.includes('href="/towing-jobs"'));
  // The template's own conversion path, not the model's.
  assert.ok(html.includes('href="tel:'));
  assert.ok(text.includes('How this page was made'));
});

test('text a model wrote reaches the page escaped, never as markup', () => {
  const g = baseGuide();
  g.sections[0].detail[0] = '<script>alert(1)</script> <a href="https://evil.example">click</a>';
  const html = renderGuide(toTowingJobsChild(g));
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(!html.includes('href="https://evil.example"'));
  assert.ok(html.includes('&lt;script&gt;'));
});
