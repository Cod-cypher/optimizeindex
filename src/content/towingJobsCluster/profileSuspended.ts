/**
 * /towing-jobs/google-business-profile-suspended
 *
 * The third page on the direct-call channel, kept apart from the other two by
 * axis: more-direct-towing-calls is organised by what the operator configures,
 * towing-near-me-searches by the query the public types, and this page by the
 * incident — the profile is suspended, now what. It covers the cause, the fix,
 * the one appeal and the wait.
 *
 * Editing rule: if a section starts explaining how to set the profile up well
 * (categories, services, photos, hours, review cadence) it has drifted into
 * more-direct-towing-calls. If it starts explaining the one-profile and
 * service-area rules at length it has drifted into towing-near-me-searches.
 * Name the rule once as a checklist item and refer across.
 *
 * Every claim about how suspension, appeal and verification work is Google's
 * own wording from its Business Profile help pages. Google does not say on
 * those pages what searchers see for a suspended (as opposed to removed)
 * profile, so neither does this page.
 *
 * SERP note (checked 2026-10-22): "towing google business profile suspended"
 * returns a Local Search Forum thread, local TV consumer news and an agency
 * blog. No guide anchored on Google's own suspension, appeal and verification
 * pages ranks, which is the gap.
 */

import type { TowingJobsChild } from './index';
import type { SourceRef } from '../towing';

const GBP_GUIDELINES: SourceRef = {
  label: 'Google Business Profile Help — Guidelines for representing your business on Google',
  url: 'https://support.google.com/business/answer/3038177?hl=en',
  supports:
    '"Including unnecessary information in your business name isn\'t permitted", with service, location and hours information among the examples; "If you\'re a service-area business, you should hide your business address from customers"; P.O. boxes or remote mailboxes "aren\'t acceptable" and a virtual office "isn\'t eligible for a Business Profile"; "Do not create more than one page for each location of your business"; a phone number "that connects to your individual business location" and "under the direct control of the business"; violations "could result in the suspension of your Business Profile".',
  checkedAt: '2026-10-22',
};

const GBP_SUSPENDED: SourceRef = {
  label: 'Google Business Profile Help — Fix suspended or disabled profiles',
  url: 'https://support.google.com/business/answer/4569145?hl=en',
  supports:
    '"We may suspend or disable Business Profiles that don\'t follow our guidelines"; under an account restriction "the Business Profiles you manage are suspended" and "you won\'t be able to create or claim other profiles"; appeals go through the Business Profile appeals tool; evidence includes official business registration, a business license, tax certificates and utility bills, with name and address matching the registration; "Appeals can only be submitted once"; "Do not create a new Business Profile for the same business"; for a removed profile, "The public can\'t go to the profile."',
  checkedAt: '2026-10-22',
};

const GBP_APPEALS: SourceRef = {
  label: 'Google Business Profile Help — Appeal Business Profile content & profile restrictions',
  url: 'https://support.google.com/business/answer/13597551?hl=en',
  supports:
    'The appeals tool steps, including selecting the decision to appeal; "You can attach multiple files to your appeal"; "Appeal reviews and decisions can take up to 5 business days"; "Appeals can only be submitted once"; Google emails the decision.',
  checkedAt: '2026-10-22',
};

const GBP_VERIFY: SourceRef = {
  label: 'Google Business Profile Help — Verify your business on Google',
  url: 'https://support.google.com/business/answer/7107242?hl=en',
  supports:
    'A request to re-verify is "likely because some of your business details were recently updated."',
  checkedAt: '2026-10-22',
};

const GBP_VIDEO: SourceRef = {
  label: 'Google Business Profile Help — Verify your business with a video recording',
  url: 'https://support.google.com/business/answer/14271705?hl=en',
  supports:
    'For a service-area business: record street signs, nearby landmarks or other identifiers at the business address; show the tools and equipment used for work; prove management, "such as unlocking a van that has your business branding", or show a business permit, invoice or utility bill matching the profile name. The recording must be unedited and continuous, captured live, and at least 30 seconds long.',
  checkedAt: '2026-10-22',
};

