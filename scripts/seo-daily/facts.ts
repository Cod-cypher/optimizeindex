/**
 * The source of truth the pipeline writes and checks against.
 *
 * A shop has a catalogue. This business has two things instead:
 *
 *   1. What OptimizeIndex itself offers and commits to: the service list in
 *      src/data.ts, the "does / does not / roadmap" lists and values on /about,
 *      the audit and quote FAQs (no contracts, the 15-day guarantee, "we quote
 *      per engagement"), the published case-study figures and the contact
 *      details in src/routes.ts.
 *   2. What a person has verified about the outside world: the primary sources
 *      in src/content/sourceRegistry.ts, each with what it supports and the
 *      date it was read, and CONTENT_GAPS, the rules nobody could confirm.
 *
 * Nothing in either comes from a model. The writer and the evaluator are both
 * given these facts, and the structural checks compare a guide with them.
 */

import { CASE_STUDIES, SERVICES, AUDIT_FAQS, QUOTE_FAQS } from '../../src/data';
import {
  ABOUT_DOES,
  ABOUT_DOES_NOT,
  ABOUT_INTRO,
  ABOUT_PILLARS,
  ABOUT_ROADMAP,
  ABOUT_VALUES,
  LEGAL_NAME,
} from '../../src/content/about';
import { SOURCE_REGISTRY, type RegisteredSource } from '../../src/content/sourceRegistry';
import { CONTENT_GAPS } from '../../src/content/towing';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_DISPLAY, ENTITY_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from '../../src/routes';

export interface BusinessFacts {
  name: string;
  legalName: string;
  site: string;
  description: string;
  services: { id: string; placeholder: string; name: string; description: string }[];
  whatWeDo: string[];
  whatWeDoNotDo: string[];
  /** In development and not for sale. May only ever be described as that. */
  roadmap: { answer: string; detail: string };
  about: string[];
  commitments: string[];
  caseStudies: { id: string; placeholder: string; client: string; stat: string; metric: string; measuredIn: string; outcome: string }[];
  faqs: { question: string; answer: string }[];
}

export const BUSINESS_FACTS: BusinessFacts = {
  name: SITE_NAME,
  legalName: LEGAL_NAME,
  site: SITE_ORIGIN,
  description: ENTITY_DESCRIPTION,
  services: SERVICES.map((s) => ({ id: s.id, placeholder: `{{service:${s.id}}}`, name: s.title, description: s.description })),
  whatWeDo: ABOUT_DOES,
  whatWeDoNotDo: ABOUT_DOES_NOT,
  roadmap: ABOUT_ROADMAP,
  about: [...ABOUT_INTRO, ...ABOUT_PILLARS.flatMap((p) => [p.title, p.answer, ...p.detail])],
  commitments: ABOUT_VALUES.map((v) => `${v.title}: ${v.body}`),
  caseStudies: CASE_STUDIES.map((c) => ({
    id: c.id,
    placeholder: `{{stat:${c.id}}}`,
    client: c.client,
    stat: c.stat,
    metric: c.metric,
    measuredIn: c.dataOrigin,
    outcome: c.outcome,
  })),
  faqs: [...AUDIT_FAQS, ...QUOTE_FAQS],
};

/**
 * Everything the business states about itself, lower case. A banned phrase
 * found here is allowed (the guarantee is real, so "15-day money-back" may be
 * said), except in the groups config.json lists as having no exception.
 */
export const businessFactsText = JSON.stringify(BUSINESS_FACTS).toLowerCase();

/** Contact details a guide must never type: the template's own buttons carry them. */
export const CONTACT = { phone: CONTACT_PHONE, phoneDisplay: CONTACT_PHONE_DISPLAY, email: CONTACT_EMAIL };

export const SOURCES: RegisteredSource[] = SOURCE_REGISTRY;

/** Rules and figures nobody could confirm from a primary source. They must not be stated. */
export const UNCONFIRMED: { state: string; topic: string }[] = CONTENT_GAPS;

/** Our brand names. A search for one of them is a search for the company, not for a guide. */
export const OWN_NAMES = [SITE_NAME, 'optimize index', LEGAL_NAME];

/** The business facts as a prompt section. The same text goes to the writer and the evaluator. */
export function businessFactsPrompt(): string {
  const f = BUSINESS_FACTS;
  return `${f.name} is the trade name of ${f.legalName}. ${f.description}

Services it sells today (id, name, description). In text a service is named by its placeholder, e.g. ${f.services[0].placeholder}:
${f.services.map((s) => `- ${s.id} | ${s.name} | ${s.description}`).join('\n')}

What it does for a client:
${f.whatWeDo.map((x) => `- ${x}`).join('\n')}

What it does not do, stated on its own About page:
${f.whatWeDoNotDo.map((x) => `- ${x}`).join('\n')}

In development and NOT available: ${f.roadmap.answer} ${f.roadmap.detail}

Commitments it makes:
${f.commitments.map((x) => `- ${x}`).join('\n')}

About the company, in its own words:
${f.about.map((x) => `- ${x}`).join('\n')}

Its own FAQs:
${f.faqs.map((q) => `Q: ${q.question}\nA: ${q.answer}`).join('\n')}

Published client results. These are the only client figures that exist, and neither client is a towing company. A figure is written as its placeholder, e.g. ${f.caseStudies[0]?.placeholder}:
${f.caseStudies.map((c) => `- ${c.id} | ${c.client} | ${c.stat} ${c.metric}, ${c.measuredIn} | ${c.outcome}`).join('\n')}

It publishes no price list: it quotes per engagement. It has no published reviews, ratings, awards, certifications or partner status, no towing client results, and no physical address.`;
}

/** The verified sources as a prompt section. `only` limits it to the ids given. */
export function sourcesPrompt(only?: string[]): string {
  const list = only ? SOURCES.filter((s) => only.includes(s.id)) : SOURCES;
  if (!list.length) return 'None.';
  return list.map((s) => `- id: ${s.id}\n  label: ${s.label}\n  checked: ${s.checkedAt}\n  supports: ${s.supports}`).join('\n');
}

export function unconfirmedPrompt(): string {
  return UNCONFIRMED.map((g) => `- ${g.state}: ${g.topic}`).join('\n');
}
