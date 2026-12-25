/**
 * The hand-offs rendered after sections of the hand-written towing-jobs guides.
 *
 * Moved here, unchanged, from src/pages/TowingJobsChildPage.tsx so that the SEO
 * pipeline (scripts/seo-daily/) can read it without importing a React page: a
 * refresh of a hand-written guide has to keep every section these links hang
 * from, and the structural checks need to know which ones those are.
 *
 * It is still not content in the sense CLAUDE.md means: a content string
 * cannot carry a link, so the copy names a destination in words and the entry
 * here is the link that makes that mention clickable. Guides written by the
 * pipeline carry their links in their own JSON file instead (see
 * ../generatedGuide.ts); the page merges the two.
 *
 * Not imported by ./index.ts, on purpose: this file imports routes.ts, which
 * imports the index.
 */

import type { SectionLinkMap } from '../../pages/towingShared';
import { TOWING_BASE, TOWING_JOBS_PATH } from '../../routes';

const guide = (slug: string) => `${TOWING_JOBS_PATH}/${slug}`;

/**
 * Guide slug → section id → the hand-offs rendered straight after that section.
 *
 * Each entry is the link for a destination the section's own copy already
 * names in words ("our towing services overview", "the cash-call playbook"),
 * because section detail[] renders as plain text and cannot carry one. Anchors
 * describe the destination and are worded per page, so no two of the sixteen
 * towing pages share a hand-off line. A section id that no longer exists
 * simply renders nothing.
 */
