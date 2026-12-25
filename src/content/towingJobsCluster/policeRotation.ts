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
 * South Carolina, Oregon, North Carolina and Illinois were added later on
 * 2026-12-25, from R. 38-600 on the legislature's site, the State Police's
 * own packet of OAR 257-050 (on the State Board of Towing's pages), 14B NCAC 07A on the Office of
 * Administrative Hearings' site, and ISP directive ENF-016. Limits to keep:
 * Oregon's 15 and 30 minutes are "on road" times, not arrival times, and its
 * suspension lengths differ between sections, so no single length is stated;
 * North Carolina and Illinois give no response time in minutes; Illinois's
 * insurance figures are in the statute (625 ILCS 5/4-203.5), not the directive,
 * and must be attributed to the statute; South Carolina's application form and disciplinary policy
 * were not read. Tennessee, Missouri, Colorado, Oklahoma, Texas, New York,
 * Ohio and Virginia were tried the same day and could not be confirmed; see
 * CONTENT_GAPS.
 *
 * Later still on 2026-12-25 the owner saved copies of pages whose sites refuse
 * this machine, and these were read from those copies: the Tennessee Highway
 * Patrol's Towing Service Standards Manual (the copy on tn.gov is dated
 * January 2017, and the page says so), RSMo 304.153, Texas Occupations Code
 * 2308.209, 625 ILCS 5/4-203.5 and South Carolina's application form.
 * Missouri and Texas are statute only: neither patrol's own rotation rules
 * were found, and the page must not imply otherwise. The Texas section covers
 * a sheriff's list in certain counties and does not mention DPS.
 *
 * Layout (2026-12-25): one section per state, after a side-by-side section
 * that keeps the id what-they-check because the link map hangs the California
 * link on it. The ids who-runs-it, what-they-check, staying-on,
 * heavy-crossover and where-search-fits are used elsewhere; keep them.
 * The ten states added that day were trimmed to the list, getting on and
 * staying on. Insurance minimums, storage sizes, fence heights and truck
 * classes for those states were left out on purpose: an applicant reads them
 * in the agency's own document, and every figure here is one more thing to go
 * stale. Each source's `supports` text is PRINTED ON THE PAGE under Sources, so
 * it is kept to what the page states and nothing more. Florida, Indiana,
 * Washington and California keep their original wording, moved, because that
 * is the text that was ranking.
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
    'The yearly list at each State Patrol Post: valid for one year from January 1, reapplication in writing with reminders by October 1 due back by November 15, and no entry once the list is set; that the Post Commander "has no obligation to include any Wrecker Service"; one business per owner on a Post\'s list; arrival "within a reasonable amount of time", with no figure in minutes; suspension for missed calls; the owner\'s request for a specific service; and review requested within 15 days.',
  checkedAt: '2026-12-25',
};

const PA_FR62: SourceRef = {
  label: 'Pennsylvania State Police — Field Regulation FR 6-2, Emergency Towing and Highway Assistance (dated 8/12/2026)',
  url: 'https://www.pa.gov/content/dam/copapwp-pagov/en/psp/documents/regs-manuals/fr_6-2.pdf',
  supports:
    'Application to each installation on Form SP 6-151 and reapplication every two years; that the business "shall be directly accessible 24 hours a day, by one telephone number" and that answering services or devices do not count; the 30-minute and 45-minute reach to the municipality; the waitlist once five services per tow class are active; the owner\'s request as the exception to not calling the nearest available service; Troop T and the Turnpike Commission; the grounds for a No-Contact Order; and a hearing request postmarked within ten calendar days.',
  checkedAt: '2026-12-25',
};

const SC_38600: SourceRef = {
  label: 'South Carolina Code of Regulations — R. 38-600, Regulation of Wrecker Services (Chapter 38, Article 7, Highway Patrol)',
  url: 'https://www.scstatehouse.gov/coderegs/Chapter%2038.pdf',
  supports:
    'Zones set by each Highway Patrol Troop with a list for each; a new list each calendar year, with application in writing by October 1st and inspection before December 31st, or at any time for a service not yet listed; a business physically within the zone; a response "in a timely manner not to exceed 45 minutes" under normal conditions; the forfeited call, and the call lost when a collect call is refused or unanswered; the owner\'s or driver\'s preference; and proposed fees judged for reasonableness by the Troop commander.',
  checkedAt: '2026-12-25',
};

