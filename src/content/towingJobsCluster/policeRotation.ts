/**
 * /towing-jobs/police-tow-rotation
 *
 * Was deferred in CLAUDE.md because Georgia, Pennsylvania and Indiana rotation
 * rules could not be confirmed. Indiana now can be, from the State Police's own
 * procedure; Florida's rule chapter was rewritten effective 6 January 2026 and
 * has been read in its current form. Georgia, Pennsylvania and Michigan still
 * cannot, so the page names them as unconfirmed rather than describing them —
 * the same treatment the private-property page gives Indiana and Georgia.
 *
 * Boundaries:
 *  - The /towing-jobs hub keeps the channel summary and points here. Do not
 *    restate its framing (applications vs sales vs found).
 *  - The California page carries the CHP program in its market context. This
 *    page cites the same two CHP sources for different, shorter claims and
 *    does not reuse that prose.
 *  - Heavy quick-clearance programs (TRIP, RISC, MIT) belong to
 *    heavy-duty-towing-accounts. Mention, then refer across.
 *
 * SERP note (checked 2026-10-22): "how to get on police tow rotation list"
 * returns municipal codes and city and county rotation pages (ecode360,
 * Sacramento, Beaumont, Santa Fe, Lehi). Primary sources rank but each covers
 * one jurisdiction; nothing compares what state patrols require side by side,
 * which is the gap.
 */

import type { TowingJobsChild } from './index';
import type { SourceRef } from '../towing';

const FL_APPLICATIONS: SourceRef = {
  label: 'Fla. Admin. Code R. 15B-9.0031 — Applications to be an Authorized Wrecker Operator; Requirements for Wrecker Operators (effective 1-6-2026)',
  url: 'https://www.flrules.org/gateway/RuleNo.asp?title=WRECKER%20QUALIFICATIONS%20AND%20ALLOCATION%20SYSTEM&ID=15B-9.0031',
  supports:
    'Applications on form HSMV 60323 with a certified FDLE criminal background check, which "may file an application at any time with the applicable troop"; "A wrecker operator\'s physical place of business must be located in that zone", with a separate physical place of business for each additional zone; a public sign and a public phone answered at the place of business; Division approval of each driver before use; minimum garage liability of $300,000 combined single limit and garage keeper\'s legal liability of $50,000 for each loss, certificates due with the application and 30 days before each policy expires; review of the Business Tax receipt; inspection of the place of business and storage facilities; E-Verify compliance; denial where the operator "fails to maintain any local or state license required for the operation of a wrecker service".',
  checkedAt: '2026-10-22',
};

const FL_RESPONSE: SourceRef = {
  label: 'Fla. Admin. Code R. 15B-9.004 — Response to Calls (effective 1-6-2026)',
  url: 'https://www.flrules.org/gateway/RuleNo.asp?title=WRECKER%20QUALIFICATIONS%20AND%20ALLOCATION%20SYSTEM&ID=15B-9.004',
  supports:
    'An authorized wrecker operator "shall respond to the scene within thirty (30) minutes (or a reasonable time under the existing conditions and circumstances, as determined by the division)"; a late operator notifies the Highway Patrol, and the duty officer cancels the call, rotates the operator "to the bottom of the list for the zone" and calls the next operator; a call is forfeited, with the same rotation, in listed circumstances including an unsafe wrecker or an unsafe, unapproved or impaired driver.',
  checkedAt: '2026-10-22',
};

const FL_CHAPTER: SourceRef = {
  label: 'Fla. Admin. Code Ch. 15B-9 — Wrecker Qualifications and Allocation System',
  url: 'https://www.flrules.org/gateway/ChapterHome.asp?Chapter=15B-9',
  supports:
    'The chapter\'s rules, all effective 1-6-2026, including zones and the number of authorized operators per zone, call allocation, wrecker classification, storage facilities, and maximum rates for towing and storage.',
  checkedAt: '2026-10-22',
};

const IN_ENF031: SourceRef = {
  label: 'Indiana State Police — Standard Operating Procedure ENF-031, Wrecker Service – Selection of (effective November 7, 2017)',
  url: 'https://secure.in.gov/isp/files/Wrecker-Service-Selection-of.pdf',
  supports:
    '"Each district shall establish and maintain a wrecker rotation log", with separate logs for small to medium wreckers, heavy duty wreckers and recoveries; an annual Wrecker Service Application that must be returned to remain on or be added to the log; a file holding the application, documentation of insurance coverage and written complaints; the factors a district commander weighs, including response times, inadequate training, improperly licensed operators and broken equipment; certified letters and removal after consultation with the Legal Office; and that troopers "shall request the wrecker service chosen by the owner/driver" except in listed circumstances.',
  checkedAt: '2026-10-22',
};

