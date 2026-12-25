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

const SC_38600: SourceRef = {
  label: 'South Carolina Code of Regulations — R. 38-600, Regulation of Wrecker Services (Chapter 38, Article 7, Highway Patrol)',
  url: 'https://www.scstatehouse.gov/coderegs/Chapter%2038.pdf',
  supports:
    'That "Each Highway Patrol Troop will establish zones for towing, and a wrecker rotation list will be prepared for each zone", with separate lists for each category of wreckers; that "A new rotation list will be created each calendar year", that a service wanting to be on next year\'s list "must apply in writing by October 1st and be inspected and qualified prior to December 31st", and that a service not currently on the list "may apply in writing at any time but must first be inspected and qualified"; that a service "must physically have a business within that zone" with the wrecker housed there during normal business hours, defined as at least 8:30 a.m. to 5:00 p.m., Monday through Friday; liability insurance on wreckers and premises of not less than $300,000.00 for a class A wrecker, $500,000.00 for class B and $750,000.00 for class C, and garage keeper\'s liability of not less than $100,000.00 for class A and $200,000.00 for classes B and C; that "There will only be one telephone number for one wrecker service at any one address on rotation. Pagers and cellular phones are not acceptable."; that a service "shall respond, under normal conditions, in a timely manner not to exceed 45 minutes", that a first wrecker forfeits the call and leaves the scene if a second is requested before it arrives, and that a refused or unanswered call loses that rotation call; that the investigating officer determines the owner\'s or driver\'s preference of wrecker service and uses discretionary authority to deny a request that will impair the timely restoration of safe traffic movement; and that proposed fees are submitted with the annual application, the Troop commander determines their reasonableness, and a service found to have excessive fees may resubmit once within five business days of notification, and failure to resubmit reasonable fees disqualifies it from the list until January 1st of the following year. The Highway Patrol\'s Wrecker Rotation Disciplinary Policy was not read.',
  checkedAt: '2026-12-25',
};

const OR_DIV50: SourceRef = {
  label: 'Oregon State Police — Oregon Administrative Rules, Chapter 257, Division 50, Non-Preference Towing (effective 04/09/2024)',
  url: 'https://oregon.gov/sbot/Documents/2024%20Division%2050.pdf',
  supports:
    'That "The non-preference tow rotational list is computer generated and does not favor any one listed tow business", that tow zones are designated by the Oregon State Police Non-preference Tow Program, and that "A listed tow business must have a separate non-preference tow certification for each zone"; that application is made on forms furnished by the Oregon State Police with an inspection report, that the Department gives written notice of its decision within 60 days of receiving an application, and that a certification "is valid for one (1) year unless suspended or revoked"; that each owner and authorized manager "has a minimum of 3 years prior towing experience"; an established place of business within the tow zone, and that "A Storage facility alone does not meet this requirement"; that an authorized driver has passed a background check, and that owners and drivers attend Traffic Incident Management training and drivers complete in-person tow training approved by the Oregon State Police within one year of hire, and that each owner, principal and authorized driver has completed a state or federally recognized training for the class of tow truck they will be operating and submits proof of it with the application; garage keeper\'s legal liability of at least $100,000 for Class A, $200,000 for Class B and $250,000 for Class C; a storage facility of at least 10,000 square feet; that the posted phone number "must be answered 24 hours a day, seven (7) days a week to include holidays"; that Class A and D-A tow trucks "shall be on the road within fifteen minutes" of accepting the request and Class B, C, D-B and D-C within thirty minutes; that an unavailable business is moved to the bottom of the list as if it had responded, and that failing to respond without prior notice may result in suspension or revocation; that the list is used when no preference is stated by the owner, driver or other responsible person; that only the Oregon Department of Transportation may use the State Police list and any other agency adopting a non-preference tow program must establish and use its own; that the Department "does not require and shall not establish, recommend, or in anyway dictate the fee charged for a non-preference tow", while a listed business provides an itemized fee schedule annually and may only charge and collect the fees listed on it for work related to a non-preference tow, which does not include sublet services, rental equipment or repair work after the tow; and that a hearing request "must be received within fifteen (15) days" of the notice. The packet describes itself as an overview and defers to the Secretary of State\'s database, which could not be opened, so amendments after 04/09/2024 are unchecked. Suspension lengths differ between sections and are not stated on the page.',
  checkedAt: '2026-12-25',
};