const OR_DIV50: SourceRef = {
  label: 'Oregon State Police — Oregon Administrative Rules, Chapter 257, Division 50, Non-Preference Towing (effective 04/09/2024)',
  url: 'https://oregon.gov/sbot/Documents/2024%20Division%2050.pdf',
  supports:
    'The State Police\'s packet of the rules, which calls itself an overview and defers to the Secretary of State\'s database. Tow zones and a separate certification for each; application on State Police forms, a decision within 60 days and a one-year certification; three years of prior towing experience for owners and managers; a place of business in the zone, which a storage facility alone does not meet; trucks on the road within fifteen or thirty minutes of accepting, by class; the move to the bottom of the list when unavailable; that the Department does not set the fee but receives a fee schedule annually; and a hearing request within 15 days.',
  checkedAt: '2026-12-25',
};

const NC_0116: SourceRef = {
  label: 'North Carolina Administrative Code — 14B NCAC 07A .0116, Rotation Wrecker Service Regulations (readopted effective January 1, 2019)',
  url: 'http://reports.oah.state.nc.us/ncac/title%2014b%20-%20public%20safety/chapter%2007%20-%20state%20highway%20patrol/subchapter%20a/14b%20ncac%2007a%20.0116.pdf',
  supports:
    'Application on a Patrol form to the District First Sergeant; a full-time business office in the rotation wrecker zone, staffed 8:00 a.m. to 5:00 p.m., Monday through Friday, and a storage facility; that notification "shall not be made to any answering service, pager, or answering machine"; response "in a timely manner", with no figure in minutes; the consequence of a willful failure to respond; and that another agency\'s rules govern where the Troop Commander or designee uses its system.',
  checkedAt: '2026-12-25',
};

const NC_0115: SourceRef = {
  label: 'North Carolina Administrative Code — 14B NCAC 07A .0115, Rotation, Zone, Contract, and Deviation from System (readopted effective January 1, 2019)',
  url: 'http://reports.oah.state.nc.us/ncac/title%2014b%20-%20public%20safety/chapter%2007%20-%20state%20highway%20patrol/subchapter%20a/14b%20ncac%2007a%20.0115.pdf',
  supports:
    'That the Troop Commander arranges a rotation wrecker system within each District of the Troop, and that the Patrol member uses the wrecker service requested by the owner or the person in apparent control of the vehicle without attempting to influence the choice.',
  checkedAt: '2026-12-25',
};

const NC_0119: SourceRef = {
  label: 'North Carolina Administrative Code — 14B NCAC 07A .0119, Hearing Procedures (readopted effective January 1, 2019)',
  url: 'http://reports.oah.state.nc.us/ncac/title%2014b%20-%20public%20safety/chapter%2007%20-%20state%20highway%20patrol/subchapter%20a/14b%20ncac%2007a%20.0119.pdf',
  supports:
    'That a wrecker service removed from the rotation list may appeal to the Troop Commander or designee in writing, within 20 calendar days of receipt of the notice.',
  checkedAt: '2026-12-25',
};

const IL_ENF016: SourceRef = {
  label: 'Illinois State Police — Directive ENF-016, Tows (revised 12-09-2024)',
  url: 'https://isp.illinois.gov/StaticFiles/docs/DepartmentDirectives/ENF-016%20DIR.pdf',
  supports:
    'That placement on a Troop Tow List "is at the discretion of the Troop Commander" and troops may add requirements; application when there is a vacancy, on form ISP 5-382; the background check of owners, officers and operators; 24-hour availability, with an answering machine or pager not acceptable; responding promptly, with no time stated; dispatch of the closest capable service, with requests distributed equitably when possible; the owner\'s choice; the seven-calendar-day meeting request; no property interest in a place on the list; and the separate tollway list.',
  checkedAt: '2026-12-25',
};

