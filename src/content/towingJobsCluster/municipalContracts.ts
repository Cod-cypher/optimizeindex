/**
 * /towing-jobs/municipal-towing-contracts
 *
 * Built 2026-12-16 after three AI assistants, asked how to bid on municipal
 * towing contracts, each answered from single cities' bid pages and cited no
 * guide. Organised by the solicitation document itself, part by part: what is
 * being bought, how many win, how it is scored, the gates, the money, the
 * process. That axis is what keeps it off the rotation guide, which is
 * organised by agency.
 *
 * Boundaries:
 *  - police-tow-rotation owns rotation lists: who runs one, what each state
 *    patrol requires, staying on. This page names rotation only to show how a
 *    bid-awarded contract differs, cites Sacramento's solicitation for that one
 *    contrast, then refers across.
 *  - private-property-towing-contracts owns contracts awarded by a property
 *    manager. Nothing here is about private lots.
 *  - commercial-towing-accounts owns selling on account to a business. A city
 *    buying fleet towing by low bid is covered here because the route in is a
 *    solicitation, not a sales call.
 *
 * Every figure below is quoted from the city's own document. Insurance limits
 * are deliberately absent: Providence and Ypsilanti state none, and the limits
 * in El Monte, Brenham and Albany were not read line by line, so the page says
 * which coverages are asked for and stops there. El Monte's proposal fee was
 * reported but could not be re-found in the text, so it is not stated.
 *
 * SERP note (checked 2026-12-16, through a search tool rather than a results
 * page): "how to bid on municipal towing contracts" returns cities' own bid
 * pages and solicitation PDFs (Boston, Muskegon, Alameda, Sacramento, Polk
 * County) and BidNet listings. No operator-side guide appeared. Each ranking
 * document covers one city; nothing sets them side by side, which is the same
 * gap the rotation guide fills. "towing contracts for bid" is bid-finder intent
 * and is not targeted.
 */

import type { TowingJobsChild } from './index';
import type { SourceRef } from '../towing';

const PROVIDENCE_IFB: SourceRef = {
  label: 'City of Providence, RI — Invitation for Bids, Towing Services for Abandoned Vehicles (Board of Contract and Supply, bids opened 3/23/2026)',
  url: 'https://www.providenceri.gov/wp-content/uploads/2026/02/PVD26-17-Public-Works-IFB-Towing-Services-For-Abandoned-Vehicles-GF-MT-52283.pdf',
  supports:
    'A "requirements-based service contract" for towing, storage and disposal of abandoned and unclaimed vehicles in which "the City makes no guarantee as to the volume of services"; an initial term of one year with two one-year renewal options "exercisable at the City\'s sole discretion"; that that the issuing department is Public Works; "The City reserves the right to award to one or more responsive and responsible bidders"; award "to the lowest qualified and responsible bidder" after review on a "Pass/Fail" basis; arrival "on-site within sixty (60) minutes of a City request", with liquidated damages of "$200 (light-duty) or $400 (heavy-duty) per occurrence" for missing it; that the contractor "shall own or exclusively lease, at a minimum, five (5) flatbed tow vehicles and two (2) heavy-duty wrecker trucks"; "Prices shall be firm, fixed flat rates"; insurance for commercial general liability, automobile liability and workers\' compensation naming the City as additional insured; that a lien against a vehicle owner "shall be automatically assigned to the City of Providence by virtue of the City being invoiced for the towing services"; no pre-bid conference, written questions by a deadline answered by addendum, with bidders told to monitor "the Department of Purchasing website or BidNet Direct" for addenda, and bids submitted as two copies in sealed envelopes.',
  checkedAt: '2026-12-16',
};

const EL_MONTE_RFP: SourceRef = {
  label: 'City of El Monte, CA — Request for Proposals, Vehicle Towing and Storage Services (issued July 12, 2021)',
  url: 'https://www.elmonteca.gov/DocumentCenter/View/4487',
  supports:
    'That "The City Council intends to award a maximum of two (2) semi-exclusive franchise contracts for towing and secure storage service", for an initial five-year term with two one-year extensions held by the City; a 100-point evaluation in which "Inspection(s) of location, facilities, and equipment" carries 50 points and is "conducted by California Highway Patrol staff" and "Experience and qualifications of professional personnel" carries 30 points; that a proposer must be a party to a CHP agreement authorising participation in the CHP Rotation Tow Program; a franchise fee "in the amount of 25% of the Franchisee\'s Gross Revenues attributable to towing, storage and impound services provided to the City"; "a maximum response time of twenty (20) minutes"; a performance bond "in the amount no less than Fifty Thousand Dollars ($50,000)"; a background investigation of the business, its principals and its drivers by the Police Department; and routine roadside and towing service for City-owned vehicles "at no cost to City".',
  checkedAt: '2026-12-16',
};