const NC_0116: SourceRef = {
  label: 'North Carolina Administrative Code — 14B NCAC 07A .0116, Rotation Wrecker Service Regulations (readopted effective January 1, 2019)',
  url: 'http://reports.oah.state.nc.us/ncac/title%2014b%20-%20public%20safety/chapter%2007%20-%20state%20highway%20patrol/subchapter%20a/14b%20ncac%2007a%20.0116.pdf',
  supports:
    'That a wrecker application is completed "on a form designated by the Patrol" and submitted "to the appropriate District First Sergeant", who investigates each applicant; that a service "shall have a full-time business office within that rotation wrecker zone that is staffed and open 8:00 a.m. to 5:00 p.m., Monday through Friday, excluding State holidays, and a storage facility", and that facilities and equipment shall not be shared with another wrecker service; that the owner shall ensure that he or she and each wrecker driver has not been convicted of, pled guilty to, or received a prayer for judgment continued for listed offences, supplies identifying details for the Patrol to obtain criminal history information, and supplies a certified copy of the driving record for the owner and each driver; hook or cargo insurance of $50,000 for each small wrecker and $150,000 for each large wrecker "or as otherwise required by Federal regulation, whichever is greater", and a garage keeper\'s policy covering towed vehicles of $100,000; that "Notification shall not be made to any answering service, pager, or answering machine."; that a service "shall respond, under normal conditions, in a timely manner", with no figure in minutes; that a willful failure to respond places the service at the bottom of the list and by-passes it on the next rotation call; and that where the Troop Commander or designee chooses a contract, zone or other system administered by DOT or a local agency, "the agency rules govern the system".',
  checkedAt: '2026-12-25',
};

const NC_0115: SourceRef = {
  label: 'North Carolina Administrative Code — 14B NCAC 07A .0115, Rotation, Zone, Contract, and Deviation from System (readopted effective January 1, 2019)',
  url: 'http://reports.oah.state.nc.us/ncac/title%2014b%20-%20public%20safety/chapter%2007%20-%20state%20highway%20patrol/subchapter%20a/14b%20ncac%2007a%20.0115.pdf',
  supports:
    'That "The Troop Commander shall arrange for the Telecommunications Center to maintain a rotation wrecker system within each District of the Troop", and that "The Patrol member shall use the wrecker service requested by the vehicle owner or person in apparent control of the motor vehicle to be towed. Patrol members shall not attempt to influence the person\'s choice of wrecker services".',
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
    'That "Placement on a Troop Tow List (TTL) is at the discretion of the Troop Commander" and each troop may adopt additional requirements documented on the Troop Tow List Application Memorandum of Understanding, form ISP 5-382; that the Illinois State Toll Highway Authority handles its own tow list under contracts with individual towing firms; that "In the event there is a vacancy on the TTL, tow service owners wishing to be considered for placement on the approved list must submit a completed TTLA to the appropriate Troop Commander"; that the tow entity submits its owners, corporate officers and operators of tow vehicles to a background check and includes the results, and provides a certificate of completion of an Illinois Department of Transportation Traffic Incident Management training course for its responding agents; that a service "must agree to be available on a 24-hour basis" and provide day and night telephone numbers, "(The use of an answering machine or pager is not acceptable.)"; that a service "must agree to respond promptly", with no time stated; that the telecommunicator dispatches "the tow service that is closest or has area responsibility and the capability of performing the needed service" and that "When possible, requests for tow services will be distributed equitably."; that the owner or operator "may select the tow service of their preference as long as there will be no undue delay in clearing the roadway"; that grounds for removal include complaints from the public or members of the Department, complaints of excessive charges, failure to respond promptly and avoiding calls of unwanted tows such as abandoned vehicles; that a request for a meeting "must be made in writing and received by the Troop Commander within seven calendar days of the issuance of the Troop Commander\'s letter"; and that placement on the list "shall not create nor should it be interpreted to create a property interest". The directive states no insurance figures and does not cite 625 ILCS 5/4-203.5.',
  checkedAt: '2026-12-25',
};

