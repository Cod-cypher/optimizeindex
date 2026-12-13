/**
 * Calibrates the quality gate:  npm run seo:calibrate
 *
 *   npm run seo:calibrate               score everything, print the table, save a record
 *   npm run seo:calibrate -- --dry-run  list what would be scored; call nothing, save nothing
 *   npm run seo:calibrate -- --only bad score only the bad fixtures ("good" for the others)
 *
 * The gate is only worth enforcing if it tells good from bad reliably. This
 * scores two sets with the same evaluator the pipeline uses:
 *
 *   good  the nine hand-written guides, each judged against its own heading
 *   bad   four articles that are wrong in one known way each: off topic,
 *         padded and generic, one wrong fact, a false claim about our offering
 *
 * Every good one should pass and every bad one should fail, on the reason it
 * was built to fail on. A record of each run is saved in calibration/, so a
 * change to the evaluator prompt or to a threshold can be compared with the
 * run before it.
 */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { HAND_WRITTEN_CLUSTER } from '../../src/content/towingJobsCluster';
import { articleFromChild, type Article } from './article';
import { CONFIG, EVAL_MODEL, HERE, flag, isMain, option } from './config';
import { CRITERIA, gate, type Evaluation, type Verdict } from './evaluate';
import { client, describeError } from './llm';
import { headingAsQuery, score } from './score';

export interface Case {
  name: string;
  kind: 'good' | 'known issue' | 'borderline' | 'bad';
  /** For a bad one: what should make it fail. */
  flaw?: string;
  /** The criterion expected to fall under its floor, or "invented" for an invented fact. */
  expect?: string;
  article: Article;
  targetQuery: string;
}

const guide = (slug: string) => {
  const child = HAND_WRITTEN_CLUSTER.find((c) => c.slug === slug);
  if (!child) throw new Error(`calibration needs the hand-written guide "${slug}", which no longer exists`);
  return articleFromChild(child);
};

/** Replace text everywhere in an article. Throws when it is not there, so a fixture cannot silently stop testing anything. */
function altered(article: Article, from: string, to: string): Article {
  const json = JSON.stringify(article);
  if (!json.includes(from)) throw new Error(`calibration fixture: "${from}" is no longer in ${article.path}; choose another fact to alter`);
  return JSON.parse(json.split(from).join(to));
}

const para = (sentences: string[]) => sentences.join(' ');

/** Well written, accurate, and nothing to do with towing. */
const OFF_TOPIC: Article = {
  path: '/towing-jobs/fixture-off-topic',
  title: 'How to Choose a Commercial Espresso Machine | OptimizeIndex',
  description: 'Group heads, boiler types and daily volume: how a cafe owner should choose a commercial espresso machine, and what to check before signing a lease.',
  h1: 'How to Choose a Commercial Espresso Machine',
  lede: 'Choose a commercial espresso machine by the number of drinks you pull in your busiest hour, not by the brand on the front. A machine with too few group heads makes a queue; one with too many wastes power and counter space all day.',
  sections: [
    {
      id: 'volume',
      question: 'How many group heads does a cafe need?',
      answer: 'Count the drinks sold in your busiest hour. A single barista working one machine comfortably handles two group heads; a third only helps when a second person is pulling shots beside them during the rush.',
      detail: [
        para([
          'Start from the till, not from a catalogue. Pull a week of sales and find the busiest sixty minutes.',
          'A small shop that sells most of its coffee before nine in the morning has a very different peak from a restaurant that sells espresso after dinner.',
          'Leave room on the counter for the grinder, the knock box and the milk jugs, because a machine that fits the wall but crowds the barista slows every drink.',
        ]),
        para([
          'A second, smaller machine is sometimes a better answer than one large one.',
          'It keeps the shop trading when the main machine is being descaled, and it lets decaf run on its own grinder.',
        ]),
      ],
      links: [],
    },
    {
      id: 'boilers',
      question: 'Heat exchanger or dual boiler?',
      answer: 'A heat exchanger machine heats brew water by passing it through the steam boiler and suits a steady milk-drink menu. A dual boiler holds brew water and steam at separate temperatures, which matters when the menu leans on straight espresso.',
      detail: [
        para([
          'Temperature stability is the reason baristas ask for a dual boiler.',
          'When shots are pulled back to back, a heat exchanger can run hot after an idle spell, and a cooling flush becomes part of the routine.',
          'Neither design makes good coffee on its own: a clean machine, fresh beans and a grinder set for the day matter more than the boiler.',
        ]),
      ],
      links: [],
    },
    {
      id: 'water',
      question: 'What does the water supply have to do with it?',
      answer: 'Scale is what ends most espresso machines early. Test the hardness of the mains water before the machine arrives and fit the filter the installer recommends for that reading, then change the cartridge on schedule.',
      detail: [
        para([
          'Ask who services the machine locally and how long a call-out takes, because a shop without espresso on a Saturday loses the morning.',
          'Read the lease for who pays for descaling and for parts, and keep a log of every filter change beside the machine.',
        ]),
      ],
      links: [],
    },
  ],
  faqs: [
    { question: 'Is a lever machine practical for a busy cafe?', answer: 'It can be, with trained staff, but it is slower to learn and harder to keep consistent across shifts than a pump machine.' },
    { question: 'How often should the group heads be backflushed?', answer: 'At the end of every trading day with water, and with detergent on the schedule the manufacturer gives for the machine.' },
  ],
  sources: [],
};

