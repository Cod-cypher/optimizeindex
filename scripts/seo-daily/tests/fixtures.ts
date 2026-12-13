/**
 * A guide and a context that pass every structural check, for tests to break
 * one thing at a time. The context is plain data, so the checks are tested
 * without the real site; site.test.ts covers the real one.
 */

import type { GeneratedGuide } from '../../../src/content/generatedGuide';
import type { ValidationContext } from '../validate';

const sentence = (topic: string, n: number) =>
  `When ${topic} comes up on shift number ${n}, write down who called, which truck went, how long the job ran and what the customer was told before anything else happens.`;

export function baseGuide(): GeneratedGuide {
  const topics = ['a winch-out request', 'a lockout call', 'an after-hours tow', 'a dealership transfer', 'a storage release'];
  return {
    slug: 'towing-call-log',
    h1: 'How to Keep a Towing Call Log',
    description: 'What a tow operator should write down for every call, who should write it, and how a plain call log shows which work is worth keeping.',
    lede: 'A towing call log is a dated record of every call, the truck that went and what the job became. Kept the same way each shift, it shows which calls turn into paid work and which only use up an hour of truck time.',
    llmsSummary:
      'What a tow operator should record for every call - the caller, the truck, the time and the outcome - and how a plain log shows which work is worth keeping. Publishes no rates and promises no result.',
    published: '2026-11-02T09:00:00+05:00',
    updated: '2026-11-02T09:00:00+05:00',
    targetQuery: 'towing call log',
    supportingQueries: ['tow truck call log template'],
    topicSource: 'manual list',
    evidence: {},
    sourceIds: [],
    serviceIds: [],
    sections: topics.map((topic, i) => ({
      id: `part-${i + 1}`,
      question: [`What goes in the log for ${topic}?`, `Who writes the entry after ${topic}?`, `Where does ${topic} get recorded?`, `Which detail matters for ${topic}?`, `How long is the note for ${topic}?`][i],
      answer: `For ${topic}, the entry names the caller, the location, the truck and the driver, the time the call came in and the time the job closed, and one line on what it became, written the same day by whoever took the call.`,
      detail: [1, 2, 3, 4].map((n) => sentence(topic, i * 10 + n)),
      links:
        i === 0
          ? [{ lead: 'Where each kind of call comes from in the first place is set out in', anchor: 'our guide to where towing work comes from', href: '/towing-jobs' }]
          : i === 1
            ? [{ lead: 'Telling a qualified call from a wrong number is covered in', anchor: 'the direct towing calls playbook', href: '/towing-jobs/more-direct-towing-calls' }]
            : [],
    })),
    faqs: [
      { question: 'Does a call log need software?', answer: 'No. A shared spreadsheet or a paper book works, as long as every shift fills it in the same way and somebody reads it at the end of the week.' },
      { question: 'Who should own the call log?', answer: 'The person who answers the phone writes the entry, and one named person checks at the end of each week that nothing is missing.' },
      { question: 'How far back should a log go?', answer: 'Keep enough of it to compare one season with the next, because roadside demand moves with the weather and a single month says very little.' },
    ],
  };
}

export function baseContext(): ValidationContext {
  const paths = ['/', '/services', '/towing-companies', '/towing-jobs', '/towing-jobs/more-direct-towing-calls', '/towing-jobs/paid-towing-leads'];
  return {
    isLinkablePath: (p) => paths.includes(p),
    existing: [
      { path: '/towing-jobs', title: 'How to Get More Towing Jobs | OptimizeIndex', description: 'Where towing jobs come from.' },
      { path: '/towing-jobs/more-direct-towing-calls', title: 'How to Get More Direct Towing Calls | OptimizeIndex', description: 'The cash-call playbook.' },
    ],
    towingPages: [{ path: '/towing-jobs', text: 'Tow work reaches a truck through six channels and each one is won differently by the operator who wants it.' }],
    takenSlugs: ['more-direct-towing-calls', 'paid-towing-leads'],
    serviceIds: ['gmb', 'seo'],
    caseStudyIds: ['sujood-mats'],
    sources: [{ id: 'florida-715-07', text: 'Florida Statutes 715.07 Vehicles parked on private property. Notice signs must state a 10 mile limit. https://www.leg.state.fl.us/statutes/715.07' }],
    factsText: 'no contracts, and a 15-day money-back guarantee. we quote per engagement.',
    contact: { phone: '+12028107042', phoneDisplay: '202 810 7042', email: 'contact@optimizeindex.com' },
    linkSources: [
      { path: '/towing-jobs/more-direct-towing-calls', sectionIds: ['the-chain', 'what-to-count'], inboundCount: 0 },
      { path: '/towing-jobs/paid-towing-leads', sectionIds: ['vetting'], inboundCount: 3 },
    ],
    recentPages: [{ path: '/towing-jobs/paid-towing-leads', headings: ['How does buying towing leads actually work?', 'What do towing leads cost?'] }],
  };
}
