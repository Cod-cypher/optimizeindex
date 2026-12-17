/**
 * /towing-jobs/salvage-auction-towing
 *
 * Deferred on the morning of 2026-12-16 because Copart's provider pages sat
 * behind a bot check, then built the same day once they were read in an
 * ordinary browser window. Organised by what an operator has to decide before
 * applying: what the work is, what truck it takes, how it is dispatched and
 * paid, how to apply, the lease program, federal registration for interstate moves,
 * and what neither auction publishes.
 *
 * Boundaries:
 *  - motor-club-towing owns the evaluation of roadside network dispatch. An
 *    auction is a different buyer: scheduled yard moves, not stranded
 *    motorists. This page refers across for the general "work at someone
 *    else's rate" questions and does not restate them.
 *  - commercial-towing-accounts owns selling on account to a business through
 *    a sales process. Here the route in is an application form.
 *  - No hiring content. Copart's driver jobs are named once, only to say they
 *    are employment and not this.
 *
 * Every statement about Copart or IAA is that company's own wording from its
 * own page, attributed as its claim. No rate appears because neither publishes
 * one; pay-per-car figures that circulate on forums and scraped pages are not
 * used. IAA states that insurance is required and names no limits; Copart's
 * provider page names no insurance at all. Both gaps are said on the page and
 * recorded in CONTENT_GAPS.
 *
 * The federal section states what FMCSA's own pages and 49 U.S.C. 13506 say
 * and stops there. Nothing first-party says whether a salvage vehicle moved
 * for an auction is a regulated commodity or whether such a move is "emergency
 * towing", so the page sends the operator to FMCSA with the question and does
 * not answer it. Do not turn that into a yes or a no without a source.
 *
 * SERP note (checked 2026-12-16, through a search tool rather than a results
 * page): "how to tow for copart" and "how to get towing work from salvage
 * auctions" return Copart's own provider and Truck in a Box pages, trucking
 * forum threads, a trade podcast, job listings and scraped spam pages. No
 * operator-side guide, and nothing that sets the two auctions side by side.
 */

import type { TowingJobsChild } from './index';
import type { SourceRef } from '../towing';

const COPART_PROVIDERS: SourceRef = {
  label: 'Copart — Towing for Copart (tow provider and transporter application page)',
  url: 'https://www.copart.com/content/us/en/landing-page/copart-transportation',
  supports:
    'Copart\'s own description of its provider work: "We work with reputable truck owners and businesses to pick up vehicles for our auctions and bring them to Copart sites. We also need people to help us ship cars around the country"; "All dispatches are handled in the Copart Transportation App"; "Dispatching, scheduling pick-ups, gate passes, confirmations and all other processes are managed in the Copart Transportation App"; "You control how often or seldom you schedule & transport loads. You can also decline loads that don\'t fit your business & personal needs"; "We pay competitive rates on a weekly basis through direct deposit"; Copart\'s claim that it "transported 3.5 million vehicles last year"; an application form asking for company name, first and last name, email, phone and zip, with the disclaimer that "This application is not intended to and does not create a contract or offer of employment" and that submitting it gives Copart permission to contact the applicant by text, phone and email; driver jobs pointed to a separate page; and a catastrophe-response group it calls the Copart Special Ops Command. The page states no rate, no insurance requirement and no equipment requirement.',
  checkedAt: '2026-12-16',
};

const COPART_TRUCK_IN_A_BOX: SourceRef = {
  label: 'Copart — Truck In a Box Program page',
  url: 'https://www.copart.com/truck-in-a-box',
  supports:
    'That the program is offered to people starting a towing business and to those who "already have an auto hauling business and want to expand"; that participants are given weekly opportunities to "Pick up vehicles and bring them to Copart locations" and "Tow vehicles from Copart locations and deliver them to Members"; and that "Copart works closely with a third-party finance/leasing company".',
  checkedAt: '2026-12-16',
};

