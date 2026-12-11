/**
 * What the pipeline needs to know about the site as it stands: every page, the
 * text of the towing pages, and the context the structural checks run in.
 * Shared by the writer, the evaluator, the backlog and `npm run seo:check`.
 */

import { GENERATED_GUIDES } from '../../src/content/generated/index';
import { guidePath, guideText, fill, type GeneratedGuide } from '../../src/content/generatedGuide';
import { SOURCE_REGISTRY } from '../../src/content/sourceRegistry';
import { TOWING_PILLAR, TOWING_STATES } from '../../src/content/towing';
import { TOWING_JOBS } from '../../src/content/towingJobs';
import { HAND_WRITTEN_CLUSTER, TOWING_JOBS_CLUSTER, type TowingJobsChild } from '../../src/content/towingJobsCluster';
import { CHILD_LINKS } from '../../src/content/towingJobsCluster/links';
import { CASE_STUDIES, SERVICES } from '../../src/data';
import { ROUTES, TOWING_BASE, TOWING_JOBS_PATH } from '../../src/routes';
import { CONTACT, businessFactsText } from './facts';
import type { ValidationContext } from './validate';

export type PageKind = 'guide' | 'pillar' | 'state page' | 'service page' | 'other' | 'open pull request';

export interface SitePage {
  path: string;
  title: string;
  description: string;
  h1: string;
  kind: PageKind;
  /** For a generated guide: the query it was written for. */
  targetQuery?: string;
  /** The page's own prose, for towing pages; empty for the rest. */
  text: string;
  /** For a guide: its sections. */
  sections?: { id: string; question: string; answer: string }[];
  generated?: boolean;
}

const PROSE_SKIP = new Set(['sources', 'slug', 'id', 'published', 'updated', 'service', 'demand', 'url', 'checkedAt', 'callCta']);

/** Every string of prose in a content object, in order. Ids, dates and sources are left out. */
export function proseOf(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(proseOf);
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => (PROSE_SKIP.has(k) ? [] : proseOf(v)));
  }
  return [];
}

const childText = (c: TowingJobsChild) =>
  [c.h1, c.lede, ...c.sections.flatMap((s) => [s.question, s.answer, ...(s.detail ?? [])]), ...c.faqs.flatMap((f) => [f.question, f.answer])].join('\n');

/** A generated guide's text as the reader sees it, placeholders filled. */
export const filledText = (g: GeneratedGuide) => guideText(g).map(fill).join('\n');

/**
 * Every page a topic or a guide could collide with.
 * @param waiting  Titles of pages waiting in open pull requests.
 */
export function sitePages(waiting: string[] = []): SitePage[] {
  const targetQuery = new Map(GENERATED_GUIDES.map((g) => [guidePath(g.slug), g.targetQuery]));
  const pages = ROUTES.filter((r) => !r.noindex || r.path.startsWith(`${TOWING_JOBS_PATH}/`)).map((r): SitePage => {
    const lead = r.title.split('|')[0].trim();
    const base = { path: r.path, title: r.title, description: r.description, h1: lead, text: '' };
    if (r.path === TOWING_BASE) return { ...base, kind: 'service page', text: proseOf(TOWING_PILLAR).join('\n') };
    if (r.path === TOWING_JOBS_PATH) return { ...base, kind: 'pillar', text: proseOf(TOWING_JOBS).join('\n') };
    if (r.path.startsWith(`${TOWING_BASE}/`)) {
      const state = TOWING_STATES.find((s) => `${TOWING_BASE}/${s.slug}` === r.path);
      return { ...base, kind: 'state page', text: state ? proseOf(state).join('\n') : '' };
    }
    if (r.path.startsWith(`${TOWING_JOBS_PATH}/`)) {
      const child = TOWING_JOBS_CLUSTER.find((c) => guidePath(c.slug) === r.path)!;
      return {
        ...base,
        kind: 'guide',
        h1: child.h1,
        targetQuery: targetQuery.get(r.path),
        text: childText(child),
        sections: child.sections.map((s) => ({ id: s.id, question: s.question, answer: s.answer })),
        generated: child.generated,
      };
    }
    return { ...base, kind: ['/services', '/audit', '/quote', '/'].includes(r.path) ? 'service page' : 'other' };
  });
  return [...pages, ...waiting.map((title): SitePage => ({ path: '(open pull request)', title, description: '', h1: title, kind: 'open pull request', text: '' }))];
}