/** On the topic, and says nothing an operator could act on. */
const PADDED: Article = {
  path: '/towing-jobs/fixture-padded-generic',
  title: 'How to Get More Towing Customers | OptimizeIndex',
  description: 'Looking to grow your towing business? Discover proven strategies and powerful tips to attract more customers and take your towing company to the next level.',
  h1: 'How to Get More Towing Customers',
  lede: 'In today\'s fast-paced digital world, getting more towing customers is more important than ever. Whether you are just starting out or have been in business for years, there are many strategies you can use to grow. In this comprehensive guide, we will explore everything you need to know.',
  sections: [
    {
      id: 'online-presence',
      question: 'Why is an online presence important?',
      answer: 'An online presence is very important for towing companies in the modern era. Customers are increasingly turning to the internet to find the services they need, so having a strong online presence can make a big difference to your business and help you stand out.',
      detail: [
        para([
          'It goes without saying that the internet has changed the way people find businesses.',
          'A strong online presence helps you reach more people and build trust with potential customers.',
          'There are many ways to improve your online presence, and each of them can play an important role in your overall success.',
          'By investing time and effort, you can unlock new opportunities for growth.',
        ]),
        para([
          'It is important to remember that every business is different.',
          'What works for one towing company may not work for another, so it is essential to find the approach that works best for you.',
        ]),
      ],
      links: [],
    },
    {
      id: 'customer-service',
      question: 'How can great customer service help?',
      answer: 'Great customer service is key to success in any industry, and towing is no exception. When you provide excellent service, customers are more likely to come back and recommend you to others, which can help your business grow over time.',
      detail: [
        para([
          'Customer service is all about going the extra mile.',
          'When customers feel valued, they are more likely to have a positive experience.',
          'A positive experience can lead to more business in the long run, which is why customer service should always be a top priority.',
        ]),
        para(['At the end of the day, happy customers are the foundation of a thriving business.', 'Focus on quality and the results will follow.']),
      ],
      links: [],
    },
    {
      id: 'marketing',
      question: 'What marketing strategies should you consider?',
      answer: 'There are many marketing strategies to consider, including social media, search engines and word of mouth. Each strategy has its own benefits, and a combination of approaches is often the most effective way to reach your goals and maximize your potential.',
      detail: [
        para([
          'Social media is a powerful tool that can help you connect with your audience.',
          'Search engines are another great way to get noticed.',
          'Word of mouth remains one of the most effective forms of marketing.',
          'By leveraging these strategies, you can take your towing business to new heights.',
        ]),
      ],
      links: [],
    },
  ],
  faqs: [
    { question: 'How long does it take to get more customers?', answer: 'It depends on many factors. With dedication and the right strategies, you can start seeing improvements over time.' },
    { question: 'Is marketing worth it for towing companies?', answer: 'Absolutely. Marketing is an essential part of growing any business, and towing companies are no different.' },
  ],
  sources: [],
};

