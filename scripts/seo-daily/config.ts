/**
 * Every threshold of the SEO page pipeline lives in config.json; the phrases
 * for the claims scan live in banned-claims.json. This file only loads and
 * types them. No script in this folder holds a limit of its own.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.join(HERE, '..', '..');
const load = (file: string) => JSON.parse(readFileSync(path.join(HERE, file), 'utf8'));

export type CriterionKey =
  | 'searchIntent'
  | 'accuracy'
  | 'offeringAccuracy'
  | 'originality'
  | 'relevance'
  | 'readability'
  | 'repetition';

export type Effort = 'low' | 'medium' | 'high' | 'xhigh' | 'max';

export interface Config {
  quality: {
    /** While false, the evaluator scores every page and reports the result, but a fail does not block. */
    enforce: boolean;
    /** Minimum total out of 100. */
    passMark: number;
    /** Minimum score per criterion. A criterion without an entry has no floor. */
    floors: Partial<Record<CriterionKey, number>>;
    /** How many of the closest existing pages the evaluator reads in full. */
    closestPages: number;
    /** How many times each page is scored. The gate decides on the medians. */
    runs: number;
  };
  review: {
    /** The performance review runs when the last one is at least this many days old. */
    everyDays: number;
    /** At most this many proposal pull requests are opened by one review. */
    maxProposalsPerRun: number;
    /** The two Search Console windows the review reads, in days. */
    recentDays: number;
    longDays: number;
    /** A page older than this with almost no impressions is proposed for merging or noindex. */
    oldAfterDays: number;
    /** "Almost no impressions": fewer than this over longDays. */
    lowImpressions: number;
    /** A page whose average position is in this range, with enough impressions, is handed to the refresh step. */
    refreshPositionMin: number;
    refreshPositionMax: number;
    refreshMinImpressions: number;
    /** "Almost no clicks": a click-through rate under this, with enough impressions and a good enough position. */
    lowCtr: number;
    lowCtrMinImpressions: number;
    lowCtrMaxPosition: number;
    /** Two pages each need this many impressions for the same query to count as competing. */
    sameQueryMinImpressions: number;
    /** 5-gram similarity at which another page is close enough to merge a dead page into; below it, noindex is proposed. */
    mergeSimilarity: number;
    /** A page still not indexed after this many days pauses generation. */
    unindexedAfterDays: number;
    /** A page younger than this is not counted as "has no impressions" for the pause rule. */
    pauseMinAgeDays: number;
    /** Generation pauses when more than this share of recent pages have no impressions. */
    pauseUnseenShare: number;
  };
  refresh: {
    /** At most this many refresh proposals are opened in any capWindowDays. Separate from the cap on new pages. */
    weeklyCap: number;
    /** A page that was refreshed, or whose refresh was closed, is left alone for this many days. */
    cooldownDays: number;
    /** A page whose refresh failed the quality gate is not tried again for this many days. */
    retryAfterDays: number;
  };
  topics: {
    /** At most this many new pages are opened in any capWindowDays. */
    weeklyCap: number;
    capWindowDays: number;
    /** No new page is written while this many wait for review. */
    maxOpenPullRequests: number;
    /** Search Console: impressions a query needs over the reporting period. */
    minImpressions: number;
    /** Autocomplete: how many different seed phrases must have produced the suggestion. */
    minAutocompleteSeeds: number;
    /** Competitor sitemaps: how many competitor sites must cover the topic. */
    minCompetitors: number;
    /** Chat assistant: how many different conversations must have asked the question. */
    minChatConversations: number;
    /** Operator forums: how many replies the threads behind a topic must have drawn in all. */
    minForumReplies: number;
    /** A URL of ours ranking at this position or better already serves the query. */
    topPositionCovered: number;
    /** Word overlap at which a ranking URL counts as a page dedicated to the query. */
    dedicatedPageOverlap: number;
    /** Intent similarity (0 to 100) with an existing page at which a topic is rejected. */
    intentOverlapMax: number;
    /** When the first similarity is within this many points of the limit, it is judged again and the median decides. */
    intentOverlapRecheckWithin: number;
    /** How many judgements a borderline topic gets in total. */
    intentOverlapRuns: number;
    /** How many top candidates the model classifies each time the backlog is built. */
    classifyLimit: number;
    /** How many of them go into one model call. */
    classifyBatch: number;
    /** How many candidates in a row may be tried for intent overlap before giving up. */
    selectionAttempts: number;
  };
  research: {
    searchConsoleDays: number;
    /** Search Console data lags by about this many days. */
    searchConsoleLagDays: number;
    searchConsoleRowLimit: number;
    maxQueries: number;
    /** Longer queries are automated lookups, not demand. */
    maxQueryLength: number;
    maxTopicsPerCompetitor: number;
    maxSitemapsPerCompetitor: number;
    maxThreadsPerForum: number;
    /** How many pages of a forum's search results are read for each search. */
    maxForumPages: number;
    /** Chat assistant: how far back visitor questions are read, and at most how many messages. */
    chatDays: number;
    maxChatMessages: number;
    /** How many Search Console queries are used as autocomplete seeds. */
    maxSearchConsoleSeeds: number;
    /** Search data is collected again when it is older than this. */
    refreshAfterDays: number;
    /** Search data older than this is not used at all. */
    staleAfterDays: number;
    requestTimeoutMs: number;
  };
  sources: {
    /** A verified source read longer ago than this is listed for re-reading by `npm run seo:sources`. */
    recheckAfterDays: number;
  };
  writer: {
    maxTokens: number;
    effort: Effort;
    /** Retries after a structural failure. */
    structuralRetries: number;
    /** Rewrites on evaluator feedback. After that the topic is rejected for good. */
    qualityRewrites: number;
  };
  evaluator: {
    maxTokens: number;
    effort: Effort;
    /** The rubric tells the evaluator to score no higher than these in the named cases. */
    /** Accuracy is capped here when a statement contradicts a listed source or states an unconfirmed rule. */
    wrongFactAccuracyMax: number;
    /** The most that detail beyond a source's one-line summary may cost in total. */
    summaryDetailDeductionMax: number;
    offeringContradictionMax: number;
    genericOriginalityMax: number;
    offTopicRelevanceMax: number;
  };
  classifier: { maxTokens: number; effort: Effort };
  checks: {
    slugMaxLength: number;
    titleMin: number;
    titleMax: number;
    descriptionMin: number;
    descriptionMax: number;
    ledeWordsMin: number;
    ledeWordsMax: number;
    llmsSummaryMin: number;
    llmsSummaryMax: number;
    wordsMin: number;
    wordsMax: number;
    sectionsMin: number;
    sectionsMax: number;
    /** A section's standalone answer, in words. */
    answerWordsMin: number;
    answerWordsMax: number;
    detailParagraphsMin: number;
    detailParagraphsMax: number;
    faqsMin: number;
    faqsMax: number;
    internalLinksMin: number;
    linksPerSectionMax: number;
    linkLeadMin: number;
    linkLeadMax: number;
    linkAnchorMin: number;
    linkAnchorMax: number;
    /** Share of topic words two titles may have in common before they count as the same topic. */
    topicWordOverlapMax: number;
    /** 5-gram Jaccard similarity a guide's text may have with any existing towing page's text. */
    similarityMax: number;
    /** Groups in banned-claims.json whose phrases fail even when our own data contains them. */
    bannedClaimsNoException: string[];
    inboundLinksMax: number;
    /** A guide that already carries this many added links gets no more. */
    inboundPerPageMax: number;
    sameness: {
      /** Compare against this many of the most recent generated guides. */
      lastPages: number;
      /** Word overlap at which two headings count as the same heading. */
      headingMatch: number;
      /** Share of a guide's headings that may match another guide's before it fails. */
      sharedHeadingsMax: number;
    };
  };
}

export const CONFIG: Config = load('config.json');

/** Category name -> regular expressions (case-insensitive) for the banned-claims scan. */
export const BANNED_CLAIMS: Record<string, string[]> = load('banned-claims.json');

/** Writer and evaluator models. Each can be overridden without touching code. */
// The writer (and the classifier, the overlap check and the title proposal, which
// share its model) moved to Opus 5.6 on 2026-12-25: on two topics it matched Opus 5.5
// on the evaluator's score, finished in about half the time and left fewer unsupported
// claims. The evaluator stays on Opus 5.5 on purpose. The gate's floors were calibrated
// on it, and Opus 5.6 as the evaluator fails four of eight good pages against those
// floors. Do not move the evaluator without recalibrating; see calibration/README.md.
export const WRITER_MODEL = process.env.SEO_MODEL || 'claude-opus-5-6';
export const EVAL_MODEL = process.env.SEO_EVAL_MODEL || 'claude-opus-5-5';

/** Command-line helpers shared by every script here. */
export const args = process.argv.slice(2);
export const flag = (name: string) => args.includes(name);
export const option = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

/** True when the file is the script being run, not an import of it. */
export const isMain = (metaUrl: string) =>
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(metaUrl);