/** Paths a guide may link to: every indexable page. */
export const linkablePaths = () => new Set(ROUTES.filter((r) => !r.noindex && r.priority != null).map((r) => r.path));

/** How many hand-offs generated guides have already added to a guide. */
export const inboundCount = (path: string, except?: string) =>
  GENERATED_GUIDES.filter((g) => g.slug !== except).flatMap((g) => g.inboundLinks ?? []).filter((l) => l.from === path).length;

/** The hand-written guide at a slug, if there is one. */
export const handWrittenGuide = (slug: string) => HAND_WRITTEN_CLUSTER.find((c) => c.slug === slug);

/**
 * @param self     Slug of the guide being checked, when it already exists (a
 *                 published generated guide, or the guide a refresh replaces).
 *                 It is left out of every comparison.
 * @param waiting  Titles of pages waiting in open pull requests.
 */
export function buildContext(self?: string, waiting: string[] = []): ValidationContext {
  const selfPath = self ? guidePath(self) : undefined;
  const pages = sitePages(waiting).filter((p) => p.path !== selfPath);
  const linkable = linkablePaths();

  // Generated guides newest first. A published guide is compared only with older ones.
  const generated = [...GENERATED_GUIDES].sort((a, b) => b.published.localeCompare(a.published));
  const selfIndex = generated.findIndex((g) => g.slug === self);
  const older = selfIndex >= 0 ? generated.slice(selfIndex + 1) : generated;

  // What a new version of an existing guide must keep: the hand-written one a
  // refresh replaces, or the generated one being refreshed again.
  const hand = self ? handWrittenGuide(self) : undefined;
  const current = self ? TOWING_JOBS_CLUSTER.find((c) => c.slug === self) : undefined;
  const linkedFromOthers = GENERATED_GUIDES.filter((g) => g.slug !== self)
    .flatMap((g) => g.inboundLinks ?? [])
    .filter((l) => l.from === selfPath)
    .map((l) => l.sectionId);

  return {
    isLinkablePath: (p) => linkable.has(p),
    existing: pages.map((p) => ({ path: p.path, title: p.title, description: p.description })),
    towingPages: pages.filter((p) => p.text).map((p) => ({ path: p.path, text: p.text })),
    takenSlugs: TOWING_JOBS_CLUSTER.filter((c) => c.slug !== self).map((c) => c.slug),
    serviceIds: SERVICES.map((s) => s.id),
    caseStudyIds: CASE_STUDIES.map((c) => c.id),
    sources: SOURCE_REGISTRY.map((s) => ({ id: s.id, text: `${s.label} ${s.supports} ${s.url}` })),
    factsText: businessFactsText,
    contact: CONTACT,
    linkSources: pages
      .filter((p) => p.kind === 'guide')
      .map((p) => ({ path: p.path, sectionIds: (p.sections ?? []).map((s) => s.id), inboundCount: inboundCount(p.path, self) })),
    recentPages: [
      ...older.map((g) => ({ path: guidePath(g.slug), headings: g.sections.map((s) => s.question) })),
      ...HAND_WRITTEN_CLUSTER.filter((c) => c.slug !== self).map((c) => ({ path: guidePath(c.slug), headings: c.sections.map((s) => s.question) })),
    ],
    refreshOf: current
      ? {
          h1: current.h1,
          published: current.published,
          // Sections a hand-written link, or another guide's added link, hangs from.
          keepSectionIds: [...new Set([...Object.keys(hand ? (CHILD_LINKS[hand.slug] ?? {}) : {}), ...linkedFromOthers])].filter((id) =>
            (hand ?? current).sections.some((s) => s.id === id),
          ),
          handLinkTargets: hand ? [...new Set(Object.values(CHILD_LINKS[hand.slug] ?? {}).flat().map((l) => l.href.split('#')[0]))] : [],
        }
      : undefined,
  };
}