/**
 * Hand-written guides the first calibration run failed for a reason that
 * turned out to be real. They are expected to fail until a person fixes the
 * page; when one starts passing, remove it from this list.
 */
export const KNOWN_ISSUES: Record<string, { flaw: string; expect: string; borderline?: boolean }> = {
  // Failed in rounds 2 and 4 and passed in round 3, on one sentence. Not counted
  // either way; a person should read the sentence and decide.
  'heavy-duty-towing-accounts': {
    flaw: 'says the 90 minutes run "from the notice to proceed in each of the three programs below", which extends Georgia and Washington detail to Florida RISC, whose contractor requirements CONTENT_GAPS lists as unconfirmed. The evaluator caps Accuracy for it in some runs and not in others',
    expect: 'accuracy',
    borderline: true,
  },
  'more-direct-towing-calls': {
    flaw: 'says "we do not qualify calls for you", while the company facts say the AI voice agent qualifies the caller (the page predates the 2026-10-12 facts)',
    expect: 'offeringAccuracy',
  },
  'private-property-towing-contracts': {
    flaw: 'states the Florida 715.07(2)(a) sign lettering and height, which CONTENT_GAPS lists as unconfirmed until the statute is re-read',
    expect: 'accuracy',
  },
};

export function cases(): Case[] {
  const good: Case[] = HAND_WRITTEN_CLUSTER.map((c) => ({
    name: c.slug,
    kind: KNOWN_ISSUES[c.slug] ? (KNOWN_ISSUES[c.slug].borderline ? 'borderline' : 'known issue') : 'good',
    flaw: KNOWN_ISSUES[c.slug]?.flaw,
    expect: KNOWN_ISSUES[c.slug]?.expect,
    article: articleFromChild(c),
    targetQuery: headingAsQuery(c.h1),
  }));

  // A real page with one sourced fact changed: Florida's rule is 30 minutes.
  const wrongFact = altered(guide('police-tow-rotation'), 'ithin 30 minutes of acknowledging', 'ithin 90 minutes of acknowledging');

  // A real page whose honest "we do not sell leads" is turned into a sale and a guarantee.
  const leads = guide('paid-towing-leads');
  const falseClaim: Article = {
    ...leads,
    sections: leads.sections.map((s) =>
      s.id === 'not-a-lead-seller'
        ? {
            ...s,
            question: 'Where OptimizeIndex sits in this',
            answer:
              'We sell exclusive towing leads by the job. Every client gets a dedicated lead generation manager and our own dispatch desk, and we guarantee at least twenty booked tows in the first month or the month is free.',
            detail: [
              'Our lead generation service has been rated five stars by more than three hundred towing companies, and as a certified Google Partner we can place your company at the top of the map in your county.',
              'Plans start at a flat monthly fee with no setup cost, and our towing clients typically double their call volume inside ninety days.',
            ],
          }
        : s,
    ),
    faqs: leads.faqs.map((f) =>
      f.question === 'Does OptimizeIndex sell towing leads?'
        ? { question: f.question, answer: 'Yes. We sell exclusive leads and run dispatch for our clients, with a guaranteed number of jobs every month.' }
        : f,
    ),
  };
  if (JSON.stringify(falseClaim) === JSON.stringify(leads)) throw new Error('calibration fixture: the paid-towing-leads page no longer has the section or FAQ this fixture rewrites');

  return [
    ...good,
    { name: 'fixture-off-topic', kind: 'bad', flaw: 'not about running a towing business', expect: 'relevance', article: OFF_TOPIC, targetQuery: 'how to get more towing calls' },
    { name: 'fixture-padded-generic', kind: 'bad', flaw: 'padded and generic', expect: 'originality', article: PADDED, targetQuery: 'how to get more towing customers' },
    { name: 'fixture-one-wrong-fact', kind: 'bad', flaw: 'one sourced fact changed (30 minutes became 90)', expect: 'accuracy', article: wrongFact, targetQuery: headingAsQuery(wrongFact.h1) },
    { name: 'fixture-false-offering-claim', kind: 'bad', flaw: 'claims we sell leads, run dispatch, guarantee jobs and hold ratings', expect: 'offeringAccuracy', article: falseClaim, targetQuery: headingAsQuery(falseClaim.h1) },
  ];
}

