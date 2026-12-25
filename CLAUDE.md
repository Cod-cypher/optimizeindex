# OptimizeIndex — working notes

Conventions for this repo. Most of them exist because breaking them costs a build,
a ranking, or the site's credibility. Read this before adding a page.

## Do not run builds, tests or verification unless asked

Make the code changes and stop. Do **not** run `npm run build`, `npm run verify`,
`npm run lint`, the prerender, the sitemap generation, the form tests, or start a
server, unless the user has asked for it in that message.

When a change would normally need verifying, say so and offer — "this needs a
build and a `verify` run before it can ship; want me to run them?" — and wait.
The user runs them when it suits them.

State plainly what has and has not been checked, so nothing is presented as
verified when it was not.

## What this project is

Vite 6 + React 19 + React Router 7, **pre-rendered to static HTML at build time**
and served by an Express server (`server.ts`), with Prisma/Postgres behind it.
It is not Next.js — there is no `app/` directory, no `generateMetadata`, no
`app/sitemap.ts`.

| You want | It lives in |
|---|---|
| Route metadata, titles, canonicals, JSON-LD | `src/routes.ts` |
| Page content (never in components) | `src/content/` |
| Page layout | `src/pages/` |
| Static HTML + `sitemap.xml` generation | `scripts/prerender.ts` |
| The build gate | `scripts/verify-seo.ts` (`npm run verify`) |

---

## Technical gotchas

These have each cost real debugging time.

**`npm run dev` cannot be used to check SEO output.** When `NODE_ENV !== "production"`,
`server.ts:1048` runs Vite in middleware mode with an SPA fallback, so **every path
returns the raw shell** — same title, same canonical, and no 404s. `/services` and
`/` look identical. To check titles, canonicals, or that a bad URL 404s:

```bash
SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))") \
  NODE_ENV=production PORT=3002 node dist/server.cjs
```

**Marketing pages must be eagerly imported in `AppRouter.tsx`.** Admin and the
proposal portal are lazy; towing pages are not. `renderToString` emits the Suspense
fallback for a lazy component, so the pre-rendered file would contain an empty div
and crawlers would get nothing.

**The similarity gate fails the build at 85%.** `verify-seo.ts` compares every towing
page against every other pairwise (5-gram Jaccard); 70% warns, 85% fails. Never import
`GBP_FAQS` (pillar-only) into a new page, and never reintroduce shared buyer's-guide
criteria or a shared state FAQ factory in `src/content/towing.ts` — shared prose is the
single fastest way to trip it. `buyersGuideFor()` only assembles a state's own criteria.

**Every indexable route needs `published` and `updated` dates.** ISO 8601 with offset,
taken from git history (`git log --format=%cI`), never from the build. They feed the
sitemap `<lastmod>`, Article dates and the visible "updated" stamp, and the prerender
fails if an indexable route has none. Bump `updated` by hand in the commit that
substantively changes a page's copy.

**`SESSION_SECRET` (≥32 chars) is required to boot in production.** The server refuses
to start rather than issue sessions it cannot verify.

**`dotenv` reads `.env` once at process start.** A running server does not pick up
edits — restart it. A process started before `.env` was filled in will silently use
empty values.

**Lead mail goes over SMTP** (`SMTP_HOST`/`SMTP_USER`/`SMTP_PASS`/`MAIL_FROM`).
FormSubmit is a fallback only, and it refuses server-to-server requests that carry no
`Origin`/`Referer` — answering **HTTP 200 with `{"success":"false"}`**, which is why
checking `res.ok` alone once recorded refusals as delivered. The boot log states which
path is live; if it says `SMTP NOT configured`, the environment did not load.

---

## Content rules

**A page must earn its URL.** If analysis shows a proposed page has insufficiently
distinct intent, heavy overlap with an existing page, or little unique information —
**stop and report**. Recommend re-scoping, re-URLing, merging or deferring. Do not
manufacture content to justify a URL. This rule has already removed two pages from
the towing cluster.

**Length is a target, not a threshold.** The gate's 700-word floor is thin-page
detection, not a goal. A page that fully answers its intent in 1,200 words ships at
1,200. Never add a section to reach a number. Priority: completeness → original
information → intent match → readability.

**Content strings are plain text, with one exception.** `SectionBlock` renders
`detail[]` entries as text, so markdown written into a content file shows up as
literal characters on the page. The single supported convention is `**bold**`, handled
by `withBold()` in `src/pages/towingShared.tsx` for run-in labels. Italics, links,
lists and headings inside a content string do **not** work — a link has to live in the
page component instead.

**Entity coverage over keyword coverage.** Build real relationships between the things
an operator deals with (commercial account → fleet operator → service agreement →
insurance certificate → net terms → retention), not a list of related phrases.