const COPART_TRUCK_IN_A_BOX_FAQ: SourceRef = {
  label: 'Copart — "Truck in a Box Program Continues to Help Tow Companies Start & Grow" (last updated Oct 21, 2024)',
  url: 'https://www.copart.com/blog/copart-truck-in-a-box-program',
  supports:
    'Copart\'s statements that "More than 720 tow truck businesses have started or expanded through Copart\'s Truck in a Box program so far, and those businesses have moved more than 16,000 vehicles for Copart"; that "Participants lease new rollback tow trucks and use them to transport vehicles for Copart and serve other clients"; that applicants "must work in an area near one of our 200+ locations where we need more vehicle transporters" and "must meet certain financial and operational skills standards"; that "You won\'t be a Copart employee", "Your lease will be with a third-party finance company, not Copart", "Copart can\'t guarantee how many vehicles will be assigned to you" and "Copart won\'t provide enough assignments to be your only client"; and that "The application process can take from one to six months".',
  checkedAt: '2026-12-16',
};

const IAA_TOW_NETWORK: SourceRef = {
  label: 'IAA — Join the IAA Tow Network (tow provider recruitment page)',
  url: 'https://cloud.e.iaai.com/towing_recruitment',
  supports:
    'IAA\'s own wording: "We are looking for full-time or part-time available light-duty equipment – 2-car, 3-car, and 4-car rollbacks"; an "Auto Dispatch feature in the IAA Tow App" that "lets you request work when you are available"; "Take on assignments that work for your schedule"; "IAA offers both inbound and outbound work"; "IAA works Monday through Friday, standard business hours. Limited Saturday work may be available"; "We match rates! Show us a competing offer and we will match the competitive rate", qualified by "Rates may vary by location and need; IAA reserves the right to alter or adjust standard rates when needed"; "Adequate insurance coverage that meets IAA and state/DOT regulations is required to be a tow partner with IAA", with compliance with federal, state and local law and good standing on licences and permits "at the obligation of the tower"; a form asking for first name, last name, company name, email and phone, with a "Click here to add more Drivers" control; and a contact for its Transportation & Logistics Department. The page states no rate and no insurance limit.',
  checkedAt: '2026-12-16',
};

const IAA_TRANSPORT: SourceRef = {
  label: 'IAA — IAA Transport: Vehicle Delivery (buyer-facing transport page)',
  url: 'https://www.iaai.com/us/buying-services/iaa-transport-delivery',
  supports:
    'That "IAA Transport relies on a network of trusted towing and transportation providers", offering "inbound and outbound vehicle moves, short-distance local towing assignments, and long-distance transportation routes" to "a licensed carrier or towing company"; that IAA delivers auction vehicles to residential or business locations within the continental U.S.; and that under its Auto Tow service a buyer\'s eligible purchases are automatically assigned for pickup and delivery within a participating branch\'s local service area.',
  checkedAt: '2026-12-16',
};

const FMCSA_USDOT: SourceRef = {
  label: 'FMCSA — Do I Need a USDOT Number? (last updated September 3, 2025)',
  url: 'https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number',
  supports:
    'That a USDOT Number is required for a vehicle that "Has a gross vehicle weight rating or gross combination weight rating, or gross vehicle weight or gross combination weight, of 4,536 kg (10,001 pounds) or more" and "is involved in Interstate commerce"; FMCSA\'s definition of interstate commerce as trade, traffic or transportation "Between a place in a State and a place outside of such State", between two places in a State through another State, or "Between two places in a State as part of trade, traffic, or transportation originating or terminating outside the State"; and that "some states require their intrastate commercial motor vehicle registrants to obtain a USDOT Number", with the list of those states and the instruction to check with the responsible state agency.',
  checkedAt: '2026-12-16',
};

const FMCSA_AUTHORITY_FAQ: SourceRef = {
  label: 'FMCSA — What is Operating Authority (MC number) and who needs it? (FAQ, last updated May 20, 2023)',
  url: 'https://www.fmcsa.dot.gov/faq/what-operating-authority-mc-number-and-who-needs-it',
  supports:
    'That "In general, companies that do the following are required to have interstate operating authority (MC number) in addition to a DOT number": operating as for-hire carriers, and "Transporting federally regulated commodities or arranging for their transport, in interstate commerce"; that operating authority "dictates the level of insurance/financial responsibilities a company must maintain"; and that carriers not required to have it include private carriers, for-hire carriers that exclusively haul exempt commodities, and "Carriers that operate exclusively within a federally designated \"commercial zone\"". The page does not mention tow trucks or salvage vehicles.',
  checkedAt: '2026-12-16',
};

