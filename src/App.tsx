/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  ArrowRight, 
  Sparkles, 
  TrendingUp, 
  Check, 
  Search, 
  Zap, 
  Shield, 
  ChevronLeft,
  ChevronDown,
  Globe, 
  LineChart, 
  ExternalLink,
  Lock,
  MessageSquare,
  AlertCircle,
  Clock,
  Mail,
  User,
  Building2,
  Phone,
  Target,
} from 'lucide-react';

import { GOALS, SERVICES, CASE_STUDIES, PROCESS_STEPS, AUDIT_FAQS, QUOTE_FAQS, verifiedIn } from './data';
import { SERVICES_FAQS } from './content/services';
import {
  SMS_PROGRAM_NAME,
  SMS_PROGRAM_SUMMARY,
  SMS_MESSAGE_TYPES,
  SMS_OPT_IN_SCRIPT,
  SMS_CONSENT_STATEMENT,
  SMS_CONSENT_RECORD,
  SMS_OPT_IN_MESSAGE,
  SMS_OPT_OUT_MESSAGE,
  SMS_HELP_MESSAGE,
  SMS_FREQUENCY,
  SMS_RATES,
  SMS_NO_SHARING,
  SMS_TWILIO_STATEMENT,
  SMS_PRIVACY_REQUIRED_SENTENCE,
  SMS_NO_MARKETING,
  SMS_NUMBER_COLLECTION,
  SMS_PROVIDER_SHARING,
  SMS_CARRIER_LIABILITY,
} from './content/sms';
import { ROUTES, canonicalFor, caseStudyTrail, CONTACT_EMAIL, CONTACT_PHONE_DISPLAY } from './routes';
import { GoalId, CaseStudy } from './types';
import { submitLead } from './lib/leads';
// Head tags and SPA page views are no longer synced here: useRouteHead() in
// src/lib/useRouteHead.ts does both for every page, from AppRouter.

// Subcomponents
import LeadModal from './components/LeadModal';
import FaqSection from './components/FaqSection';
import HeroAudit from './components/audit/HeroAudit';
import InteractiveChart from './components/InteractiveChart';
import Starburst from './components/Starburst';
// Statically imported, like the towing pages that also render it: the case
// studies are pre-rendered and a lazy import would bake in a Suspense fallback.
import { Byline } from './pages/towingShared';
import Marquee from './components/Marquee';
import Logo from './components/Logo';
import SiteNav from './components/SiteNav';
import SiteFooter from './components/SiteFooter';

// The four services shown on the homepage. Conversion Optimization holds the
// second slot in place of SEO, which /services still lists; note the process
// section further down still walks the Google Business Profile → SEO → AEO →
// GEO ladder. Listed by id rather than SERVICES.slice(0, 4) so the selection
// doesn't silently depend on the order of the data file.
const HOME_SERVICE_IDS = ['gmb', 'cro', 'aeo', 'geo'];

// The hero's example client: both small cards on the corners of the chart
// panel come from this one study (the headline figure on one, its baseline on
// the other), read from CASE_STUDIES so they cannot drift from the study page.
// They stay small on purpose: the panel is the centrepiece. The panel itself is
// an illustration with no figures (HERO_CHART in data.ts).
const HERO_STUDY = CASE_STUDIES.find((s) => s.id === 'jade-title-services');
// The cards are 190-210px wide, so the tool gets its short name, as it always had.
const heroTool = (study: Parameters<typeof verifiedIn>[0]) =>
  verifiedIn(study).replace(/^Google Analytics 4$/i, 'GA4').replace(/^Google Search Console$/i, 'Search Console');

// Every path that resolves to a real page. Aliases are 301'd server-side
// (see REDIRECTS in routes.ts) but are listed here so a client-side visit to
// one during a session doesn't flash the not-found view.
const KNOWN_PATHS = new Set<string>([
  ...ROUTES.map((r) => r.path),
  '/free-audit',
  '/free-quote',
  '/terms-of-conversion',
]);