const BRENHAM_RFP: SourceRef = {
  label: 'City of Brenham, TX — Request for Proposals, Wrecker & Towing Services, RFP No. 26-001 (published February 5, 2026)',
  url: 'https://docs.cityofbrenham.org/Departments/Finance/purchasing/bid-26-001.pdf',
  supports:
    'A contract "with one or more contractors for non-consent tow services along with tows of City Vehicles and to include impound services", under which "Nothing contained in the contract will prohibit any citizen from utilizing any other wrecker service for a consent tow"; renewal for three additional one-year periods and a total period that "will not exceed four (4) years"; evaluation criteria of 25% for experience and ability, 25% for overall proposed pricing, and 10% each for five further criteria (approach to managing the contract, reputation from references, equipment, the storage facility, and qualified employees), ranked by an evaluation committee; response "on-scene within thirty (30) minutes of notification"; at least two light or medium duty tow trucks and one heavy-duty tow truck; a storage facility "adequate to store a minimum of 100 vehicles on a minimum of two (2) acres", "lighted at night", with "a security fence and recorded video monitoring"; "a thorough background investigation of all personnel, including a check of both driving record and criminal history"; and that the complete RFP and all addenda are posted on the City\'s website.',
  checkedAt: '2026-12-16',
};

const ALBANY_RFP: SourceRef = {
  label: 'City of Albany, OR — Request for Proposals, Vehicle Towing Services for Albany Police Department, COA-RFP #220918 (issued September 12, 2022)',
  url: 'https://albanyoregon.gov/images/stories/finance/bids/575-Vehicle_Towing_Services_at_APD_RFP/2_Vehicle_Towing_Services_for_APD_RFP_91222.pdf',
  supports:
    'That "this contract is exclusive and that all specified towing and related services for APD will be referred to the Contractor"; a three-year term "with the option to renew for two additional one-year terms"; scoring of "Experience & Qualifications 45%", "Cost Proposal" 40%, "Service Approach 10%" and "References" 5%, by a Selection Review Committee of at least three members, with optional interviews; storage "at a properly zoned location within three miles of the City of Albany"; that "The City shall not be responsible for towing and storage charges for penalty tows or non-preference tows" and the contractor looks to the owner for payment; and that the "Contractor is prohibited from utilizing the existence of this contract in its advertising or public relations efforts".',
  checkedAt: '2026-12-16',
};

const YPSILANTI_RFP: SourceRef = {
  label: 'City of Ypsilanti, MI — Request for Proposal, Towing Services for City of Ypsilanti Police Department (issued May 6, 2026)',
  url: 'https://cityofypsilanti.com/DocumentCenter/View/5387/Request-for-Proposal-Towing-Services-2026-2?bidId=',
  supports:
    'That "Companies must operate within three miles of Ypsilanti"; that "Contractors must own or have an exclusive lease for a compliant storage area"; bid points that include "Rate Points: Adjustments based on pricing relative to the normal range for service" and "Personnel Points: Provision of medical insurance to employees"; an initial term of three years; that "The City reserves the right to inspect bidders\' premises prior to award"; five references; a scheduled pre-bid meeting; and one original and two copies delivered to the City Clerk, with a bid opening straight after the deadline.',
  checkedAt: '2026-12-16',
};

const SANTA_FE_ITB: SourceRef = {
  label: 'City of Santa Fe, NM — Invitation to Bid, Light & Heavy Towing Service, ITB # 21/42/B (bids due June 30, 2021)',
  url: 'https://www.santafenm.gov/media/rfps_docs/Final_DRAFT_ITB_Towing_.pdf',
  supports:
    'A request for "pricing for towing services for light and heavy vehicles" for a City division; that "Multiple awards will be made in the best interest of the City"; a four-year term; evaluation "to determine which Bidder offers the lowest cost to the City of Santa Fe"; that "Response time for required tows will be conducted within one hour of requested tow"; a single flat rate that includes hook-up, mileage and other charges; registration with the New Mexico Public Regulation Commission; and that "Bidders may contact ONLY the CPO or his/her designee".',
  checkedAt: '2026-12-16',
};