const FMCSA_AUTHORITY_TYPES: SourceRef = {
  label: 'FMCSA — Types of Operating Authority (last updated April 19, 2024)',
  url: 'https://www.fmcsa.dot.gov/registration/types-operating-authority',
  supports:
    'That a Motor Carrier of Property (except Household Goods) is "An authorized for-hire Motor Carrier that transports regulated commodities (except household goods) for the general public in exchange for payment", that such carriers "must file proof of public liability (bodily injury and property damage — BI & PD) with FMCSA in order to obtain interstate Operating Authority. Cargo insurance is not required", that the type of authority "will impact the type and level of insurance that is required by FMCSA", and that "FMCSA does not refund application fees".',
  checkedAt: '2026-12-16',
};

const USC_13506: SourceRef = {
  label: '49 U.S.C. § 13506 — Miscellaneous motor carrier transportation exemptions (U.S. Government Publishing Office, 2024 edition)',
  url: 'https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap135-subchapI-sec13506.htm',
  supports:
    'That subsection (b) places outside federal jurisdiction under that part, unless the Secretary finds it necessary to exercise it, "(3) the emergency towing of an accidentally wrecked or disabled motor vehicle". Cited for the wording of the towing exemption only; whether any particular auction move falls inside or outside it is not stated in the statute and is not asserted on the page.',
  checkedAt: '2026-12-16',
};

