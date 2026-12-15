// The rules summary in DEPLOY.md is read by the person who merges. It must say what
// config.json says, so a threshold cannot change without the summary changing too.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { BANNED_CLAIMS, CONFIG, ROOT } from '../config';
import { EXCLUSIONS } from '../topics';

const doc = readFileSync(path.join(ROOT, 'DEPLOY.md'), 'utf8').replace(/\s+/g, ' ');
const says = (text: string) => assert.ok(doc.includes(text), `DEPLOY.md no longer says: ${text}`);
const n = (value: number) => value.toLocaleString('en-US');

test('the rules summary has its four groups, and says what was not verified', () => {
  for (const heading of ['**Enforced by code.**', '**Asked of the writer, and judged by the evaluator, but not measured by a check**', '**Done by the page template for every guide**', '**Not done**', '### What has not been verified']) says(heading);
  for (const limit of ['No search volume numbers', 'No results-page data and no "People Also Ask" data', 'No fact-checking against outside sources']) says(limit);
});

test('caps and topic thresholds match config.json', () => {
  const T = CONFIG.topics;
  says(`At most ${T.weeklyCap} in any ${T.capWindowDays} days`);
  says(`At most ${CONFIG.refresh.weeklyCap} in any ${T.capWindowDays} days`);
  says(`again for ${CONFIG.refresh.cooldownDays} days`);
  says(`at least ${T.minImpressions} impressions in ${CONFIG.research.searchConsoleDays} days`);
  says(`from at least ${T.minAutocompleteSeeds} seed phrases`);
  says(`asked in at least ${T.minChatConversations} conversation`);
  says(`at least ${T.minForumReplies} replies`);
  says(`read more than ${CONFIG.sources.recheckAfterDays} days ago`);
  says(`in the top ${T.topPositionCovered} for`);
  says(`intent similarity of ${T.intentOverlapMax} or more out of 100`);
  says(`within ${T.intentOverlapRecheckWithin} points`);
  says(`none while ${T.maxOpenPullRequests} wait for review`);
});

test('structural limits match config.json', () => {
  const L = CONFIG.checks;
  says(`${L.titleMin} to ${L.titleMax} characters`);
  says(`Meta description ${L.descriptionMin} to ${L.descriptionMax} characters`);
  says(`${n(L.wordsMin)} to ${n(L.wordsMax)} words in ${L.sectionsMin} to ${L.sectionsMax} sections`);
  says(`answer ${L.answerWordsMin} to ${L.answerWordsMax} words with ${L.detailParagraphsMin} to ${L.detailParagraphsMax} paragraphs`);
  says(`${L.faqsMin} to ${L.faqsMax} FAQs`);
  says(`at least ${L.internalLinksMin} different pages`);
  says(`At most ${L.inboundLinksMax} hand-offs added to older guides`);
  says(`already carries ${L.inboundPerPageMax}`);
  says(`Under ${Math.round(L.similarityMax * 100)}% of its 5-word shingles`);
  says(`under ${Math.round(L.sameness.sharedHeadingsMax * 100)}% of its headings`);
});

test('the quality gate in the summary is the gate in config.json, and it is enforced', () => {
  const Q = CONFIG.quality;
  assert.equal(Q.enforce, true);
  says(`scores the guide three times`);
  assert.equal(Q.runs, 3);
  says(`Total at least ${Q.passMark} of 100; Accuracy at least ${Q.floors.accuracy} of 20; Accuracy about our own offering at least ${Q.floors.offeringAccuracy} of 15; Originality at least ${Q.floors.originality} of 15; Relevance at least ${Q.floors.relevance} of 10`);
});

test('the review rules match config.json', () => {
  const R = CONFIG.review;
  says(`older than ${R.oldAfterDays} days with fewer than ${R.lowImpressions} impressions in ${R.longDays} days`);
  says(`at least ${R.lowCtrMinImpressions} impressions at position ${R.lowCtrMaxPosition} or better with a click-through rate under ${R.lowCtr * 100}%`);
  says(`positions ${R.refreshPositionMin} to ${R.refreshPositionMax} with at least ${R.refreshMinImpressions} impressions`);
  says(`at least ${R.pauseMinAgeDays} days old`);
  says(`not indexed after ${R.unindexedAfterDays} days`);
  assert.equal(R.pauseUnseenShare, 0.5, 'DEPLOY.md says "more than half"');
});

test('every banned-claims group is one the checks know how to treat', () => {
  for (const group of CONFIG.checks.bannedClaimsNoException) assert.ok(BANNED_CLAIMS[group], `config names a banned-claims group that does not exist: ${group}`);
  assert.equal(EXCLUSIONS.length, 8);
});