export default function App() {
  // Navigation active state and mobile menu toggle
  const [activeSection, setActiveSection] = useState('home');

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Compute currentView dynamically based on location.pathname
  const path = location.pathname;
  let currentView: 'home' | 'services' | 'quote' | 'case-studies' | 'audit' | 'privacy-policy' | 'terms-of-conversion' | 'sms-program' | 'case-study-detail' | 'not-found' = 'home';
  let caseStudyId: string | null = null;
  if (path.startsWith('/case-study/')) {
    currentView = 'case-study-detail';
    caseStudyId = path.replace('/case-study/', '');
  } else if (path !== '/' && !KNOWN_PATHS.has(path.replace(/\/+$/, '') || '/')) {
    // Anything we don't recognise gets a real not-found view. It used to fall
    // through to the homepage at HTTP 200, which is a soft 404 — Google treats
    // those as thin duplicates of the homepage.
    currentView = 'not-found';
  } else if (path === '/services') {
    currentView = 'services';
  } else if (path === '/case-studies') {
    currentView = 'case-studies';
  } else if (path === '/quote' || path === '/free-quote') {
    currentView = 'quote';
  } else if (path === '/audit' || path === '/free-audit') {
    currentView = 'audit';
  } else if (path === '/privacy-policy') {
    currentView = 'privacy-policy';
  } else if (path === '/terms-of-service' || path === '/terms-of-conversion') {
    currentView = 'terms-of-conversion';
  } else if (path === '/sms-program') {
    currentView = 'sms-program';
  }

  const navigateTo = (view: 'home' | 'services' | 'quote' | 'case-studies' | 'audit' | 'privacy-policy' | 'terms-of-conversion' | 'sms-program' | 'case-study-detail', hash?: string) => {
    let targetPath = '/';
    if (view === 'services') targetPath = '/services';
    else if (view === 'case-studies') targetPath = '/case-studies';
    else if (view === 'quote') targetPath = '/quote';
    else if (view === 'audit') targetPath = '/audit';
    else if (view === 'privacy-policy') targetPath = '/privacy-policy';
    else if (view === 'terms-of-conversion') targetPath = '/terms-of-service';
    else if (view === 'sms-program') targetPath = '/sms-program';

    if (location.pathname === '/' && view === 'home' && hash) {
      const el = document.getElementById(hash.replace('#', ''));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    navigate({
      pathname: targetPath,
      hash: hash || '',
    });
  };

  const handleGetPlan = (goal: GoalId) => {
    setSelectedGoal(goal);
    navigateTo('quote');
  };

  const handleFooterServiceClick = (serviceId: string) => {
    setQuoteService(serviceId);
    setServiceHighlighted(true);
    navigateTo('quote');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quote page form states
  const [quoteName, setQuoteName] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quoteWebsite, setQuoteWebsite] = useState('');
  const [quoteCompany, setQuoteCompany] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteBudget, setQuoteBudget] = useState('< $1,000/month');
  const [quoteService, setQuoteService] = useState('seo');
  const [serviceHighlighted, setServiceHighlighted] = useState(false);
  const [quoteComments, setQuoteComments] = useState('');
  const [quoteIsSubmitting, setQuoteIsSubmitting] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [quoteIsSuccess, setQuoteIsSuccess] = useState(false);

  // Audit page form states
  const [auditName, setAuditName] = useState('');
  const [auditEmail, setAuditEmail] = useState('');
  const [auditWebsite, setAuditWebsite] = useState('');
  const [auditCompany, setAuditCompany] = useState('');
  const [auditPhone, setAuditPhone] = useState('');
  const [auditCompetitor, setAuditCompetitor] = useState('');
  const [auditGoal, setAuditGoal] = useState<GoalId>('revenue');
  const [auditComments, setAuditComments] = useState('');
  const [auditIsSubmitting, setAuditIsSubmitting] = useState(false);
  const [auditError, setAuditError] = useState('');
  const [auditIsSuccess, setAuditIsSuccess] = useState(false);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteWebsite || !quoteEmail || !quoteName || !quoteCompany || !quotePhone) return;

    setQuoteIsSubmitting(true);
    setQuoteError('');
    try {
      await submitLead({
        type: 'quote_page',
        goal: selectedGoal,
        service: quoteService,
        website: quoteWebsite,
        email: quoteEmail,
        name: quoteName,
        company: quoteCompany,
        phone: quotePhone,
        budget: quoteBudget,
        comments: quoteComments,
      });
      setQuoteIsSuccess(true);
    } catch {
      setQuoteError('Something went wrong sending your request. Please try again, or call us at 202 810 7042 .');
    } finally {
      setQuoteIsSubmitting(false);
    }
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditWebsite || !auditEmail) return;

    setAuditIsSubmitting(true);
    setAuditError('');
    try {
      await submitLead({
        type: 'audit_page',
        goal: auditGoal,
        website: auditWebsite,
        email: auditEmail,
        name: auditName,
        company: auditCompany,
        competitor: auditCompetitor,
        phone: auditPhone,
        budget: 'N/A (Free Audit)',
        comments: auditComments,
      });
      setAuditIsSuccess(true);
    } catch {
      setAuditError('Something went wrong sending your request. Please try again, or call us at 202 810 7042 .');
    } finally {
      setAuditIsSubmitting(false);
    }
  };

  // Goals-picker states
  const [selectedGoal, setSelectedGoal] = useState<GoalId>('revenue');

  // True once the hero audit tool takes over — the hero drops its second
  // column and the results run full width.
  const [auditActive, setAuditActive] = useState(false);
  // Bumping this remounts HeroAudit, dropping the report and returning to the
  // search box — what people expect from clicking the logo.
  const [auditResetKey, setAuditResetKey] = useState(0);

  // Lead Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'quote' | 'audit'>('quote');

  // Local Storage Lead tracker states (leads entered during session)
  const [localLeads, setLocalLeads] = useState<any[]>([]);
  const [showLeadDrawer, setShowLeadDrawer] = useState(false);

  // Page views and head tags are handled once, for every page, by
  // useRouteHead() in AppRouter — this component used to do both, which left
  // the towing, hub and about pages with a stale head and no page views after
  // a client-side navigation.

  // Apply query parameters and scroll on location changes
  useEffect(() => {
    // 1. Parse query parameters
    const serviceParam = searchParams.get('service');
    const goalParam = searchParams.get('goal');

    if (serviceParam) {
      setQuoteService(serviceParam);
      setServiceHighlighted(true);
    }
    if (goalParam) {
      setSelectedGoal(goalParam as GoalId);
      setAuditGoal(goalParam as GoalId);
    }

    // 2. Handle hash scroll or top scroll
    const hash = location.hash;
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash.replace('#', ''));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, location.hash, searchParams, currentView]);

  useEffect(() => {
    // Read persisted leads from localStorage
    const readLeads = () => {
      const stored = localStorage.getItem('optimizeindex_leads');
      if (stored) {
        setLocalLeads(JSON.parse(stored));
      }
    };
    readLeads();

    // Set up window listener in case user submits modal lead
    window.addEventListener('storage', readLeads);

    return () => {
      window.removeEventListener('storage', readLeads);
    };
  }, []);

  const openModal = (type: 'quote' | 'audit') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleGoalSelect = (id: GoalId) => {
    setSelectedGoal(id);
  };

  const clearLeads = () => {
    localStorage.removeItem('optimizeindex_leads');
    setLocalLeads([]);
  };

  return (
    <div className="min-h-dvh bg-cream text-ink font-sans relative flex flex-col antialiased selection:bg-lime selection:text-ink">
      
      {/* HEADER / NAVIGATION */}
      <SiteNav onLogoClick={() => setAuditResetKey((k) => k + 1)} />

      {/* BODY CONTENT CONTAINER */}
      <main className="flex-1">

        {currentView === 'home' ? (
          <>
            {/* HERO SECTION — leads with the instant audit tool. Once a scan
                starts, the brand collage steps aside and the results take the
                full width. */}
        <section
          id="home"
          className={`relative overflow-hidden px-6 md:px-12 max-w-7xl mx-auto ${
            // The report supplies its own header rail, so the hero's full
            // padding just left a dead band above it.
            auditActive ? 'pt-5 pb-14 md:pt-7 md:pb-16' : 'pt-8 pb-16 md:py-20'
          }`}
        >

          {/* Ambient Grid Layout */}
          <div className={auditActive ? 'block' : 'grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center'}>

            {/* Copy Column (58%) */}
            <div className={auditActive ? 'w-full' : 'lg:col-span-7 flex flex-col items-start text-left space-y-6'}>

              {/* Dynamic Badge Eyebrow */}
              {!auditActive && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-paper border-1.5 border-ink rounded-full shadow-hard -rotate-1">
                  <span className="w-2 h-2 rounded-full bg-lime border border-ink animate-pulse" />
                  {/* Same scope as ENTITY_DESCRIPTION and the footer: towing
                      first, in the present tense, and no promise about which
                      industries come next. */}
                  <span className="font-sans text-[13px] font-bold text-ink">
                    AI for towing & local service businesses
                  </span>
                </div>
              )}

              {/* H1 Display with exact italic accent style. Kept in the document
                  even while the audit is running so the page never loses its
                  single H1 — it just stops taking up the screen. */}
              <h1
                className={
                  auditActive
                    ? 'sr-only'
                    : 'font-display font-extrabold text-4xl md:text-5xl lg:text-6xl text-ink leading-[1.05] tracking-tight'
                }
              >
                Get your business{' '}
                <span className="font-serif-accent italic text-lime bg-ink px-3 py-1 rounded-sm shadow-hard inline-block rotate-1">
                  found
                </span>{' '}
                through AI
              </h1>

              {/* Subcopy */}
              {!auditActive && (
                <p className="font-sans text-lg md:text-xl text-stone max-w-xl leading-relaxed">
                  Type in your website below and we'll check it the same way we check every new
                  customer's — free, in about 20 seconds, no signup. You'll see in plain English
                  what's stopping people finding you, and what to do about it.
                </p>
              )}

              {/* The tool itself */}
              <HeroAudit
                key={auditResetKey}
                selectedGoal={selectedGoal}
                onGoalSelect={handleGoalSelect}
                onActiveChange={setAuditActive}
                onRequestQuote={() => navigate(`/quote?goal=${selectedGoal}`)}
              />

              {/* Risk reversal line */}
              {!auditActive && (
                <p className="font-sans text-[14px] text-stone">
                  No contracts · 15-day money-back guarantee · We reply within 24 hours
                </p>
              )}

            </div>

            {/* Collage Column (42%) — the idle-state visual: the chart panel,
                with the two published client results as small cards on its
                corners. */}
            {!auditActive && (
            <div className="lg:col-span-5 relative w-full h-[450px] flex items-center justify-center lg:justify-end">

              {/* Starburst Sticker, beside the panel's left edge. `relative`,
                  not `absolute`: the old Starburst forced relative on its root,
                  so this is where the sticker has always sat. */}
              <Starburst
                text="FREE AUDIT"
                ariaLabel="Start your free audit"
                className="relative left-4 top-2 z-20 scale-90 md:scale-100 rotate-[-8deg]"
                size={96}
                rotationSpeed={30}
                onClick={() => {
                  document.getElementById('hero-audit-input')?.focus();
                }}
              />

              {/* Main Forest Panel Base (holds the chart) */}
              <div className="w-full max-w-[430px] h-[340px] bg-forest border-2 border-ink shadow-hard-lg rounded-2xl p-5 relative flex flex-col justify-between overflow-hidden z-10 select-none">
                <InteractiveChart />
              </div>

              {/* Overlapping White Card (top-right, half-on/half-off): the
                  example client's headline figure */}
              {HERO_STUDY && (
                <div
                  id={`hero-result-${HERO_STUDY.id}`}
                  className="absolute right-[-10px] top-[15px] bg-paper border-1.5 border-ink px-4 py-2.5 rounded-xl shadow-hard z-20 rotate-[6deg] max-w-[190px] text-left select-none pointer-events-none"
                >
                  <p className="font-mono text-[9px] text-stone uppercase">CLIENT RESULT</p>
                  <p className="font-display font-black text-sm text-ink uppercase leading-tight">{HERO_STUDY.stat} {HERO_STUDY.metric}</p>
                  <p className="font-mono text-[8px] text-forest mt-1 uppercase">✓ {HERO_STUDY.client} · {heroTool(HERO_STUDY)}</p>
                </div>
              )}

              {/* Overlapping Ink Card (bottom-left, anchors right): the same
                  client's figure in absolute terms */}
              {HERO_STUDY?.baseline && (
                <div
                  id={`hero-result-${HERO_STUDY.id}-baseline`}
                  className="absolute left-[20px] bottom-[15px] bg-ink border-1.5 border-ink px-4 py-3 rounded-xl shadow-hard z-20 rotate-[-4deg] max-w-[210px] text-left select-none pointer-events-none"
                >
                  <p className="font-mono text-[9px] text-lime uppercase">CLIENT RESULT</p>
                  <p className="font-display font-black text-sm text-lime uppercase leading-tight">{HERO_STUDY.baseline}</p>
                  <p className="font-mono text-[8px] text-cream/60 mt-1">{HERO_STUDY.client} · {heroTool(HERO_STUDY)}</p>
                </div>
              )}

            </div>
            )}

          </div>
        </section>

        {/* FULL-BLEED OUTCOME TICKER */}
        <section className="w-full bg-ink">
          <Marquee />
        </section>



        {/* SERVICES SECTION */}
        <section id="services" className="defer-paint py-20 px-6 md:px-12 max-w-7xl mx-auto border-b-1.5 border-ink">
          
          {/* Header block */}
          <div className="mb-16 text-left max-w-2xl">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-stone flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-lime border border-ink" />
              OUR CAPABILITIES
            </span>
            <h2 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mt-3">
              AI solutions for businesses missing <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block -rotate-1">revenue</span>.
            </h2>
            <p className="font-sans text-stone mt-4 leading-relaxed">
              AI-driven SEO, Google Business Profile, AEO and GEO that get you found everywhere your customers search — Google, Google Maps, voice assistants, and AI tools like ChatGPT — measured in leads and sales rather than slide decks.{' '}
              {/* The contextual link into the towing cluster. The header now
                  carries a TOWING item as well (see SiteNav); this sentence
                  stays because it is the one place the homepage tells an
                  operator, in prose, that the site was built for them. */}
              <a
                href="/towing-companies"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/towing-companies');
                }}
                className="font-bold text-ink underline hover:text-lime focus-ring"
                id="home-towing-link"
              >
                Run a towing company? Start here.
              </a>
            </p>
          </div>

          {/* BENTO GRID (2x2 equal grid) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOME_SERVICE_IDS.map((id) => SERVICES.find((s) => s.id === id)).map((serv) => (
              serv ? (
              <div
                key={serv.id}
                className="bg-paper border-2 border-ink p-6 md:p-8 rounded-2xl shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all relative flex flex-col justify-between group"
              >
                {/* Index number */}
                <span className="absolute right-6 top-6 font-mono text-xs font-bold text-stone">
                  // {serv.index}
                </span>

                {/* Content */}
                <div className="space-y-4 text-left">

                  {/* Title & Starburst New badge if applicable */}
                  <div className="flex items-center gap-3">
                    <h3 className="font-display font-extrabold text-2xl text-ink tracking-tight">
                      {serv.title}
                    </h3>

                    {/* Generates standard lime mini starburst for GEO as differentiator */}
                    {serv.isHot && (
                      <div className="px-2 py-0.5 bg-lime text-ink text-[9px] font-mono font-bold border border-ink rounded rotate-3">
                        NEW
                      </div>
                    )}
                  </div>

                  <p className="font-sans text-stone text-xs md:text-sm leading-relaxed max-w-xl">
                    {serv.description}
                  </p>
                </div>

                {/* Click action triggering dynamic popup quote focused on capability */}
                <div className="pt-6 flex items-center justify-between border-t border-ink/10 mt-6">
                  <span className="font-mono text-[10px] text-stone uppercase font-semibold">
                    OPTIMIZEINDEX CAPABILITY SERVICE
                  </span>
                  <a
                    href={`/audit?goal=${serv.id === 'geo' ? 'conversions' : (serv.id === 'seo' ? 'revenue' : 'conversions')}&service=${serv.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/audit?goal=${serv.id === 'geo' ? 'conversions' : (serv.id === 'seo' ? 'revenue' : 'conversions')}&service=${serv.id}`);
                    }}
                    className="flex items-center gap-1 font-mono text-xs font-bold text-ink hover:underline cursor-pointer focus-ring px-2 py-1 rounded"
                    id={`service-btn-${serv.id}`}
                  >
                    <span>GET FREE AUDIT</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
              ) : null
            ))}
          </div>

          {/* View All Services & Capabilities CTA Link */}
          <div className="mt-12 text-center">
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('services');
              }}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-ink text-cream font-mono text-xs font-bold uppercase rounded-full hover:bg-lime hover:text-ink hover:shadow-hard transition-all cursor-pointer focus-ring shadow-hard"
              id="home-view-all-services-btn"
            >
              <span>View All Services & Capabilities ({SERVICES.length})</span>
              <span>→</span>
            </a>
          </div>
        </section>

        {/* RESULTS / CASE STUDIES */}
        <section id="case-studies" className="bg-forest py-20 px-6 md:px-12 border-y-1.5 border-ink text-cream relative overflow-hidden">
          
          {/* Subtle grid elements in forest */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#F6F1E6_1px,transparent_1px),linear-gradient(to_bottom,#F6F1E6_1px,transparent_1px)] bg-[size:24px_24px]" />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Header */}
            <div className="mb-16 text-left max-w-2xl">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-lime flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-lime animate-ping" />
                VERIFIED PERFORMANCE
              </span>
              <h2 className="font-display font-extrabold text-4xl lg:text-5xl text-cream tracking-tight mt-3">
                Client results verified in Search Console and <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block rotate-1">GA4</span>.
              </h2>
              <p className="font-sans text-cream/75 mt-4 leading-relaxed">
                We measure performance in leads, sales, and Search Console data — not rank-tracker screenshots. Here's what we've built for real clients.
              </p>
            </div>

            {/* Grid of Results */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CASE_STUDIES.slice(0, 3).map((study) => (
                <div
                  key={study.id}
                  className="bg-ink border-1.5 border-cream/20 p-6 md:p-8 rounded-2xl flex flex-col justify-between relative shadow-hard"
                >
                  <div className="space-y-4 text-left">
                    <div className="flex items-center justify-between border-b border-cream/10 pb-4">
                      <span className="font-mono text-xs font-black tracking-widest text-cream/60">
                        {study.client}
                      </span>
                      <span className="px-2 py-0.5 bg-forest text-lime border border-lime/20 font-mono text-[9px] font-bold uppercase rounded">
                        {study.goal.toUpperCase()}
                      </span>
                    </div>

                    {/* Giant Lime Stat */}
                    <div className="py-2">
                      <p className="font-mono text-[10px] text-cream/60 uppercase">ATTRIBUTED RESULT</p>
                      <p className="font-display font-black text-4xl md:text-5xl text-lime tracking-tight mt-1">
                        {study.stat}
                      </p>
                      <p className="font-mono text-xs text-cream/80 uppercase mt-0.5">
                        {study.metric}
                      </p>
                    </div>

                    <p className="font-sans text-cream/75 text-xs md:text-sm leading-relaxed">
                      {study.outcome}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-cream/10 mt-6 space-y-4">
                    <span className="block text-[10px] font-mono text-cream/60 uppercase tracking-wide">
                      {study.dataOrigin.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={`/case-study/${study.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/case-study/${study.id}`);
                        }}
                        className="flex-1 text-center px-4 py-2.5 bg-lime text-ink font-mono text-[10px] font-bold uppercase rounded-full hover:bg-cream transition-colors cursor-pointer"
                        id={`study-read-btn-${study.id}`}
                      >
                        Read Study →
                      </a>
                      <a
                        href={`/audit?goal=${study.goal}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/audit?goal=${study.goal}`);
                        }}
                        className="flex-1 text-center px-4 py-2.5 border border-cream/30 text-cream font-mono text-[10px] font-bold uppercase rounded-full hover:border-lime hover:text-lime transition-colors cursor-pointer"
                        id={`study-btn-${study.id}`}
                      >
                        Get Plan →
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* View More Cases CTA Button */}
            <div className="mt-12 text-center">
              <a
                href="/case-studies"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('case-studies');
                }}
                className="inline-flex items-center gap-2.5 px-8 py-4 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-lime/95 hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer focus-ring shadow-hard"
                id="home-view-more-cases-btn"
              >
                <span>View More Case Studies</span>
                <span>→</span>
              </a>
            </div>

            {/* Static conversion kicker */}
            <div className="mt-16 bg-ink border border-cream/10 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6 text-left">
              <div className="space-y-1">
                <p className="font-mono text-xs text-lime uppercase font-bold">CAN WE DUPLICATE THIS IN YOUR MARKET?</p>
                <p className="text-sm text-cream/85">We will construct a bespoke strategy showing exactly which keywords your competitor controls.</p>
              </div>
              <a
                href="/quote"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('quote');
                }}
                className="w-full md:w-auto px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-lime/90 cursor-pointer focus-ring text-center block md:inline-block"
                id="cases-footer-quote-btn"
              >
                Get Free Quote →
              </a>
            </div>
          </div>
        </section>

        {/* PROCESS ("How we engineer growth") */}
        <section id="process" className="defer-paint py-20 px-6 md:px-12 max-w-7xl mx-auto border-b-1.5 border-ink">
          
          {/* Header */}
          <div className="mb-16 text-left max-w-2xl">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-stone flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-lime border border-ink" />
              THE BLUEPRINT
            </span>
            <h2 className="font-display font-extrabold text-4xl lg:text-5xl text-ink tracking-tight mt-3">
              Our five-step process, from AI research to AI <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block -rotate-1">search</span>.
            </h2>
            <p className="font-sans text-stone mt-4 leading-relaxed">
              No guesswork, no busywork. We follow the same five-step process for every client — starting with AI research into your market, then your local presence, and building toward AI-powered search.
            </p>
          </div>

          {/* Connected Process steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8 relative">
            
            {/* Steps map */}
            {PROCESS_STEPS.map((step, idx) => (
              <div
                key={step.number}
                className="bg-paper border-2 border-ink p-6 rounded-2xl shadow-hard relative flex flex-col justify-between group min-h-[260px] text-left"
              >
                {/* Huge faded numeric background */}
                <span className="absolute right-4 top-2 font-display font-black text-6xl text-ink/5 select-none pointer-events-none">
                  {step.number}
                </span>

                <div className="space-y-3 relative z-10">
                  <div className="w-10 h-10 bg-cream border-1.5 border-ink rounded-xl flex items-center justify-center font-mono font-bold text-ink shadow-hard mb-4">
                    {step.number}
                  </div>
                  <h3 className="font-display font-extrabold text-lg text-ink leading-tight">
                    {step.title}
                  </h3>
                  <p className="font-sans text-stone text-xs md:text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Step CTA if it has special offer (Quote) */}
                {step.isOffer ? (
                  <div className="pt-4 border-t border-ink/10 mt-4 relative z-10">
                    <button
                      onClick={() => openModal('quote')}
                      className="w-full py-2 bg-lime text-ink font-mono text-[10px] font-bold uppercase rounded-lg border border-ink shadow-hard hover:shadow-hard-hover transition-all cursor-pointer"
                      id="process-step-1-btn"
                    >
                      GET FREE QUOTE →
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-ink/10 mt-4 text-[9px] font-mono text-stone uppercase relative z-10">
                    ✓ STEP {step.number} OF OUR {PROCESS_STEPS.length}-STEP PROCESS
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

          </>
        ) : currentView === 'services' ? (
          <>
          <section className="py-20 bg-cream border-b-1.5 border-ink min-h-[60vh] relative overflow-hidden">
            {/* Subtle grid background */}
            <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:24px_24px]" />
            
            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
              {/* Back to Home Button */}
              <div className="mb-12">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('home');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-paper text-ink border-2 border-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer focus-ring shadow-hard hover:shadow-hard-hover"
                  id="services-page-back-btn"
                >
                  <span>← Back to Homepage</span>
                </a>
              </div>

              {/* Header block */}
              <div className="mb-16 text-left max-w-3xl">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-stone flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime border border-ink animate-pulse" />
                  DETAILED SERVICES & CAPABILITIES
                </span>
                <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-ink tracking-tight mt-4 leading-[1.1]">
                  AI Solutions for Businesses Missing{' '}
                  <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block -rotate-1">Revenue</span>
                </h1>
                <p className="font-sans text-stone mt-6 leading-relaxed text-base md:text-lg">
                  Search engine optimization, the Google Business Profile, Answer Engine Optimization and Generative Engine Optimization, delivered with AI, are the core: getting a business found on Google, on Google Maps and in the answers AI assistants give. Around that we run every channel that drives measurable growth — paid ads, content, conversion optimization, and web design. One team, one accountable strategy.{' '}
                  <a
                    href="/towing-companies"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/towing-companies');
                    }}
                    className="font-bold text-ink underline hover:text-lime focus-ring"
                    id="services-towing-link"
                  >
                    See how this works for towing companies.
                  </a>{' '}
                  {/* The contextual /about link: who delivers all of this,
                      and the list of what we do not do or promise. */}
                  <a
                    href="/about"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/about');
                    }}
                    className="font-bold text-ink underline hover:text-lime focus-ring"
                    id="services-about-link"
                  >
                    Who OptimizeIndex is, and what we will not promise.
                  </a>
                </p>
              </div>

              {/* Every service, in order. An earlier slice(2, length - 1)
                  silently dropped Google Business Profile, SEO and web design
                  from the page named after them. Each card carries its id so
                  the footer's /services#gmb-style links land on it. */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SERVICES.map((serv) => (
                  <div
                    key={serv.id}
                    id={serv.id}
                    className="bg-paper border-2 border-ink p-6 md:p-8 rounded-2xl shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all relative flex flex-col justify-between group"
                  >
                    {/* Index number */}
                    <span className="absolute right-6 top-6 font-mono text-xs font-bold text-stone">
                      // {serv.index}
                    </span>

                    {/* Content */}
                    <div className="space-y-4 text-left">
                      <h2 className="font-display font-extrabold text-2xl text-ink tracking-tight">
                        {serv.title}
                      </h2>
                      <p className="font-sans text-stone text-xs md:text-sm leading-relaxed">
                        {serv.description}
                      </p>
                    </div>

                    {/* Action */}
                    <div className="pt-6 flex items-center justify-between border-t border-ink/10 mt-6">
                      <span className="font-mono text-[10px] text-stone uppercase font-semibold">
                        OPTIMIZEINDEX CAPABILITY SERVICE
                      </span>
                      <a
                        href={`/audit?goal=conversions&service=${serv.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/audit?goal=conversions&service=${serv.id}`);
                        }}
                        className="flex items-center gap-1 font-mono text-xs font-bold text-ink hover:underline cursor-pointer focus-ring px-2 py-1 rounded"
                        id={`service-btn-${serv.id}`}
                      >
                        <span>GET FREE AUDIT</span>
                        <span>→</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          {/* Server-rendered <details>, mirrored into FAQPage schema in
              routes.ts from the same constant. */}
          <FaqSection
            id="services-faq"
            heading="Questions about how we deliver results with AI"
            faqs={SERVICES_FAQS}
          />
          </>
        ) : currentView === 'case-studies' ? (
          <section className="py-20 bg-forest text-cream border-b-1.5 border-ink min-h-[90vh] relative overflow-hidden">
            {/* Subtle grid elements in forest */}
            <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#F6F1E6_1px,transparent_1px),linear-gradient(to_bottom,#F6F1E6_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
              {/* Back to Home Button */}
              <div className="mb-12">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('home');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-paper text-ink border-2 border-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer focus-ring shadow-hard hover:shadow-hard-hover"
                  id="cases-page-back-btn"
                >
                  <span>← Back to Homepage</span>
                </a>
              </div>

              {/* Header block */}
              <div className="mb-16 text-left max-w-3xl">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-lime flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse" />
                  CASE STUDIES REPOSITORY
                </span>
                {/* States the title's topic ("AI Case Studies & Client
                    Results"), led by AI, with no "SEO" or "marketing" — the
                    gate fails either word in an h1. */}
                <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight mt-4 leading-[1.1]">
                  AI search <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block -rotate-1">case studies</span> and client results
                </h1>
                {/* Scope, said plainly: both published studies are earlier work
                    outside towing, which is where our focus is now. They stay
                    because they are real and their figures can be checked. */}
                <p className="font-sans text-cream/75 mt-6 leading-relaxed text-base md:text-lg">
                  Results from our earlier client work outside towing: an e-commerce brand and a B2B
                  title services company. Every number is verified in the client's own analytics, and
                  each study names the tool it came from. For who we are and what we focus on today,
                  read{' '}
                  <a
                    href="/about"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/about');
                    }}
                    className="font-bold text-lime underline hover:text-cream focus-ring"
                    id="cases-about-link"
                  >
                    about OptimizeIndex
                  </a>
                  .
                </p>
              </div>

              {/* Grid of Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CASE_STUDIES.map((study, idx) => (
                  <div
                    key={study.id}
                    className="bg-ink border-1.5 border-cream/20 p-6 md:p-8 rounded-2xl flex flex-col justify-between relative shadow-hard group hover:border-lime/40 transition-all duration-200"
                  >
                    {/* Badge showing if it was featured on the homepage */}
                    <div className="absolute top-4 right-4 font-mono text-[9px] text-cream/60">
                      {idx < 3 ? 'FEATURED' : 'FULL STUDY'}
                    </div>

                    <div className="space-y-4 text-left">
                      <div className="flex items-center justify-between border-b border-cream/10 pb-4">
                        <span className="font-mono text-xs font-black tracking-widest text-cream/60">
                          {study.client}
                        </span>
                        <span className="px-2 py-0.5 bg-forest text-lime border border-lime/20 font-mono text-[9px] font-bold uppercase rounded">
                          {study.goal.toUpperCase()}
                        </span>
                      </div>

                      {/* Giant Lime Stat */}
                      <div className="py-2">
                        <p className="font-mono text-[10px] text-cream/60 uppercase">ATTRIBUTED RESULT</p>
                        <p className="font-display font-black text-4xl md:text-5xl text-lime tracking-tight mt-1 group-hover:scale-105 transition-transform origin-left duration-200">
                          {study.stat}
                        </p>
                        <p className="font-mono text-xs text-cream/80 uppercase mt-0.5">
                          {study.metric}
                        </p>
                      </div>

                      <p className="font-sans text-cream/75 text-xs md:text-sm leading-relaxed">
                        {study.outcome}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-cream/10 mt-6 space-y-4">
                      <span className="block text-[10px] font-mono text-cream/60 uppercase tracking-wide">
                        {study.dataOrigin.toUpperCase()}
                      </span>
                      <div className="flex items-center gap-3">
                        <a
                          href={`/case-study/${study.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/case-study/${study.id}`);
                          }}
                          className="flex-1 text-center px-4 py-2.5 bg-lime text-ink font-mono text-[10px] font-bold uppercase rounded-full hover:bg-cream transition-colors cursor-pointer"
                          id={`archive-study-read-btn-${study.id}`}
                        >
                          Read Study →
                        </a>
                        <a
                          href={`/audit?goal=${study.goal}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/audit?goal=${study.goal}`);
                          }}
                          className="flex-1 text-center px-4 py-2.5 border border-cream/30 text-cream font-mono text-[10px] font-bold uppercase rounded-full hover:border-lime hover:text-lime transition-colors cursor-pointer"
                          id={`archive-study-btn-${study.id}`}
                        >
                          Get Plan →
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Conversion footer specifically for cases repository */}
              <div className="mt-16 bg-ink border border-cream/10 p-8 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6 text-left">
                <div className="space-y-2 max-w-xl">
                  <p className="font-mono text-xs text-lime uppercase font-bold">CAN WE DUPLICATE THESE RESULTS FOR YOU?</p>
                  <p className="text-sm text-cream/85">Our lead performance analysts will build a custom search strategy & competitor citation audit for your domain.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
                  <a
                    href="/audit"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('audit');
                    }}
                    className="w-full sm:w-auto px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-lime/90 cursor-pointer focus-ring shadow-hard text-center block"
                  >
                    Get Free Audit
                  </a>
                  <a
                    href="/quote"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('quote');
                    }}
                    className="w-full sm:w-auto px-6 py-3 bg-transparent text-cream border border-cream/30 hover:border-cream font-mono text-xs font-bold uppercase rounded-full cursor-pointer focus-ring text-center block"
                  >
                    Get Free Quote
                  </a>
                </div>
              </div>

              {/* How the numbers are produced. Every figure on this site names
                  the tool it came from, so the method that produces them is
                  worth stating plainly rather than leaving implied. */}
              <div className="mt-20 pt-12 border-t border-cream/20 max-w-3xl">
                <h2 className="font-display font-extrabold text-2xl md:text-3xl text-cream tracking-tight leading-tight">
                  How we measure these results
                </h2>
                <div className="mt-5 space-y-4 font-sans text-sm md:text-base text-cream/75 leading-relaxed">
                  <p>
                    Every figure above is pulled from the client's own Google Analytics 4 property
                    or Google Search Console account, and each case study names which one. We do
                    not report on rankings alone, because a ranking that does not produce a call,
                    a form fill or a sale is not a result — it is a screenshot.
                  </p>
                  <p>
                    Percentage changes compare a defined post-engagement window against the
                    equivalent window before work started, on the same property, so seasonality
                    and traffic mix are held as steady as the data allows. Where a number comes
                    from a single channel rather than site-wide, the case study says so.
                  </p>
                  <p>
                    Results vary by market, competition and starting position. These are outcomes
                    we produced for specific businesses under specific conditions, not projections
                    for yours — which is exactly why every engagement starts with an audit of
                    where you actually stand rather than a promise.
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : currentView === 'case-study-detail' ? (
          (() => {
            const currentCaseStudy = CASE_STUDIES.find(cs => cs.id === caseStudyId);
            if (!currentCaseStudy) {
              return (
                <section className="py-20 bg-forest text-cream border-b-1.5 border-ink min-h-[90vh] flex items-center justify-center relative overflow-hidden">
                  <div className="max-w-md mx-auto px-6 text-center">
                    <h1 className="font-display font-black text-3xl text-lime mb-4">Case Study Not Found</h1>
                    <p className="font-sans text-cream/75 mb-8">The case study you are looking for does not exist or has been relocated.</p>
                    <a
                      href="/case-studies"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('case-studies');
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer shadow-hard"
                    >
                      ← Back to All Case Studies
                    </a>
                  </div>
                </section>
              );
            }
            return (
              <section className="py-20 bg-forest text-cream border-b-1.5 border-ink min-h-[90vh] relative overflow-hidden">
                {/* Subtle grid elements in forest */}
                <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#F6F1E6_1px,transparent_1px),linear-gradient(to_bottom,#F6F1E6_1px,transparent_1px)] bg-[size:24px_24px]" />

                <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
                  {/* The visible trail behind the page's BreadcrumbList. Both
                      come from caseStudyTrail() in routes.ts, so the markup
                      only ever describes a trail a reader can see. It replaces
                      the old "Back to Case Studies" button, which the second
                      crumb now does. No heading inside: it must stay out of
                      the outline verify-seo checks. */}
                  <nav aria-label="Breadcrumb" className="mb-12">
                    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-bold uppercase tracking-wide text-cream/75">
                      {caseStudyTrail(currentCaseStudy).map((crumb, i, trail) => (
                        <li key={crumb.path} className="flex items-center gap-2">
                          {i > 0 && <span aria-hidden="true">/</span>}
                          {i < trail.length - 1 ? (
                            <a
                              href={crumb.path}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(crumb.path);
                              }}
                              className="hover:text-lime hover:underline underline-offset-2 transition-colors focus-ring rounded-sm"
                              id={i === trail.length - 2 ? 'case-detail-page-back-btn' : undefined}
                            >
                              {crumb.name}
                            </a>
                          ) : (
                            <span aria-current="page" className="text-cream">
                              {crumb.name}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </nav>

                  {/* Header block */}
                  <div className="mb-12 text-left">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-lime flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse" />
                      {currentCaseStudy.category}
                    </span>
                    {/* The H1 carries the result, not just the client name. A
                        bare name is a keyword-free heading, and it is also an
                        unusable chunk: AI search retrieves passages, and a
                        heading reading only "Sujood Mats" tells a retrieval
                        system nothing about what the page shows. This matches
                        the `headline` already used in the Article JSON-LD. */}
                    <h1 className="font-display font-black text-3xl md:text-5xl text-cream tracking-tight mt-4 leading-[1.1]">
                      {currentCaseStudy.client}:{' '}
                      <span className="text-lime">
                        {currentCaseStudy.stat} {currentCaseStudy.metric}
                      </span>
                    </h1>
                    {/* The same byline the towing guides carry. Byline() is
                        styled for the cream pages, so its colours are lifted
                        here for the forest background. */}
                    <div className="mt-5 [&_*]:text-cream/80! [&_a]:text-lime!">
                      <Byline />
                    </div>
                  </div>

                  {/* Stat Banner */}
                  <div className="bg-ink border border-cream/15 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 shadow-hard text-left">
                    <div className="text-left">
                      <span className="font-mono text-[10px] text-lime uppercase font-black tracking-widest">Attributed Performance Result</span>
                      <p className="font-display font-black text-4xl md:text-5xl text-lime tracking-tight mt-1">{currentCaseStudy.stat}</p>
                      <span className="font-mono text-xs text-cream/75 uppercase">{currentCaseStudy.metric}</span>
                    </div>
                    <div className="text-left md:text-right">
                      <span className="font-mono text-[10px] text-cream/60 uppercase block">Data Integrity Log</span>
                      <span className="font-mono text-xs text-cream/80 uppercase font-bold block mt-1">{currentCaseStudy.dataOrigin}</span>
                      <a
                        href={`/audit?goal=${currentCaseStudy.goal}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/audit?goal=${currentCaseStudy.goal}`);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-lime text-ink font-mono text-[10px] font-bold uppercase rounded-md hover:bg-cream transition-all mt-3 shadow-hard cursor-pointer"
                      >
                        GET PLAN FOR MY SITE →
                      </a>
                    </div>
                  </div>

                  {/* Case Study Full Content */}
                  <div className="prose prose-invert max-w-none pb-12 text-left border-b border-cream/10">
                    {parseMarkdownToReact(currentCaseStudy.fullContent || '')}
                  </div>

                  {/* Bottom Conversion CTA */}
                  <div className="mt-16 bg-ink border border-cream/10 p-8 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6 text-left shadow-hard">
                    <div className="space-y-2 max-w-xl">
                      <p className="font-mono text-xs text-lime uppercase font-bold">CAN WE DUPLICATE THESE RESULTS FOR YOU?</p>
                      <p className="text-sm text-cream/85">Our lead performance analysts will build a custom search strategy & competitor citation audit for your domain.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
                      <button
                        onClick={() => {
                          setIsModalOpen(true);
                          setModalType('audit');
                        }}
                        className="w-full sm:w-auto px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer focus-ring shadow-hard text-center block"
                      >
                        Get Free Audit
                      </button>
                      <button
                        onClick={() => {
                          setIsModalOpen(true);
                          setModalType('quote');
                        }}
                        className="w-full sm:w-auto px-6 py-3 bg-transparent text-cream border border-cream/30 hover:border-cream font-mono text-xs font-bold uppercase rounded-full cursor-pointer focus-ring text-center block"
                      >
                        Get Free Quote
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            );
          })()
        ) : currentView === 'audit' ? (
          <>
          <section className="bg-forest text-cream border-b-1.5 border-ink relative overflow-hidden flex items-center py-8 lg:py-6 lg:min-h-[calc(100dvh-4.5rem)]">
            {/* Subtle grid background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 w-full">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('home');
                }}
                className="flex w-fit items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-cream/60 hover:text-lime transition-colors mb-5 lg:mb-0 lg:absolute lg:top-5 lg:left-6 xl:left-12 lg:z-20 cursor-pointer focus-ring rounded-sm"
                id="audit-page-back-btn"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back to homepage</span>
              </a>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14 items-center">

                {/* LEFT: the pitch, kept short so the form clears the fold */}
                <div className="lg:col-span-5 order-2 lg:order-1">

                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime text-ink border-1.5 border-ink shadow-hard rounded-full mb-4 -rotate-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="font-mono text-[10px] font-bold">100% FREE NO-CONTRACT AUDIT</span>
                  </div>

                  {/* Matches the title's topic (the free AI search audit)
                      without "SEO", which the gate fails in an h1. */}
                  <h1 className="font-display font-black text-3xl md:text-4xl xl:text-5xl text-cream tracking-tight leading-[1.08]">
                    Your free <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block -rotate-1">15-point</span> AI search audit
                  </h1>

                  <p className="font-sans text-cream/75 mt-4 leading-relaxed text-sm xl:text-base">
                    We scan your search footprint, benchmark competitors, and show you exactly where you are losing revenue. No slides, just raw math.
                  </p>

                  <ul className="mt-6 space-y-2.5 hidden sm:block">
                    {[
                      'A real strategist reviews your site — not a bot',
                      'Benchmarked against the competitor you name',
                      'In your inbox within 24 hours, no contracts',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5 font-sans text-sm text-cream/80 leading-snug">
                        <Check className="w-4 h-4 text-lime shrink-0 mt-0.5 stroke-[3]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* RIGHT: the form, vertically centred against the pitch */}
                <div className="lg:col-span-7 w-full order-1 lg:order-2">
                  {auditIsSuccess ? (
                    <div className="bg-paper text-ink border-2 border-ink p-6 md:p-8 rounded-3xl shadow-hard-lg text-center">
                      <div className="w-14 h-14 bg-lime text-ink border-1.5 border-ink rounded-full flex items-center justify-center mx-auto mb-5 shadow-hard rotate-3">
                        <Check className="w-7 h-7 stroke-[3]" />
                      </div>
                      <h2 className="font-display font-black text-2xl md:text-3xl text-ink mb-2">
                        Audit request received
                      </h2>
                      <p className="font-mono text-[11px] text-stone uppercase tracking-wide mb-6">
                        FOR <span className="text-ink underline font-bold">{auditWebsite}</span>
                      </p>

                      <div className="w-full bg-cream border-1.5 border-ink p-5 rounded-2xl text-left mb-6">
                        <p className="form-label mb-3">What happens next</p>
                        <ul className="space-y-2.5 font-sans text-sm text-ink/80 leading-relaxed">
                          <li className="flex gap-2.5 items-start">
                            <Check className="w-4 h-4 text-forest shrink-0 mt-0.5 stroke-[3]" />
                            <span>A real strategist manually reviews your site, Google Business Profile, and top competitor.</span>
                          </li>
                          <li className="flex gap-2.5 items-start">
                            <Check className="w-4 h-4 text-forest shrink-0 mt-0.5 stroke-[3]" />
                            <span>We compile your 15-point audit: local visibility, SEO health, and AI search readiness.</span>
                          </li>
                          <li className="flex gap-2.5 items-start">
                            <Check className="w-4 h-4 text-forest shrink-0 mt-0.5 stroke-[3]" />
                            <span>You receive it at <strong className="text-ink">{auditEmail}</strong> within 24 hours.</span>
                          </li>
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          setAuditIsSuccess(false);
                          setAuditWebsite('');
                          setAuditEmail('');
                          setAuditCompetitor('');
                          setAuditPhone('');
                          setAuditName('');
                          setAuditCompany('');
                          setAuditComments('');
                        }}
                        className="py-3 px-8 bg-ink text-cream font-mono text-xs border-1.5 border-ink shadow-hard rounded-full hover:bg-ink/90 font-bold uppercase tracking-wide cursor-pointer focus-ring"
                      >
                        Request another audit
                      </button>
                    </div>
                  ) : auditIsSubmitting ? (
                    <div className="bg-paper text-ink border-2 border-ink p-8 rounded-3xl shadow-hard-lg text-center flex flex-col items-center justify-center min-h-[420px]">
                      <div className="w-14 h-14 border-4 border-ink/15 border-t-ink rounded-full animate-spin mb-6" />
                      <h2 className="font-display font-black text-xl text-ink mb-1.5">Sending your request...</h2>
                      <p className="font-sans text-sm text-stone">This only takes a second.</p>
                    </div>
                  ) : (
                    <div className="bg-paper text-ink border-2 border-ink rounded-3xl shadow-hard-lg overflow-hidden">

                      {/* Card masthead */}
                      <div className="flex items-center justify-between gap-4 px-5 md:px-7 py-3 bg-cream border-b-1.5 border-ink">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                          Audit request
                        </p>
                        <p className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-stone">
                          <Clock className="w-3 h-3" />
                          <span>60 seconds &middot; 2 fields needed</span>
                        </p>
                      </div>

                      <form onSubmit={handleAuditSubmit} className="fit-form px-5 md:px-7 py-5 md:py-6 space-y-4">

                        {/* Objective */}
                        <fieldset>
                          <legend className="form-label">What are you trying to grow?</legend>
                          <div className="flex flex-wrap gap-1.5">
                            {GOALS.map((g) => (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setAuditGoal(g.id)}
                                aria-pressed={auditGoal === g.id}
                                className="choice-pill"
                                id={`audit-goal-${g.id}`}
                              >
                                {auditGoal === g.id
                                  ? <Check className="w-3.5 h-3.5 shrink-0 stroke-[3]" />
                                  : <Target className="w-3.5 h-3.5 shrink-0 opacity-45" />}
                                <span>{g.label}</span>
                              </button>
                            ))}
                          </div>
                        </fieldset>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
                          <div>
                            <label htmlFor="audit-website" className="form-label">Your website</label>
                            <span className="field-wrap">
                              <Globe className="field-icon" />
                              <input
                                type="url"
                                id="audit-website"
                                required
                                autoComplete="url"
                                inputMode="url"
                                placeholder="https://yourcompany.com"
                                value={auditWebsite}
                                onChange={e => setAuditWebsite(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="audit-email" className="form-label">Work email</label>
                            <span className="field-wrap">
                              <Mail className="field-icon" />
                              <input
                                type="email"
                                id="audit-email"
                                required
                                autoComplete="email"
                                inputMode="email"
                                placeholder="name@company.com"
                                value={auditEmail}
                                onChange={e => setAuditEmail(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="audit-competitor" className="form-label">
                              Top competitor<span className="opt">optional</span>
                            </label>
                            <span className="field-wrap">
                              <Search className="field-icon" />
                              <input
                                type="url"
                                id="audit-competitor"
                                inputMode="url"
                                placeholder="https://competitor.com"
                                value={auditCompetitor}
                                onChange={e => setAuditCompetitor(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="audit-name" className="form-label">
                              Your name<span className="opt">optional</span>
                            </label>
                            <span className="field-wrap">
                              <User className="field-icon" />
                              <input
                                type="text"
                                id="audit-name"
                                autoComplete="name"
                                placeholder="Sarah Jenkins"
                                value={auditName}
                                onChange={e => setAuditName(e.target.value)}
                                className="field"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="audit-company" className="form-label">
                              Company<span className="opt">optional</span>
                            </label>
                            <span className="field-wrap">
                              <Building2 className="field-icon" />
                              <input
                                type="text"
                                id="audit-company"
                                autoComplete="organization"
                                placeholder="VeloSaaS"
                                value={auditCompany}
                                onChange={e => setAuditCompany(e.target.value)}
                                className="field"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="audit-phone" className="form-label">
                              Phone<span className="opt">optional</span>
                            </label>
                            <span className="field-wrap">
                              <Phone className="field-icon" />
                              <input
                                type="tel"
                                id="audit-phone"
                                autoComplete="tel"
                                inputMode="tel"
                                placeholder="+1 (555) 019-2834"
                                value={auditPhone}
                                onChange={e => setAuditPhone(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="audit-comments" className="form-label">
                            Anything we should know?<span className="opt">optional</span>
                          </label>
                          <textarea
                            id="audit-comments"
                            rows={2}
                            placeholder="Target keywords, markets you want to win, what you have already tried..."
                            value={auditComments}
                            onChange={e => setAuditComments(e.target.value)}
                            className="field"
                          />
                        </div>

                        {auditError && (
                          <p
                            role="alert"
                            className="flex items-start gap-2 font-sans text-sm text-[#B4232A] font-semibold p-3 bg-[#B4232A]/10 border-1.5 border-[#B4232A]/30 rounded-xl"
                          >
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{auditError}</span>
                          </p>
                        )}

                        <div className="pt-1">
                          <button
                            type="submit"
                            className="group w-full px-6 py-3.5 bg-lime text-ink font-sans font-extrabold text-base border-1.5 border-ink shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-hard rounded-full transition-all flex items-center justify-center gap-2.5 cursor-pointer focus-ring"
                            id="audit-submit-btn"
                          >
                            <span>Claim my free 15-point audit</span>
                            <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                          </button>

                          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 mt-3.5 font-mono text-[10px] uppercase tracking-wide text-stone">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-forest" />
                              Back within 24 hours
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Lock className="w-3 h-3 text-forest" />
                              Never sold
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Check className="w-3 h-3 text-forest stroke-[3]" />
                              No contracts
                            </span>
                          </div>
                        </div>

                      </form>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </section>
          <FaqSection id="audit-faq" heading="What to expect from your free audit" faqs={AUDIT_FAQS} tone="light" />
          </>
        ) : currentView === 'privacy-policy' ? (
          <section className="py-20 bg-forest text-cream border-b-1.5 border-ink min-h-[90vh] relative overflow-hidden">
            {/* Subtle grid background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:24px_24px]" />
            
            <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
              {/* Back to Home Button */}
              <div className="mb-12">
                <button
                  onClick={() => navigateTo('home')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-paper text-ink border-2 border-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer focus-ring shadow-hard hover:shadow-hard-hover"
                  id="privacy-back-btn"
                >
                  <span>← Back to Homepage</span>
                </button>
              </div>

              {/* Title Header */}
              <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime text-ink border border-ink shadow-hard rounded-full mb-4 -rotate-1">
                  <Shield className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px] font-bold">YOUR DATA, PROTECTED</span>
                </div>
                <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight leading-[1.1] mt-2">
                  Privacy Policy
                </h1>
                <p className="font-sans text-cream/75 mt-6 leading-relaxed text-base md:text-lg">
                  How we protect your performance analytics, competitive search intelligence, and organic datasets.
                </p>
              </div>

              <div className="space-y-8 bg-paper text-ink border-2 border-ink p-8 md:p-12 rounded-3xl shadow-hard">
                <section className="space-y-3 text-left">
                  {/* Sections 1 and 2 describe what the code actually collects:
                      the /api/track analytics (Visitor, Session, PageView and
                      Event rows in server.ts) and the chat, whose replies come
                      from OpenAI (server/chat/openai.ts). Pending the owner's
                      legal review. Section 5 is bound by the SMS campaign
                      registration and is not part of this wording. */}
                  <h2 className="font-display font-extrabold text-xl text-ink">1. What We Collect</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    When you submit a form on this site, we collect the information you provide — your name, email address, phone number, company, website, growth goals, budget range, and any comments. With it we record how you found us: the referring site, campaign parameters (UTM tags), the page you landed on and the page you submitted from.
                  </p>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    If you use the chat assistant, we keep the conversation: the messages you send, the replies you receive, and any name, email address or phone number you give in it, along with your IP address.
                  </p>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Whether or not you contact us, the site runs its own analytics alongside Google Analytics 4. It records the pages you view, how far you scroll, the links and buttons you click, when you start filling in a form, your IP address and, where available, your approximate country, your device, browser, operating system, screen size, language and time zone, the referring site, and campaign parameters (UTM tags). A random visitor identifier is kept in your browser's local storage so that a return visit can be recognised as one.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">2. Analytics & Service Providers</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    We use Google Analytics 4 to understand site traffic; it sets cookies and processes usage data under Google's privacy policy. Our own analytics, described above, is stored in our own database. The chat assistant's replies are generated with OpenAI's models, so the messages you send in the chat are sent to OpenAI to generate those replies. Form submissions are delivered to our team through a trusted third-party email delivery service and stored in our own secured database. We use your information solely to respond to your inquiry, run the chat, prepare your audit or proposal, and understand how visitors find and use this site. We never sell, rent, or trade your information to anyone.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">3. Data Retention & Your Rights</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    We keep lead and inquiry records for as long as they are useful for serving you and analyzing our business. You may request a copy of the information we hold about you, or ask us to correct or permanently delete it, at any time — email <a href="mailto:contact@optimizeindex.com" className="underline font-bold text-ink">contact@optimizeindex.com</a> or call 202 810 7042  and we will act on your request promptly.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">4. Client Confidentiality</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    For active clients: your keyword strategies, competitive research, analytics access, and campaign data are treated as confidential. We never share or repurpose the strategies we build for your business with any competing brand.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8" id="sms">
                  <h2 className="font-display font-extrabold text-xl text-ink">5. Text Messaging (SMS)</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    {SMS_PROGRAM_SUMMARY} {SMS_PROGRAM_NAME} collects mobile phone numbers for text messaging only when a customer or prospective customer voluntarily provides the number and agrees, verbally on a phone call with a member of our team, to receive text messages. Giving us a phone number through a form on this site, or in the chat, does not sign you up for text messages; it is a number for us to call back. Text messages only start once you have said yes on that call.
                  </p>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    By opting in, you agree to receive text messages from {SMS_PROGRAM_NAME} about your inquiries, quotes, service information, scheduling, appointment updates, and customer support. {SMS_FREQUENCY} {SMS_RATES} Reply STOP to any {SMS_PROGRAM_NAME} text message to opt out; you will receive one message confirming it and no further texts after that. Reply HELP for help, or contact us at <a href={`mailto:${CONTACT_EMAIL}`} className="underline font-bold text-ink">{CONTACT_EMAIL}</a> or {CONTACT_PHONE_DISPLAY}.
                  </p>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    {SMS_NO_MARKETING} {SMS_PRIVACY_REQUIRED_SENTENCE} {SMS_TWILIO_STATEMENT} {SMS_NO_SHARING} {SMS_PROVIDER_SHARING} The full program terms are on our <a href="/sms-program" onClick={(e) => { e.preventDefault(); navigateTo('sms-program'); }} className="underline font-bold text-ink">text messaging program</a> page.
                  </p>
                </section>

                <div className="pt-8 border-t border-ink/15 text-center flex flex-col md:flex-row items-center justify-between gap-4">
                  <p className="font-mono text-[10px] text-stone">LAST UPDATED: OCTOBER 2026</p>
                  <button
                    onClick={() => navigateTo('home')}
                    className="px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-lime/90 cursor-pointer shadow-hard"
                  >
                    Return to Home
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : currentView === 'not-found' ? (
          <section className="bg-forest text-cream border-b-1.5 border-ink relative overflow-hidden flex items-center py-20 lg:min-h-[calc(100dvh-4.5rem)]">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="max-w-3xl mx-auto px-6 md:px-12 relative z-10 w-full text-center">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-lime mb-4">
                Error 404
              </p>
              <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight leading-[1.05]">
                That page isn't{' '}
                <span className="font-serif-accent italic text-lime bg-ink px-3 py-1 rounded-sm shadow-hard inline-block rotate-1">
                  indexed
                </span>
                .
              </h1>
              <p className="font-sans text-cream/75 mt-5 leading-relaxed text-base max-w-xl mx-auto">
                The URL you followed doesn't exist on this site. Run a free search audit from the
                homepage, or pick up one of the pages below.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
                <a
                  href="/"
                  onClick={(e) => { e.preventDefault(); navigateTo('home'); }}
                  className="px-7 py-3.5 bg-lime text-ink font-sans font-extrabold text-sm border-2 border-ink shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 rounded-full transition-all inline-flex items-center justify-center gap-2 cursor-pointer focus-ring"
                  id="notfound-home-cta"
                >
                  <span>Run a free audit</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/services"
                  onClick={(e) => { e.preventDefault(); navigateTo('services'); }}
                  className="px-7 py-3.5 bg-transparent text-cream font-sans font-extrabold text-sm border-2 border-cream/60 hover:border-cream hover:bg-cream/10 rounded-full transition-all inline-flex items-center justify-center gap-2 cursor-pointer focus-ring"
                  id="notfound-services-cta"
                >
                  <span>Browse services</span>
                </a>
              </div>

              <nav aria-label="Site pages" className="mt-10 pt-8 border-t border-cream/20">
                <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-wide text-cream/75">
                  {/* noindex routes stay off this list: it is a map of the
                      site's pages, and the onboarding form has its own
                      button in the header. */}
                  {ROUTES.filter((r) => !r.noindex).map((r) => (
                    <li key={r.path}>
                      <a
                        href={r.path}
                        onClick={(e) => { e.preventDefault(); navigate(r.path); }}
                        className="hover:text-lime transition-colors focus-ring rounded-sm"
                      >
                        {r.title.split('|')[0].trim()}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>
        ) : currentView === 'sms-program' ? (
          <section className="py-20 bg-forest text-cream border-b-1.5 border-ink min-h-[90vh] relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
              <div className="mb-12">
                <button
                  onClick={() => navigateTo('home')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-paper text-ink border-2 border-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer focus-ring shadow-hard hover:shadow-hard-hover"
                  id="sms-back-btn"
                >
                  <span>← Back to Homepage</span>
                </button>
              </div>

              <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime text-ink border border-ink shadow-hard rounded-full mb-4 -rotate-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px] font-bold">REPLY STOP TO OPT OUT, HELP FOR HELP</span>
                </div>
                <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight leading-[1.1] mt-2">
                  Text Messaging Program
                </h1>
                <p className="font-sans text-cream/75 mt-6 leading-relaxed text-base md:text-lg">
                  {SMS_PROGRAM_SUMMARY}
                </p>
                {/* The consent statement, repeated at the top of the page on
                    purpose. Automated consent checkers read the first part of
                    a page and look for the agreement and its disclosures
                    together; section 2 has them after the script, which is
                    further down than some of those tools read. */}
                <div className="mt-6 text-left border-2 border-lime bg-ink/40 px-5 py-4 rounded-xl font-sans text-sm text-cream leading-relaxed" id="sms-consent-summary">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-lime mb-2">SMS consent</p>
                  <p>{SMS_CONSENT_STATEMENT}</p>
                  <p className="mt-2">
                    <strong>Reply STOP to opt out. Reply HELP for help.</strong> Message frequency varies, up to 4 messages per month. Msg &amp; data rates may apply.
                  </p>
                </div>
              </div>

              <div className="space-y-8 bg-paper text-ink border-2 border-ink p-8 md:p-12 rounded-3xl shadow-hard">
                <section className="space-y-3 text-left">
                  <h2 className="font-display font-extrabold text-xl text-ink">1. What we text about</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    The {SMS_PROGRAM_NAME} program is for conversations you have already started with us. It is not a broadcast list, and we do not text anyone who has not asked us to. {SMS_NO_MARKETING} Messages are about:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 font-sans text-sm text-stone leading-relaxed">
                    {SMS_MESSAGE_TYPES.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">2. How you opt in</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Consent is given verbally, on a phone call with a member of our team, and only there. Giving us your phone number through a form on this site, or in the chat, does not enrol you in text messages; it is a number for us to call you back on. {SMS_NUMBER_COLLECTION} Before the first text is sent, the person you are speaking with will ask you this, in these words:
                  </p>
                  <blockquote className="border-l-4 border-lime bg-cream/60 px-5 py-4 rounded-r-xl font-sans text-sm text-ink leading-relaxed">
                    “{SMS_OPT_IN_SCRIPT}”
                  </blockquote>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Saying yes to that question is your consent, and this is what it means:
                  </p>
                  <div className="border-2 border-ink bg-lime/30 px-5 py-4 rounded-xl font-sans text-sm text-ink leading-relaxed font-semibold" id="sms-consent">
                    {SMS_CONSENT_STATEMENT}
                  </div>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    If you say yes, we record the following so that your consent can be shown later:
                  </p>
                  <ul className="list-disc pl-5 space-y-1.5 font-sans text-sm text-stone leading-relaxed">
                    {SMS_CONSENT_RECORD.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    You then receive one confirmation text, which reads:
                  </p>
                  <blockquote className="border-l-4 border-ink/20 bg-cream/60 px-5 py-4 rounded-r-xl font-mono text-xs text-ink leading-relaxed">
                    {SMS_OPT_IN_MESSAGE}
                  </blockquote>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Texting is optional. Declining, or opting out later, changes nothing about the service you receive from us.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">3. Message frequency and cost</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    {SMS_FREQUENCY} Most people hear from us far less often than that, because we text when there is something specific to tell you: a quote is ready, a call is coming up, or a result has landed. {SMS_RATES} Those rates are set by your mobile carrier, not by us, and {SMS_CARRIER_LIABILITY.charAt(0).toLowerCase() + SMS_CARRIER_LIABILITY.slice(1)}
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">4. How to opt out</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Reply STOP to any text from us. You will receive one message confirming that you are unsubscribed, and nothing after it. You can also opt out by emailing <a href={`mailto:${CONTACT_EMAIL}`} className="underline font-bold text-ink">{CONTACT_EMAIL}</a> or calling {CONTACT_PHONE_DISPLAY}, and we will do it for you. The confirmation reads:
                  </p>
                  <blockquote className="border-l-4 border-ink/20 bg-cream/60 px-5 py-4 rounded-r-xl font-mono text-xs text-ink leading-relaxed">
                    {SMS_OPT_OUT_MESSAGE}
                  </blockquote>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">5. How to get help</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Reply HELP to any text from us, or contact us directly by email or phone. The automatic reply to HELP reads:
                  </p>
                  <blockquote className="border-l-4 border-ink/20 bg-cream/60 px-5 py-4 rounded-r-xl font-mono text-xs text-ink leading-relaxed">
                    {SMS_HELP_MESSAGE}
                  </blockquote>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">6. Your mobile information</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    {SMS_NO_SHARING} {SMS_PROVIDER_SHARING} How we handle the rest of what you give us is in the <a href="/privacy-policy#sms" onClick={(e) => { e.preventDefault(); navigateTo('privacy-policy'); }} className="underline font-bold text-ink">Privacy Policy</a>, and the terms that apply to texting are in section 5 of the <a href="/terms-of-service#sms" onClick={(e) => { e.preventDefault(); navigateTo('terms-of-conversion'); }} className="underline font-bold text-ink">Terms of Service</a>.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">7. Contact</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Questions about this program, a text you received, or your consent: email <a href={`mailto:${CONTACT_EMAIL}`} className="underline font-bold text-ink">{CONTACT_EMAIL}</a> or call {CONTACT_PHONE_DISPLAY}.
                  </p>
                </section>

                <div className="pt-8 border-t border-ink/15 text-center flex flex-col md:flex-row items-center justify-between gap-4">
                  <p className="font-mono text-[10px] text-stone">LAST UPDATED: SEPTEMBER 2026</p>
                  <button
                    onClick={() => navigateTo('home')}
                    className="px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-lime/90 cursor-pointer shadow-hard"
                  >
                    Return to Home
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : currentView === 'terms-of-conversion' ? (
          <section className="py-20 bg-forest text-cream border-b-1.5 border-ink min-h-[90vh] relative overflow-hidden">
            {/* Subtle grid background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:24px_24px]" />
            
            <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
              {/* Back to Home Button */}
              <div className="mb-12">
                <button
                  onClick={() => navigateTo('home')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-paper text-ink border-2 border-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-cream transition-all cursor-pointer focus-ring shadow-hard hover:shadow-hard-hover"
                  id="terms-back-btn"
                >
                  <span>← Back to Homepage</span>
                </button>
              </div>

              {/* Title Header */}
              <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime text-ink border border-ink shadow-hard rounded-full mb-4 -rotate-1">
                  <Check className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px] font-bold">15-DAY MONEY BACK GUARANTEE</span>
                </div>
                <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-cream tracking-tight leading-[1.1] mt-2">
                  Terms of Service
                </h1>
                <p className="font-sans text-cream/75 mt-6 leading-relaxed text-base md:text-lg">
                  Understanding our performance benchmarks, strategy deliverables, and the 15-day money back guarantee.
                </p>
              </div>

              <div className="space-y-8 bg-paper text-ink border-2 border-ink p-8 md:p-12 rounded-3xl shadow-hard">
                <section className="space-y-3 text-left">
                  <h2 className="font-display font-extrabold text-xl text-ink">1. Performance & Growth Baseline</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Organic search gains, indexing updates, and traffic metrics are calculated relative to the domain diagnostics outlined in your initial 15-Point Performance Audit. All metrics are mapped directly to business transactions rather than superficial rank trackers.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-forest">2. 15-Day Money Back Guarantee</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    We stand fully behind the precision and performance of our strategic campaigns. If you are not completely satisfied with our custom search architecture, keyword clusters, indexation structures, or initial content recommendations within the first <strong>fifteen (15) calendar days</strong> of our partnership launch, we will refund 100% of your initial service fee, no questions asked.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">3. Implementation Coordination</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    Search algorithms and generative engine index schemas mutate dynamically. For optimal compound revenue results, our partners agree to provide prompt coordinate access or cooperate in executing technical improvements, server-side metadata injections, and content modifications suggested by our engineers.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8">
                  <h2 className="font-display font-extrabold text-xl text-ink">4. Deliverable Ownership</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    The competitive intelligence assets, indexing scripts, and target keywords we deliver are proprietary strategic items. While you retain full ownership of recommendations once paid, reselling or utilizing our custom strategy templates for unrelated web properties without permission is prohibited.
                  </p>
                </section>

                <section className="space-y-3 text-left border-t border-ink/10 pt-8" id="sms">
                  <h2 className="font-display font-extrabold text-xl text-ink">5. SMS Terms</h2>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    {SMS_PROGRAM_SUMMARY} {SMS_PROGRAM_NAME} sends text messages only after you have given that consent, and texting is never a condition of working with us. Texts cover your inquiries, quotes, service information, scheduling, appointment updates, and customer support. {SMS_NO_MARKETING}
                  </p>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    {SMS_FREQUENCY} {SMS_RATES} <strong>Reply STOP to opt out at any time</strong>; you will receive one message confirming that you have been unsubscribed. <strong>Reply HELP for assistance</strong>, or contact <a href={`mailto:${CONTACT_EMAIL}`} className="underline font-bold text-ink">{CONTACT_EMAIL}</a> or {CONTACT_PHONE_DISPLAY}. {SMS_CARRIER_LIABILITY}
                  </p>
                  <p className="font-sans text-sm text-stone leading-relaxed">
                    How {SMS_PROGRAM_NAME} handles your mobile number and consent is explained in the Text Messaging (SMS) section of the <a href="/privacy-policy#sms" onClick={(e) => { e.preventDefault(); navigateTo('privacy-policy'); }} className="underline font-bold text-ink">Privacy Policy</a>, and the program is described in full on the <a href="/sms-program" onClick={(e) => { e.preventDefault(); navigateTo('sms-program'); }} className="underline font-bold text-ink">text messaging program</a> page.
                  </p>
                </section>

                <div className="pt-8 border-t border-ink/15 text-center flex flex-col md:flex-row items-center justify-between gap-4">
                  <p className="font-mono text-[10px] text-stone">LAST UPDATED: SEPTEMBER 2026</p>
                  <button
                    onClick={() => navigateTo('home')}
                    className="px-6 py-3 bg-lime text-ink font-mono text-xs font-bold uppercase rounded-full hover:bg-lime/90 cursor-pointer shadow-hard"
                  >
                    Return to Home
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <>
          <section className="bg-forest text-cream border-b-1.5 border-ink relative overflow-hidden flex items-center py-8 lg:py-6 lg:min-h-[calc(100dvh-4.5rem)]">
            {/* Subtle grid background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 w-full">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('home');
                }}
                className="flex w-fit items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-cream/60 hover:text-lime transition-colors mb-5 lg:mb-0 lg:absolute lg:top-5 lg:left-6 xl:left-12 lg:z-20 cursor-pointer focus-ring rounded-sm"
                id="quote-page-back-btn"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Back to homepage</span>
              </a>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14 items-center">

                {/* LEFT: the pitch, kept short so the form clears the fold */}
                <div className="lg:col-span-5 order-2 lg:order-1">

                  {/* Matches the title's topic (a free AI search proposal),
                      led by AI and the revenue problem, without "SEO". */}
                  <h1 className="font-display font-black text-3xl md:text-4xl xl:text-5xl text-cream tracking-tight leading-[1.08]">
                    A free AI search proposal for a business missing <span className="font-serif-accent italic text-lime bg-ink px-2.5 py-0.5 rounded-sm shadow-hard inline-block -rotate-1">revenue</span>
                  </h1>
                  <p className="font-sans text-cream/75 mt-4 leading-relaxed text-sm xl:text-base">
                    Request a free SEO quote: a written search engine optimization proposal built around your goal, from the team behind the numbers on this site.
                  </p>

                  {/* What happens next — compact so the form stays centred */}
                  <ol className="mt-7 space-y-4 hidden sm:block">
                    {[
                      ['Get to know your business', 'We research your business, competitors, and industry, then audit your site.'],
                      ['Put together your flight plan', 'Your strategist compiles personalized recommendations for driving revenue.'],
                      ['Prepare for takeoff', 'You get pricing, timelines, and exactly what a partnership looks like.'],
                    ].map(([title, body], idx) => (
                      <li key={title} className="flex gap-3.5 items-start">
                        <span className="w-6 h-6 bg-lime text-ink rounded-full flex items-center justify-center shrink-0 border-1.5 border-ink font-mono text-[10px] font-bold mt-0.5">
                          {idx + 1}
                        </span>
                        <div>
                          <h2 className="font-display font-extrabold text-base text-cream leading-tight">{title}</h2>
                          <p className="font-sans text-cream/65 text-xs leading-relaxed mt-0.5">{body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* RIGHT: the form, vertically centred against the pitch */}
                <div className="lg:col-span-7 w-full order-1 lg:order-2">
                  <div className="bg-paper text-ink border-2 border-ink rounded-3xl shadow-hard-lg overflow-hidden">

                    {/* Card masthead */}
                    <div className="flex items-center justify-between gap-4 px-5 md:px-7 py-3 bg-cream border-b-1.5 border-ink">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                        Free proposal request
                      </p>
                      <p className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-stone">
                        <Clock className="w-3 h-3" />
                        <span>Reply within 24 hours</span>
                      </p>
                    </div>

                    {!quoteIsSubmitting && !quoteIsSuccess ? (
                      <form onSubmit={handleQuoteSubmit} className="fit-form px-5 md:px-7 py-5 md:py-6 space-y-4 text-left">

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
                          <div>
                            <label htmlFor="quote-name" className="form-label">Full name</label>
                            <span className="field-wrap">
                              <User className="field-icon" />
                              <input
                                type="text"
                                id="quote-name"
                                required
                                autoComplete="name"
                                placeholder="Sarah Jenkins"
                                value={quoteName}
                                onChange={e => setQuoteName(e.target.value)}
                                className="field"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="quote-company" className="form-label">Company</label>
                            <span className="field-wrap">
                              <Building2 className="field-icon" />
                              <input
                                type="text"
                                id="quote-company"
                                required
                                autoComplete="organization"
                                placeholder="VeloSaaS"
                                value={quoteCompany}
                                onChange={e => setQuoteCompany(e.target.value)}
                                className="field"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="quote-email" className="form-label">Work email</label>
                            <span className="field-wrap">
                              <Mail className="field-icon" />
                              <input
                                type="email"
                                id="quote-email"
                                required
                                autoComplete="email"
                                inputMode="email"
                                placeholder="name@company.com"
                                value={quoteEmail}
                                onChange={e => setQuoteEmail(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="quote-phone" className="form-label">Phone</label>
                            <span className="field-wrap">
                              <Phone className="field-icon" />
                              <input
                                type="tel"
                                id="quote-phone"
                                required
                                autoComplete="tel"
                                inputMode="tel"
                                placeholder="(000) 000-0000"
                                value={quotePhone}
                                onChange={e => setQuotePhone(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="quote-website" className="form-label">Website</label>
                            <span className="field-wrap">
                              <Globe className="field-icon" />
                              <input
                                type="url"
                                id="quote-website"
                                required
                                autoComplete="url"
                                inputMode="url"
                                placeholder="https://yourcompany.com"
                                value={quoteWebsite}
                                onChange={e => setQuoteWebsite(e.target.value)}
                                className="field field-mono"
                              />
                            </span>
                          </div>

                          <div>
                            <label htmlFor="quote-budget" className="form-label">Monthly budget</label>
                            <span className="field-wrap">
                              <select
                                id="quote-budget"
                                required
                                value={quoteBudget}
                                onChange={e => setQuoteBudget(e.target.value)}
                                className="field field-mono"
                              >
                                <option value="< $1,000/month">&lt; $1,000 / month</option>
                                <option value="$1,000 - $3,000/month">$1,000 - $3,000 / month</option>
                                <option value="$3,000 - $5,000/month">$3,000 - $5,000 / month</option>
                                <option value="$5,000+/month">$5,000+ / month</option>
                              </select>
                              <ChevronDown className="field-chevron" />
                            </span>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="quote-service" className="form-label">Target capability</label>
                          <span className="field-wrap">
                            <select
                              id="quote-service"
                              required
                              value={quoteService}
                              onChange={e => {
                                setQuoteService(e.target.value);
                                setServiceHighlighted(false);
                              }}
                              className={`field ${serviceHighlighted ? 'border-lime! bg-lime/10! font-semibold' : ''}`}
                            >
                              {SERVICES.map(s => (
                                <option key={s.id} value={s.id}>
                                  {s.title}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="field-chevron" />
                          </span>
                        </div>

                        <div>
                          <label htmlFor="quote-comments" className="form-label">
                            What is going on right now?<span className="opt">optional</span>
                          </label>
                          <textarea
                            id="quote-comments"
                            rows={2}
                            placeholder="Need more leads? Frustrated with current results? Launching something new?"
                            value={quoteComments}
                            onChange={e => setQuoteComments(e.target.value)}
                            className="field"
                          />
                        </div>

                        {quoteError && (
                          <p
                            role="alert"
                            className="flex items-start gap-2 font-sans text-sm text-[#B4232A] font-semibold p-3 bg-[#B4232A]/10 border-1.5 border-[#B4232A]/30 rounded-xl"
                          >
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{quoteError}</span>
                          </p>
                        )}

                        <div className="pt-1">
                          <button
                            type="submit"
                            className="group w-full py-3.5 px-6 bg-lime text-ink font-sans font-extrabold text-base border-1.5 border-ink shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-hard rounded-full transition-all flex items-center justify-center gap-2.5 cursor-pointer focus-ring"
                            id="quote-page-submit-btn"
                          >
                            <span>Request a free proposal</span>
                            <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
                          </button>

                          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 mt-3.5 font-mono text-[10px] uppercase tracking-wide text-stone">
                            <span className="flex items-center gap-1.5">
                              <Lock className="w-3 h-3 text-forest" />
                              Your details stay private
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Check className="w-3 h-3 text-forest stroke-[3]" />
                              No obligation
                            </span>
                          </div>
                        </div>
                      </form>
                    ) : quoteIsSubmitting ? (
                      <div className="py-20 text-center flex flex-col items-center justify-center min-h-[420px]">
                        <div className="w-14 h-14 border-4 border-ink/15 border-t-ink rounded-full animate-spin mb-6" />
                        <h2 className="font-display font-black text-xl text-ink mb-1.5">Sending your request...</h2>
                        <p className="font-sans text-sm text-stone">This only takes a second.</p>
                      </div>
                    ) : (
                      <div className="px-6 md:px-8 py-10 text-center flex flex-col items-center justify-center min-h-[420px]">
                        <div className="w-14 h-14 bg-lime text-ink rounded-full flex items-center justify-center border-1.5 border-ink shadow-hard rotate-3 mb-5">
                          <Check className="w-7 h-7 stroke-[3]" />
                        </div>

                        <h2 className="font-display font-black text-2xl md:text-3xl text-ink mb-2">
                          Proposal request received
                        </h2>
                        <p className="font-sans text-stone text-sm max-w-md mx-auto leading-relaxed mb-7">
                          Our strategist has your details for{' '}
                          <span className="font-mono text-xs font-bold text-ink">{quoteWebsite}</span> and will research
                          your business, competitors, and market. Expect your custom proposal within 24 hours.
                        </p>

                        <button
                          onClick={() => {
                            setQuoteIsSuccess(false);
                            setQuoteName('');
                            setQuoteEmail('');
                            setQuoteWebsite('');
                            setQuoteCompany('');
                            setQuotePhone('');
                            setQuoteBudget('< $1,000/month');
                            setQuoteComments('');
                          }}
                          className="px-8 py-3 bg-ink text-cream font-mono text-xs font-bold uppercase tracking-wide rounded-full border-1.5 border-ink hover:bg-lime hover:text-ink transition-all shadow-hard cursor-pointer focus-ring"
                          id="reset-quote-form-btn"
                        >
                          Request another proposal
                        </button>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            </div>
          </section>
          <FaqSection id="quote-faq" heading="Questions before you ask for a quote" faqs={QUOTE_FAQS} tone="light" />
          </>
        )}

        {/* SPEAK WITH AN EXPERT / PHONE SECTION */}
        <section className="defer-paint py-20 bg-forest text-cream border-b-1.5 border-ink px-6 md:px-12 relative overflow-hidden">
          {/* Grid background pattern */}
          <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#F6F1E6_1px,transparent_1px),linear-gradient(to_bottom,#F6F1E6_1px,transparent_1px)] bg-[size:24px_24px]" />
          
          <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
            <h2 className="font-display font-extrabold text-3xl md:text-5xl text-cream tracking-tight">
              Ready to talk about the revenue you're missing? Give us a ring.
            </h2>
      

            <div className="flex justify-center pt-2">
              <a
                href="tel:+12028107042"
                className="inline-flex items-center gap-4 bg-lime hover:bg-lime/90 text-ink border-2 border-ink py-4 px-8 md:px-12 rounded-2xl shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all duration-150 group"
                id="phone-cta-button"
              >
                <span className="w-10 h-10 bg-ink rounded-xl flex items-center justify-center shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5 text-lime"
                  >
                    <path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6-.3-.1-.7 0-1 .3l-2.2 2.2c-2.8-1.4-5.1-3.8-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.3-1.1-.5-2.3-.5-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z" />
                  </svg>
                </span>
                <div className="text-left font-mono">
                  <span className="block text-[10px] uppercase tracking-widest text-ink/70 font-semibold leading-none">
                    SPEAK WITH A STRATEGIST:
                  </span>
                  <span className="block text-2xl md:text-3xl font-black tracking-tight text-ink leading-none mt-1 font-mono">
                    202 810 7042
                  </span>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* PRE-FOOTER INK CTA SECTION */}
        <section className="bg-ink text-cream py-24 px-6 md:px-12 border-b-1.5 border-ink relative overflow-hidden">
          
          {/* The "FREE DECK" starburst that sat here was removed: no deck is
              offered anywhere, so the sticker advertised a thing that does
              not exist. */}

          <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
            <span className="font-mono text-xs font-bold text-lime uppercase tracking-widest block">
              NO CONTRACTS · RESULTS YOU CAN VERIFY
            </span>
            
            <h2 className="font-display font-extrabold text-3xl md:text-5xl lg:text-6xl text-cream leading-tight max-w-3xl mx-auto">
              Ready to make search your #1 <span className="font-serif-accent italic text-lime bg-forest px-3 py-1 rounded-sm shadow-hard inline-block rotate-1">revenue</span> channel?
            </h2>

            <p className="font-sans text-cream/75 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
              Skip the long exploratory sales calls. Request a custom proposal highlighting search optimization opportunities and growth pathways.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <button
                onClick={() => navigateTo('quote')}
                className="w-full sm:w-auto px-8 py-4 bg-lime text-ink font-sans font-extrabold text-sm border-2 border-ink shadow-hard hover:shadow-hard-hover hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 rounded-full transition-all cursor-pointer focus-ring"
                id="prefooter-quote-btn"
              >
                <span>Get Free Quote →</span>
              </button>
              <button
                onClick={() => navigateTo('audit')}
                className="w-full sm:w-auto px-8 py-4 bg-transparent text-cream border-2 border-cream/30 hover:border-cream text-sm font-sans font-bold rounded-full transition-colors cursor-pointer focus-ring"
                id="prefooter-audit-btn"
              >
                <span>Claim Free Audit</span>
              </button>
            </div>

            <p className="font-mono text-[10px] text-cream/60 tracking-wide">
              15-DAY MONEY BACK GUARANTEE · NO RISK · REPLY WITHIN 24 HOURS
            </p>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <SiteFooter />

      {/* LEAD CONVERSION DIALOG MODAL */}
      <LeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        type={modalType}
        preselectedGoal={selectedGoal}
      />

    </div>
  );
}

// Lightweight Markdown to React parser to avoid dependencies and React 19 issues
function parseMarkdownToReact(text: string) {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    // Headings, demoted one level. The page already has its own <h1> (the
    // client name), so rendering markdown `#` as h1 gave every case study two
    // h1s. Demoting keeps one h1 per page and a clean nested outline; the
    // visual sizes are unchanged.
    if (line.startsWith('# ')) {
      return (
        <h2 key={idx} className="font-display font-black text-2xl md:text-3xl lg:text-4xl text-cream tracking-tight mt-8 mb-4 border-b border-cream/10 pb-2">
          {line.replace('# ', '')}
        </h2>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <h3 key={idx} className="font-display font-bold text-xl md:text-2xl text-lime tracking-tight mt-6 mb-3">
          {line.replace('## ', '')}
        </h3>
      );
    }
    if (line.startsWith('### ')) {
      return (
        <h4 key={idx} className="font-display font-semibold text-lg text-cream tracking-tight mt-5 mb-2">
          {line.replace('### ', '')}
        </h4>
      );
    }
    // Dividers
    if (line.trim() === '---') {
      return <hr key={idx} className="my-6 border-t border-cream/15" />;
    }
    // Bullet points
    if (line.startsWith('* ')) {
      return (
        <li key={idx} className="ml-5 list-disc text-cream/80 text-sm md:text-base leading-relaxed my-1">
          {renderInline(line.replace('* ', ''))}
        </li>
      );
    }
    // Empty lines
    if (line.trim() === '') {
      return <div key={idx} className="h-2" />;
    }
    return (
      <p key={idx} className="font-sans text-cream/75 text-sm md:text-base leading-relaxed my-2">
        {renderInline(line)}
      </p>
    );
  });
}

// Inline links and single-asterisk italics. Matched only on the text between
// bold markers, so an asterisk inside a bold run is never read as italics.
const INLINE_TOKEN = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*([^*\n]+)\*/g;

/**
 * Inline markdown for the case-study renderer: **bold**, [text](url) and
 * *italic*, in that order of precedence. Bold is split first, the same way the
 * old branches did it, then links and italics are tokenised inside each plain
 * segment. Unbalanced markers fall through as literal text, the same policy
 * withBold() in towingShared applies.
 *
 * Before this existed the source lines "*Website:* [sujoodmats.com](https://…)"
 * rendered verbatim on both case-study pages, brackets and all, and the two
 * pages had no outbound link to the client they were about.
 */
function renderInline(text: string): React.ReactNode[] {
  return text.split('**').flatMap<React.ReactNode>((segment, sIdx) => {
    if (sIdx % 2 === 1) {
      return [
        <strong key={`b${sIdx}`} className="text-lime font-bold">
          {segment}
        </strong>,
      ];
    }
    const nodes: React.ReactNode[] = [];
    let last = 0;
    INLINE_TOKEN.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = INLINE_TOKEN.exec(segment)) !== null) {
      if (m.index > last) nodes.push(segment.slice(last, m.index));
      if (m[1] !== undefined) {
        nodes.push(
          <a
            key={`l${sIdx}-${m.index}`}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lime font-bold underline underline-offset-2 hover:text-cream"
          >
            {m[1]}
          </a>,
        );
      } else {
        nodes.push(<em key={`i${sIdx}-${m.index}`}>{m[3]}</em>);
      }
      last = m.index + m[0].length;
    }
    if (last < segment.length) nodes.push(segment.slice(last));
    return nodes;
  });
}