export const salvageAuctions: TowingJobsChild = {
  slug: 'salvage-auction-towing',
  h1: 'How to Get Towing Work from Salvage Auctions',
  title: 'How to Get Towing Work from Salvage Auctions | OptimizeIndex',
  description:
    'How tow operators get work from Copart and IAA: inbound and outbound moves, the trucks asked for, app dispatch and pay, how to apply, what neither publishes.',
  lede:
    'You get salvage auction work by applying to the auction as a provider: Copart and IAA each run a form, then dispatch through their own app. The work is moving vehicles into their yards and out to buyers, on weekdays, mostly with rollbacks. Both companies say plainly how it is dispatched and who they want. Neither publishes a rate, and Copart tells operators in its lease program, in writing, that it will not be their only customer.',
  published: '2026-12-16T04:41:09+05:00',
  updated: '2026-12-16T04:41:09+05:00',

  sections: [
    {
      id: 'what-the-work-is',
      question: 'What salvage auction towing actually is',
      answer:
        'Two kinds of move. Inbound is collecting a vehicle and bringing it to the auction yard. Outbound is taking a sold vehicle from the yard to the buyer. Both auctions offer both.',
      detail: [
        '**Copart.** Its provider page says it works with truck owners and businesses to pick up vehicles for its auctions and bring them to Copart sites, and that it also needs people to ship cars around the country. Its Truck in a Box page lists the same two jobs: pick up vehicles and bring them to Copart locations, and tow vehicles from Copart locations to its members, which is its word for buyers.',
        '**IAA.** Its recruitment page says it offers both inbound and outbound work. Its transport page describes the network as inbound and outbound moves, short-distance local towing assignments and long-distance routes.',
        '**Outbound is partly automatic.** IAA runs a service it calls Auto Tow, under which a buyer\'s eligible purchases are assigned for pickup and delivery inside a branch\'s local service area without the buyer arranging each one. That is local delivery work created by the auction, not by you.',
        'None of it is roadside work. There is no stranded motorist and no call to answer: the vehicle is sitting somewhere, and the job is scheduled.',
      ],
    },
    {
      id: 'the-truck',
      question: 'What truck and what hours it takes',
      answer:
        'Rollbacks, on weekdays. IAA says so directly. Copart\'s provider page names no equipment, though the trucks its own lease program puts operators in are rollbacks.',
      detail: [
        '**IAA names the equipment.** It is looking for full-time or part-time light-duty equipment, and lists 2-car, 3-car and 4-car rollbacks.',
        '**IAA names the hours.** It works Monday through Friday in standard business hours, with limited Saturday work possible.',
        '**Copart names neither** on its provider page. Ask what its nearest yard needs before assuming a wrecker or a single-car flatbed fits.',
      ],
    },
    {
      id: 'dispatch-and-pay',
      question: 'How the work is dispatched and paid',
      answer:
        'Through each auction\'s own app, and at a rate the auction sets. Copart says you control how often you schedule loads, and IAA says you take assignments that fit your schedule. Copart says it pays weekly by direct deposit. Neither publishes what it pays.',
      detail: [
        '**Copart Transportation App.** Copart says all dispatches are handled in it, along with scheduling pick-ups, gate passes and confirmations. It says you control how often you schedule loads and can decline loads that do not fit.',
        '**IAA Tow App.** IAA describes a feature called Auto Dispatch that lets you request work when you are available.',
        '**Pay timing.** Copart says it pays competitive rates on a weekly basis through direct deposit. IAA\'s page does not say when it pays.',
        '**The rate.** Neither page gives a figure. IAA says it will match a competing offer shown to it, and adds that rates vary by location and need and that it reserves the right to alter or adjust standard rates. Figures for either company found on forums or elsewhere are not from the company, and are not repeated here.',
      ],
    },
    {
      id: 'how-to-apply',
      question: 'How to apply',
      answer:
        'Fill in the provider form on each auction\'s own site and wait to be contacted. Each asks only for contact details, and Copart states that its form is not a contract.',
      detail: [
        '**Copart.** The form asks for company name, your name, email, phone and zip. Copart states that the application does not create a contract or an offer of employment, and that submitting it gives Copart permission to contact you by text, phone and email.',
        '**IAA.** The form asks for name, company name, email and phone, and lets you add drivers. The page lists a phone number and email for IAA\'s Transportation and Logistics Department for questions.',
        '**What IAA requires.** Insurance that meets IAA\'s requirements and state and DOT regulations, compliance with federal, state and local law, and current licences and permits, all at the tower\'s obligation. It does not state the limits on the page, so ask for them in writing before you price the work.',
        '**Not the same as a driving job.** Copart points people who want to be employed as drivers to a separate careers page. The provider form is for a business with its own truck.',
      ],
    },
    {
      id: 'truck-in-a-box',
      question: 'Copart\'s Truck in a Box lease program',
      answer:
        'A program under which an operator leases a new rollback through a finance company and hauls for Copart alongside other clients. Read Copart\'s own list of what it is not before reading the rest.',
      detail: [
        '**What Copart says it is not.** You will not be a Copart employee. The lease is with a third-party finance company, not Copart. Copart cannot guarantee how many vehicles will be assigned to you, and says it will not provide enough assignments to be your only client.',
        '**Who is eligible.** Applicants must work near one of Copart\'s locations where it needs more transporters, and must meet financial and operational standards that Copart does not set out.',
        '**How long it takes.** Copart says the application process can take from one to six months.',
        '**Copart\'s own numbers.** In an article last updated in October 2024, Copart said more than 720 tow truck businesses had started or expanded through the program and had moved more than 16,000 vehicles for it. Divide the second figure by the first before you sign a lease.',
        'The lease is with the finance company and Copart guarantees no volume, so get the lease terms and a written picture of expected volume at your yard before committing.',
      ],
    },
    {
      id: 'crossing-state-lines',
      question: 'Federal registration when a move crosses a state line',
      answer:
        'An auction move that leaves the state is interstate commerce, and that brings in the Federal Motor Carrier Safety Administration. Its pages set out two separate things: a USDOT Number, and operating authority, the MC number. Ask FMCSA which apply to you before accepting long-distance outbound work.',
      detail: [
        '**The USDOT Number.** FMCSA requires one for a vehicle with a gross vehicle or combination weight, or weight rating, of 10,001 pounds or more that is involved in interstate commerce. Check the rating plate on your truck against that figure. FMCSA also lists the states that require a USDOT Number for carriers that never leave the state, and sends those carriers to the state agency.',
        '**What counts as interstate.** Not only crossing the line yourself. FMCSA\'s definition includes a trip between two places in one state that is part of transportation starting or ending outside it.',
        '**Operating authority.** FMCSA says that, in general, for-hire carriers transporting federally regulated commodities in interstate commerce need operating authority in addition to a DOT number. The type FMCSA describes for hauling property for hire is Motor Carrier of Property, which must file proof of public liability insurance with FMCSA to get it. FMCSA says cargo insurance is not required for that authority, which is separate from whatever cover an auction asks for. Whether an auction move needs that authority at all is the question in the next point.',
        '**The towing exemption is narrow.** Federal law exempts "the emergency towing of an accidentally wrecked or disabled motor vehicle". A vehicle collected from a yard on a schedule and delivered to a buyer in another state is not obviously an emergency tow. FMCSA\'s pages do not address auction moves either way, so put the question to FMCSA, or to the auction\'s transport department in writing, and do not assume the exemption covers you.',
        'IAA already tells applicants that its insurance must meet state and DOT regulations and that licences and permits are the tower\'s obligation. This is what that sentence points at.',
      ],
    },
    {
      id: 'what-is-not-published',
      question: 'What neither auction publishes, and what to ask',
      answer:
        'The rate, the insurance limits, and how much work one provider can expect. Those three decide whether the work pays, and all three have to be asked for.',
      detail: [
        '**Ask for the rate schedule** for inbound and for outbound at the yard you would serve, and whether it is per vehicle, per mile or by zone.',
        '**Ask for the insurance requirements in writing** and send them to your broker. Copart\'s provider page mentions none, which does not mean there are none.',
        '**Ask how many providers the yard already uses** and what a provider with your equipment was assigned last month. Copart says it transported 3.5 million vehicles in a year, which is a company figure, not a promise to any one truck.',
        '**Ask what happens when a vehicle is not ready,** not where the paperwork says, or cannot be loaded, and whether the trip is paid.',
        'These are the same questions to put to any work dispatched at someone else\'s rate, and they are worked through for roadside networks in our guide to motor club towing.',
      ],
    },
    {
      id: 'where-search-fits',
      question: 'Where search fits, and what OptimizeIndex does here',
      answer:
        'It does not. An auction assigns work to providers it has approved, through its app. OptimizeIndex cannot get an operator approved by Copart or IAA, and no website or profile changes what a yard dispatches.',
      detail: [
        'Auction work fills weekday hours at a rate you did not set. What balances it is the work you price yourself, and our guide to where towing work comes from sets the channels side by side on who controls the rate.',
      ],
    },
  ],

  faqs: [
    {
      question: 'How do I become a tow provider for Copart?',
      answer:
        'Fill in the provider form on Copart\'s own site with your company name, contact details and zip, and wait for Copart to contact you. Copart says the form is not a contract or an offer of employment. Dispatch then runs through the Copart Transportation App.',
    },
    {
      question: 'What kind of tow truck does IAA want?',
      answer:
        'Light-duty rollbacks. IAA\'s recruitment page lists 2-car, 3-car and 4-car rollbacks, full-time or part-time, for work on weekdays in standard business hours.',
    },
    {
      question: 'How much do Copart and IAA pay tow providers?',
      answer:
        'Neither publishes a rate. Copart says it pays competitive rates weekly by direct deposit. IAA says it will match a competing offer and that rates vary by location and need. Ask each for its schedule at the yard you would serve.',
    },
    {
      question: 'Do I need a USDOT or MC number to haul for a salvage auction?',
      answer:
        'For moves that cross a state line, FMCSA requires a USDOT Number for vehicles of 10,001 pounds or more, and says for-hire carriers of regulated commodities in interstate commerce generally need operating authority as well. The federal towing exemption covers emergency towing of wrecked or disabled vehicles. Confirm your own case with FMCSA.',
    },
    {
      question: 'Is Copart\'s Truck in a Box a job?',
      answer:
        'No. Copart says participants are not its employees, the truck lease is with a third-party finance company, it cannot guarantee how many vehicles it will assign, and it will not provide enough work to be your only client.',
    },
    {
      question: 'Can OptimizeIndex get my company onto Copart or IAA?',
      answer:
        'No. Each auction approves its own providers and assigns work through its own app. We have no part in that and do not claim one.',
    },
  ],

  sources: [
    COPART_PROVIDERS,
    COPART_TRUCK_IN_A_BOX,
    COPART_TRUCK_IN_A_BOX_FAQ,
    IAA_TOW_NETWORK,
    IAA_TRANSPORT,
    FMCSA_USDOT,
    FMCSA_AUTHORITY_FAQ,
    FMCSA_AUTHORITY_TYPES,
    USC_13506,
  ],
};