export const CHILD_LINKS: Record<string, SectionLinkMap> = {
  'more-direct-towing-calls': {
    'the-chain': [
      {
        lead: 'Motor club, rotation, property and commercial work, set side by side with who sets the rate on each:',
        anchor: 'our guide to where towing work comes from',
        href: TOWING_JOBS_PATH,
      },
    ],
    'be-chosen': [
      {
        lead: 'Why impound and private-property tows draw one-stars that no service quality prevents, and what a reply can still do, is in',
        anchor: 'the impound reviews section of our towing services overview',
        href: `${TOWING_BASE}#impound-reviews`,
      },
    ],
    'what-to-count': [
      {
        lead: 'Every rung from impressions to revenue, and what each one fails to prove, is laid out in',
        anchor: 'the measurement ladder on our towing jobs guide',
        href: `${TOWING_JOBS_PATH}#measurement`,
      },
    ],
  },
  'towing-near-me-searches': {
    'site-structure': [
      {
        lead: 'Building a site to that structure, with the profile work beside it, is what we describe on',
        anchor: 'our towing SEO and AI search services page',
        href: TOWING_BASE,
      },
    ],
    'query-by-query': [
      {
        lead: 'The configuration that decides the map-pack searches is walked through in',
        anchor: 'our guide to getting more direct towing calls',
        href: `${guide('more-direct-towing-calls')}#appear`,
      },
      {
        lead: 'The second heavy-duty buyer, who qualifies operators before anything goes wrong, has a guide of its own:',
        anchor: 'winning heavy-duty towing accounts',
        href: guide('heavy-duty-towing-accounts'),
      },
    ],
    'one-profile': [
      {
        lead: 'Setting the area you actually dispatch to, rather than the outer limit, is one step in',
        anchor: 'the direct-calls setup',
        href: `${guide('more-direct-towing-calls')}#appear`,
      },
    ],
    limits: [
      {
        lead: 'If the work you want is applied for or sold rather than found, start with',
        anchor: 'the six places towing work comes from',
        href: TOWING_JOBS_PATH,
      },
    ],
  },
  'commercial-towing-accounts': {
    'who-buys': [
      {
        lead: 'For property work, the posting, notice and storage rules and what the contract obliges are in',
        anchor: 'our guide to private property towing contracts',
        href: guide('private-property-towing-contracts'),
      },
      {
        lead: 'For the reviews that impound work attracts, see',
        anchor: 'what to do about impound one-stars',
        href: `${TOWING_BASE}#impound-reviews`,
      },
    ],
    'what-buyers-check': [
      {
        lead: 'When the vehicles are Class 8 and the work is heavy recovery, the buyers and the bar change:',
        anchor: 'how heavy-duty towing accounts are won',
        href: guide('heavy-duty-towing-accounts'),
      },
    ],
    'website-role': [
      {
        lead: 'The visibility mechanics themselves, from the Business Profile to AI answers, are in',
        anchor: 'our towing services overview',
        href: TOWING_BASE,
      },
    ],
  },
  'google-business-profile-suspended': {
    'what-makes-it-worse': [
      {
        lead: 'Keeping a towing profile and its website inside Google\'s rules from the start is part of the work on',
        anchor: 'our page on SEO for towing services',
        href: TOWING_BASE,
      },
    ],
    'which-rule': [
      {
        lead: 'One profile per location, and what to do instead of a second listing, is set out in',
        anchor: 'our guide to towing near me searches',
        href: `${guide('towing-near-me-searches')}#one-profile`,
      },
    ],
    'fix-first': [
      {
        lead: 'Setting a service area that matches where you really dispatch is part of',
        anchor: 'our guide to getting more direct towing calls',
        href: `${guide('more-direct-towing-calls')}#appear`,
      },
    ],
    'while-you-wait': [
      {
        lead: 'The channels that never ran through the map, and who sets the rate on each, are in',
        anchor: 'our guide to where towing work comes from',
        href: TOWING_JOBS_PATH,
      },
    ],
  },
  'salvage-auction-towing': {
    'what-is-not-published': [
      {
        lead: 'What to weigh before taking dispatch from a roadside network is in',
        anchor: 'our guide to motor club towing',
        href: guide('motor-club-towing'),
      },
    ],
    'where-search-fits': [
      {
        lead: 'Auction moves beside rotation, property, fleet and direct work are in',
        anchor: 'our guide to where towing work comes from',
        href: TOWING_JOBS_PATH,
      },
      {
        lead: 'For the work that does arrive through search, what we build for a towing company is described on',
        anchor: 'our towing company SEO overview',
        href: TOWING_BASE,
      },
    ],
  },
  'police-tow-rotation': {
    'what-they-check': [
      {
        lead: 'The CHP program in the context of the California market is on',
        anchor: 'our California towing page',
        href: `${TOWING_BASE}/california`,
      },
    ],
    'heavy-crossover': [
      {
        lead: 'TRIP, RISC and the Major Incident Tow program, from their own specifications, are in',
        anchor: 'our guide to heavy-duty towing accounts',
        href: guide('heavy-duty-towing-accounts'),
      },
    ],
    'where-search-fits': [
      {
        lead: 'Rotation set against motor club, property, fleet and direct work is in',
        anchor: 'our guide to where towing work comes from',
        href: TOWING_JOBS_PATH,
      },
      {
        lead: 'The search and Maps work we do for towing companies, none of which a rotation seat depends on, is set out on',
        anchor: 'our towing SEO agency page',
        href: TOWING_BASE,
      },
    ],
  },
  'municipal-towing-contracts': {
    'contract-or-rotation': [
      {
        lead: 'Getting onto a patrol list in the first place, state by state, is in',
        anchor: 'our guide to police tow rotation',
        href: guide('police-tow-rotation'),
      },
    ],
    'where-search-fits': [
      {
        lead: 'City work set against the channels where you write the price is in',
        anchor: 'our guide to where towing work comes from',
        href: TOWING_JOBS_PATH,
      },
      {
        lead: 'The part a bid cannot do for you, being found by the people who call a tow themselves, is covered on',
        anchor: 'our local SEO for towing companies page',
        href: TOWING_BASE,
      },
    ],
  },
  'heavy-duty-towing-accounts': {
    'who-buys': [
      {
        lead: 'How state patrols run rotation lists, and what each one that publishes its rules requires, is covered in',
        anchor: 'our guide to police tow rotation',
        href: guide('police-tow-rotation'),
      },
    ],
    'dot-programs': [
      {
        lead: 'The CHP rotation program, a different thing from a quick-clearance incentive, is covered on',
        anchor: 'our California towing page',
        href: `${TOWING_BASE}/california`,
      },
    ],
    'what-buyers-check': [
      {
        lead: 'Who signs, certificates of insurance and billing terms work as they do for any account, and live in',
        anchor: 'our guide to commercial towing accounts',
        href: guide('commercial-towing-accounts'),
      },
    ],
    'search-and-us': [
      {
        lead: 'Corridor pages, and why fleet buyers search by route, are in',
        anchor: 'the heavy-duty section of our towing services overview',
        href: `${TOWING_BASE}#heavy-duty`,
      },
    ],
  },
  'motor-club-towing': {
    'judging-it': [
      {
        lead: 'The other five channels, compared on who sets the rate, are in',
        anchor: 'our guide to where towing work comes from',
        href: TOWING_JOBS_PATH,
      },
    ],
    'shifting-the-mix': [
      {
        lead: 'Building the side that arrives on your own number is covered in',
        anchor: 'the step-by-step setup for direct calls',
        href: guide('more-direct-towing-calls'),
      },
      {
        lead: 'If you would rather have that side built and measured for you, what we do and do not do is on',
        anchor: 'our SEO services for towing companies',
        href: TOWING_BASE,
      },
    ],
  },
  'paid-towing-leads': {
    'renting-vs-owning': [
      {
        lead: 'What building the owned side involves, from the profile to call tracking, is in',
        anchor: 'our guide to more direct towing calls',
        href: guide('more-direct-towing-calls'),
      },
    ],
    'not-a-lead-seller': [
      {
        lead: 'What we do instead, and how it is measured, is set out in',
        anchor: 'our towing services overview',
        href: TOWING_BASE,
      },
    ],
  },
  'private-property-towing-contracts': {
    'what-they-want': [
      {
        lead: 'The reviews impound work attracts, and how to reply to them, are covered in',
        anchor: 'the impound section of our towing services overview',
        href: `${TOWING_BASE}#impound-reviews`,
      },
    ],
    'by-state': [
      {
        lead: 'Florida\'s county rate caps for non-consensual towing are on',
        anchor: 'our Florida towing page',
        href: `${TOWING_BASE}/florida`,
      },
      {
        lead: 'Washington\'s registered tow truck operator rules are on',
        anchor: 'our Washington towing page',
        href: `${TOWING_BASE}/washington`,
      },
    ],
    'how-you-win': [
      {
        lead: 'Certificates of insurance, who signs and billing terms are covered in',
        anchor: 'our guide to winning commercial towing accounts',
        href: guide('commercial-towing-accounts'),
      },
    ],
  },
};