const SAN_ANTONIO_RFP: SourceRef = {
  label: 'City of San Antonio, TX — Request for Proposals, Management of Towing & Impound Services, RFP 23-117 (advertisement, issued December 6, 2023)',
  url: 'https://webapp1.sanantonio.gov/RFPFiles/RFP_5346_202403130413561.pdf',
  supports:
    'That the City sought "a contractor to manage qualified licensed companies that provide towing services and impound operations for the San Antonio Police Department throughout the City"; an optional pre-submittal conference and a site visit at the City Vehicle Impound Facility; written questions to a named staff contact by a deadline; a prohibition on contacting City officials about the RFP from its release until the contract is posted as an agenda item; and that a vendor must complete the City\'s SAePS Vendor Registration "in order to view the solicitation and submit a response". The advertisement only was read; the full RFP sits behind that registration.',
  checkedAt: '2026-12-16',
};

const SACRAMENTO_RFQ: SourceRef = {
  label: 'City of Sacramento, CA — On-Call Request for Qualifications, Tow Rotation Services (Sacramento Police Department, 2024 application)',
  url: 'https://www.cityofsacramento.gov/content/dam/portal/police/police-services/Tow-Rotation-Program/RFQ%20Towing%20Services%202024%20Application.FINAL.pdf',
  supports:
    'That the City "invites applications from experienced, qualified tow companies to participate in the Tow Rotation Services Program", and that "Tow companies will have the ability to apply to the tow rotation program throughout the term of the RFQ". Cited only for the contrast between open enrolment into a rotation and a contract awarded to a capped number of bidders.',
  checkedAt: '2026-12-16',
};