const WA_LETTER: SourceRef = {
  label: 'WAC 204-91A-060 — Application and qualifications for letter of appointment',
  url: 'https://app.leg.wa.gov/WAC/default.aspx?cite=204-91A-060',
  supports:
    'A letter of appointment requires a signed letter of contractual agreement listing maximum tow rates and two years of towing industry experience within the previous five years.',
  checkedAt: '2026-08-28',
};

const WA_CHAPTER: SourceRef = {
  label: 'Chapter 204-91A WAC — Registered tow truck operators',
  url: 'https://app.leg.wa.gov/wac/default.aspx?cite=204-91A&full=true',
  supports:
    'Washington State Patrol tow truck classes defined by size, equipment and capability; which classes count as recovery trucks for patrol requests; and a minimum four-hour driver training course every five years for drivers responding to patrol-initiated calls.',
  checkedAt: '2026-08-28',
};

const WA_DOL: SourceRef = {
  label: 'Washington State Department of Licensing — Registered tow truck operators (RTTO)',
  url: 'https://dol.wa.gov/professional-licenses/registered-tow-truck-operators-rtto',
  supports:
    'Washington licenses Registered Tow Truck Operators, and the licensing is administered by the Department of Licensing.',
  checkedAt: '2026-08-28',
};

const CHP_PROGRAM: SourceRef = {
  label: 'California Highway Patrol — Rotation Tow Program',
  url: 'https://www.chp.ca.gov/programs-services/for-law-enforcement/rotation-tow-program/',
  supports:
    'That the CHP runs a Rotation Tow Program, entered voluntarily, which the CHP describes as not intended to be a main source of income.',
  checkedAt: '2026-08-27',
};

const CHP_AGREEMENT: SourceRef = {
  label: 'California Highway Patrol — Tow Service Agreement (2025–2026)',
  url: 'https://www.chp.ca.gov/siteassets/exams/examination-study-guides/061-2025-02008---2025-2026-tsa--final.pdf',
  supports:
    'Approved tow truck driver training within the previous five years, Department of Justice fingerprint submission, and a certificate of insurance giving the CHP at least 30 days\' written notice of cancellation or expiry.',
  checkedAt: '2026-08-27',
};