const IL_STATUTE: SourceRef = {
  label: 'Illinois General Assembly — Illinois Vehicle Code, 625 ILCS 5/4-203.5, Tow rotation list',
  url: 'https://www.ilga.gov/documents/legislation/ilcs/documents/062500050K4-203.5.htm',
  supports:
    'That "Each law enforcement agency whose duties include the patrol of highways in this State shall maintain a tow rotation list"; that "The towing service does not need to be located within the jurisdiction of the law enforcement agency"; that a towing service must possess and maintain "comprehensive automobile liability insurance with a minimum combined single limit coverage of $1,000,000", "commercial general liability insurance with limits of not less than $1,000,000 per occurrence, $100,000 minimum garage keepers legal liability insurance, and $100,000 minimum on-hook coverage or cargo insurance"; that "The law enforcement agency may select which towing services meeting the requirements of this subsection (b) shall be included on a tow rotation list" and "may choose to have only one towing service on its tow rotation list"; that "Towing services shall be contacted in the order listed on the appropriate tow rotation list, at which point the towing service shall be placed at the end of that tow rotation list"; and that where the owner or operator is present, not under arrest and has not abandoned the vehicle, and the vehicle is not impeding traffic or posing a risk, "the law enforcement officer shall allow the owner of the vehicle to specify a towing service". Read from a copy of the legislature\'s page saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const SC_FORM: SourceRef = {
  label: 'South Carolina Highway Patrol — SCHP Wrecker Rotation Application, form SCHP-A-006 (revised December 2025)',
  url: 'https://scdps.sc.gov/sites/scdps/files/Documents/schp/docs/SCHP-A-%20006%20Wrecker%20Rotation%20Application%20rev%2012-2025.pdf',
  supports:
    'That the "Application must be completed and submitted to Troop HQ no later than October 1st"; that it must include certificates of insurance and "a Medical Examiner\'s Certificate for each CDL driver"; that "SCHP must be notified within 10 days of all new hires and separations from employment"; and that proposed fees must be approved by the Troop Commander, that services "may not charge fees exceeding the SCHP-approved rates" and "are free to charge a lesser amount". Read from a copy of the form saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const TN_MANUAL: SourceRef = {
  label: 'Tennessee Department of Safety and Homeland Security — Tennessee Highway Patrol Towing Service Standards Manual (revised January 2017)',
  url: 'https://www.tn.gov/content/dam/tn/safety/documents/Towing_Service_Standards_Manual.pdf',
  supports:
    'That the Department establishes a "Tennessee Highway Patrol (THP) Rotating Schedule Towing List", that "Only towing companies passing inspection will be placed" on it, and that it applies "Absent a vehicle owner\'s request for a specific towing company"; that for initial application each form goes to the District Wrecker Lieutenant and "Each year thereafter, towing companies desiring to remain on the Towing List shall resubmit ALL forms"; that towing companies "shall be registered as a Sourcing Bidder within Edison"; that the results of each driver\'s criminal history background check are submitted to the District Wrecker Lieutenant; minimum vehicle liability of $1,000,000 for every class, and minimum garage keeper\'s liability of $75,000 for Class A and D, $150,000 for Class B and $200,000 for Class C, on policies valid for at least six months; that the place of business, storage facility and equipment during normal business hours "shall be located within the towing company\'s approved zone", that the place of business is staffed between 8 a.m. and 5 p.m., Monday through Friday, excluding legal holidays, that no two towing companies may share a storage facility, and that vehicles are stored behind security fencing at least six feet in height; that a company in a county with multiple zones may be listed in each zone only with distinctly separate storage facilities, separate equipment and different business offices in that zone; that companies "shall be available for immediate response twenty-four (24) hours a day, seven (7) days a week"; that a company that "fails to respond in a reasonable length of time, as determined in the sole discretion by the DOSHS Member" is placed at the bottom of the rotation, as is one whose line gives a busy signal; that companies "are restricted to a maximum of two (2) telephone numbers" and "Pagers, answering services, and beepers are not permitted. Cell phones are permitted."; that a company that refuses a call or fails to respond promptly "may be removed or suspended from the Towing List"; that a company may be immediately removed by the District Captain for non-compliance until compliance is verified; and that a notice of appeal from the District Captain\'s initial finding for a proposed suspension is filed "within ten (10) working days from receipt". The copy on tn.gov on 2026-12-25 is dated January 2017; read from a copy saved in a browser that day.',
  checkedAt: '2026-12-25',
};