const IL_STATUTE: SourceRef = {
  label: 'Illinois General Assembly — Illinois Vehicle Code, 625 ILCS 5/4-203.5, Tow rotation list',
  url: 'https://www.ilga.gov/documents/legislation/ilcs/documents/062500050K4-203.5.htm',
  supports:
    'That every agency patrolling highways maintains a tow rotation list; that a towing service need not be located within the agency\'s jurisdiction; that the agency may select which qualifying services to include and "may choose to have only one"; that services are contacted in the order listed and then placed at the end of the list; and the owner\'s right to specify a towing service. Read from a copy saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const SC_FORM: SourceRef = {
  label: 'South Carolina Highway Patrol — SCHP Wrecker Rotation Application, form SCHP-A-006 (revised December 2025)',
  url: 'https://scdps.sc.gov/sites/scdps/files/Documents/schp/docs/SCHP-A-%20006%20Wrecker%20Rotation%20Application%20rev%2012-2025.pdf',
  supports:
    'The form number and revision, that it goes to Troop headquarters no later than October 1st, and that services "may not charge fees exceeding the SCHP-approved rates". Read from a copy saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const TN_MANUAL: SourceRef = {
  label: 'Tennessee Department of Safety and Homeland Security — Tennessee Highway Patrol Towing Service Standards Manual (revised January 2017)',
  url: 'https://www.tn.gov/content/dam/tn/safety/documents/Towing_Service_Standards_Manual.pdf',
  supports:
    'The copy on tn.gov, dated January 2017. The Rotating Schedule Towing List and the District Wrecker Lieutenant; inspection before listing; every form resubmitted each year; the business, storage and equipment within the approved zone, and separate facilities for each zone; at most two telephone numbers, and "Pagers, answering services, and beepers are not permitted"; immediate response 24 hours a day; a reasonable length of time "as determined in the sole discretion" of the officer; removal or suspension for refusing a call; the vehicle owner\'s request; and appeal within ten working days. Read from a copy saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const MO_304153: SourceRef = {
  label: 'Missouri Revisor of Statutes — RSMo Section 304.153 (effective 28 Aug 2025)',
  url: 'https://revisor.mo.gov/main/OneSection.aspx?section=304.153',
  supports:
    'The definition of a tow list kept by the State Highway Patrol or its designee; that the patrol "is under no obligation to include or retain the services of any towing company" and a company "is subject to removal from a tow list at any time"; that an owner\'s or operator\'s request for a specific towing company is honoured, with two exceptions; the bar on towing from an accident scene without being called; and that the section does not apply to counties of the third or fourth classification. It does not say how the patrol builds a list. Read from a copy saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const TX_2308209: SourceRef = {
  label: 'Texas Occupations Code — Chapter 2308, Sec. 2308.209, Tow Rotation List in Certain Counties',
  url: 'https://statutes.capitol.texas.gov/Docs/OC/pdf/OC.2308.pdf',
  supports:
    'That the section applies only to the unincorporated area of certain counties; that the sheriff\'s office "may maintain a list of towing companies to perform nonconsent tows"; the commissioners court\'s policies; public inspection of the list; and the offence of arriving to perform a nonconsent tow without being contacted by the sheriff\'s office. It does not mention the Texas Highway Patrol. Read from a copy saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const MI_676C: SourceRef = {
  label: 'Michigan Legislature — Michigan Vehicle Code, MCL 257.676c (complete through PA 114 of 2026)',
  url: 'https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-257-676c',
  supports:
    'The civil infraction, with a civil fine of $1,000.00, for travelling to a crash or disabled vehicle to solicit towing business, and its two exceptions; and that the agency at the scene "shall permit an owner or operator of a motor vehicle to request the towing, wrecker, or recovery service or roadside assistance service of his or her choice", with listed exceptions. It does not describe how any agency runs a rotation list.',
  checkedAt: '2026-12-25',
};