export const policeRotation: TowingJobsChild = {
  slug: 'police-tow-rotation',
  h1: 'How to Get on a Police Tow Rotation List',
  title: 'How to Get on a Police Tow Rotation List | OptimizeIndex',
  description:
    'How state patrols run tow rotation lists, what Florida, Indiana, Washington and California require to get on and stay on, and why nobody can sell you a place.',
  lede:
    'You get on a police tow rotation list by applying to the agency that dispatches tows on the roads you cover, and meeting the standard it publishes. Each agency that runs one keeps its own list, usually divided by zone or district, and city and county departments can keep separate ones. Where the rules are published, they ask for the same few things in different words: a real place of business in the zone, approved drivers, insurance on file, a response time, and a way to be taken off again.',
  published: '2026-10-23T06:09:09+05:00',
  updated: '2026-10-23T06:09:09+05:00',

  sections: [
    {
      id: 'who-runs-it',
      question: 'Who runs a rotation list, and why there is no single one',
      answer:
        'The agency with jurisdiction over the road. Where a state patrol runs one, it covers the highways that patrol polices, split into zones or districts, and a city or county department can keep another for its own streets. Getting on one does not put you on the next, and each has its own application.',
      detail: [
        '**Florida** divides each Highway Patrol troop into zones, and an operator can be listed in more than one zone only with a separate physical place of business, and separate wreckers and drivers, in each.',
        '**Indiana** leaves it to each State Police district. Every district keeps its own wrecker rotation log, and keeps separate logs for small to medium wreckers, heavy-duty wreckers and recoveries.',
        '**Washington** works through letters of appointment under the State Patrol\'s rules in chapter 204-91A of the Washington Administrative Code, with truck classes defined by size and equipment.',
        '**California** runs a Rotation Tow Program through the Highway Patrol, entered voluntarily and governed by a Tow Service Agreement.',
        'So the first step is a map rather than a form. List every agency that dispatches tows on the roads your trucks actually reach, then find out which list each one keeps and for which zone.',
      ],
    },
    {
      id: 'what-they-check',
      question: 'What the agencies that publish their rules actually check',
      answer:
        'Four things recur: where the business physically is, who drives the trucks, what insurance is on file, and how fast you arrive. The detail differs by state. The four below are the ones we could read in each agency\'s own documents; a state we could not confirm that way is named, not described.',
      detail: [
        '**Florida (Highway Patrol, rule chapter 15B-9, rewritten effective January 2026).** Applications go on form HSMV 60323 with a certified criminal background check from the Florida Department of Law Enforcement, and can be filed with the troop at any time. The physical place of business must be in the zone, carry a sign identifying it as a wrecker operator, and answer a public phone line. Each driver needs the Division\'s approval before taking a call. Minimum cover includes $300,000 combined single limit garage liability and $50,000 garage keeper\'s legal liability for each loss, from insurers authorised in Florida, with certificates sent with the application and again 30 days before each policy expires. The Division inspects the place of business and the storage facilities in the zone before admitting anyone, and checks E-Verify compliance.',
        '**Indiana (State Police procedure ENF-031).** Each district sends every wrecker service in its area a Wrecker Service Application once a year, and a service must return it to stay on the log or be considered for it. The district keeps that application, documentation of insurance coverage and every written complaint on file. The minimum qualifications are set out in the application form itself, which we could not obtain, so they are not listed here.',
        '**Washington (State Patrol, chapter 204-91A WAC).** A letter of appointment requires two years of towing industry experience within the previous five and a signed letter of contractual agreement listing your maximum tow rates. Drivers who respond to patrol-initiated calls need a minimum four-hour training course every five years.',
        '**California (Highway Patrol Tow Service Agreement).** Drivers must have completed an approved tow truck driver training program within the previous five years, applicants submit fingerprints to the Department of Justice, and the insurance certificate has to give the CHP at least 30 days\' written notice before the policy is cancelled or expires. How that program fits the state\'s market is on our California towing page.',
        '**Georgia, Pennsylvania and Michigan.** We could not confirm state rotation rules for these from a primary source, so they are not described here. Ask the State Patrol post or troop that covers your area for its current requirements in writing.',
      ],
    },
    {
      id: 'licence-first',
      question: 'Licensing comes before the list',
      answer:
        'In some states the rotation application is the second gate. The first is whatever licence the state or city requires to run a towing business at all, and a patrol will not put an operator on its list, or keep one there, without it.',
      detail: [
        'Washington licenses Registered Tow Truck Operators through its Department of Licensing, a different agency from the State Patrol that issues letters of appointment. Eligibility for patrol work starts as a licensing question.',
        'Florida\'s rule has the Division review the operator\'s current Business Tax receipt for its address in the zone, requires every driver to hold a valid REAL ID-compliant licence for the type of wrecker they drive, and tells troop commanders to recommend denial where an operator fails to maintain any local or state licence required to run a wrecker service.',
        'Indiana\'s procedure lists improperly licensed operators among the performance problems a district commander weighs when deciding whether a service stays on the log.',
      ],
    },
    {
      id: 'staying-on',
      question: 'Staying on the list',
      answer:
        'Admission is not permanent. The published rules describe the ways off: a missed response, a driver the agency has not approved, complaints, a lapsed policy, or an application found to be false. A rotation list is a standard you keep meeting, not a form you file once.',
      detail: [
        '**Florida** expects an authorised operator to reach the scene within 30 minutes of acknowledging a call, or a reasonable time the Division sets for the conditions. An operator who will be late has to tell the Highway Patrol; the duty officer then cancels the call, passes it to the next operator and rotates the late one to the bottom of the zone\'s list. A call is also forfeited, with the same drop to the bottom, when the wrecker cannot safely do the job or the driver is unsafe, unapproved or suspected of impairment.',
        '**Indiana** district commanders weigh complaints from the public and from troopers; performance issues including response times, inadequate operator training and broken equipment; equipment violations of state law or federal motor carrier rules; and unsafe operation at removals. Where a problem can be remedied, the district sends a certified letter setting out what must change. A service can be removed after consultation with the State Police legal office, and one found to have knowingly falsified its application is told by certified letter that it will no longer be used.',
        'The practical habit is to keep the agency\'s file on you current yourself: certificates renewed before they lapse, driver approvals done before a new hire takes a call, and a written answer to every complaint.',
      ],
    },
    {
      id: 'what-it-is-for',
      question: 'What rotation work is, and what it is not',
      answer:
        'Rotation is the work a patrol sends when a vehicle has to move and the owner has not chosen who moves it. It is non-consensual, in Florida and Washington the rate is capped in writing before the call, and the agency running California\'s program says plainly that it is not meant to carry a business on its own.',
      detail: [
        '**The owner\'s choice comes first.** Indiana\'s procedure tells troopers to request the wrecker service the owner or driver chooses, except when the owner is impaired, injured, absent or in custody, the vehicle is lawfully impounded, or a closer wrecker is needed to clear a hazard or reopen the road. Under a rule like that, rotation volume is what is left once motorists who already have someone to call have called them.',
        '**The price is set before the phone rings.** Florida\'s rule chapter includes maximum rates for towing and storage, and Washington\'s letter of appointment rests on a signed agreement listing your maximum tow rates.',
        '**Capacity, not a foundation.** The California Highway Patrol describes its Rotation Tow Program as voluntary and not intended to be a main source of income. Treat a place on a list as work that fills trucks between the calls you price yourself.',
      ],
    },
    {
      id: 'heavy-crossover',
      question: 'Where heavy-duty work crosses over',
      answer:
        'Heavy recovery usually has its own list. Indiana keeps separate logs for small to medium wreckers, heavy-duty wreckers and recoveries, and Washington defines truck classes by size and equipment, including the classes that count as recovery trucks for patrol requests. A place on the light-duty list is not a place on the heavy one.',
      detail: [
        'When a job could fall into more than one class, Indiana\'s procedure leaves the choice of the most appropriate class to regional dispatch, the district duty officer or the district commander.',
        'State quick-clearance programs for commercial-vehicle incidents, such as Georgia\'s TRIP, Florida\'s RISC and Washington\'s Major Incident Tow program, sit on top of this with their own equipment, training and response requirements. They are covered in our guide to heavy-duty towing accounts.',
      ],
    },
    {
      id: 'where-search-fits',
      question: 'Where search fits, and what OptimizeIndex does here',
      answer:
        'Nowhere in admission. A rotation list is an application decided by the agency against its own published standard, and no website, profile or agency changes that decision. OptimizeIndex does not place operators on rotation lists and will not suggest it can.',
      detail: [
        'Where we help is the other side of the board: the direct calls you price yourself, which are the counterweight to work whose rate was set before the call. Our guide to where towing work comes from compares the channels on who sets the rate.',
      ],
    },
  ],

  faqs: [
    {
      question: 'Is there a national police tow rotation list?',
      answer:
        'No. Each agency keeps its own: a state patrol for the highways it covers, divided into zones or districts, and city and county departments for their own streets. Florida, for example, requires a separate physical place of business in each Highway Patrol zone an operator wants to be listed in.',
    },
    {
      question: 'How fast does a rotation tow have to respond in Florida?',
      answer:
        'Within 30 minutes of acknowledging the call, or a reasonable time the Division sets for the conditions. An operator who will be late must tell the Highway Patrol; the call then goes to the next operator and the late one drops to the bottom of the zone\'s list.',
    },
    {
      question: 'What insurance does Florida Highway Patrol rotation require?',
      answer:
        'The rule\'s minimums include $300,000 combined single limit garage liability and $50,000 garage keeper\'s legal liability for each loss, from insurers authorised in Florida, with certificates sent to the troop commander. Read the current rule for the full list before applying.',
    },
    {
      question: 'Do I have to reapply to stay on an Indiana State Police rotation log?',
      answer:
        'Yes. Each district sends every wrecker service in its area a Wrecker Service Application once a year, and a service must complete and return it to stay on the log or be considered for it.',
    },
    {
      question: 'Can a trooper call a tow company that is not on the rotation list?',
      answer:
        'In Indiana, troopers are told to request the wrecker service the owner or driver chooses, and to depart from that only in set circumstances such as impairment, injury, custody, a lawful impound or a hazard a closer wrecker can clear. Other agencies set their own rules.',
    },
    {
      question: 'Can OptimizeIndex get my towing company on a rotation list?',
      answer:
        'No. Admission is decided by the agency against its own published standard. We do not place operators on rotation lists, and anyone who says they can is describing something they cannot do.',
    },
  ],

  sources: [
    FL_APPLICATIONS,
    FL_RESPONSE,
    FL_CHAPTER,
    IN_ENF031,
    WA_LETTER,
    WA_CHAPTER,
    WA_DOL,
    CHP_PROGRAM,
    CHP_AGREEMENT,
  ],
};