const MO_304153: SourceRef = {
  label: 'Missouri Revisor of Statutes — RSMo Section 304.153 (effective 28 Aug 2025)',
  url: 'https://revisor.mo.gov/main/OneSection.aspx?section=304.153',
  supports:
    'That a "Tow list" is "a list of approved towing companies compiled, maintained, and utilized by the Missouri state highway patrol or its designee"; that "The Missouri state highway patrol is under no obligation to include or retain the services of any towing company in any contract or agreement with a tow management company or any tow list" and "A towing company is subject to removal from a tow list at any time"; that "an owner or operator\'s request for a specific towing company shall be honored by the Missouri state highway patrol" unless the company cannot or does not respond in a reasonable time or the vehicle poses an immediate traffic hazard; that a towing company or tow truck arriving at the scene of an accident without having been called by an officer, a firefighter in a city not within a county, a Department of Transportation employee or the driver or owner "shall be prohibited from towing the vehicle from the scene", unless rendering emergency aid or during a declared state of emergency, a class D misdemeanor for a first violation; and that the section does not apply to counties of the third or fourth classification. It does not say how the patrol builds a list or what it requires to join one. Read from a copy saved in a browser on 2026-12-25.',
  checkedAt: '2026-12-25',
};

const TX_2308209: SourceRef = {
  label: 'Texas Occupations Code — Chapter 2308, Sec. 2308.209, Tow Rotation List in Certain Counties',
  url: 'https://statutes.capitol.texas.gov/Docs/OC/pdf/OC.2308.pdf',
  supports:
    'That the section "applies only to the unincorporated area of a county" in three population categories; that "The sheriff\'s office may maintain a list of towing companies to perform nonconsent tows of motor vehicles initiated by a peace officer investigating a traffic collision or a traffic incident"; that the sheriff\'s office contacts successive towing companies on the list until one agrees to carry out the tow; that the commissioners court adopts policies ensuring equal distribution of nonconsent tows and consumer protection, including fair pricing; that the list is available for public inspection; and that in a county with such a list a person commits an offense by arriving at a scene to perform a nonconsent tow without first being contacted by the sheriff\'s office. It does not mention the Department of Public Safety or the Texas Highway Patrol. Read from a copy saved in a browser on 2026-12-25.',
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
    'How state patrols run tow rotation lists: what eleven agencies\' own rules require to get on and stay on, and why nobody can sell you a place.',
  lede:
    'You get on a police tow rotation list by applying to the agency that dispatches tows on the roads you cover, and meeting the standard it publishes. Each agency that runs one keeps its own list, usually divided by zone or district, and city and county departments can keep separate ones. Where the rules are published, they ask for the same few things in different words: a real place of business in the zone, approved drivers, insurance on file, a response time, and a way to be taken off again.',
  published: '2026-10-23T06:09:09+05:00',
  // Georgia and Pennsylvania added 2026-12-25; Michigan's statute and one
  // county's list the same day.
  // South Carolina, Oregon, North Carolina and Illinois added later that day.
  updated: '2026-12-25T20:00:00+05:00',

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
        '**South Carolina** has each Highway Patrol troop set zones for towing, with a rotation list for each zone and a separate list for each category of wrecker.',
        '**Oregon** has a single State Police Non-Preference Tow Program. It designates the tow zones, a business needs a separate certification for each zone it works, and the rules describe the list as computer generated. Only the Department of Transportation may share that list; any other agency has to keep its own.',
        '**North Carolina** has each Troop Commander arrange a rotation wrecker system within each district of the troop. A companion rule says that if the Troop Commander or a designee chooses to use a contract, zone or other system administered by the Department of Transportation or a local agency, that agency\'s rules govern the system.',
        '**Illinois** calls it a Troop Tow List. Placement is at the discretion of the Troop Commander, each troop may add requirements of its own, and the tollways are handled separately by the Toll Highway Authority under contracts with individual towing firms. The directive does not describe a strict rotation: the telecommunicator sends the tow service that is closest or has area responsibility and can do the job, and requests are distributed equitably when possible. The state statute behind every Illinois list is stricter about order: towing services are contacted in the order listed, and the one contacted is then placed at the end of the list.',
        '**Tennessee** keeps a Rotating Schedule Towing List through the Highway Patrol, administered in each district by a District Wrecker Lieutenant. In a county with more than one zone, a company can be listed in each zone only with separate storage, separate equipment and a different business office there.',
        '**Missouri and Texas** are the ones where we found a statute but no patrol rulebook. Missouri law defines a tow list as one compiled, maintained and utilized by the State Highway Patrol or its designee, and lets officers use a tow management company instead. The Texas section we could read puts a tow rotation list with the sheriff\'s office, in the unincorporated area of certain counties only, and does not mention the Highway Patrol.',
        '**Michigan** shows the county layer. In Allegan County the list is kept by the county\'s Central Dispatch, not by a police agency: a Non-Preference Towing Rotation of contractors who have signed the county\'s agreement, with the county divided into service areas. That is one county\'s arrangement. We could not confirm how the Michigan State Police runs its own.',
        'So the first step is a map rather than a form. List every agency that dispatches tows on the roads your trucks actually reach, then find out which list each one keeps and for which zone.',
      ],
    },
    {
      id: 'what-they-check',
      question: 'What the agencies that publish their rules actually check',
      answer:
        'Four things recur: where the business physically is, who drives the trucks, what insurance is on file, and how fast you arrive. The detail differs by state. The eleven below are the ones we could read in each agency\'s own documents; Michigan comes last with its statute and one county\'s list, because the State Police\'s own rules could not be confirmed.',
      detail: [
        '**Florida (Highway Patrol, rule chapter 15B-9, rewritten effective January 2026).** Applications go on form HSMV 60323 with a certified criminal background check from the Florida Department of Law Enforcement, and can be filed with the troop at any time. The physical place of business must be in the zone, carry a sign identifying it as a wrecker operator, and answer a public phone line. Each driver needs the Division\'s approval before taking a call. Minimum cover includes $300,000 combined single limit garage liability and $50,000 garage keeper\'s legal liability for each loss, from insurers authorised in Florida, with certificates sent with the application and again 30 days before each policy expires. The Division inspects the place of business and the storage facilities in the zone before admitting anyone, and checks E-Verify compliance.',
        '**Indiana (State Police procedure ENF-031).** Each district sends every wrecker service in its area a Wrecker Service Application once a year, and a service must return it to stay on the log or be considered for it. The district keeps that application, documentation of insurance coverage and every written complaint on file. The minimum qualifications are set out in the application form itself, which we could not obtain, so they are not listed here.',
        '**Washington (State Patrol, chapter 204-91A WAC).** A letter of appointment requires two years of towing industry experience within the previous five and a signed letter of contractual agreement listing your maximum tow rates. Drivers who respond to patrol-initiated calls need a minimum four-hour training course every five years.',
        '**California (Highway Patrol Tow Service Agreement).** Drivers must have completed an approved tow truck driver training program within the previous five years, applicants submit fingerprints to the Department of Justice, and the insurance certificate has to give the CHP at least 30 days\' written notice before the policy is cancelled or expires. How that program fits the state\'s market is on our California towing page.',
        '**Georgia (Department of Public Safety Policy 7.05, revised November 2024).** The window is the thing to know: a service on a list must reapply in writing every year, the Post sends reminders by 1 October to be returned by 15 November, and no service is let on once the year\'s list has been set. The policy also says the Post Commander has no obligation to include any wrecker service. The application asks for proof of at least twelve months of pre-paid insurance and a three-year certified Motor Vehicle Report for every driver. Vehicles are towed to and stored at a storage area in the same county, with listed exceptions, behind at least six-foot fencing and with access to a towed vehicle seven days a week. Garage Keepers Legal Liability cover of $50,000.00 or more is required on each storage area, and a service may give at most two telephone numbers for dispatch.',
        '**Pennsylvania (State Police Field Regulation FR 6-2, dated August 2026).** The application is Form SP 6-151, made to each installation, and an approved service reapplies every two years. The business has to be open at least 40 hours, Monday to Friday, between 0700 and 1700, with its fees posted at the storage facility. It has to be directly accessible 24 hours a day on one telephone number, and the regulation says in terms that an answering service or device does not count. Minimum garage-keeper\'s insurance is $100,000 for light duty, $150,000 for medium duty, $200,000 for heavy duty and $250,000 for a recovery service, and the storage lot needs a barrier at least six feet high. A waitlist is created only when at least five services per tow class are already active in a tow zone.',
        '**South Carolina (regulation 38-600).** A new list is made each calendar year. A service that wants to be on next year\'s list applies in writing by 1 October and has to be inspected and qualified before 31 December; a service not currently on the list may apply in writing at any time, but must be inspected and qualified first. The business must physically be in the zone, with the wrecker housed there during normal business hours, which the regulation sets at 8:30 a.m. to 5:00 p.m., Monday to Friday, at the least. Liability insurance on wreckers and premises is not less than $300,000.00 for a class A wrecker, $500,000.00 for class B and $750,000.00 for class C, and garage keeper\'s liability not less than $100,000.00 for class A and $200,000.00 for classes B and C, with separate minimums by class for vehicles and cargo in transit. One telephone number is allowed for a service at an address, and the regulation says pagers and cellular phones are not acceptable. Proposed fees go in with the annual application, and the Troop commander decides whether they are reasonable. The application itself is form SCHP-A-006 (revised December 2025). It goes to Troop headquarters no later than 1 October with certificates of insurance and a Medical Examiner\'s Certificate for each CDL driver, the Patrol has to be told within 10 days of every new hire and departure, and the approved fees are the most a service may charge on a rotation call.',
        '**Oregon (State Police rules, chapter 257 division 50, as effective April 2024).** The application goes on State Police forms with an inspection report, and the Department gives its decision in writing within 60 days. A certification is valid for one year. Each owner and authorised manager needs at least three years of prior towing experience. The business needs an established place of business in the tow zone, and a storage facility alone does not meet that. The rules define an authorised driver as one who has passed a background check. Owners and drivers send proof of recognised training for the class of tow truck they operate with the application and attend Traffic Incident Management training within a year of hire, and drivers also complete an in-person tow training course the State Police approve within a year of hire. Among the insurance minimums, garage keeper\'s legal liability is at least $100,000 for Class A, $200,000 for Class B and $250,000 for Class C. The storage facility has to be at least 10,000 square feet, and the posted phone number has to be answered 24 hours a day, seven days a week. The State Police\'s packet, which sits on the State Board of Towing\'s pages, describes itself as an overview and points to the Secretary of State\'s database for the complete current rules. We could not open that database, so check it for anything later than April 2024.',
        '**North Carolina (State Highway Patrol rule 14B NCAC 07A .0116).** The application goes on a Patrol form to the District First Sergeant, who investigates each applicant. The service needs a full-time business office in the rotation wrecker zone, staffed and open 8:00 a.m. to 5:00 p.m., Monday to Friday, excluding State holidays, and a storage facility; facilities and equipment may not be shared with another wrecker service. The owner has to ensure that neither the owner nor any driver has one of the listed convictions, guilty pleas or prayers for judgment continued, and supplies each person\'s details for the Patrol\'s criminal history check and a certified driving record for each. Hook or cargo insurance is $50,000 for each small wrecker and $150,000 for each large one, or more where a federal regulation requires it, and garage keeper\'s insurance on towed vehicles is $100,000. Rotation calls go to the owner, an operator or an employee: the rule says notification shall not be made to any answering service, pager or answering machine.',
        '**Illinois (State Police directive ENF-016, revised December 2024).** An owner applies when there is a vacancy on the Troop Tow List, by sending the Troop Commander a completed Troop Tow List Application Memorandum of Understanding, form ISP 5-382. The tow business submits its owners, corporate officers and tow vehicle operators to a background check and sends the results with the application. It also gives the Troop Commander a certificate showing that the people who will respond have completed an Illinois Department of Transportation Traffic Incident Management course. It has to agree to be available on a 24-hour basis and keep day and night telephone numbers up to date, and the directive says an answering machine or pager is not acceptable. The directive itself gives no insurance figures; the state\'s tow rotation list statute does. It requires comprehensive automobile liability insurance with a minimum combined single limit of $1,000,000, commercial general liability of not less than $1,000,000 per occurrence, and at least $100,000 each of garage keepers legal liability and on-hook or cargo cover. The statute also says a towing service does not need to be located within the agency\'s jurisdiction, and that an agency may select which qualifying services go on its list and may choose to have only one.',
        '**Tennessee (Highway Patrol Towing Service Standards Manual; the copy on the department\'s site is dated January 2017).** Every form goes to the District Wrecker Lieutenant for the first application, and a company that wants to stay on the list resubmits all of them each year. The company has to be registered as a Sourcing Bidder in Edison, the state\'s purchasing system, and only a company that passes inspection is listed. The results of each driver\'s criminal history background check go to the Lieutenant. Minimum vehicle liability is $1,000,000 for every class, and garage keeper\'s liability $75,000 for Class A and D, $150,000 for Class B and $200,000 for Class C, on policies valid for at least six months. The place of business, the storage facility and, during business hours, the equipment have to be in the approved zone; the office is staffed 8 a.m. to 5 p.m., Monday to Friday, excluding legal holidays; no two companies may share a storage facility; and towed vehicles sit behind security fencing at least six feet high.',
        '**Michigan (state law, and one county).** We could not confirm the State Police\'s own rotation rules from a primary source, so they are not described here; ask the post that covers your area for its current requirements in writing. Two things could be read. State law (MCL 257.676c) makes it a civil infraction, with a civil fine of $1,000.00, to travel to the scene of a crash or a disabled vehicle and solicit towing business there. It does not apply when a law enforcement agency with jurisdiction or a person involved asked for the service, or when an operator who is not there to solicit offers help to a stranded motorist. So in Michigan a list, or the motorist\'s own call, is how a truck lawfully gets sent. The other is Allegan County, where Central Dispatch\'s policy (effective January 2018, revised October 2019) has a contractor sign the county\'s Non-Preference Towing Services Agreement, divides the county into service areas that the Director reviews at least once a year, and counts a contractor\'s location as its office during normal daytime hours, 8:00 a.m. to 5:00 p.m., not wherever its drivers and trucks are after hours. Another Michigan county may do it differently.',
        '**Missouri and Texas (statute only).** Neither state\'s patrol rules for joining a list could be found, so they are not described. Missouri\'s statute says the State Highway Patrol is under no obligation to include or retain any towing company, and that a company is subject to removal from a tow list at any time. It also bars a tow truck that was not called by an officer, a Department of Transportation employee or the driver or owner from towing a vehicle from the scene of an accident, with a class D misdemeanor for a first violation, and it does not apply in counties of the third or fourth classification. In the Texas counties with a sheriff\'s list, the commissioners court adopts the policies, which have to ensure equal distribution of nonconsent tows and fair pricing, the list is open to public inspection, and arriving at a scene to perform a nonconsent tow without first being contacted by the sheriff\'s office is an offence.',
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
        '**South Carolina** asks for a response, under normal conditions, in a timely manner not to exceed 45 minutes. If a second wrecker is requested before the first arrives, the first forfeits the call and has to leave the scene. The service has to accept collect calls from the Department, and a call that is refused or goes unanswered loses that rotation call. A service whose fees are found excessive is notified and may resubmit them once, within five business days of the notice; if it does not resubmit reasonable fees, it is disqualified from the list until 1 January of the following year.',
        '**Oregon** measures when the truck leaves, not when it arrives. Class A and D-A tow trucks must be on the road within fifteen minutes of the business accepting the request, and Class B, C, D-B and D-C trucks within thirty. A business that is unavailable is moved to the bottom of the list as if it had taken the call, and failing to respond without having told the State Police beforehand may result in suspension or revocation. A hearing request has to be received within 15 days of the notice. The rules give suspension lengths in more than one section and the figures differ, so read the section your own notice cites.',
        '**North Carolina** gives no figure in minutes; the rule says a service shall respond, under normal conditions, in a timely manner. A willful failure to respond puts the service at the bottom of the list and has it by-passed on the next rotation call. An appeal against removal has to be made in writing within 20 calendar days of receiving the notice.',
        '**Illinois** asks a service to respond promptly and names no time. The grounds for removal include complaints from the public or from members of the Department, complaints of excessive charges, failure to respond promptly, and avoiding unwanted tows such as abandoned vehicles. An owner who wants a meeting about a complaint has to ask in writing, and the request must reach the Troop Commander within seven calendar days of the date the Commander\'s letter is issued. The directive also says a place on the list does not create a property interest.',
        '**Tennessee** gives no figure in minutes. A company has to be available for immediate response 24 hours a day, seven days a week, and one that fails to respond in a reasonable length of time, which the manual leaves to the sole discretion of the officer, is placed at the bottom of the rotation while the next company is called. The same happens if the Department gets a busy signal. A company that refuses a call or fails to respond promptly may be removed or suspended, the District Captain may remove a company immediately for non-compliance until compliance is verified, and a notice of appeal against a proposed suspension has to be filed within ten working days of receiving the Captain\'s initial finding.',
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
        '**Six more states\' versions.** North Carolina tells Patrol members to use the wrecker service the owner or the person in apparent control of the vehicle asks for, and not to try to influence the choice. South Carolina has the investigating officer establish the owner\'s or driver\'s preference, with discretion to deny a request that would delay getting traffic moving safely again. Illinois lets the owner or operator pick a tow service as long as there will be no undue delay in clearing the roadway. Oregon\'s list is the one used when no preference is stated. Tennessee\'s list applies absent a vehicle owner\'s request for a specific towing company. Missouri\'s statute says an owner\'s or operator\'s request for a specific towing company shall be honoured by the State Highway Patrol unless the company cannot or does not respond in a reasonable time, or the vehicle poses an immediate traffic hazard.',
        '**The price is set before the phone rings.** Florida\'s rule chapter includes maximum rates for towing and storage, and Washington\'s letter of appointment rests on a signed agreement listing your maximum tow rates. Oregon goes the other way: its rules say the Department shall not establish, recommend or dictate the fee for a non-preference tow, but a listed business files an itemized fee schedule every year and may charge only the fees on it for the tow; sublet services, rented equipment and repair work done after the tow sit outside the schedule.',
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
