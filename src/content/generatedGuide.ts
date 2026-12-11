/**
 * Guides written by the SEO pipeline (scripts/seo-daily/).
 *
 * A generated guide is stored as data in src/content/generated/<slug>.json,
 * never as markup, and becomes a TowingJobsChild here. From that point it is an
 * ordinary member of the towing-jobs cluster: src/routes.ts gives it a route,
 * a title, a canonical, Article / BreadcrumbList / FAQPage structured data and
 * a sitemap entry, and TowingJobsChildPage renders it. React escapes every
 * string, so nothing a model wrote reaches the page as HTML.
 *
 * What the model does not get to write
 * ------------------------------------
 * - The title. It is `<h1> | OptimizeIndex`, because scripts/verify-seo.ts
 *   requires a cluster page's H1 to equal its title's leading clause.
 * - A source. `sourceIds` name entries of SOURCE_REGISTRY; an unknown id stops
 *   the build rather than ship a page with a citation nobody checked.
 * - A link as text. Content strings cannot carry one (see CLAUDE.md), so
 *   links are `{ lead, anchor, href }` records rendered by SectionLinks.
 * - A service name, a client result or the legal name. Those are written as
 *   {{service:id}}, {{stat:id}} and {{legalName}} and filled from src/data.ts
 *   and src/content/about.ts on every build, so they follow the data.
 * - The phone number. No string may contain one; the template's own call
 *   buttons carry it from the constant in routes.ts.
 *
 * This file must not import src/routes.ts: routes.ts imports the cluster
 * index, which imports this.
 */

import { CASE_STUDIES, SERVICES } from '../data';
import type { Faq } from '../types';
import { LEGAL_NAME } from './about';
import { findSource } from './sourceRegistry';
import type { SourceRef, TowingSection } from './towing';
import type { TowingJobsChild } from './towingJobsCluster';

/** Kept as literals for the reason above; routes.ts holds the same values. */
const SITE_NAME = 'OptimizeIndex';
const CLUSTER_PATH = '/towing-jobs';

/** One contextual hand-off rendered after a section: "<lead> <anchor>." */
export interface GeneratedLink {
  /** Text before the link. */
  lead: string;
  /** The link text. Names the destination page. */
  anchor: string;
  /** Path of an existing page on this site. No fragment, no external URL. */
  href: string;
}

export interface GeneratedSection {
  /** Anchor id of the section: lowercase words joined by hyphens, unique on the page. */
  id: string;
  /** The visible h2. */
  question: string;
  /** A complete answer that stands alone if the rest of the page is stripped away. */
  answer: string;
  /** Paragraphs for the reader who kept going. Plain text; **bold** for a run-in label. */
  detail: string[];
  /** Hand-offs to other pages, shown straight after this section. */
  links: GeneratedLink[];
}

/**
 * A hand-off added to an older guide so that it links to this one. The older
 * guide's own file is not edited: the record lives in the new guide's JSON and
 * is rendered with the older page, so removing the new guide removes the link.
 */
export interface GeneratedInboundLink {
  /** Path of the existing guide that gets the hand-off. */
  from: string;
  /** Id of the section of that guide it is shown after. */
  sectionId: string;
  lead: string;
  anchor: string;
}

export interface GeneratedGuide {
  /** URL slug; the page is served at /towing-jobs/<slug>. */
  slug: string;
  /** The H1 and, with the brand appended, the title. */
  h1: string;
  description: string;
  lede: string;
  /** One sentence for this page's bullet in public/llms.txt, which the chat assistant also answers from. */
  llmsSummary: string;
  /** ISO 8601 with offset. Set by the pipeline when the guide is written, never by the model or the build. */
  published: string;
  /** ISO 8601 with offset. Bumped by the pipeline only when a refresh changes the copy. */
  updated: string;
  sections: GeneratedSection[];
  faqs: Faq[];
  /** Ids of the verified sources (SOURCE_REGISTRY) the guide relies on. */
  sourceIds: string[];
  /** Ids of the services (SERVICES in src/data.ts) the guide refers to. */
  serviceIds: string[];
  inboundLinks?: GeneratedInboundLink[];

  // Recorded by the pipeline, for the reviewer and for later runs.
  /** The search query the guide was written to answer. */
  targetQuery: string;
  /** Closely related searches it also answers. */
  supportingQueries: string[];
  /** "Search Console", "autocomplete", "competitor sitemap" or "manual list". */
  topicSource: string;
  /** The evidence behind the topic when it was chosen. */
  evidence: Record<string, unknown>;
  /** Set when this file replaces a guide that already existed at the same address. */
  refresh?: { date: string; queries: string[] };
  /** Keep the page out of search results, the sitemap and llms.txt, while still serving it. */
  noindex?: boolean;
}

export const guidePath = (slug: string) => `${CLUSTER_PATH}/${slug}`;
export const titleFor = (h1: string) => `${h1} | ${SITE_NAME}`;

/* -------------------------------------------------------------------------
   Placeholders
------------------------------------------------------------------------- */

const TOKEN = /{{\s*([a-zA-Z]+)(?::([^}]*))?\s*}}/g;

export interface Token {
  kind: string;
  id: string;
  raw: string;
}

/** Every {{kind:id}} placeholder in a piece of text. */
export function tokensIn(text: string): Token[] {
  return [...text.matchAll(TOKEN)].map((m) => ({ kind: m[1], id: (m[2] ?? '').trim(), raw: m[0] }));
}

/** The value a placeholder stands for, or undefined when it names nothing. */
export function tokenValue(token: Pick<Token, 'kind' | 'id'>): string | undefined {
  if (token.kind === 'service') return SERVICES.find((s) => s.id === token.id)?.title;
  if (token.kind === 'stat') return CASE_STUDIES.find((c) => c.id === token.id)?.stat;
  if (token.kind === 'legalName' && !token.id) return LEGAL_NAME;
  return undefined;
}

