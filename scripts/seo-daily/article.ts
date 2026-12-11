/**
 * A guide as a reader sees it, whether a person wrote it or the pipeline did.
 * The evaluator scores this form, so a hand-written page and a generated one
 * are judged on exactly the same text.
 */

import { toTowingJobsChild, guidePath, type GeneratedGuide } from '../../src/content/generatedGuide';
import type { TowingJobsChild } from '../../src/content/towingJobsCluster';
import { CHILD_LINKS } from '../../src/content/towingJobsCluster/links';
import { handWrittenGuide } from './site';

export interface Article {
  path: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  sections: { id: string; question: string; answer: string; detail: string[]; links: { lead: string; anchor: string; href: string }[] }[];
  faqs: { question: string; answer: string }[];
  /** The verified sources the page lists. */
  sources: { label: string; supports: string; checkedAt: string }[];
}

export function articleFromChild(child: TowingJobsChild): Article {
  // Hand-written links exist only for hand-written slugs; a refresh keeps them.
  const hand = CHILD_LINKS[child.slug] ?? {};
  return {
    path: guidePath(child.slug),
    title: child.title,
    description: child.description,
    h1: child.h1,
    lede: child.lede,
    sections: child.sections.map((s) => ({
      id: s.id,
      question: s.question,
      answer: s.answer,
      detail: s.detail ?? [],
      links: [...(hand[s.id] ?? []), ...(child.links?.[s.id] ?? [])].map((l) => ({ lead: l.lead, anchor: l.anchor, href: l.href })),
    })),
    faqs: child.faqs,
    sources: (child.sources ?? []).map((s) => ({ label: s.label, supports: s.supports, checkedAt: s.checkedAt })),
  };
}

/** A generated guide as it will be rendered: placeholders filled, sources resolved. */
export const articleFromGuide = (g: GeneratedGuide) => articleFromChild(toTowingJobsChild(g, handWrittenGuide(g.slug)));

/** The article as text, with its structure kept. */
export function articleText(a: Article): string {
  const sections = a.sections
    .map((s) =>
      [`## ${s.question}`, s.answer, ...s.detail, ...s.links.map((l) => `${l.lead} [${l.anchor} -> ${l.href}].`)].join('\n\n'),
    )
    .join('\n\n');
  const faqs = a.faqs.length ? `## Questions operators ask\n\n${a.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')}` : '';
  const sources = a.sources.length
    ? `## Sources the page lists\n\n${a.sources.map((s) => `- ${s.label} (checked ${s.checkedAt}): ${s.supports}`).join('\n')}`
    : '## Sources the page lists\n\nNone. The page says it is operator advice and lists no outside sources.';
  return [`Title: ${a.title}`, `Meta description: ${a.description}`, `# ${a.h1}`, a.lede, sections, faqs, sources].filter(Boolean).join('\n\n');
}