export const profileSuspended: TowingJobsChild = {
  slug: 'google-business-profile-suspended',
  h1: 'How to Fix a Suspended Towing Google Profile',
  title: 'How to Fix a Suspended Towing Google Profile | OptimizeIndex',
  description:
    'A suspended Google Business Profile takes the map listing away from a towing company. Find the rule that was broken, fix it, then use your one appeal well.',
  lede:
    'A suspension is Google saying the profile broke one of its guidelines, and the way back is narrower than most operators expect: find the rule, make the profile comply, then file one appeal with documents that prove the business is what the profile says it is. Google\'s own help pages say an appeal can only be submitted once and that review can take up to five business days, so the fix comes before the appeal, not after it.',
  published: '2026-10-23T06:09:09+05:00',
  updated: '2026-10-23T06:09:09+05:00',

  sections: [
    {
      id: 'what-suspension-is',
      question: 'What a suspension is, and what it stops',
      answer:
        'Google says it may suspend or disable Business Profiles that do not follow its guidelines, and that a policy violation can also restrict the account, which suspends every profile it manages. Google\'s help pages do not spell out what searchers see for a suspended profile, so do not plan around a partial listing: treat it as unable to bring in calls until it is reinstated.',
      detail: [
        '**Profile or account.** Google describes two levels. A profile can be suspended on its own. Separately, an account can be restricted, and "as a result of an account restriction, the Business Profiles you manage are suspended" and "you won\'t be able to create or claim other profiles". Which of the two you have decides what you are appealing.',
        '**Removed is a third outcome.** For a profile Google has removed, its help page says "The public can\'t go to the profile", and the owner and managers cannot act on it.',
        '**Why it bites harder in towing.** A stranded driver usually chooses inside the map, often without a website ever loading. For an operator whose cash calls arrive mostly through the profile, a suspension takes that channel away for as long as it lasts, and the motor-club, rotation and account work that never depended on it becomes the whole board.',
      ],
    },
    {
      id: 'which-rule',
      question: 'Finding which rule was broken',
      answer:
        'Check the profile against the parts of Google\'s guidelines a towing listing can break without anyone meaning to: what is in the business name, which address is showing, how many profiles exist for the yard, and whose phone the number rings. Each can be checked from the profile and your own records before anything is filed.',
      detail: [
        '**The name.** Google\'s guidelines say "including unnecessary information in your business name isn\'t permitted", and list service information, location information and business hours among the things a name must not carry. "Smith Towing" is a name. "Smith Towing 24/7 Flatbed Tampa" is a name with an hours claim, a service and a city attached.',
        '**The address.** "If you\'re a service-area business, you should hide your business address from customers." A yard customers never visit, shown as a storefront, is the towing version of this. Google also says P.O. boxes or mailboxes at remote locations "aren\'t acceptable", and that a rented address the business does not operate from, a virtual office, "isn\'t eligible for a Business Profile".',
        '**More than one profile.** "Do not create more than one page for each location of your business, either in a single account or multiple accounts." A second listing for the flatbed side of the same yard falls under this. What Google allows instead is set out in our guide to towing near me searches.',
        '**The phone number.** Google asks for "a phone number that connects to your individual business location", one "under the direct control of the business", and says premium numbers are not acceptable. A number that rings a call centre or a lead vendor rather than your own dispatch is the one to check first.',
      ],
    },
    {
      id: 'fix-first',
      question: 'What to change before appealing',
      answer:
        'Fix the profile first and appeal second. Google\'s instructions are to make sure the profile follows all the guidelines before appealing, and an appeal can only be submitted once, so an appeal filed against a profile that still breaks a rule spends the only chance you get.',
      detail: [
        'Bring the name back to the name on your registration and your trucks. Take out the services, the city and anything about hours; hours belong in the hours field.',
        'If customers do not come to the yard, hide the address and list the areas you serve instead. How wide that area should be is a configuration question, covered in our guide to getting more direct towing calls.',
        'If a second profile exists for the same location, deal with it rather than appealing around it. Google\'s suspension page closes the other shortcut directly: "Do not create a new Business Profile for the same business."',
        'Expect the changes to be checked. Google\'s verification page says a request to re-verify is "likely because some of your business details were recently updated", so correcting the name or address can bring a verification request with it. Have the evidence below ready before you change anything.',
      ],
    },
    {
      id: 'the-appeal',
      question: 'Appealing, and what Google asks for',
      answer:
        'Appeals go through the Google Business Profile appeals tool. You choose the decision you are appealing, attach supporting evidence, and Google emails its decision. Its help page says reviews can take up to five business days and that an appeal can only be submitted once, so it goes in complete or not at all.',
      detail: [
        '**The documents Google names.** Official business registration, a business licence, tax certificates, and utility bills for the business such as electricity, phone, water or internet. Google asks that the business name and address on each document exactly match your registration, and you can attach more than one file.',
        '**What that means in practice.** The name on the profile has to be the name on the paperwork. A profile trading under a name the registration does not carry is the mismatch Google is warning about, which is why the name is fixed before the appeal rather than argued during it.',
        '**Licences count.** If your state or city licenses tow operators, that licence is exactly the kind of document Google lists, and so is a local business licence if you hold one.',
      ],
    },
    {
      id: 'verification',
      question: 'If Google asks you to verify again',
      answer:
        'Google may ask for a video. For a service-area business its instructions are to record street signs, landmarks or other identifiers at the business address, show the equipment you work with, and prove you run the business, for example by unlocking a vehicle carrying your branding. The recording must be continuous, captured live and at least 30 seconds long.',
      detail: [
        'For a towing company that is a short recording if the business is what the profile says: the sign at the yard, the trucks with your name on the doors, someone unlocking one of them, and a business permit or utility bill in the business name. Google lists that last one as an alternative way to show you manage the business.',
        'It is also where a profile built on a borrowed address, or on a name the trucks do not carry, comes apart. That is the practical reason to fix those before anything is filed.',
      ],
    },
    {
      id: 'while-you-wait',
      question: 'Running the business while you wait',
      answer:
        'Plan for up to a working week without the profile, and longer if the fix needs re-verification. Google\'s appeal review alone can take up to five business days. During that time the calls that used to arrive through the map have to come from the channels that never depended on it.',
      detail: [
        'Make sure the number on your website, trucks and invoices is the number dispatch answers. The people who already know you can still reach you that way, and they are most of what keeps the board moving during a suspension.',
        'Your commercial and property accounts do not find you through the map, and neither do motor clubs or rotation lists, which dispatch from their own lists. A suspension costs you strangers, not the customers who already have your number. Our guide to where towing work comes from sets those channels side by side.',
        'Keep a record of what you changed, when, and what you attached. Because an appeal cannot be filed twice, you will want to know exactly which version of the profile was reviewed if the answer is no.',
      ],
    },
    {
      id: 'what-makes-it-worse',
      question: 'What makes it worse',
      answer:
        'Three things: opening a new profile for the same business, which Google tells you not to do; appealing before the profile complies; and paying anyone who promises reinstatement. Google publishes the route and the documents it accepts, and nobody outside Google decides the outcome.',
      detail: [
        'A fresh profile for the same yard does not get around the suspension. Google\'s instruction is "Do not create a new Business Profile for the same business", and under an account restriction you cannot create or claim other profiles anyway.',
        'Moving the address somewhere you do not operate from, a mailbox or a virtual office, swaps one guideline problem for another.',
        'Where OptimizeIndex fits: part of the profile work we do for towing companies is checking that nothing on the profile puts it at risk of suspension, before anything is changed. We cannot reinstate a profile or file an appeal with any standing you do not have yourself, and we will not promise an outcome. The decision is Google\'s.',
      ],
    },
  ],

  faqs: [
    {
      question: 'How long does a Google Business Profile appeal take?',
      answer:
        'Google\'s help page says appeal reviews and decisions can take up to five business days, and that the decision arrives by email. A correction that triggers re-verification can add to that.',
    },
    {
      question: 'Can I appeal a Google profile suspension more than once?',
      answer:
        'No. Google says appeals can only be submitted once, which is why the profile should already comply with the guidelines, and the evidence should already be attached, when you submit.',
    },
    {
      question: 'Should I make a new Google profile while mine is suspended?',
      answer:
        'No. Google says not to create a new Business Profile for the same business, and an account restriction stops you creating or claiming other profiles in any case.',
    },
    {
      question: 'What documents does Google accept for a towing company appeal?',
      answer:
        'Google names official business registration, a business licence, tax certificates and utility bills for the business, with the name and address on each matching your registration exactly. A tow operator licence, where your state or city issues one, is a business licence.',
    },
    {
      question: 'Can "24/7 towing" in my business name get my profile suspended?',
      answer:
        'It can. Google\'s guidelines say unnecessary information in the business name is not permitted, list business hours, services and locations among what a name must not include, and say a violation could result in suspension. Hours belong in the hours field.',
    },
    {
      question: 'Can OptimizeIndex get my Google profile reinstated?',
      answer:
        'Nobody outside Google can promise that. We can check the profile against Google\'s guidelines, work out with you what has to change before you appeal, and make sure the documents match the profile. The decision is Google\'s.',
    },
  ],

  sources: [GBP_GUIDELINES, GBP_SUSPENDED, GBP_APPEALS, GBP_VERIFY, GBP_VIDEO],
};