const MI_ALLEGAN: SourceRef = {
  label: 'Allegan County, Michigan — Central Dispatch, Non-Preference Towing Information (Non-Preference Towing Services Policy 2110-02-02-01, effective January 1, 2018, revised October 2019)',
  url: 'https://www.allegancounty.org/departments/central-dispatch/non-preference-towing-information',
  supports:
    'Allegan County only, not the Michigan State Police: the county Central Dispatch\'s Non-Preference Towing Rotation and the agreement contractors sign; service areas set by the Director and reviewed at least annually; and tow call logs open to public inspection on written request.',
  checkedAt: '2026-12-25',
};

export const policeRotation: TowingJobsChild = {
  slug: 'police-tow-rotation',
  h1: 'How to Get on a Police Tow Rotation List',
  title: 'How to Get on a Police Tow Rotation List | OptimizeIndex',
  description:
    'How state patrols run tow rotation lists: what eleven agencies\' own rules require to get on and stay on, and why nobody can sell you a place.',
  lede:
    'You get on a police tow rotation list by applying to the agency that dispatches tows on the roads you cover, and meeting the standard it publishes. Each agency that runs one keeps its own list, usually divided by zone or district, and city and county departments can keep separate ones. Where the rules are published, they ask for the same few things in different words: a real place of business in the zone, approved drivers, insurance on file, a response time, and a way to be taken off again.',
  published: '2026-10-23T06:09:09+05:00',
  // Georgia and Pennsylvania added 2026-12-25; Michigan's statute and one
  // county's list the same day.
  // South Carolina, Oregon, North Carolina and Illinois added later that day.
  // Reorganised by state and trimmed the same day: see the note at the top.
  updated: '2026-12-25T22:00:00+05:00',

  sections: [
    {
      id: 'who-runs-it',
      question: 'Who runs a rotation list, and why there is no single one',
      answer:
        'The agency with jurisdiction over the road. Where a state patrol runs one, it covers the highways that patrol polices, split into zones or districts, and a city or county department can keep another for its own streets. Getting on one does not put you on the next, and each has its own application.',
      detail: [
        'So the first step is a map rather than a form. List every agency that dispatches tows on the roads your trucks actually reach, then find out which list each one keeps and for which zone.',
        'The agencies below are the ones whose own rules we could read. They are set side by side first, then each state has its own section, so you can go straight to yours.',
      ],
    },
    {
      id: 'what-they-check',
      question: 'What the agencies that publish their rules actually check',
      answer:
        'Four things recur: where the business physically is, who drives the trucks, what insurance is on file, and how fast you arrive. Set against each other, the eleven agencies differ most on when you can apply, how the response is measured, and whether anything but a person may answer the phone.',
      detail: [
        '**Florida.** A list for each zone of a Highway Patrol troop. Apply to the troop at any time. On scene within 30 minutes of acknowledging the call, or a reasonable time the Division sets.',
        '**Indiana.** A log for each State Police district. An application every year. The minimum qualifications are in a form we could not obtain.',
        '**Washington.** A State Patrol letter of appointment, which needs two years of towing experience within the previous five.',
        '**California.** The Highway Patrol\'s Rotation Tow Program, entered under a Tow Service Agreement.',
        '**Georgia.** A list at each State Patrol Post, set once a year, with reapplications due back by 15 November. Arrival within a reasonable amount of time; no minutes are stated.',
        '**Pennsylvania.** An application to each State Police installation, every two years. A reach of 30 or 45 minutes, by duty class. An answering service or device does not count as being reachable.',
        '**South Carolina.** A list for each zone of a Highway Patrol troop, new each calendar year. Apply by 1 October for next year\'s list, or at any time if you are not yet on one. Not to exceed 45 minutes under normal conditions.',
        '**Oregon.** One State Police program, by tow zone, certified for a year at a time. On the road within 15 or 30 minutes of accepting, by class.',
        '**North Carolina.** A rotation wrecker system in each district. A timely manner; no minutes are stated. No rotation calls to an answering service, pager or answering machine.',
        '**Illinois.** A Troop Tow List, applied to when there is a vacancy. Respond promptly; no time is stated.',
        '**Tennessee.** A Highway Patrol list by district and zone, with every form resubmitted each year. A reasonable length of time, at the officer\'s discretion. No answering services.',
      ],
    },
    {
      id: 'florida',
      question: 'Florida: Highway Patrol rule chapter 15B-9',
      answer:
        'Florida divides each Highway Patrol troop into zones, and an operator can be listed in more than one zone only with a separate physical place of business, and separate wreckers and drivers, in each.',
      detail: [
        '**Getting on (rule chapter 15B-9, rewritten effective January 2026).** Applications go on form HSMV 60323 with a certified criminal background check from the Florida Department of Law Enforcement, and can be filed with the troop at any time. The physical place of business must be in the zone, carry a sign identifying it as a wrecker operator, and answer a public phone line. Each driver needs the Division\'s approval before taking a call. Minimum cover includes $300,000 combined single limit garage liability and $50,000 garage keeper\'s legal liability for each loss, from insurers authorised in Florida, with certificates sent with the application and again 30 days before each policy expires. The Division inspects the place of business and the storage facilities in the zone before admitting anyone, and checks E-Verify compliance.',
        '**Staying on.** Florida expects an authorised operator to reach the scene within 30 minutes of acknowledging a call, or a reasonable time the Division sets for the conditions. An operator who will be late has to tell the Highway Patrol; the duty officer then cancels the call, passes it to the next operator and rotates the late one to the bottom of the zone\'s list. A call is also forfeited, with the same drop to the bottom, when the wrecker cannot safely do the job or the driver is unsafe, unapproved or suspected of impairment.',
      ],
    },
    {
      id: 'indiana',
      question: 'Indiana: State Police procedure ENF-031',
      answer:
        'Indiana leaves it to each State Police district. Every district keeps its own wrecker rotation log, and keeps separate logs for small to medium wreckers, heavy-duty wreckers and recoveries.',
      detail: [
        '**Getting on.** Each district sends every wrecker service in its area a Wrecker Service Application once a year, and a service must return it to stay on the log or be considered for it. The district keeps that application, documentation of insurance coverage and every written complaint on file. The minimum qualifications are set out in the application form itself, which we could not obtain, so they are not listed here.',
        '**Staying on.** District commanders weigh complaints from the public and from troopers; performance issues including response times, inadequate operator training and broken equipment; equipment violations of state law or federal motor carrier rules; and unsafe operation at removals. Where a problem can be remedied, the district sends a certified letter setting out what must change. A service can be removed after consultation with the State Police legal office, and one found to have knowingly falsified its application is told by certified letter that it will no longer be used.',
      ],
    },
    {
      id: 'washington',
      question: 'Washington: State Patrol letters of appointment',
      answer:
        'Washington works through letters of appointment under the State Patrol\'s rules in chapter 204-91A of the Washington Administrative Code, with truck classes defined by size and equipment.',
      detail: [
        '**Getting on.** A letter of appointment requires two years of towing industry experience within the previous five and a signed letter of contractual agreement listing your maximum tow rates. Drivers who respond to patrol-initiated calls need a minimum four-hour training course every five years.',
      ],
    },
    {
      id: 'california',
      question: 'California: the Highway Patrol Tow Service Agreement',
      answer:
        'California runs a Rotation Tow Program through the Highway Patrol, entered voluntarily and governed by a Tow Service Agreement.',
      detail: [
        '**Getting on.** Drivers must have completed an approved tow truck driver training program within the previous five years, applicants submit fingerprints to the Department of Justice, and the insurance certificate has to give the CHP at least 30 days\' written notice before the policy is cancelled or expires. How that program fits the state\'s market is on our California towing page.',
      ],
    },
    {
      id: 'georgia',
      question: 'Georgia: Department of Public Safety Policy 7.05',
      answer:
        'Georgia keeps a list at each State Patrol Post under Department of Public Safety Policy 7.05, revised November 2024. A list is valid for one year from 1 January.',
      detail: [
        '**Getting on.** A service on a list reapplies in writing every year: the Post sends reminders by 1 October, they are due back by 15 November, and no service is let on once the year\'s list has been set. The policy says the Post Commander has no obligation to include any wrecker service, and it does not let an owner or part-owner have more than one business on the same Post\'s list.',
        '**Staying on.** The policy gives no response time in minutes; it says a service shall arrive within a reasonable amount of time. Failing to respond to three or more calls in one calendar month may result in suspension, and a service that accepts a call and then does not turn up may be suspended after a single incident. A request for review has to reach the Department within 15 days of the suspension notice.',
      ],
    },
    {
      id: 'pennsylvania',
      question: 'Pennsylvania: State Police Field Regulation FR 6-2',
      answer:
        'Pennsylvania has a towing service apply to each State Police installation it wants calls from, under Field Regulation FR 6-2, dated August 2026. Troop T, which polices the Turnpike, follows the Pennsylvania Turnpike Commission\'s procedures for rotational dispatching instead.',
      detail: [
        '**Getting on.** The application is Form SP 6-151, and an approved service reapplies every two years. The business has to be directly accessible 24 hours a day on one telephone number, and the regulation says in terms that an answering service or device does not count. A waitlist is created only when at least five services per tow class are already active in a tow zone.',
        '**Staying on.** The clock is tied to where you are: the place of business has to be able to reach the central area of the municipality within 30 minutes for light and medium duty, and within 45 minutes for heavy duty. The regulation\'s sanction is a No-Contact Order. The grounds for requesting one include three instances in any six months of being unable to respond for reasons within the service\'s control, and three instances in any six months of arriving more than 15 minutes past the set time without giving notice of a later arrival. A hearing request has to be postmarked within ten calendar days.',
      ],
    },
    {
      id: 'south-carolina',
      question: 'South Carolina: regulation 38-600',
      answer:
        'South Carolina has each Highway Patrol troop set zones for towing under regulation 38-600, with a rotation list for each zone and a new list every calendar year.',
      detail: [
        '**Getting on.** A service that wants to be on next year\'s list applies in writing by 1 October, on form SCHP-A-006 to Troop headquarters, and has to be inspected and qualified before 31 December. A service not currently on the list may apply in writing at any time, but must be inspected and qualified first. The business must physically be in the zone, with the wrecker housed there during normal business hours. Proposed fees go in with the application, and the fees the Troop commander approves are the most a service may charge on a rotation call.',
        '**Staying on.** The response, under normal conditions, is a timely manner not to exceed 45 minutes. If a second wrecker is requested before the first arrives, the first forfeits the call and has to leave the scene. The service has to accept collect calls from the Department, and a call that is refused or goes unanswered loses that rotation call.',
      ],
    },
    {
      id: 'oregon',
      question: 'Oregon: the State Police Non-Preference Tow Program',
      answer:
        'Oregon has a single State Police Non-Preference Tow Program, under chapter 257, division 50 of the state\'s administrative rules. It designates the tow zones, and a business needs a separate certification for each zone it works.',
      detail: [
        '**Getting on.** The application goes on State Police forms with an inspection report, and the Department gives its decision in writing within 60 days. A certification is valid for one year. Each owner and authorised manager needs at least three years of prior towing experience, and the business needs an established place of business in the tow zone; a storage facility alone does not meet that. This comes from the State Police\'s packet of the rules as effective April 2024, which describes itself as an overview and points to the Secretary of State\'s database for the complete current text. We could not open that database, so check it for anything later.',
        '**Staying on.** Oregon measures when the truck leaves, not when it arrives. Class A and D-A tow trucks must be on the road within fifteen minutes of the business accepting the request, and Class B, C, D-B and D-C trucks within thirty. A business that is unavailable is moved to the bottom of the list as if it had taken the call, and failing to respond without having told the State Police beforehand may result in suspension or revocation. A hearing request has to be received within 15 days of the notice. The rules give suspension lengths in more than one section and the figures differ, so read the section your own notice cites.',
      ],
    },
    {
      id: 'north-carolina',
      question: 'North Carolina: State Highway Patrol rule 14B NCAC 07A',
      answer:
        'North Carolina has each Troop Commander arrange a rotation wrecker system within each district of the troop. The rules also say that if the Troop Commander or a designee chooses to use a contract, zone or other system administered by the Department of Transportation or a local agency, that agency\'s rules govern the system.',
      detail: [
        '**Getting on.** The application goes on a Patrol form to the District First Sergeant, who investigates each applicant. The service needs a full-time business office in the rotation wrecker zone, staffed and open 8:00 a.m. to 5:00 p.m., Monday to Friday, excluding State holidays, and a storage facility. Rotation calls go to the owner, an operator or an employee: the rule says notification shall not be made to any answering service, pager or answering machine.',
        '**Staying on.** The rule gives no figure in minutes; it says a service shall respond, under normal conditions, in a timely manner. A willful failure to respond puts the service at the bottom of the list and has it by-passed on the next rotation call. An appeal against removal has to be made in writing within 20 calendar days of receiving the notice.',
      ],
    },
    {
      id: 'illinois',
      question: 'Illinois: State Police directive ENF-016 and the rotation statute',
      answer:
        'Illinois State Police directive ENF-016, revised December 2024, calls it a Troop Tow List, and placement is at the discretion of the Troop Commander. A state statute, 625 ILCS 5/4-203.5, sets requirements for every agency\'s tow rotation list.',
      detail: [
        '**Getting on.** An owner applies when there is a vacancy on the Troop Tow List, by sending the Troop Commander a completed Troop Tow List Application Memorandum of Understanding, form ISP 5-382, and each troop may add requirements of its own. The tow business submits its owners, corporate officers and tow vehicle operators to a background check and sends the results with the application. It has to agree to be available on a 24-hour basis, and the directive says an answering machine or pager is not acceptable. The statute says a towing service does not need to be located within the agency\'s jurisdiction, and that an agency may select which qualifying services go on its list and may choose to have only one. The tollways are handled separately by the Toll Highway Authority under contracts with individual towing firms.',
        '**Staying on.** The directive asks a service to respond promptly and names no time. It does not describe a strict rotation: the telecommunicator sends the tow service that is closest or has area responsibility and can do the job, and requests are distributed equitably when possible. The statute is stricter about order: towing services are contacted in the order listed, and the one contacted is then placed at the end of the list. An owner who wants a meeting about a complaint has to ask in writing, and the request must reach the Troop Commander within seven calendar days of the date the Commander\'s letter is issued. The directive also says a place on the list does not create a property interest.',
      ],
    },
    {
      id: 'tennessee',
      question: 'Tennessee: the Highway Patrol Towing Service Standards Manual',
      answer:
        'Tennessee keeps a Rotating Schedule Towing List through the Highway Patrol, administered in each district by a District Wrecker Lieutenant under the Towing Service Standards Manual. The copy on the department\'s site is dated January 2017.',
      detail: [
        '**Getting on.** Every form goes to the District Wrecker Lieutenant for the first application, and a company that wants to stay on the list resubmits all of them each year. Only a company that passes inspection is listed. The place of business, the storage facility and, during business hours, the equipment have to be in the approved zone, and in a county with more than one zone a company can be listed in each only with separate storage, separate equipment and a different business office there. A company may give at most two telephone numbers, and the manual says pagers, answering services and beepers are not permitted.',
        '**Staying on.** The manual gives no figure in minutes. A company has to be available for immediate response 24 hours a day, seven days a week, and one that fails to respond in a reasonable length of time, which the manual leaves to the sole discretion of the officer, is placed at the bottom of the rotation while the next company is called. A company that refuses a call or fails to respond promptly may be removed or suspended, and a notice of appeal against a proposed suspension has to be filed within ten working days of receiving the District Captain\'s initial finding.',
      ],
    },
    {
      id: 'statute-only',
      question: 'Michigan, Missouri and Texas: the statute, where the patrol rules could not be found',
      answer:
        'In three states we could read a state statute but not the patrol\'s own rules for joining a list, so those rules are not described here. Ask the post or troop that covers your area for its current requirements in writing.',
      detail: [
        '**Michigan.** State law (MCL 257.676c) makes it a civil infraction, with a civil fine of $1,000.00, to travel to the scene of a crash or a disabled vehicle and solicit towing business there. It does not apply when a law enforcement agency with jurisdiction or a person involved asked for the service, or when an operator who is not there to solicit offers help to a stranded motorist. So in Michigan a list, or the motorist\'s own call, is how a truck lawfully gets sent.',
        '**One Michigan county\'s list.** In Allegan County the list is kept by the county\'s Central Dispatch, not by a police agency. A contractor signs the county\'s Non-Preference Towing Services Agreement, the county is divided into service areas that the Director reviews at least once a year, and every tow call is logged with the type of preference, with the logs open to public inspection on written request. That is one county\'s arrangement; another may do it differently.',
        '**Missouri.** The statute (RSMo 304.153) defines a tow list as one compiled, maintained and utilized by the State Highway Patrol or its designee. It says the Patrol is under no obligation to include or retain any towing company, and that a company is subject to removal from a tow list at any time. A tow truck that was not called by an officer, another of the public employees the section lists, or the driver or owner is barred from towing a vehicle from the scene of an accident, except to give emergency aid or in a declared emergency. The section does not apply in counties of the third or fourth classification.',
        '**Texas.** The one section we could read (Occupations Code 2308.209) puts a tow rotation list with the sheriff\'s office, in the unincorporated area of certain counties only, and does not mention the Highway Patrol. Where a sheriff keeps one, the commissioners court adopts the policies, the list is open to public inspection, and arriving at a scene to perform a nonconsent tow without first being contacted by the sheriff\'s office is an offence.',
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
        'The practical habit is to keep the agency\'s file on you current yourself: certificates renewed before they lapse, driver approvals done before a new hire takes a call, and a written answer to every complaint.',
      ],
    },
    {
      id: 'what-it-is-for',
      question: 'What rotation work is, and what it is not',
      answer:
        'Rotation is the work a patrol sends when a vehicle has to move and the owner has not chosen who moves it. It is non-consensual, in Florida and Washington the rate is capped in writing before the call, and the agency running California\'s program says plainly that it is not meant to carry a business on its own.',
      detail: [
        '**The owner\'s choice comes first.** Indiana\'s procedure tells troopers to request the wrecker service the owner or driver chooses, except when the owner is impaired, injured, absent or in custody, the vehicle is lawfully impounded, or a closer wrecker is needed to clear a hazard or reopen the road. Under a rule like that, rotation volume is what is left once motorists who already have someone to call have called them. Georgia, Pennsylvania, North Carolina, South Carolina, Illinois, Tennessee, Missouri and Michigan each put the owner\'s or driver\'s own choice of tow service ahead of the list, in their own words and with their own exceptions.',
        '**The price is set before the phone rings.** Florida\'s rule chapter includes maximum rates for towing and storage, and Washington\'s letter of appointment rests on a signed agreement listing your maximum tow rates. Oregon goes the other way: its rules say the Department shall not establish, recommend or dictate the fee for a non-preference tow, though a listed business files an itemized fee schedule every year.',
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
        'One boundary follows from the rules above. Pennsylvania does not count an answering service or device as making a business directly accessible, North Carolina\'s rule says rotation calls shall not be made to any answering service, pager or answering machine, and Tennessee\'s manual does not permit answering services, so the number a patrol calls in those states has to be answered by your own people. Our AI voice agent answers the calls customers make to you; it does not go on a line a program requires a person to answer.',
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
      question: 'When do I apply for the South Carolina Highway Patrol rotation list?',
      answer:
        'For next year\'s list, in writing by 1 October, and you must be inspected and qualified before 31 December. South Carolina\'s regulation creates a new list each calendar year. A service that is not currently on the list may apply in writing at any time, but has to be inspected and qualified first.',
    },
    {
      question: 'How fast does a tow truck have to respond for the Oregon State Police?',
      answer:
        'Oregon\'s rules set a time to be on the road, not a time to arrive. Class A and D-A tow trucks must be on the road within fifteen minutes of the business accepting the request, and Class B, C, D-B and D-C trucks within thirty. The business gives the State Police an estimated response time when the tow is requested.',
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
    SC_38600,
    OR_DIV50,
    NC_0116,
    NC_0115,
    NC_0119,
    IL_ENF016,
    IL_STATUTE,
    SC_FORM,
    TN_MANUAL,
    MO_304153,
    TX_2308209,
    MI_676C,
    MI_ALLEGAN,
  ],
};