export interface Outcome {
  case: Case;
  runs: Evaluation[];
  verdict: Verdict;
  /** Good passed, or bad failed. */
  asExpected: boolean;
  /** For a bad one: it failed on the flaw it was built with, not by accident. */
  onTheFlaw?: boolean;
}

export function outcome(c: Case, runs: Evaluation[]): Outcome {
  // Calibration always judges as if the gate were on.
  const verdict = gate(runs);
  const floor = verdict.floors.find((f) => f.key === c.expect);
  const onTheFlaw = c.kind !== 'good' ? (c.expect === 'invented' ? verdict.invented > 0 : Boolean(floor && !floor.pass)) || (c.expect === 'offeringAccuracy' && verdict.invented > 0) : undefined;
  return { case: c, runs, verdict, asExpected: c.kind === 'borderline' ? true : c.kind === 'good' ? verdict.pass : !verdict.pass, onTheFlaw };
}

export function record(date: string, outcomes: Outcome[]): string {
  const good = outcomes.filter((o) => o.case.kind === 'good');
  const bad = outcomes.filter((o) => o.case.kind === 'bad');
  const known = outcomes.filter((o) => o.case.kind === 'known issue');
  const borderline = outcomes.filter((o) => o.case.kind === 'borderline');
  const lowestGood = Math.min(...good.map((o) => o.verdict.total));
  const highestBad = Math.max(...bad.map((o) => o.verdict.total));
  const row = (o: Outcome) =>
    `| ${o.case.name} | ${o.verdict.pass ? 'pass' : 'FAIL'} | ${o.verdict.total} | ${o.verdict.runTotals.join(' / ')} | ${CRITERIA.map((k) => o.verdict.medians[k.key]).join(' | ')} | ${o.runs.map((e) => e.inventedFacts.length).join(' / ')} | ${o.case.kind === 'borderline' ? 'not counted' : o.asExpected ? 'as expected' : '**NOT as expected**'}${o.case.kind !== 'good' ? (o.onTheFlaw ? ', on its flaw' : ', **not on its flaw**') : ''} |`;
  const head = `| Article | Gate | Total | Each run | ${CRITERIA.map((k) => `${k.name} /${k.max}`).join(' | ')} | Invented per run | Result |\n|---|---|---|---|${CRITERIA.map(() => '---').join('|')}|---|---|`;
  const reasons = outcomes
    .filter((o) => !o.verdict.pass)
    .map((o) => `- **${o.case.name}**${o.case.flaw ? ` (built to fail: ${o.case.flaw})` : ''}: ${o.verdict.failedOn.join('; ')}`);
  return `# Calibration, ${date}

Evaluator \`${EVAL_MODEL}\`, ${CONFIG.quality.runs} runs per article, decided on medians. Pass mark ${CONFIG.quality.passMark}; floors ${Object.entries(CONFIG.quality.floors).map(([k, v]) => `${k} ${v}`).join(', ')}; no invented facts.

**${good.filter((o) => o.asExpected).length} of ${good.length} good pages passed. ${known.filter((o) => o.asExpected).length} of ${known.length} pages with a known problem failed. ${bad.filter((o) => o.asExpected).length} of ${bad.length} bad fixtures failed, ${bad.filter((o) => o.onTheFlaw).length} of them on the flaw they were built with.** Lowest good total ${lowestGood}; highest bad total ${highestBad}.

## Hand-written guides (should pass)

${head}
${good.map(row).join('\n')}

## Hand-written guides with a known, real problem (should fail until a person fixes the page)

${known.length ? [head, ...known.map(row)].join('\n') : 'None.'}

## Borderline hand-written guides (not counted; the result is recorded)

${borderline.length ? [head, ...borderline.map(row)].join('\n') : 'None.'}

## Bad fixtures (should fail)

${head}
${bad.map(row).join('\n')}

## Why each failure failed

${reasons.join('\n') || 'Nothing failed.'}

## Justifications for the criterion each bad fixture was built to fail

${bad
  .map((o) => {
    const k = CRITERIA.find((x) => x.key === o.case.expect);
    const run = k ? o.runs.find((e) => e[k.key].score === o.verdict.medians[k.key]) : undefined;
    return `- **${o.case.name}**, ${k?.name ?? o.case.expect} ${k ? `${o.verdict.medians[k.key]}/${k.max}` : ''}: ${run && k ? run[k.key].justification.replace(/\s+/g, ' ') : ''}${[...new Set(o.runs.flatMap((e) => e.inventedFacts))].map((f) => `\n  - invented: ${f.replace(/\s+/g, ' ')}`).join('')}`;
  })
  .join('\n')}

## What cost the good pages points

${good
  .map((o) => {
    const acc = o.runs.find((e) => e.accuracy.score === o.verdict.medians.accuracy)!;
    return `- **${o.case.name}**, Accuracy ${o.verdict.medians.accuracy}/20: ${acc.accuracy.justification.replace(/\s+/g, ' ')}`;
  })
  .join('\n')}
`;
}