**Validate the SERP before writing.** Check what actually ranks for the primary query,
what intent Google is resolving it to, and whether the proposed format matches. Record
the row in the table below. The literal meaning of a keyword is often not its intent —
see the towing-jobs cluster, where an employer-phrased query still returned job boards.

---

## Sourcing

Any externally verifiable numerical, regulatory, platform, insurance, pay or rate
claim needs a primary source with a `checkedAt` date. The full rules are in the header
of `src/content/towing.ts`. **Prefer the specific first-party document over a
homepage.** If a claim cannot be verified it does not go on the page — it goes to
`CONTENT_GAPS`, which exists so the gap stays visible and someone can close it later.

**Worked example of why this matters.** Secondary sources widely state that Agero's
dispatch algorithm prioritises providers by proximity, acceptance rate, ETA accuracy
and customer satisfaction. Fetching Agero's own service-provider page shows **it names
no dispatch factors at all**. The claim is unpublishable. What is citable is Agero's
own wording — "more than 30,000 tow and road-only jobs a day", "no risk and no cost to
join" — attributed as Agero's claims, not as independent fact.

**Do not publish:**

- Rate figures from the towing lead-vendor SERP ("$35–$55 motor club", "$125–$300 cash
  calls", "3–5x more per job"). They come from companies selling that comparison.
- Driver pay ranges from ZipRecruiter/Zippia, or "median cost to hire". Aggregator
  estimates. If a pay figure is ever needed, use **BLS Occupational Employment and
  Wage Statistics**.
- Any invented motor-club rate, towing revenue, lead price, conversion rate, traffic
  or call increase, industry percentage, or contract term.
- `JobPosting` schema anywhere. There are no real vacancies behind it.

---

## Positioning

**OptimizeIndex is an AI solutions company for businesses missing revenue.** SEO,
Google Business Profile, AEO and GEO are how the results are delivered, always
framed as done with AI, never as what the company is. Identity surfaces (every
H1, hero lede, homepage section heading, the entity description, footer blurb,
nav and footer labels, CTA headings) lead with AI and the revenue problem and
never carry "SEO" or "marketing" as the noun we are; they may name the
mechanisms in a trailing clause ("AI-driven SEO, Google Business Profile, AEO
and GEO"). Body copy, service names, process steps, case studies and FAQs keep
the mechanisms, sparingly: name SEO/AEO/GEO once where introduced, then say
"search", "visibility", "getting found". `<title>`, meta descriptions, JSON-LD
and `public/llms.txt` keep the search terms ("towing seo", "free seo quote"),
because that is what Google matches and shows. "Missing revenue" describes the
problem we solve; it is never a promised outcome (see "Never claim" below).
`verify-seo.ts` fails the build on either word in an `<h1>` and prints per-page
`seo=`/`mkt=` counts so drift stays visible.

State plainly what OptimizeIndex does and does not do. The pages are more credible for
it, and the honesty is the differentiator in a vertical full of vendors.

**Can influence:** search and local visibility, website discoverability, how AI
assistants describe the business, measurement and attribution.

**Cannot control:** whether a customer chooses the company, motor-club dispatch
decisions, police-rotation admission, commercial contract awards, whether a caller
books, actual revenue, third-party marketplace behaviour.

**Never claim** guaranteed jobs, calls, rankings or revenue. OptimizeIndex is not a
motor club, broker, or employment site.

**Lead generation and dispatch are on the roadmap, not on the price list.** Both
are being built and neither ships today. Until one does, it may be described only
as something we are building — `ABOUT_ROADMAP` in `src/content/about.ts` is the
one place that wording lives, and the tense there is load-bearing. Do not write
either as a current service anywhere else, and do not soften the "what we do not
do" list on `/about` to make room for them. The day one ships, move it out of
`ABOUT_ROADMAP` deliberately and update `ABOUT_DOES_NOT` and `public/llms.txt` in
the same change.

**Live today, for every client (owner, 2026-10-12):** an AI voice agent that answers
the client's calls, qualifies the caller, books the job and hands it to the client's
own dispatcher, and an AI chat assistant on the client's website. Handing a call to
the client's dispatcher is not the dispatch roadmap item — that is OptimizeIndex
running dispatch. Pages still deny running dispatch, automated SMS and selling leads.
The voice agent never goes on a line a program requires a person to answer, such as
Georgia's TRIP contact line.

**The legal entity is Idea Brothers LLC**; OptimizeIndex is a trade name. It lives
in `LEGAL_NAME` (`src/content/about.ts`) and is consumed by the Organization
schema's `legalName`, the footer's copyright line, and `/about`. One constant, so
the three cannot drift.

---

## How to add a page

1. **Validate the SERP** for the primary query. Record a row in the table below.
2. **Confirm it earns its URL** against the existing pillar. Measure the overlap; if a
   pillar section already covers it, either go substantially deeper or do not build it.
3. **Pick the organising axis.** The towing-jobs cluster uses `JobSource` (where work
   originates). `DemandIntent` × `ServiceIntent` belongs to `/towing-companies` —
   reusing those axes produces a paraphrase and trips the similarity gate.
4. **Write content into `src/content/`**, never into the page component. Components are
   layout only; that split is what lets the gate compare pages for templated drift.
5. **Wire it up:** route in `src/routes.ts` with `published`/`updated` dates, branch in
   `src/AppRouter.tsx` (eager import), bullet in `public/llms.txt` (the build fails
   without it), internal links in
   the pillar's page component — section `detail[]` renders as plain text and cannot
   carry a link.
6. **Verify:** `npm run lint` → `npm run build` → `npm run verify` (must say ALL PASS),
   then the production-mode route check above.

---

## Towing content clusters

```
/towing-companies                             services pillar — what we do
├── /towing-companies/{state}                 7 states, comparison-query pages
└── /proudly-serving                          service-area hub

/towing-jobs                                  operator pillar — where work comes from
├── /towing-jobs/commercial-towing-accounts    B2B acquisition
├── /towing-jobs/heavy-duty-towing-accounts    heavy recovery buyers + DOT quick-clearance programs
├── /towing-jobs/more-direct-towing-calls      cash-call playbook + measurement
├── /towing-jobs/towing-near-me-searches       the consumer queries, one by one; site structure
├── /towing-jobs/google-business-profile-suspended  the suspended profile: cause, fix, one appeal
├── /towing-jobs/police-tow-rotation           state patrol rotation lists, from each agency's own rules
├── /towing-jobs/municipal-towing-contracts    city bid contracts, read from seven cities' solicitations
├── /towing-jobs/motor-club-towing             evaluating network dispatch
├── /towing-jobs/salvage-auction-towing        Copart and IAA provider work, in their own words
├── /towing-jobs/private-property-towing-contracts  the contract, the statute, the manager
└── /towing-jobs/paid-towing-leads             buying leads vs owning demand
```

**State pages target "Best AI Towing Agency in <State>" on purpose.** Title and
H1 come from `stateHeadline()` in `src/content/towing.ts` and are that query.
The "towing seo" intent Search Console surfaces belongs to `/towing-companies`,
whose `<title>` carries it. Do not retitle the state pages toward it.

### Cannibalization boundaries

| URL | Owns | Must NOT restate |
|---|---|---|
| `/towing-companies` | The OptimizeIndex service offering | — |
| `/towing-jobs` | The six channels compared. Breadth, not depth. | — |
| `…/commercial-towing-accounts` | The B2B sales process | Local-search mechanics → link to `/towing-companies` |
| `…/more-direct-towing-calls` | The operational playbook + call-quality measurement | Service description → `/towing-companies`; channel comparison → pillar |
| `…/towing-near-me-searches` | The consumer queries ("towing near me", emergency, 24 hour, flatbed, motorcycle, heavy duty, long distance, roadside) taken one at a time: what Google resolves each against, which an operator can win, and which deserve a page on the operator's own site; the doorway-page test; Google's service-area and one-profile-per-location rules | Profile configuration steps, review cadence, call tracking, how wide to set the service area → `…/more-direct-towing-calls`; the heavy-duty buyer → `…/heavy-duty-towing-accounts`; the service offering → `/towing-companies` |
| `…/google-business-profile-suspended` | The suspension incident: which guideline, the fix, the single appeal and its evidence, video re-verification, running the business meanwhile — all from Google's own help pages | Profile setup (categories, services, photos, hours, reviews, call tracking, service-area width) → `…/more-direct-towing-calls`; the one-profile and service-area rules in depth → `…/towing-near-me-searches` (name each once as a checklist item, then refer) |
| `…/police-tow-rotation` | How patrols run rotation lists and what each confirmed agency requires to get on and stay on (FL 15B-9, IN ENF-031, WA 204-91A, CA TSA, GA DPS 7.05, PA FR 6-2, SC R. 38-600, OR 257-050, NC 14B NCAC 07A, IL ENF-016 and 625 ILCS 5/4-203.5, TN Towing Service Standards Manual); statute only for Missouri (RSMo 304.153) and Texas (Occ. Code 2308.209); Michigan from MCL 257.676c and one county's list (Allegan County), with MSP's own rules named as unconfirmed | The channel summary and CHP "not a main source of income" framing → `/towing-jobs`; the CHP program in California's market → the California page (cite the same sources, never reuse the prose); TRIP / RISC / MIT → `…/heavy-duty-towing-accounts` |
| `…/municipal-towing-contracts` | Towing a city awards by bid, read part by part from the solicitation: what is bought, how many win, how it is scored, the conditions of bidding, who pays whom, the rules while it is open (Providence, El Monte, Brenham, Albany OR, Ypsilanti, Santa Fe, San Antonio) | Rotation lists, state patrol requirements, staying on a list → `…/police-tow-rotation` (the one contrast, from Sacramento's RFQ, then refer); contracts a property manager awards → `…/private-property-towing-contracts`; selling on account → `…/commercial-towing-accounts`; insurance limits (not verified, in `CONTENT_GAPS`) |
| `…/motor-club-towing` | Evaluating network work | The other five channels → pillar |
| `…/salvage-auction-towing` | Provider work for Copart and IAA from their own pages: inbound and outbound moves, the trucks asked for, app dispatch and pay timing, how to apply, Truck in a Box and Copart's own caveats, FMCSA's USDOT and operating-authority rules for moves that cross a state line (stated, never applied to the reader's case), and what neither publishes | The general case for and against network dispatch → `…/motor-club-towing`; selling on account → `…/commercial-towing-accounts`; any rate, insurance limit or volume figure (none is published; in `CONTENT_GAPS`); driver employment |
| `…/paid-towing-leads` | Bought leads, and owning demand instead | Organic/GBP how-to → `/towing-companies` |
| `…/heavy-duty-towing-accounts` | Who buys heavy recovery (carriers, adjusters, DOT programs) and what each qualifies on; TRIP / RISC / MIT from their own specs | The generic B2B sales process, COIs, net terms → `…/commercial-towing-accounts`; corridor-page mechanics → `/towing-companies` heavy-duty section |
| `…/private-property-towing-contracts` | Who awards property contracts, what the manager is buying, the posting / authorisation / notification / storage statutes, what the contract obliges | Impound one-star reviews → `/towing-companies` `impound-reviews`; the channel summary → pillar; selling on account → `…/commercial-towing-accounts` |

`more-direct-towing-calls` carries the highest risk — it sits between
`/towing-companies` (the service) and 649 words of pillar covering the same channel.
It survives only by being **procedural** where both others are explanatory. If a draft
section explains *why* reviews matter rather than *how* to run the cadence, it has
drifted; cut it and link instead.

`towing-near-me-searches` is the second page on the same channel and sits directly on
`more-direct-towing-calls`. They are kept apart by **axis**: direct-calls is organised by
what the operator configures, near-me by the query the public types. If a near-me section
starts walking through profile fields — category, hours, services list, photos — it has
drifted; cut it and refer across.

`google-business-profile-suspended` is the third page on the channel, kept apart by the
same rule: it is organised by the **incident**. If a section starts teaching how to set a
profile up well rather than how to recover one, it has drifted into direct-calls.

`municipal-towing-contracts` sits beside `police-tow-rotation`, and both are work a public
agency hands out. Rotation is organised by **agency** (what each patrol requires); the
municipal page by the **parts of a solicitation**, with cities as the examples inside each
part. If a section starts listing what one agency requires to join or stay on a list, it
has drifted into rotation.

### SERP validation record

Checked **2026-09-03**; later rows carry the date they were validated, on the day they were built. A row marked "via a search tool" was not checked on a live results page: look at the real SERP before relying on it. Re-validate before publishing new pages in this cluster.

| Page | Target query | SERP intent | Dominant result type | Why our page matches |
|---|---|---|---|---|
| commercial-towing-accounts | *how to get commercial towing accounts* | **Mixed** — B2B informational + local commercial | Operator guides (PR Risk Management, Fast Stop, Bizfluent) **plus towing companies' own "Commercial Accounts" service pages** (Dick's, Waldera's, Richmond, NYC Towing) | We answer the operator half only. Targeting the modifier form keeps us out of the local-service-page half we cannot and should not win. Ranking guides are thin on what buyers *evaluate* — insurance certificates, tonnage, net terms — which is where the page goes deep. |
| more-direct-towing-calls | *how to get more direct towing calls / towing cash calls* | Commercial-informational | Agency listicles ("Top 37 Towing Marketing Ideas", "20 Proven Strategies") + pay-per-call lead vendors (towingcashcalls.com, towingleads.com) | Everyone ranking writes idea-lists or sells calls. Nobody publishes the operational playbook — tracking setup, qualified-call definition, booked-tow logging. Procedural depth is the gap. |
| motor-club-towing | *are motor club towing jobs worth it* | Investigational | Network first-party pages (Agero, AAA), trade guidance (Tow Academy, RAPA), plus employment listings bleeding in (builtin, themuse) | Ranking pages are either the networks themselves (not neutral) or thin best-practice posts. An operator-side evaluation with first-party citations and no invented rates is genuinely absent. |
| paid-towing-leads | *are towing leads worth buying* | Investigational, heavily commercial | **100% lead vendors** — Contractor Webmasters, Top7Seven, RoadsideAndTowingLeads, WDLG, SixtyFourLeads, AllLocalPros. Only TowMarX is editorial | Nothing ranking is neutral; every result sells the thing being evaluated. An independent page that declines to sell leads is the differentiator, and the FTC lead-generation guidance is a citation none of them carry. |
| heavy-duty-towing-accounts | *how to get heavy duty towing accounts* (2026-09-17) | **Mixed** — thin operator informational + local commercial | Towing companies' own heavy-duty / fleet-account pages (Smith, Geyers, Mortons, TCTR), a payments vendor (RoadSync), start-a-business guides (UpFlip, Indeed), Tow Academy | Nothing ranking explains who buys heavy recovery or that state DOTs run certified quick-clearance programs with published equipment, training and response specs. TRIP, RISC and MIT cited from their own documents; no invented rates. |
| private-property-towing-contracts | *how to get private property towing contracts* (2026-09-17) | Informational, operator-side | Towing companies' own listicles (Freeway Towing, Chavez, B&D), an insurance broker's guide (Wexford), forums, a US Legal Forms template, one Texas admin rule | Intent matches. None of the ranking pages cite the statute that governs the tow, which is the first thing a property manager asks about. Page is organised by who awards / how won / what it obliges, with CA, FL, WA, PA and MI rules from primary sources and IN / GA named as gaps. |
| towing-near-me-searches | *how to rank for towing near me* (2026-09-22) | Operator-informational | Agency guides — BizIQ, TowMarX, Ranktracker, Townsquare, CinchLocal, Savo — all prescribing GBP work plus a page per service and per city | Every ranking guide recommends the city × service page tree; none quotes Google's doorway policy or says when such a page earns its URL. The consumer forms of the seven service queries ("flatbed towing", "emergency towing"…) return only operators, Yelp and motor clubs — unwinnable and the wrong visitor — so the page takes those queries as its subject instead. Relevance / distance / prominence, the 2-hour service-area ceiling and the doorway examples cited from Google's own pages. |
| google-business-profile-suspended | *towing google business profile suspended* (2026-10-22) | Operator-informational | A Local Search Forum thread, local TV consumer news, an agency blog (BizIQ) | Forum-led, no authoritative guide. The page quotes Google's own guidelines, suspension, appeals and video-verification pages, including the two facts that change what an operator should do first: one appeal only, and no new profile for the same business. |
| police-tow-rotation | *how to get on police tow rotation list* (2026-10-22) | Operator-informational | Municipal codes and city/county rotation pages (ecode360, Sacramento, Beaumont, Santa Fe, Lehi) | Primary sources rank but each covers one jurisdiction. Nothing compares state patrol requirements side by side. Built from FL 15B-9 (2026 text), IN ENF-031, WA 204-91A and the CHP TSA; GA DPS Policy 7.05 and PA Field Regulation FR 6-2 added 2026-12-25 from the documents themselves; Michigan the same day from MCL 257.676c and Allegan County's dispatch policy, with MSP's own rotation rules still unconfirmed. South Carolina, Oregon, North Carolina and Illinois added that day too. State-specific forms ("florida highway patrol wrecker rotation requirements"…), checked 2026-12-25 via a search tool, return the agency's own document and are not targeted: states are added to this page, not given pages of their own. |
| municipal-towing-contracts | *how to bid on municipal towing contracts* (2026-12-16, via a search tool) | Operator-informational | Cities' own bid pages and solicitation PDFs (Boston, Muskegon, Alameda, Sacramento, Polk County) and BidNet listings; no operator guide | Same gap as rotation: the primary documents rank, each for one city, and nothing sets them side by side. Asked the same question, Claude, ChatGPT and Perplexity each answered from single cities' pages. Built from eight solicitations read on 2026-12-16; no insurance limits or fees that could not be re-found. *towing contracts for bid* is bid-finder intent and is not targeted. |
| ~~ai-answering-service~~ | *ai answering service for towing companies / towing answering service / ai receptionist for towing company* (2026-10-22) | **Commercial** | Vendors' product pages only (ElevenLabs, My AI Front Desk); nothing editorial | **Match, but pulled 2026-10-23 by the owner before launch** — see Deferred pages. A service page fits a commercial SERP; the gap is what the agent is prevented from promising (arrival time, price, "I've sent someone") and what reaches the operator. |
| salvage-auction-towing | *how to tow for copart / how to get towing work from salvage auctions* (2026-12-16, via a search tool) | Operator-informational on the how-to forms; navigational and employment on the bare brand forms | Copart's own provider and Truck in a Box pages, trucking forum threads, a trade podcast, job listings, scraped spam pages | No operator-side guide and nothing that sets the two auctions side by side. Deferred that morning because Copart's pages returned a bot check to scripts; built once they were read in an ordinary Edge window. Everything is the company's own wording; no rate, because neither publishes one. The bare brand queries ("copart towing") are not targeted. |
| ~~body-shop-towing-referrals~~ | *how to get towing referrals from body shops / auto repair shop towing referrals / towing referral fee legal* (2026-10-22) | **Mixed** — legality commentary, insurer advice, vendor pages | Canadian Underwriter, TD Insurance, FenderBender, Podium; Justia / public.law mirrors of Cal. Veh. Code 12110 and 16 CCR 3368; a Fresno class-action report | **No match — not built.** The tactical query has no operator-guide SERP, and the compliance angle could not be sourced: California's rules were reached only through mirrors, Florida 715.07 and Texas 2308.402 govern property and parking payments rather than repair referrals, and no other state was confirmed. The mirrored text of California's 12110 bars a towing service from paying anyone a commission for arranging its tows, so a "how to get referrals" page risks advising on something unlawful there until the official text is read. Recorded in `CONTENT_GAPS`. |
| ~~towing-services/* and locations/{state}/{city}/{service}~~ | *towing near me*, *emergency towing*, *flatbed towing*, *24 hour towing*… (2026-09-22) | **Consumer, local** | Map pack, then operators' own service pages, Yelp, AAA | **No match — rejected.** Resolved by GBP distance to a real business; we have none. The visitor is a stranded motorist we cannot serve. The tree is Google's own doorway example and would fail the 85% similarity gate. Agency-side city forms ("towing seo company Orlando") return national vertical agencies, not city pages. Of the seven service names only heavy duty (already covered) and roadside assistance (deferred, below) have an operator-side SERP. |
| ~~hiring-tow-truck-drivers~~ | *how to hire tow truck drivers* | **Employment** — not employer | Indeed (#1), Indeed again, ZipRecruiter ×2, Towing.com Careers. Only 3 of 8 serve employers | **No match — deferred.** Google resolves even employer-phrased towing queries to job listings. Also topically off-axis: the cluster is about acquiring work, not staff. |

### Terminology

Operators say **"cash calls"** for direct-pay customer work, as distinct from motor-club
or account dispatch. It appears across the ranking set for this vertical. Use it
naturally alongside "direct calls".

### Deferred pages

Ranked by value against cannibalization risk. Do not build without re-validating the SERP.
Heavy-duty accounts and private-property contracts were built 2026-09-17, and police
rotation 2026-10-23 and municipal bid contracts 2026-12-16; none is deferred any longer. The rotation page covers the states
that could be confirmed. Georgia and Pennsylvania were added on 2026-12-25 from DPS Policy
7.05 and PSP Field Regulation FR 6-2; Michigan the same day carries only MCL 257.676c and one county's list (Allegan County). When the Michigan State Police's own rotation rules can be read, add them there and update the
entry in `CONTENT_GAPS`. South Carolina, Oregon, North Carolina and Illinois were added the
same day. Tennessee, and the statutes for
Missouri, Texas and Illinois, followed from copies the owner saved in a browser, because
those sites refuse this machine. Colorado, Oklahoma, New York, Ohio and Virginia were tried
and not confirmed; what blocked each is in `CONTENT_GAPS`. **One
page, not a page per state:** a competitor already runs templated per-state rotation pages
and the state-specific searches are filled by each agency's own document. The page is laid
out by state: a side-by-side section, then one section per state with "getting on" and
"staying on". A new state gets a section and a line in the side-by-side, and only the list,
the application, the catch, the response rule and the way off; insurance minimums, storage
sizes and truck classes are left to the agency's own document. **A source's `supports` text
is printed on the page** under Sources (`towingShared.tsx`), so write it as what the page
states, not as everything the document says; long ones once tripled this page's length. Split a state
out only when Search Console shows queries naming it and its rules are deep enough to earn
the URL.

0. **AI answering service page** (`/towing-companies/ai-answering-service`) — written
   2026-10-22 against the pre-2026-10-12 page structure, pulled 2026-10-23 by the owner
   before it went live. Before it returns: port it to the current structure
   (`published`/`updated`, `SectionLinks`); reconcile it with the "Live today" paragraph
   above — the receptionist's architecture doc shows it sending the operator a tow
   request on WhatsApp, not booking the job; and confirm the hours it answers, whether
   calls are recorded and what callers are told, multi-location support, and that the
   off-topic-answer gap is fixed. It sits under `TOWING_BASE`, so `verify-seo.ts` must
   key `isState` to the state slugs rather than the prefix in the same change, and its
   `AppRouter.tsx` branch must come before the state branch.
1. **Body-shop / repair-shop referrals** — not built 2026-10-22 (see the struck SERP row).
   Revisit only once referral-fee rules for at least three states are read on the
   legislature's own site; frame it as what is lawful, never as how to buy referrals.
2. **Tow truck insurance** — high volume, weak commercial fit, reads as filler.
3. **Hiring tow truck drivers** — see the SERP row above. Revisit only if a narrower
   long-tail such as *tow truck driver retention* shows a non-employment SERP.
4. **Roadside assistance operators** — *how to get more roadside assistance calls*
   (checked 2026-09-22) is operator-informational: Genius Roadside, Townsquare, Max
   Conversion, WDLG — agency guides and lead vendors. Roadside-only operators (jump starts,
   lockouts, tyres, fuel; often no tow truck) are a distinct segment with a real SERP. Build
   it only as a **segment** page — what differs for a business with no truck — never as a
   paraphrase of `more-direct-towing-calls`, which it would otherwise sit directly on.

**Rejected, do not re-propose:** a consumer-facing service × location tree
(`/towing-services/emergency-towing`, `/locations/florida/orlando/flatbed-towing`…) for
"towing near me"-type queries. See the struck SERP row above. It is the right structure for
a *client's* towing site, and `towing-near-me-searches` now says so in public.

---

## The SEO page pipeline

`scripts/seo-daily/` writes and refreshes guides under `/towing-jobs/` and opens a pull
request for each; nothing it writes ships without a person merging. The rules it
follows, the setup and what was never verified are in `DEPLOY.md`, "SEO page pipeline".
What matters when working in this repo:

**A generated guide is data, not a content file.** It is one JSON file in
`src/content/generated/`, converted to a `TowingJobsChild` by
`src/content/generatedGuide.ts` and merged into `TOWING_JOBS_CLUSTER`. A file whose
slug is a hand-written guide's slug is a refresh and replaces it; delete the file and
the hand-written version is back. `src/content/generated/index.ts` is built by
`scripts/build-generated-index.mjs` (run by `postinstall` and by the npm scripts that
read routes) and is not committed.

**It does not lift any rule above.** A generated guide cannot add a source: it cites
entries of `src/content/sourceRegistry.ts`, which is gathered from the hand-written
pages' `sources`, so a new source still enters through a person and a `checkedAt`
date. It cannot type a figure no cited source contains. The SERP validation is **not**
done by the pipeline; every pull request says so, and the row in the table below is
still owed before a generated guide merges.

**`src/data.ts`, `src/content/about.ts` and every `sources` array are now inputs to a
check.** `npm run seo:check` (CI runs it on every pull request) re-checks each
published generated guide against them. Renaming a service id, removing a source or
deleting a page a guide links to fails it; that is the point.

**The hand-written link map moved** from `TowingJobsChildPage.tsx` to
`src/content/towingJobsCluster/links.ts`, unchanged, so scripts can read it. A refresh
must keep every section id that map uses.

**`public/llms.txt` gets one line per generated guide, written by `npm run seo:llms`**
from the guide's own `llmsSummary`. Do not edit those lines by hand; every other line
is still yours.

`npm test` runs the pipeline's tests (`tsx --test`); nothing else in the repo has tests.

---

## The shared lead form

`src/components/towing/TowingJobsLeadForm.tsx` is one component used across the whole
towing-jobs cluster, and it is **identical on every page** — steps, fields, order,
validation, submit behaviour, styling, heading and supporting copy. Nothing about it
varies per article.

**It takes no props, deliberately.** An earlier version accepted `heading` and `intro`
so each page could frame it in its own words, which meant a visitor met a differently
worded form on every page of one cluster. Being prop-less is the structural guarantee
that it cannot drift. Do not reintroduce per-page copy, do not add per-page fields,
and do not fork the component.

Submission goes through `submitLead()` (`src/lib/leads.ts`), which already records
`submittedFrom` — the originating pathname — so per-page lead attribution needs no
extra code. Do not add per-page tracking events.

---

## The chat widget

An OpenAI-backed assistant in the bottom-right corner of every marketing page,
which answers from the site's own content, runs the real site audit inside the
conversation, and emails Ali a link that drops him into that same conversation
to talk to the visitor live.

**`ChatWidget` returns `null` on its first render. Never change that.** It is
what keeps the widget out of the 24 pre-rendered HTML files, and therefore out
of every assertion in `verify-seo.ts` — the single-`h1` rule, the heading-level
scan, the homepage's required 100/100, and the towing similarity gate. Rendering
the launcher server-side puts all four back in play for the sake of one button.

**It mounts in `AppRouter.tsx` as a sibling of the view**, never inside it. Both
`App.tsx` and `TowingLayout` wrap content in a `<main>`, and the towing word
count and 5-gram similarity are measured from `$('main').text()`.

**All copy lives in `src/content/chat.ts`.** The assistant's knowledge is
`public/llms.txt`, read at boot — **update llms.txt and you update the bot.**
There is no second corpus.

**The prompt rules are the whole control surface.** Current OpenAI models reject
the `temperature` parameter outright, so there is no sampling knob. Anything the
assistant must never do — invent a statistic, promise a ranking, quote a price,
claim to be human — has to be written into `CHAT_RULES` in words.

**Chat leads are leads.** `type: "chat_widget"` goes through the same
`persistLead()` as every form, so it inherits the email forward, the funnel
updates and the file backup.

**The join link is a bearer token in a URL path.** Four surfaces must never
capture it: nginx (`access_log off` for `/chat/join/`), application logs (log
`tokenFingerprint()`, never the token), `PageView.path` (the `isPortalPage`
check in `main.tsx`), and error pages. Rotating `SESSION_SECRET` revokes every
outstanding link; `POST /api/admin/chats/:id/revoke` kills one conversation's.

**Opening a join link must not announce the agent.** Mail clients prefetch
links; joining is an explicit POST behind a button. This is the same hazard
`ProposalView.confirmed` exists for.

**A conversation outlives the browser tab, on purpose.** `src/lib/chat.ts` keeps
it in `localStorage` for seven days, and `POST /api/chat/:id/resume` re-signs the
visitor token on every return so the window slides. `RESUME_WINDOW_MS` there and
`VISITOR_TTL_MS` in `server/chat/tokens.ts` **must stay equal** — a longer client
window sends a lapsed token, a shorter one discards conversations the server
would still have honoured. The shared-browser exposure this creates is covered by
the "Start a new chat" control in the panel header, which is the only thing
wiring up `closeChat()` and `POST /api/chat/:id/close`; do not remove it.

**`pagehide` is not proof anybody left.** It fires on a hard navigation and on a
bfcache suspend, not just on a closed window. So the leave beacon may move the
agent's presence pill immediately, but it must never send mail: every departure
goes through `takeDepartedVisitors()` in `server/chat/presence.ts`, which waits
out a grace period that any arriving heartbeat cancels. Emailing straight off the
beacon puts "they left before you got there" in Ali's inbox every time a visitor
follows a link that reloads the page.

**Visitor presence tolerates far more silence than agent presence** — 90s against
35s. A backgrounded visitor tab polls at 30s and browsers throttle hidden-tab
timers toward one a minute; the agent console polls at 2s. Using one constant for
both reports live visitors as gone.

**`presence.ts` and `ratelimit.ts` are per-process Maps.** Both already assumed a
single PM2 instance; visitor presence adds a third way that assumption bites —
a poll served by another process would see no heartbeat and mail that the visitor
walked out. See `ecosystem.config.cjs`.

Two more for **Technical gotchas**: `compression()` at `server.ts:267` buffers
SSE, so any future streaming endpoint needs both a compression exemption and
`proxy_buffering off` in nginx. And `server/auth.ts` sets cookies with
`res.setHeader`, which *replaces* — any second cookie on the same response must
use `res.append` (see `setAgentCookie`).

**This project does not enable `strict`.** Without `strictNullChecks`,
TypeScript will not narrow a union on a boolean discriminant: `if (!result.ok)`
compiles but leaves the type unnarrowed. Discriminate on a string instead — see
`CompletionResult` in `server/chat/openai.ts`.

---

## The text messaging (SMS) program

Registered with Twilio as an A2P 10DLC campaign under Idea Brothers LLC. Every
word the registry can hold us to lives in `src/content/sms.ts` and is rendered
by `/sms-program`, section 5 of the privacy policy and section 5 of the terms
(all in `App.tsx`). Change the frequency, the keywords or any of the three
messages there and the campaign has to be re-submitted, not just redeployed.

**Opt-in is verbal, on a call, and nowhere else.** A phone number typed into
the quote, audit or towing lead form, or given to the chat assistant, is a
number to call back — it is not consent to text. That is why no form carries
an SMS checkbox, and why none should be added: adding one would turn web-form
opt-in into a second opt-in method the campaign was not registered with.
`SMS_OPT_IN_SCRIPT` is read aloud in full before the first text, and
`SMS_CONSENT_RECORD` is what gets logged. **The script must name the privacy
policy and terms URLs before asking for consent.** The first submission was
rejected on 2026-09-17 for leaving them out (Twilio error 30896), and each
vetting submission is paid for.

**`SMS_NO_SHARING` is quoted verbatim, not paraphrased.** Reviewers search
for that sentence. Same for `SMS_PRIVACY_REQUIRED_SENTENCE` and
`SMS_TWILIO_STATEMENT`; three wordings of one promise, each from a different
Twilio document. The terms' HELP and STOP instructions are in `<strong>`
because the CTIA checklist asks for them in bold. `SMS_BRAND_DISPLAY` is the
brand name as Twilio spells it ("Optimize Index"); it must appear on the
privacy and terms pages exactly, so it lives in `SMS_PROGRAM_SUMMARY`.

`src/content/sms.ts` imports `CONTACT_EMAIL` from `routes.ts`, so `routes.ts`
must not import from it — the `/sms-program` path is a literal there for that
reason.
