/**
 * /towing-jobs/police-tow-rotation
 *
 * Was deferred in CLAUDE.md because Georgia, Pennsylvania and Indiana rotation
 * rules could not be confirmed. Indiana now can be, from the State Police's own
 * procedure; Florida's rule chapter was rewritten effective 6 January 2026 and
 * has been read in its current form. Georgia and Pennsylvania were added on
 * 2026-12-25, each from the agency's own document read in full that day:
 * Georgia DPS Policy 7.05 (the host that would not resolve in October now
 * does) and Pennsylvania State Police Field Regulation FR 6-2.
 *
 * Michigan, also 2026-12-25: the State Police's own rotation rules are still
 * unconfirmed and the page says so. What it does carry is MCL 257.676c from
 * the legislature's site and one county's list, Allegan County Central
 * Dispatch's Non-Preference Towing Services Policy. Both sites refuse
 * scripted fetches; the owner opened them in a browser and saved the
 * documents, and they were read from those copies. Do not let the Allegan
 * policy stand in for the State Police or for Michigan as a whole: it is one
 * county's dispatch centre, and every sentence that uses it names the county.
 *
 * Wording to keep when editing the two new states: Georgia's policy gives no
 * response time in minutes ("a reasonable amount of time"), and says a missed
 * pattern "may result in" suspension. Pennsylvania's grounds lead to a
 * No-Contact Order, which is the regulation's own term; do not call it removal.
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

const GA_705: SourceRef = {
  label: 'Georgia Department of Public Safety — Policy 7.05, Wrecker Qualifications/Rotation Lists (revised 11/4/2024)',
  url: 'https://dps.georgia.gov/document/document/705-wrecker-qualifications-rotation-lists-revision-november-4-2024/download',
  supports:
    'That a Georgia State Patrol Post\'s Wrecker Rotation List "is valid for one year, beginning each January 1", that services "must reapply annually, in writing", with Post reminders sent by October 1 to be returned by November 15, and that services "are not permitted entry on a Wrecker Rotation List once the annual List has been established"; that the Post Commander "has no obligation to include any Wrecker Service"; that an owner or part-owner may not have more than one business on a given Post\'s list; that the application requires proof of a minimum of twelve months pre-paid insurance and a 3-year certified Motor Vehicle Report for each driver; towing and storing to a storage area within the same county, with listed exceptions, enclosed by a minimum of 6-ft. fencing and giving reasonable access to towed vehicles seven days a week; Garage Keepers Legal Liability insurance of $50,000.00 or more on each storage area; a maximum of two telephone numbers for dispatch; a Large Wrecker minimum of 35,000 pounds GVWR and 80,000 pounds towing capacity; that a service "shall arrive within a reasonable amount of time", with no figure in minutes; that a reasonable request by the owner or driver for a specific tow service is honoured for that incident and "Advance blanket requests ... will not be honored"; that failing to respond to three or more calls in one calendar month "may result in suspension", that accepting a call and then failing to respond may bring suspension after a single incident, and that excessive or unreasonable rates or fees, including gate fees, administrative fees and card fees, are a ground for suspension; and that a request for review must be received within 15 days of the suspension notice.',
  checkedAt: '2026-12-25',
};

const PA_FR62: SourceRef = {
  label: 'Pennsylvania State Police — Field Regulation FR 6-2, Emergency Towing and Highway Assistance (dated 8/12/2026)',
  url: 'https://www.pa.gov/content/dam/copapwp-pagov/en/psp/documents/regs-manuals/fr_6-2.pdf',
  supports:
    'That a towing service applies "to each installation from which it wishes to receive such calls" on Form SP 6-151 and that approved services "shall reapply every two years"; that the business "shall be directly accessible 24 hours a day, by one telephone number" and that "The employment of answering services or devices is not considered as making a business \'directly accessible.\'"; business hours of a minimum of 40 hours, Monday through Friday, between 0700 and 1700, with fees posted at the storage facility; that the place of business "shall be able to reach the central area of the municipality within 30 minutes for light- and medium-duty emergency towing service and within 45 minutes for heavy-duty"; minimum garage-keeper\'s insurance of $100,000 for light duty, $150,000 for medium duty, $200,000 for heavy duty and $250,000 for a recovery service; a storage lot barrier at least six feet high; that "Under no circumstances shall the \'nearest available\' emergency towing service be called", except to honour a vehicle owner\'s or operator\'s request for a specific service or automobile club or as the regulation otherwise permits; that a waitlist is created only if at least five services per tow class are already active in a tow zone; that subcontracting is allowed only if the service first contacted arrives on scene and determines that specialised equipment is needed; that Troop T follows the Pennsylvania Turnpike Commission\'s procedures for rotational dispatching; that grounds for requesting a No-Contact Order include three instances of inability to respond within the service\'s control in any six-month period, and three instances of response times exceeding 15 minutes beyond the predetermined timeframe in any six-month period without notice of an extended arrival time; and that a hearing request must be postmarked within ten calendar days.',
  checkedAt: '2026-12-25',
};

const MI_676C: SourceRef = {
  label: 'Michigan Legislature — Michigan Vehicle Code, MCL 257.676c (complete through PA 114 of 2026)',
  url: 'https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-257-676c',
  supports:
    'That a person shall not travel to the scene of a motor vehicle accident or a disabled vehicle on public property, property open to the public or a state trunk line highway and solicit business for a wrecker, recovery or towing service, a civil infraction carrying a civil fine of $1,000.00; that this does not apply where a law enforcement agency with jurisdiction or an individual involved requests the service, or where an operator who is not there to solicit offers assistance to a stranded motorist; and that, subject to section 252d, the law enforcement agency at the scene "shall permit an owner or operator of a motor vehicle to request the towing, wrecker, or recovery service or roadside assistance service of his or her choice" unless the vehicle is involved in a suspected criminal activity, fatality or law enforcement investigation, is being impounded, or the requested service is unavailable or cannot respond in a timely manner and the vehicle is creating a road or safety hazard as determined by law enforcement at the scene. It does not describe how any agency runs a rotation list.',
  checkedAt: '2026-12-25',
};

const MI_ALLEGAN: SourceRef = {
  label: 'Allegan County, Michigan — Central Dispatch, Non-Preference Towing Information (Non-Preference Towing Services Policy 2110-02-02-01, effective January 1, 2018, revised October 2019)',
  url: 'https://www.allegancounty.org/departments/central-dispatch/non-preference-towing-information',
  supports:
    'For Allegan County only, not the Michigan State Police and not the state: that Allegan County Central Dispatch may establish a Non-Preference Towing Rotation of qualified contractors; that contractors sign the County\'s Non-Preference Towing Services Agreement; that a violation may result in the loss of the qualification, that the Director investigates complaints made in writing and not anonymously, and that a suspension or termination is given in writing; that the county is divided into service areas set by the Central Dispatch Director and reviewed at least annually; that a contractor\'s location is its office during normal daytime hours, 8:00 a.m. to 5:00 p.m., and not where drivers or equipment are after hours; and that every tow call is logged with the type of preference (owner\'s, officer or non-preference), with the logs open to public inspection on written request.',
  checkedAt: '2026-12-25',
};

export const policeRotation: TowingJobsChild = {
  slug: 'police-tow-rotation',
  h1: 'How to Get on a Police Tow Rotation List',
  title: 'How to Get on a Police Tow Rotation List | OptimizeIndex',
  description:
    'How state patrols run tow rotation lists: what Florida, Georgia, Pennsylvania, Indiana, Washington and California require, and why nobody can sell you a place.',
  lede:
    'You get on a police tow rotation list by applying to the agency that dispatches tows on the roads you cover, and meeting the standard it publishes. Each agency that runs one keeps its own list, usually divided by zone or district, and city and county departments can keep separate ones. Where the rules are published, they ask for the same few things in different words: a real place of business in the zone, approved drivers, insurance on file, a response time, and a way to be taken off again.',
  published: '2026-10-23T06:09:09+05:00',
  // Georgia and Pennsylvania added 2026-12-25; Michigan's statute and one
  // county's list the same day.
  updated: '2026-12-25T14:00:00+05:00',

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
        '**Georgia** keeps a list at each State Patrol Post. A list is valid for one year from 1 January, and the Department of Public Safety\'s policy does not let an owner or part-owner have more than one business on the same Post\'s list.',
        '**Pennsylvania** has a towing service apply to each State Police installation it wants calls from. Troop T, which polices the Turnpike, follows the Pennsylvania Turnpike Commission\'s procedures for rotational dispatching instead.',
        '**Michigan** shows the county layer. In Allegan County the list is kept by the county\'s Central Dispatch, not by a police agency: a Non-Preference Towing Rotation of contractors who have signed the county\'s agreement, with the county divided into service areas. That is one county\'s arrangement. We could not confirm how the Michigan State Police runs its own.',
        'So the first step is a map rather than a form. List every agency that dispatches tows on the roads your trucks actually reach, then find out which list each one keeps and for which zone.',
      ],
    },
    {
      id: 'what-they-check',
      question: 'What the agencies that publish their rules actually check',
      answer:
        'Four things recur: where the business physically is, who drives the trucks, what insurance is on file, and how fast you arrive. The detail differs by state. The six below are the ones we could read in each agency\'s own documents; Michigan comes last with its statute and one county\'s list, because the State Police\'s own rules could not be confirmed.',
      detail: [
        '**Florida (Highway Patrol, rule chapter 15B-9, rewritten effective January 2026).** Applications go on form HSMV 60323 with a certified criminal background check from the Florida Department of Law Enforcement, and can be filed with the troop at any time. The physical place of business must be in the zone, carry a sign identifying it as a wrecker operator, and answer a public phone line. Each driver needs the Division\'s approval before taking a call. Minimum cover includes $300,000 combined single limit garage liability and $50,000 garage keeper\'s legal liability for each loss, from insurers authorised in Florida, with certificates sent with the application and again 30 days before each policy expires. The Division inspects the place of business and the storage facilities in the zone before admitting anyone, and checks E-Verify compliance.',
        '**Indiana (State Police procedure ENF-031).** Each district sends every wrecker service in its area a Wrecker Service Application once a year, and a service must return it to stay on the log or be considered for it. The district keeps that application, documentation of insurance coverage and every written complaint on file. The minimum qualifications are set out in the application form itself, which we could not obtain, so they are not listed here.',
        '**Washington (State Patrol, chapter 204-91A WAC).** A letter of appointment requires two years of towing industry experience within the previous five and a signed letter of contractual agreement listing your maximum tow rates. Drivers who respond to patrol-initiated calls need a minimum four-hour training course every five years.',
        '**California (Highway Patrol Tow Service Agreement).** Drivers must have completed an approved tow truck driver training program within the previous five years, applicants submit fingerprints to the Department of Justice, and the insurance certificate has to give the CHP at least 30 days\' written notice before the policy is cancelled or expires. How that program fits the state\'s market is on our California towing page.',
        '**Georgia (Department of Public Safety Policy 7.05, revised November 2024).** The window is the thing to know: a service on a list must reapply in writing every year, the Post sends reminders by 1 October to be returned by 15 November, and no service is let on once the year\'s list has been set. The policy also says the Post Commander has no obligation to include any wrecker service. The application asks for proof of at least twelve months of pre-paid insurance and a three-year certified Motor Vehicle Report for every driver. Vehicles are towed to and stored at a storage area in the same county, with listed exceptions, behind at least six-foot fencing and with access to a towed vehicle seven days a week. Garage Keepers Legal Liability cover of $50,000.00 or more is required on each storage area, and a service may give at most two telephone numbers for dispatch.',
        '**Pennsylvania (State Police Field Regulation FR 6-2, dated August 2026).** The application is Form SP 6-151, made to each installation, and an approved service reapplies every two years. The business has to be open at least 40 hours, Monday to Friday, between 0700 and 1700, with its fees posted at the storage facility. It has to be directly accessible 24 hours a day on one telephone number, and the regulation says in terms that an answering service or device does not count. Minimum garage-keeper\'s insurance is $100,000 for light duty, $150,000 for medium duty, $200,000 for heavy duty and $250,000 for a recovery service, and the storage lot needs a barrier at least six feet high. A waitlist is created only when at least five services per tow class are already active in a tow zone.',
        '**Michigan (state law, and one county).** We could not confirm the State Police\'s own rotation rules from a primary source, so they are not described here; ask the post that covers your area for its current requirements in writing. Two things could be read. State law (MCL 257.676c) makes it a civil infraction, with a civil fine of $1,000.00, to travel to the scene of a crash or a disabled vehicle and solicit towing business there. It does not apply when a law enforcement agency with jurisdiction or a person involved asked for the service, or when an operator who is not there to solicit offers help to a stranded motorist. So in Michigan a list, or the motorist\'s own call, is how a truck lawfully gets sent. The other is Allegan County, where Central Dispatch\'s policy (effective January 2018, revised October 2019) has a contractor sign the county\'s Non-Preference Towing Services Agreement, divides the county into service areas that the Director reviews at least once a year, and counts a contractor\'s location as its office during normal daytime hours, 8:00 a.m. to 5:00 p.m., not wherever its drivers and trucks are after hours. Another Michigan county may do it differently.',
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
        '**Georgia** gives no response time in minutes; its policy says a service shall arrive within a reasonable amount of time. Failing to respond to three or more calls in one calendar month may result in suspension, and a service that accepts a call and then does not turn up may be suspended after a single incident. Charging excessive or unreasonable rates or fees is also a ground, and the policy names gate fees, administrative fees and card fees. A request for review has to reach the Department within 15 days of the suspension notice.',
        '**Pennsylvania** ties the clock to where you are: the place of business has to be able to reach the central area of the municipality within 30 minutes for light and medium duty, and within 45 minutes for heavy duty. The regulation\'s sanction is a No-Contact Order. The grounds for requesting one include three instances in any six months of being unable to respond for reasons within the service\'s control, and three instances in any six months of arriving more than 15 minutes past the set time without giving notice of a later arrival. A hearing request has to be postmarked within ten calendar days.',
        '**Allegan County, Michigan** says a violation of its policy may result in the loss of the qualification. The Central Dispatch Director investigates complaints that are made in writing and are not anonymous, and a suspension or termination is given in writing. Every tow call is logged with the type of preference, whether the owner\'s, an officer\'s or none, and the logs are open to public inspection on written request, so a contractor can check how the calls in its area were handed out.',
        'The practical habit is to keep the agency\'s file on you current yourself: certificates renewed before they lapse, driver approvals done before a new hire takes a call, and a written answer to every complaint.',
      ],
    },
    {
      id: 'what-it-is-for',
      question: 'What rotation work is, and what it is not',
      answer:
        'Rotation is the work a patrol sends when a vehicle has to move and the owner has not chosen who moves it. It is non-consensual, in Florida and Washington the rate is capped in writing before the call, and the agency running California\'s program says plainly that it is not meant to carry a business on its own.',
      detail: [
        '**The owner\'s choice comes first.** Indiana\'s procedure tells troopers to request the wrecker service the owner or driver chooses, except when the owner is impaired, injured, absent or in custody, the vehicle is lawfully impounded, or a closer wrecker is needed to clear a hazard or reopen the road. Under a rule like that, rotation volume is what is left once motorists who already have someone to call have called them. Georgia\'s policy honours a reasonable request for a specific tow service, made for that incident; it says advance blanket requests will not be honoured. Pennsylvania\'s regulation forbids calling the nearest available service, except to honour an owner\'s or operator\'s request for a specific service or automobile club, or as the regulation otherwise permits. Michigan puts the rule in statute: the agency at the scene shall permit an owner or operator to request the towing or roadside service of their choice, unless the vehicle is involved in a suspected crime, a fatality or an investigation, is being impounded, or the chosen service is unavailable or cannot respond in a timely manner while the vehicle is creating a hazard.',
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
        'One boundary follows from the rules above. Pennsylvania does not count an answering service or device as making a business directly accessible, so the number a State Police installation calls has to be answered by your own people. Our AI voice agent answers the calls customers make to you; it does not go on a line a program requires a person to answer.',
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
      question: 'When can a towing company apply to a Georgia State Patrol rotation list?',
      answer:
        'Once a year. Georgia\'s policy makes each Post\'s list valid for one year from 1 January, has services reapply in writing with reminders sent by 1 October and due back by 15 November, and does not allow a service onto a list once that year\'s list has been set. The Post Commander is not obliged to include any service.',
    },
    {
      question: 'Can an answering service take Pennsylvania State Police rotation calls?',
      answer:
        'No. Pennsylvania\'s regulation requires the business to be directly accessible 24 hours a day on one telephone number, and says the employment of answering services or devices is not considered as making a business directly accessible.',
    },
    {
      question: 'Is it legal to drive to a crash scene and offer a tow in Michigan?',
      answer:
        'Not to solicit. MCL 257.676c makes it a civil infraction, with a civil fine of $1,000.00, to travel to the scene of an accident or a disabled vehicle and solicit business for a wrecker, recovery or towing service. It does not apply when a law enforcement agency with jurisdiction or a person involved requested the service, or when an operator who is not there to solicit offers help to a stranded motorist. This describes the statute; it is not legal advice on a particular stop.',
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
    GA_705,
    PA_FR62,
    MI_676C,
    MI_ALLEGAN,
  ],
};
