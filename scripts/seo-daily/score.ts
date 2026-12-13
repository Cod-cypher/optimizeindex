/**
 * Scores one guide with the evaluator and prints the verdict:
 *
 *   npm run seo:score -- /towing-jobs/paid-towing-leads     a published guide
 *   npm run seo:score -- --file path/to/guide.json          a generated guide file
 *   npm run seo:score -- <either> --query "..."             the query to judge it against
 *   npm run seo:score -- <either> --dry-run                 print the evaluator's input; call nothing
 *
 * Writes nothing in any mode. Needs ANTHROPIC_API_KEY unless --dry-run.
 */

import { readFileSync } from 'node:fs';

import type { GeneratedGuide } from '../../src/content/generatedGuide';
import { TOWING_JOBS_CLUSTER } from '../../src/content/towingJobsCluster';
import { TOWING_JOBS_PATH } from '../../src/routes';
import { articleFromChild, articleFromGuide, type Article } from './article';
import { CONFIG, EVAL_MODEL, args, flag, isMain, option } from './config';
import { CRITERIA, evaluateRuns, gate, userPrompt, type Evaluation, type EvaluationInput } from './evaluate';
import { client, describeError, type Client } from './llm';
import { sitePages } from './site';

/** The article at a path under /towing-jobs/, or undefined. */
export function publishedArticle(path: string): Article | undefined {
  const child = TOWING_JOBS_CLUSTER.find((c) => `${TOWING_JOBS_PATH}/${c.slug}` === path.replace(/\/+$/, ''));
  return child ? articleFromChild(child) : undefined;
}

/** The query a page is judged against when none is recorded: its heading, as a search. */
export const headingAsQuery = (h1: string) => h1.replace(/\?$/, '').toLowerCase();

export function scoreInput(article: Article, targetQuery: string, evidence = 'No search data was collected for this query.'): EvaluationInput {
  return { article, targetQuery, evidence, otherPages: sitePages() };
}

export async function score(c: Client, article: Article, targetQuery: string, evidence?: string): Promise<Evaluation[]> {
  return evaluateRuns(c, scoreInput(article, targetQuery, evidence));
}

/** The verdict of one scoring as lines of text. */
export function verdictText(runs: Evaluation[]): string {
  const v = gate(runs);
  const all = (pick: (e: Evaluation) => string[]) => [...new Set(runs.flatMap(pick))];
  return [
    `${v.pass ? 'PASS' : 'FAIL'}: ${v.total} of 100 (pass mark ${CONFIG.quality.passMark}); runs ${v.runTotals.join(' / ')}${v.failedOn.length ? `\n  failed on: ${v.failedOn.join('; ')}` : ''}`,
    ...CRITERIA.map((k) => `  ${k.name.padEnd(32)} ${String(v.medians[k.key]).padStart(2)} / ${k.max}   (${runs.map((e) => e[k.key].score).join(' / ')})  ${runs.find((e) => e[k.key].score === v.medians[k.key])![k.key].justification}`),
    `  Invented facts: ${all((e) => e.inventedFacts).length ? all((e) => e.inventedFacts).map((x) => `\n    - ${x}`).join('') : 'none'}`,
    `  Unsupported claims: ${all((e) => e.unsupportedClaims).length ? all((e) => e.unsupportedClaims).map((x) => `\n    - ${x}`).join('') : 'none'}`,
    `  Sensitive statements listed: ${all((e) => e.sensitiveStatements).length}`,
  ].join('\n');
}

async function main() {
  const file = option('--file');
  // Git Bash on Windows rewrites a leading "/" into a Windows path, so the
  // guide's path is taken from wherever it sits in the argument.
  const given = args.find((a) => a.includes(`${TOWING_JOBS_PATH}/`));
  const path = given?.slice(given.indexOf(`${TOWING_JOBS_PATH}/`));
  let article: Article | undefined;
  let query = option('--query');
  if (file) {
    const guide: GeneratedGuide = JSON.parse(readFileSync(file, 'utf8'));
    article = articleFromGuide(guide);
    query ??= guide.targetQuery;
  } else if (path) {
    article = publishedArticle(path);
    if (!article) throw new Error(`${path} is not a guide under ${TOWING_JOBS_PATH}/`);
  }
  if (!article) throw new Error('usage: npm run seo:score -- /towing-jobs/<slug> | --file <guide.json> [--query "..."] [--dry-run]');
  query ??= headingAsQuery(article.h1);

  if (flag('--dry-run')) {
    console.log(userPrompt(scoreInput(article, query)));
    console.log(`\nDry run: this is what the evaluator (${EVAL_MODEL}) would be sent, ${CONFIG.quality.runs} times. Nothing was called and nothing was written.`);
    return;
  }
  console.log(`Scoring ${article.path} against "${query}" with ${EVAL_MODEL}, ${CONFIG.quality.runs} runs.`);
  console.log(verdictText(await score(client(), article, query)));
  if (!CONFIG.quality.enforce) console.log('\nThe quality gate is not enforced (config.json quality.enforce is false).');
}

if (isMain(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(`seo:score failed: ${describeError(error)}`);
    process.exit(1);
  });
}