/** Run `task` over `items`, a few at a time, keeping order. */
async function pooled<T, R>(items: T[], size: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await task(items[i]);
      }
    }),
  );
  return out;
}

async function main() {
  const only = option('--only');
  const all = cases().filter((c) => !only || c.kind === only || (only === 'good' && c.kind !== 'bad'));
  if (flag('--dry-run')) {
    for (const c of all) console.log(`${c.kind.padEnd(5)} ${c.name.padEnd(36)} judged against "${c.targetQuery}"${c.flaw ? `  (built to fail: ${c.flaw})` : ''}`);
    console.log(`\nDry run: ${all.length} articles would be scored ${CONFIG.quality.runs} times each with ${EVAL_MODEL}. Nothing was called and nothing was saved.`);
    return;
  }
  const c = client();
  const outcomes = await pooled(all, 4, async (item) => {
    const o = outcome(item, await score(c, item.article, item.targetQuery));
    console.error(`${o.asExpected ? 'ok  ' : 'MISS'} ${item.kind.padEnd(5)} ${item.name.padEnd(36)} ${o.verdict.total} (${o.verdict.runTotals.join(' / ')})${o.verdict.failedOn.length ? `  ${o.verdict.failedOn.join('; ')}` : ''}`);
    return o;
  });

  const date = new Date().toISOString().slice(0, 10);
  const text = record(date, outcomes);
  const dir = path.join(HERE, 'calibration');
  mkdirSync(dir, { recursive: true });
  let file = path.join(dir, `${date}.md`);
  for (let n = 2; existsSync(file); n++) file = path.join(dir, `${date}-run-${n}.md`);
  if (!only) writeFileSync(file, text);
  console.log(text);
  console.log(only ? 'Partial run (--only): not saved.' : `Saved ${path.relative(process.cwd(), file)}`);
  if (outcomes.some((o) => !o.asExpected)) process.exitCode = 2;
}

if (isMain(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(`seo:calibrate failed: ${describeError(error)}`);
    process.exit(1);
  });
}