export const municipalContracts: TowingJobsChild = {
  slug: 'municipal-towing-contracts',
  h1: 'How to Bid on Municipal Towing Contracts',
  title: 'How to Bid on Municipal Towing Contracts | OptimizeIndex',
  description:
    'How cities award towing contracts by bid: what is bought, how many win, how proposals are scored, the gates and the money, from seven cities\' own solicitations.',
  lede:
    'You bid on a municipal towing contract by answering the solicitation the city publishes, on its forms, by its deadline, and nothing else counts. The document tells you what is being bought, how many companies will win, how proposals are scored and what you must already have in place. Seven cities\' own solicitations, read side by side, are built from the same parts and give very different answers inside them: some award to the lowest price, one takes a quarter of the winner\'s gross, and two pay the tower themselves.',
  published: '2026-12-16T04:23:19+05:00',
  updated: '2026-12-16T04:23:19+05:00',

  sections: [
    {
      id: 'what-is-bought',
      question: 'What the city is actually buying',
      answer:
        'Read the scope first, because "towing contract" covers at least four different jobs: police-ordered tows and impound, abandoned vehicles, the city\'s own fleet, and the management of other tow companies. Each has a different customer paying the bill, and that decides whether the contract suits your yard.',
      detail: [
        '**Police tows and impound.** Albany, Oregon bid out vehicle towing for its police department as a single contract. Brenham, Texas asked for non-consent tows, tows of city vehicles and impound services together, and wrote in that nothing in the contract stops a citizen using any other wrecker service for a consent tow.',
        '**Abandoned vehicles.** Providence, Rhode Island put out towing, storage and disposal of abandoned and unclaimed vehicles as its own contract, run by Public Works, and said in the scope that the city makes no guarantee as to the volume of services.',
        '**The city\'s own fleet.** Santa Fe, New Mexico asked for pricing to tow light and heavy vehicles for a city division. The city is the customer, and the work is priced as a single flat rate that includes hook-up and mileage.',
        '**Managing other operators.** San Antonio, Texas sought one contractor to manage the licensed companies that tow and run impound for its police department. For a small operator that is not a contract to bid on. It is a prime contractor to ask about working under.',
      ],
    },
    {
      id: 'contract-or-rotation',
      question: 'How a bid contract differs from a rotation list',
      answer:
        'A rotation list admits every operator who meets the standard. A bid contract caps the number of winners and ranks the bidders against each other. Under one you qualify; under the other you compete, and somebody loses.',
      detail: [
        '**The cap is written down.** El Monte, California said its council intended to award a maximum of two semi-exclusive franchise contracts. Albany\'s contract says it is exclusive, and that all the towing it specifies for the police department will be referred to the contractor.',
        '**A rotation stays open.** Sacramento\'s police department ran its tow rotation through a request for qualifications and let tow companies apply to the program throughout the term, not only by one deadline.',
        '**The two can sit inside each other.** El Monte made membership of the California Highway Patrol\'s rotation program a condition of proposing at all. A city contract can assume you are already on the patrol\'s list.',
        'What agencies ask for to get on a rotation list, and to stay on it, is the subject of our guide to police tow rotation.',
      ],
    },
    {
      id: 'how-scored',
      question: 'How proposals are scored',
      answer:
        'Either on price alone or on published weights, and the document says which. Find the evaluation section before writing a word, because a low-bid award and a weighted one reward opposite proposals.',
      detail: [
        '**Lowest price wins.** Providence reviews bids pass or fail against its requirements and awards to the lowest qualified and responsible bidder. Santa Fe evaluates which bidder offers the lowest cost to the city. In both, anything beyond meeting the requirements earns nothing.',
        '**Weighted criteria.** Albany scored experience and qualifications at 45 percent, the cost proposal at 40, service approach at 10 and references at 5. Brenham gave 25 percent to experience and ability, 25 to proposed pricing, and 10 each to five more criteria that include equipment, the storage facility and qualified employees.',
        '**An inspection can outweigh the paperwork.** Half of El Monte\'s 100 points went to an inspection of the location, facilities and equipment, carried out by California Highway Patrol staff. Experience and qualifications carried 30.',
        '**Points for how you run the business.** Ypsilanti, Michigan listed rate points, based on pricing relative to the normal range for the service, and personnel points for providing medical insurance to employees.',
        'Where price carries weight, the proposal is a pricing exercise. Where it does not, as in El Monte, the yard and the trucks are the proposal.',
      ],
    },
    {
      id: 'the-gates',
      question: 'What you must already have before you bid',
      answer:
        'Five kinds of condition appear in these documents: a response time, a storage lot close to the city, a minimum fleet, insurance, and checks on people and references. Not every city sets all five, so read which ones yours does. Ypsilanti reserved the right to inspect a bidder\'s premises before award, so assume they have to be true on the day you bid.',
      detail: [
        '**Response time.** El Monte set a maximum of 20 minutes. Brenham required arrival on scene within 30 minutes of notification. Providence and Santa Fe allowed an hour, and Providence priced a miss at $200 per occurrence for a light-duty tow and $400 for a heavy-duty one.',
        '**The lot.** Albany required storage at a properly zoned location within three miles of the city, and Ypsilanti required companies to operate within three miles and to own or exclusively lease a compliant storage area. Brenham asked for room to store at least 100 vehicles on at least two acres, lit at night, with a security fence and recorded video monitoring.',
        '**The fleet.** Providence required at least five flatbeds and two heavy-duty wreckers, owned or exclusively leased. Brenham required at least two light or medium duty trucks and one heavy-duty truck.',
        '**Insurance.** Providence asked for commercial general liability, automobile liability and workers\' compensation with the city named as an additional insured. We did not confirm the limits in any of these documents, so take the coverages and limits from the one you are answering and send it to your broker before you price.',
        '**People and references.** Brenham required a background investigation of all personnel, covering driving record and criminal history, and El Monte had its police department investigate the business, its principals and its drivers. Ypsilanti asked for five references and reserved the right to inspect a bidder\'s premises before award.',
      ],
    },
    {
      id: 'the-money',
      question: 'Who pays whom, and for how long',
      answer:
        'The money can run three ways: the vehicle owner pays you, the city pays you, or you pay the city. The same document can hold more than one, so work out all of them before deciding what the contract is worth.',
      detail: [
        '**The owner pays.** Albany stated that the city is not responsible for towing and storage charges on penalty tows or non-preference tows, and that the contractor looks to the owner or person in control of the vehicle for payment.',
        '**The city pays.** Providence is invoiced for its abandoned-vehicle tows at firm, fixed flat rates, and any lien against the vehicle owner is assigned to the city. Santa Fe pays a flat rate per tow of its own vehicles.',
        '**You pay the city.** El Monte\'s franchisees pay the city 25 percent of the gross revenue from the towing, storage and impound work the contract brings. The same agreement required a performance bond of no less than $50,000, and routine roadside and towing service for the city\'s own vehicles at no cost to the city.',
        '**The term.** Providence ran one year with two one-year renewals at the city\'s sole discretion. Albany ran three years with two optional one-year renewals, Ypsilanti three, Santa Fe four, Brenham no more than four in total, and El Monte five with two one-year extensions held by the city.',
        'A renewal the city holds is not a longer contract. Price the term that is guaranteed.',
      ],
    },
    {
      id: 'the-process',
      question: 'Where solicitations appear, and the rules while one is open',
      answer:
        'On the city\'s own purchasing page, and sometimes only inside a vendor portal you have to register for first. Once one is open, the document sets a single contact, a deadline for written questions and an exact form of submission. Follow all three exactly.',
      detail: [
        '**Finding it.** Brenham posts the complete request and every addendum on the city\'s website. Providence tells bidders to monitor its purchasing website or BidNet Direct for addenda. San Antonio requires its vendor registration to be completed before the solicitation can even be viewed, so register with the cities you cover before anything is out.',
        '**Questions.** They go in writing, by a deadline, and the answers come back to every bidder as an addendum. Watching for addenda is the bidder\'s job.',
        '**One contact.** Santa Fe allows bidders to contact only the chief procurement officer or a designee. San Antonio bars contact with city officials about the request from its release until the contract is posted as an agenda item. A call to someone you know at the department can cost you the bid.',
        '**Meetings and visits.** Providence held no pre-bid conference. San Antonio held an optional one and a site visit at the city impound. Ypsilanti scheduled a pre-bid meeting. Check the document for one and for whether attendance is required.',
        '**The envelope.** Providence wanted two copies in sealed envelopes, and Ypsilanti one original and two copies delivered to the city clerk. Follow the instruction to the letter.',
      ],
    },
    {
      id: 'where-search-fits',
      question: 'Where search fits, and what OptimizeIndex does here',
      answer:
        'Nowhere in the award. A committee or a low price decides it, from the documents you submit. OptimizeIndex does not write bids, does not win municipal contracts for operators, and cannot influence who a city selects.',
      detail: [
        'A city contract can also be work you may not talk about. Albany\'s prohibits the contractor from using the existence of the contract in its advertising or public relations.',
        'What a contract like this does is fill trucks at terms someone else wrote. The calls you price yourself are the counterweight, and our guide to where towing work comes from sets the channels side by side on who sets the rate.',
      ],
    },
  ],

  faqs: [
    {
      question: 'Is a municipal towing contract the same as being on the police rotation list?',
      answer:
        'No. A rotation list admits operators who meet a standard, and Sacramento\'s accepted applications throughout the term. A bid contract caps the winners: El Monte intended to award at most two, and Albany\'s is exclusive. Some cities combine them, and El Monte required proposers to be in the Highway Patrol\'s rotation program.',
    },
    {
      question: 'Does the lowest bid always win a city towing contract?',
      answer:
        'Only where the document says so. Providence and Santa Fe award on lowest price. Albany weighted cost at 40 percent and Brenham at 25, and in El Monte half the points came from an inspection of the facilities and equipment.',
    },
    {
      question: 'Do cities charge tow companies a fee for the contract?',
      answer:
        'Some do. El Monte\'s franchisees pay the city 25 percent of gross revenue from the work the contract brings and post a performance bond of no less than $50,000. Others pay the tower: Providence is invoiced for abandoned-vehicle tows at fixed flat rates.',
    },
    {
      question: 'How long does a municipal towing contract last?',
      answer:
        'In the solicitations we read, from one year with two optional renewals in Providence to five years with two one-year extensions in El Monte. Albany and Ypsilanti ran three years and Santa Fe four. Where renewals were offered, they were the city\'s to grant.',
    },
    {
      question: 'Can a small tow company bid on a city contract?',
      answer:
        'It depends on the minimums. Providence required five flatbeds and two heavy-duty wreckers, and Brenham a lot for 100 vehicles on two acres. Santa Fe\'s fleet-towing bid made multiple awards on price. Read the equipment and facility section before anything else.',
    },
    {
      question: 'Can OptimizeIndex help me win a municipal towing contract?',
      answer:
        'No. The award is decided by the city from the proposals it receives. We do not write bids or represent operators to cities, and no website or profile changes a committee\'s score.',
    },
  ],

  sources: [
    PROVIDENCE_IFB,
    EL_MONTE_RFP,
    BRENHAM_RFP,
    ALBANY_RFP,
    YPSILANTI_RFP,
    SANTA_FE_ITB,
    SAN_ANTONIO_RFP,
    SACRAMENTO_RFQ,
  ],
};