/**
 * Replace every placeholder with its current value. A placeholder that names
 * nothing stops the build: a page must never show a wrong or missing fact.
 */
export function fill(text: string): string {
  return text.replace(TOKEN, (raw, kind: string, id?: string) => {
    const value = tokenValue({ kind, id: (id ?? '').trim() });
    if (value === undefined) {
      throw new Error(`a generated guide uses ${raw}, which names nothing in src/data.ts or src/content/about.ts`);
    }
    return value;
  });
}

/* -------------------------------------------------------------------------
   Text
------------------------------------------------------------------------- */

/** Every piece of text a reader sees on the guide's own part of the page, as written (placeholders unfilled). */
export function guideText(g: GeneratedGuide): string[] {
  return [
    g.h1,
    g.description,
    g.lede,
    ...g.sections.flatMap((s) => [s.question, s.answer, ...s.detail, ...s.links.flatMap((l) => [l.lead, l.anchor])]),
    ...g.faqs.flatMap((f) => [f.question, f.answer]),
  ];
}

/** Where each piece of text sits, for messages that have to point at it. */
export function guideFields(g: GeneratedGuide): { where: string; text: string }[] {
  return [
    { where: 'h1', text: g.h1 },
    { where: 'description', text: g.description },
    { where: 'lede', text: g.lede },
    { where: 'llmsSummary', text: g.llmsSummary },
    ...g.sections.flatMap((s) => [
      { where: `section "${s.id}" question`, text: s.question },
      { where: `section "${s.id}" answer`, text: s.answer },
      ...s.detail.map((d, i) => ({ where: `section "${s.id}" detail ${i + 1}`, text: d })),
      ...s.links.flatMap((l, i) => [
        { where: `section "${s.id}" link ${i + 1} lead`, text: l.lead },
        { where: `section "${s.id}" link ${i + 1} anchor`, text: l.anchor },
      ]),
    ]),
    ...g.faqs.flatMap((f, i) => [
      { where: `FAQ ${i + 1} question`, text: f.question },
      { where: `FAQ ${i + 1} answer`, text: f.answer },
    ]),
    ...(g.inboundLinks ?? []).flatMap((l, i) => [
      { where: `inbound link ${i + 1} lead`, text: l.lead },
      { where: `inbound link ${i + 1} anchor`, text: l.anchor },
    ]),
  ];
}

/* -------------------------------------------------------------------------
   Into the cluster
------------------------------------------------------------------------- */

/**
 * The guide as the template takes it.
 *
 * @param original  For a refresh: the hand-written guide this file replaces.
 *                  Its tap-to-call buttons and its sources are carried over, so
 *                  a refresh can add to what a person verified but not drop it.
 */
export function toTowingJobsChild(g: GeneratedGuide, original?: TowingJobsChild): TowingJobsChild {
  const sources: SourceRef[] = [...(original?.sources ?? [])];
  for (const id of g.sourceIds) {
    const source = findSource(id);
    if (!source) {
      throw new Error(`generated guide "${g.slug}" cites source "${id}", which is not in the verified source list`);
    }
    if (!sources.some((s) => s.url === source.url)) {
      sources.push({ label: source.label, url: source.url, supports: source.supports, checkedAt: source.checkedAt });
    }
  }

  const sections: TowingSection[] = g.sections.map((s) => ({
    id: s.id,
    question: fill(s.question),
    answer: fill(s.answer),
    detail: s.detail.map(fill),
    callCta: original?.sections.find((o) => o.id === s.id)?.callCta,
  }));

  const links: NonNullable<TowingJobsChild['links']> = {};
  for (const s of g.sections) {
    if (s.links.length) links[s.id] = s.links.map((l) => ({ lead: fill(l.lead), anchor: fill(l.anchor), href: l.href }));
  }

  return {
    slug: g.slug,
    h1: g.h1,
    title: titleFor(g.h1),
    description: g.description,
    lede: fill(g.lede),
    published: g.published,
    updated: g.updated,
    sections,
    faqs: g.faqs.map((f) => ({ question: f.question, answer: fill(f.answer) })),
    sources,
    links,
    noindex: g.noindex,
    generated: true,
  };
}

/**
 * The cluster with the generated guides in it.
 *
 * A generated guide whose slug is a hand-written guide's slug replaces it in
 * place (a refresh); the others follow the hand-written ones, oldest first.
 * Then each guide's inbound links are added to the guides they point from.
 */
export function withGeneratedGuides(handWritten: TowingJobsChild[], generated: GeneratedGuide[]): TowingJobsChild[] {
  const bySlug = new Map(generated.map((g) => [g.slug, g]));
  const cluster = handWritten.map((c) => (bySlug.has(c.slug) ? toTowingJobsChild(bySlug.get(c.slug)!, c) : c));
  for (const g of generated) {
    if (!handWritten.some((c) => c.slug === g.slug)) cluster.push(toTowingJobsChild(g));
  }

  return cluster.map((child) => {
    const inbound = generated.flatMap((g) =>
      (g.inboundLinks ?? [])
        .filter((l) => l.from === guidePath(child.slug) && g.slug !== child.slug)
        .map((l) => ({ sectionId: l.sectionId, link: { lead: fill(l.lead), anchor: fill(l.anchor), href: guidePath(g.slug) } })),
    );
    if (!inbound.length) return child;
    const links = { ...(child.links ?? {}) };
    for (const { sectionId, link } of inbound) links[sectionId] = [...(links[sectionId] ?? []), link];
    return { ...child, links };
  });
}
