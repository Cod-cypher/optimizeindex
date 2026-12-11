/**
 * Structural checks for a generated guide.
 *
 * Each check returns one row: what was measured, the limit, pass or fail. The
 * pull request table is built straight from the rows, and `problems` are the
 * sentences fed back to the writer for its retry. Nothing here asks a model
 * anything: every limit comes from config.json, every banned phrase from
 * banned-claims.json, and every fact from the project's own data.
 */

import { guideFields, guidePath, guideText, titleFor, tokensIn, tokenValue, type GeneratedGuide } from '../../src/content/generatedGuide';
import { BANNED_CLAIMS, CONFIG } from './config';
import { ISO_DATE_TIME, countWords, overlap, pct, range, similarity } from './text';

export interface CheckResult {
  /** Stable id, used by tests and by seo:check. */
  id: string;
  /** Row label in the report. */
  name: string;
  measured: string;
  limit: string;
  pass: boolean;
  problems: string[];
}

export interface ValidationContext {
  /** Paths a guide may link to. */
  isLinkablePath: (path: string) => boolean;
  /** Every other page that exists or is waiting in an open pull request. */
  existing: { path: string; title: string; description?: string }[];
  /** The prose of every other towing page, for the similarity measure. */
  towingPages: { path: string; text: string }[];
  /** Slugs of the other guides in the cluster. */
  takenSlugs: string[];
  serviceIds: string[];
  caseStudyIds: string[];
  /** The verified sources: id, and everything the entry says (label, what it supports, URL). */
  sources: { id: string; text: string }[];
  /** Everything the business states about itself, lower case. A banned phrase found here is allowed. */
  factsText: string;
  contact: { phone: string; phoneDisplay: string; email: string };
  /** Guides that may be given a hand-off to the new guide. */
  linkSources: { path: string; sectionIds: string[]; inboundCount: number }[];
  /** Section headings of the guides to compare structure with. */
  recentPages: { path: string; headings: string[] }[];
  /** When the guide replaces a hand-written one: what must survive. Undefined for a new guide. */
  refreshOf?: { h1: string; published: string; keepSectionIds: string[]; /** Pages the hand-written links of the guide already point to. They stay, so they count. */ handLinkTargets?: string[] };
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const compact = (text: string) => text.toLowerCase().replace(/[\s,]/g, '');

/** The guide's own words, as counted against the length limits (placeholders count as one word each). */
export const wordCount = (g: GeneratedGuide) => countWords(guideText(g).join(' '));

/** Share of `headings` that have a near-identical heading in `other` (0 to 1). */
export function sharedHeadings(headings: string[], other: string[]): number {
  if (!headings.length) return 0;
  const matched = headings.filter((h) => other.some((o) => overlap(h, o) >= CONFIG.checks.sameness.headingMatch));
  return matched.length / headings.length;
}

/**
 * Banned phrases in the text. A phrase the business's own data states is
 * allowed, except in the groups listed in config `bannedClaimsNoException`.
 */
export function bannedClaimHits(units: string[], factsText: string): { category: string; phrase: string }[] {
  const hits: { category: string; phrase: string }[] = [];
  const text = units.join('\n');
  for (const [category, patterns] of Object.entries(BANNED_CLAIMS)) {
    for (const pattern of patterns) {
      for (const m of text.matchAll(new RegExp(pattern, 'gi'))) {
        const phrase = m[0].toLowerCase();
        const excused = !CONFIG.checks.bannedClaimsNoException.includes(category) && factsText.includes(phrase);
        if (!excused && !hits.some((h) => h.phrase === phrase)) hits.push({ category, phrase });
      }
    }
  }
  return hits;
}

const DOLLAR = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|m|bn|million|billion|thousand))?/gi;
const PERCENT = /\d+(?:\.\d+)?\s?(?:%|percent\b)/gi;
const MULTIPLE = /\b\d+(?:\s?(?:-|to)\s?\d+)?x\b/gi;
/** "Section 715.07", "chapter 15B-9", "RCW 46.55.070", "§ 22658": the number is captured. */
const RULE_REF = /(?:§+\s*|\b(?:sections?|sec\.|chapters?|rules?|titles?|codes?|statutes?|rcw|wac|cfr|u\.s\.c\.|policy|procedure|ordinance)\s+(?:no\.\s*)?)([A-Za-z]{0,3}-?\d[\w.\-()]*)/gi;
const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const URL = /https?:\/\/|\bwww\.|\b[a-z0-9-]+\.(?:com|org|net|gov|io|co|us|edu)\b/gi;

export interface FigureFinding {
  kind: 'dollar amount' | 'percentage' | 'multiple' | 'rule reference';
  text: string;
  where: string;
  supported: boolean;
}

/**
 * The figures and rule references typed into a guide, each marked supported
 * when the text of a source the guide cites contains it.
 *
 * This is the equivalent of "a price must match the catalogue". The business
 * publishes no rates, pay or prices, so the only figure that can be right is
 * one a verified source states. A client result is never typed at all; it is
 * a {{stat:id}} placeholder.
 */
export function figures(g: GeneratedGuide, ctx: ValidationContext): FigureFinding[] {
  const cited = compact(ctx.sources.filter((s) => g.sourceIds.includes(s.id)).map((s) => s.text).join(' '));
  const found: FigureFinding[] = [];
  for (const { where, text } of guideFields(g)) {
    const add = (kind: FigureFinding['kind'], raw: string, needle = raw) =>
      found.push({ kind, text: raw.trim(), where, supported: cited.includes(compact(needle)) });
    for (const m of text.matchAll(DOLLAR)) add('dollar amount', m[0]);
    for (const m of text.matchAll(PERCENT)) add('percentage', m[0], m[0].replace(/\s?percent/i, '%'));
    for (const m of text.matchAll(MULTIPLE)) add('multiple', m[0]);
    for (const m of text.matchAll(RULE_REF)) add('rule reference', m[0], m[1].replace(/[.)]+$/, ''));
  }
  return found;
}

export function runChecks(g: GeneratedGuide, ctx: ValidationContext): CheckResult[] {
  const L = CONFIG.checks;
  const path = guidePath(g.slug);
  const title = titleFor(g.h1);
  const fields = guideFields(g);
  const inbound = g.inboundLinks ?? [];
  const results: CheckResult[] = [];
  const add = (id: string, name: string, measured: string, limit: string, problems: string[]) =>
    results.push({ id, name, measured, limit, pass: problems.length === 0, problems });

  // ---- Address and head ----------------------------------------------------
  {
    const problems: string[] = [];
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.slug) || g.slug.length > L.slugMaxLength) {
      problems.push(`slug "${g.slug}" must be lowercase words joined by hyphens, at most ${L.slugMaxLength} characters`);
    }
    if (ctx.takenSlugs.includes(g.slug) || ctx.existing.some((p) => p.path === path)) problems.push(`a page already exists at ${path}`);
    add('slug', 'Slug', `${g.slug} (${g.slug.length} characters)`, `lowercase-hyphenated, at most ${L.slugMaxLength}, unused`, problems);
  }
  {
    // The H1 is the title's leading clause (scripts/verify-seo.ts asserts it), so
    // the model writes one string and the title is built from it.
    const problems: string[] = [];
    if (title.length < L.titleMin || title.length > L.titleMax) {
      problems.push(`the title "${title}" is ${title.length} characters; it must be ${range(L.titleMin, L.titleMax)}, so the h1 must be ${range(L.titleMin - (title.length - g.h1.length), L.titleMax - (title.length - g.h1.length))}`);
    }
    // Positioning rule in CLAUDE.md, enforced on every built page by verify-seo.ts.
    if (/\bSEO\b|\bmarket(?:ing|er)s?\b/i.test(g.h1)) problems.push(`the h1 "${g.h1}" names SEO or marketing; an h1 on this site leads with the operator's problem, never the mechanism`);
    if (/optimizeindex|\|/i.test(g.h1)) problems.push('the h1 must not contain the brand name or a "|"; the brand is appended to the title by code');
    if (/[.!]$/.test(g.h1.trim())) problems.push('the h1 must not end with a full stop or exclamation mark');
    if (ctx.refreshOf && g.h1 !== ctx.refreshOf.h1) problems.push(`a refresh keeps the heading: it must stay "${ctx.refreshOf.h1}"`);
    add('title', 'Title and h1', `"${title}" (${title.length} characters)`, `${range(L.titleMin, L.titleMax)} characters; h1 is the title's lead; no "SEO" or "marketing" in the h1`, problems);
  }
  add(
    'description-length',
    'Meta description length',
    `${g.description.length} characters`,
    range(L.descriptionMin, L.descriptionMax),
    g.description.length < L.descriptionMin || g.description.length > L.descriptionMax ? [`description is ${g.description.length} characters; it must be ${range(L.descriptionMin, L.descriptionMax)}`] : [],
  );
  {
    const twin = ctx.existing.find((p) => same(p.title, title));
    add('title-unique', 'Title unique site-wide', twin ? `same as ${twin.path}` : 'unique', 'no other page has it', twin ? [`title is identical to the title of ${twin.path}`] : []);
    const twinD = ctx.existing.find((p) => p.description && same(p.description, g.description));
    add('description-unique', 'Meta description unique site-wide', twinD ? `same as ${twinD.path}` : 'unique', 'no other page has it', twinD ? [`description is identical to the description of ${twinD.path}`] : []);
  }
  {
    const problems: string[] = [];
    const ledeWords = countWords(g.lede);
    if (ledeWords < L.ledeWordsMin || ledeWords > L.ledeWordsMax) problems.push(`the lede is ${ledeWords} words; it must be ${range(L.ledeWordsMin, L.ledeWordsMax)}`);
    if (g.llmsSummary.length < L.llmsSummaryMin || g.llmsSummary.length > L.llmsSummaryMax) {
      problems.push(`llmsSummary is ${g.llmsSummary.length} characters; it must be ${range(L.llmsSummaryMin, L.llmsSummaryMax)}`);
    }
    if (/\n/.test(g.llmsSummary)) problems.push('llmsSummary must be one line');
    if (!g.targetQuery?.trim()) problems.push('targetQuery is empty');
    add('lede', 'Lede and llms.txt summary', `lede ${ledeWords} words; summary ${g.llmsSummary.length} characters`, `lede ${range(L.ledeWordsMin, L.ledeWordsMax)} words; summary ${range(L.llmsSummaryMin, L.llmsSummaryMax)} characters on one line`, problems);
  }
  {
    const problems: string[] = [];
    for (const field of ['published', 'updated'] as const) {
      if (!ISO_DATE_TIME.test(g[field] ?? '')) problems.push(`${field} "${g[field]}" is not an ISO 8601 date-time with an offset`);
    }
    if (g.updated < g.published && ISO_DATE_TIME.test(g.updated) && ISO_DATE_TIME.test(g.published) && new Date(g.updated) < new Date(g.published)) {
      problems.push('updated is earlier than published');
    }
    if (ctx.refreshOf && g.published !== ctx.refreshOf.published) problems.push(`a refresh keeps the original published date, ${ctx.refreshOf.published}`);
    add('dates', 'Page dates', `published ${g.published}; updated ${g.updated}`, 'ISO 8601 with offset, set by the pipeline; a refresh keeps the published date', problems);
  }

  // ---- Length and structure ------------------------------------------------
  {
    const n = wordCount(g);
    add('word-count', 'Word count', `${n} words`, range(L.wordsMin, L.wordsMax), n < L.wordsMin || n > L.wordsMax ? [`the guide is ${n} words; it must be ${range(L.wordsMin, L.wordsMax)}`] : []);
  }
  {
    const problems: string[] = [];
    if (g.sections.length < L.sectionsMin || g.sections.length > L.sectionsMax) problems.push(`${g.sections.length} sections; ${range(L.sectionsMin, L.sectionsMax)} are needed`);
    const ids = new Set<string>();
    for (const s of g.sections) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) problems.push(`section id "${s.id}" must be lowercase words joined by hyphens`);
      if (ids.has(s.id)) problems.push(`two sections share the id "${s.id}"`);
      ids.add(s.id);
      if (!s.question.trim()) problems.push(`section "${s.id}" has an empty heading`);
      const answerWords = countWords(s.answer);
      if (answerWords < L.answerWordsMin || answerWords > L.answerWordsMax) {
        problems.push(`the answer of section "${s.id}" is ${answerWords} words; it must stand alone in ${range(L.answerWordsMin, L.answerWordsMax)} words`);
      }
      if (s.detail.length < L.detailParagraphsMin || s.detail.length > L.detailParagraphsMax) {
        problems.push(`section "${s.id}" has ${s.detail.length} detail paragraphs; ${range(L.detailParagraphsMin, L.detailParagraphsMax)} are needed`);
      }
      if (s.detail.some((d) => !d.trim())) problems.push(`section "${s.id}" has an empty paragraph`);
    }
    add('sections', 'Sections', `${g.sections.length}`, `${range(L.sectionsMin, L.sectionsMax)}; unique ids; each answer ${range(L.answerWordsMin, L.answerWordsMax)} words with ${range(L.detailParagraphsMin, L.detailParagraphsMax)} paragraphs of detail`, problems);
  }
  {
    const problems: string[] = [];
    if (g.faqs.length < L.faqsMin || g.faqs.length > L.faqsMax) problems.push(`${g.faqs.length} FAQs; ${range(L.faqsMin, L.faqsMax)} are needed`);
    for (const f of g.faqs) {
      if (!f.question.trim() || !f.answer.trim()) problems.push('an FAQ has an empty question or answer');
      if (g.faqs.filter((o) => same(o.question, f.question)).length > 1) problems.push(`the FAQ "${f.question}" appears twice`);
      if (g.sections.some((s) => same(s.question, f.question))) problems.push(`the FAQ "${f.question}" repeats a section heading; an FAQ is a follow-up question, not the body restated`);
    }
    add('faqs', 'FAQs', `${g.faqs.length}`, `${range(L.faqsMin, L.faqsMax)}, none repeating a section heading`, [...new Set(problems)]);
  }
  {
    // Content strings are plain text (CLAUDE.md): markdown written into one shows
    // up as literal characters. **bold** is the one convention, in detail only.
    const problems: string[] = [];
    for (const { where, text } of fields) {
      if (/<\/?[a-z][^>]*>/i.test(text)) problems.push(`${where} contains HTML`);
      if (/\[[^\]]+\]\([^)]*\)/.test(text)) problems.push(`${where} contains a markdown link; links are records in "links", not text`);
      if (/^\s*(#{1,6}\s|[-*•]\s|\d+\.\s)/m.test(text)) problems.push(`${where} starts a line with heading or list markup; strings are plain paragraphs`);
      if (URL.test(text)) problems.push(`${where} contains a web address; a guide cites a verified source by id and never types a URL`);
      URL.lastIndex = 0;
      const bold = (text.match(/\*\*/g) ?? []).length;
      const mayBold = / detail \d+$/.test(where);
      if (bold && !mayBold) problems.push(`${where} contains ** markup; bold is supported only in a section's detail paragraphs`);
      if (bold % 2) problems.push(`${where} has an unbalanced ** pair`);
      if (/(^|[^*])\*(?!\*)[^*\n]+\*(?!\*)/.test(text) || /_[^_\s][^_\n]*_/.test(text)) problems.push(`${where} contains italic markup, which renders as literal characters`);
    }
    add('plain-text', 'Plain text only', problems.length ? `${problems.length} problem(s)` : 'no markup found', 'no HTML, markdown, lists or web addresses; **bold** only in detail paragraphs', problems);
  }

  // ---- Links ---------------------------------------------------------------
  {
    const links = g.sections.flatMap((s) => s.links.map((l) => ({ ...l, section: s.id })));
    const problems: string[] = [];
    for (const s of g.sections) {
      if (s.links.length > L.linksPerSectionMax) problems.push(`section "${s.id}" has ${s.links.length} links; at most ${L.linksPerSectionMax} per section`);
    }
    for (const l of links) {
      if (l.href === path) problems.push(`section "${l.section}" links to the guide itself`);
      else if (!ctx.isLinkablePath(l.href)) problems.push(`section "${l.section}" links to ${l.href}, which is not an indexable page on this site (no fragments, no external addresses)`);
      if (l.lead.length < L.linkLeadMin || l.lead.length > L.linkLeadMax) problems.push(`the link lead in section "${l.section}" is ${l.lead.length} characters; it must be ${range(L.linkLeadMin, L.linkLeadMax)}`);
      if (l.anchor.length < L.linkAnchorMin || l.anchor.length > L.linkAnchorMax) problems.push(`the link anchor "${l.anchor}" is ${l.anchor.length} characters; it must be ${range(L.linkAnchorMin, L.linkAnchorMax)}`);
      if (/[.!?:]$/.test(l.anchor.trim())) problems.push(`the link anchor "${l.anchor}" must not end with punctuation; a full stop is added after it`);
    }
    const targets = new Set([...links.map((l) => l.href), ...(ctx.refreshOf?.handLinkTargets ?? [])]);
    if (targets.size < L.internalLinksMin) problems.push(`${targets.size} different pages are linked; at least ${L.internalLinksMin} are needed`);
    if (new Set(links.map((l) => l.anchor.toLowerCase())).size < links.length) problems.push('two links share the same anchor text; each anchor names its own destination');
    add('internal-links', 'Internal links', `${links.length}${ctx.refreshOf?.handLinkTargets?.length ? ` in the file plus the page's hand-written ones,` : ''} to ${targets.size} page(s)`, `at least ${L.internalLinksMin} pages, all real and indexable; at most ${L.linksPerSectionMax} per section`, problems);
  }
  {
    const problems: string[] = [];
    if (inbound.length > L.inboundLinksMax) problems.push(`${inbound.length} inbound links; the limit is ${L.inboundLinksMax}`);
    if (new Set(inbound.map((l) => l.from)).size < inbound.length) problems.push('two inbound links are on the same existing guide; use each guide once');
    for (const l of inbound) {
      const source = ctx.linkSources.find((s) => s.path === l.from);
      if (!source || l.from === path) {
        problems.push(`inbound link: ${l.from} is not another guide under /towing-jobs/`);
        continue;
      }
      if (!source.sectionIds.includes(l.sectionId)) problems.push(`inbound link: ${l.from} has no section with the id "${l.sectionId}"; its sections are: ${source.sectionIds.join(', ')}`);
      if (source.inboundCount >= L.inboundPerPageMax) problems.push(`inbound link: ${l.from} already carries ${source.inboundCount} added links; choose another guide or none`);
      if (l.lead.length < L.linkLeadMin || l.lead.length > L.linkLeadMax) problems.push(`inbound link on ${l.from}: the lead is ${l.lead.length} characters; it must be ${range(L.linkLeadMin, L.linkLeadMax)}`);
      if (l.anchor.length < L.linkAnchorMin || l.anchor.length > L.linkAnchorMax) problems.push(`inbound link on ${l.from}: the anchor is ${l.anchor.length} characters; it must be ${range(L.linkAnchorMin, L.linkAnchorMax)}`);
    }
    add('inbound-links', 'Links from older guides', `${inbound.length}`, `0 to ${L.inboundLinksMax}, one per guide, each after a real section`, problems);
  }

  // ---- Overlap with what exists --------------------------------------------
  {
    // Cheap word test on the heading. The comparison by intent is a separate stage.
    let closest = { path: '', score: 0 };
    for (const p of ctx.existing) {
      const score = Math.max(overlap(g.h1, p.title.split('|')[0]), p.path.startsWith('/') ? overlap(g.slug, p.path.split('/').pop() ?? '') : 0);
      if (score > closest.score) closest = { path: p.path, score };
    }
    add(
      'topic-overlap',
      'Topic overlap (shared words)',
      closest.path ? `${pct(closest.score)} with ${closest.path}` : '0%',
      `under ${pct(L.topicWordOverlapMax)}`,
      closest.score >= L.topicWordOverlapMax ? [`the topic is too close to the existing page ${closest.path}; it needs a different question`] : [],
    );
  }
  {
    const text = guideText(g).join('\n');
    let worst = { path: '', score: 0 };
    for (const p of ctx.towingPages) {
      const score = similarity(text, p.text);
      if (score > worst.score) worst = { path: p.path, score };
    }
    add(
      'similarity',
      'Text shared with a towing page (5-word shingles)',
      worst.path ? `${(worst.score * 100).toFixed(1)}% with ${worst.path}` : '0%',
      `under ${pct(L.similarityMax)}`,
      worst.score >= L.similarityMax ? [`${(worst.score * 100).toFixed(1)}% of the text is shared with ${worst.path}; say it in this guide's own words or link to that page instead of restating it`] : [],
    );
  }
  {
    const headings = g.sections.map((s) => s.question);
    let worst = { path: '', share: 0 };
    for (const p of ctx.recentPages) {
      const share = sharedHeadings(headings, p.headings);
      if (share > worst.share) worst = { path: p.path, share };
    }
    add(
      'sameness',
      'Sameness of headings',
      worst.path ? `${pct(worst.share)} of headings match ${worst.path}` : 'no matching headings',
      `under ${pct(L.sameness.sharedHeadingsMax)} against the hand-written guides and the last ${L.sameness.lastPages} generated ones`,
      worst.share >= L.sameness.sharedHeadingsMax ? [`${pct(worst.share)} of the section headings nearly repeat those of ${worst.path}; structure this guide around its own question`] : [],
    );
  }

  // ---- Facts ---------------------------------------------------------------
  {
    // Placeholders: a service name, a client result and the legal name are never typed.
    const problems: string[] = [];
    const used = fields.flatMap(({ where, text }) => tokensIn(text).map((t) => ({ ...t, where })));
    for (const t of used) {
      if (tokenValue(t) === undefined) {
        problems.push(`${t.where} uses ${t.raw}, which names nothing; services are ${ctx.serviceIds.map((i) => `{{service:${i}}}`).join(', ')}; results are ${ctx.caseStudyIds.map((i) => `{{stat:${i}}}`).join(', ')}; and {{legalName}}`);
      }
      if (/^(h1|description|llmsSummary)$|question$|anchor$/.test(t.where)) problems.push(`${t.where} contains the placeholder ${t.raw}; placeholders may only appear in the lede, answers, detail paragraphs, link leads and FAQ answers`);
    }
    const services = [...new Set(used.filter((t) => t.kind === 'service').map((t) => t.id))];
    for (const id of g.serviceIds) {
      if (!ctx.serviceIds.includes(id)) problems.push(`serviceIds lists "${id}", which is not a service id (${ctx.serviceIds.join(', ')})`);
      else if (!services.includes(id)) problems.push(`serviceIds lists "${id}" but the guide never uses {{service:${id}}}`);
    }
    for (const id of services) {
      if (ctx.serviceIds.includes(id) && !g.serviceIds.includes(id)) problems.push(`the guide uses {{service:${id}}} but serviceIds does not list "${id}"`);
    }
    add(
      'placeholders',
      'Services and client results',
      used.length ? `${used.length} placeholder(s): ${[...new Set(used.map((t) => t.raw))].join(', ')}` : 'none referenced',
      'named only by placeholder, each a real id, each service listed in serviceIds',
      [...new Set(problems)],
    );
  }
  {
    const problems: string[] = [];
    for (const id of g.sourceIds) {
      if (!ctx.sources.some((s) => s.id === id)) problems.push(`sourceIds lists "${id}", which is not in the verified source list`);
    }
    if (new Set(g.sourceIds).size < g.sourceIds.length) problems.push('sourceIds lists a source twice');
    add('sources', 'Sources', g.sourceIds.length ? g.sourceIds.join(', ') : 'none cited', 'every id is an entry of the verified source list', problems);
  }
  {
    const found = figures(g, ctx);
    const problems = found
      .filter((f) => !f.supported)
      .map((f) =>
        f.kind === 'rule reference'
          ? `${f.where} cites "${f.text}", which no source in sourceIds contains; cite the verified source that states it, or remove the reference`
          : `${f.where} states the ${f.kind} "${f.text}", which no source in sourceIds contains; we publish no rates, pay, prices or percentages of our own, and a client result is written as {{stat:id}}`,
      );
    for (const { where, text } of fields) {
      if (PHONE.test(text) || text.includes(ctx.contact.phoneDisplay)) problems.push(`${where} contains a phone number; the page's call buttons carry it`);
      PHONE.lastIndex = 0;
      if (EMAIL.test(text)) problems.push(`${where} contains an email address`);
      EMAIL.lastIndex = 0;
    }
    add(
      'figures',
      'Figures and rule references',
      found.length ? found.map((f) => `"${f.text}" (${f.kind}${f.supported ? ', in a cited source' : ', UNSUPPORTED'})`).join('; ') : 'none typed into the text',
      'every dollar amount, percentage, multiple and statute or rule number appears in a cited verified source; no phone number or email',
      [...new Set(problems)],
    );
  }
  {
    const hits = bannedClaimHits(fields.map((f) => f.text), ctx.factsText);
    add(
      'banned-claims',
      'Banned claims',
      hits.length ? hits.map((h) => `"${h.phrase}" (${h.category})`).join(', ') : 'none found',
      'none, unless our own data states it; never for outcome guarantees, result promises, rates, services we do not offer, or legal, insurance and financial advice',
      hits.map((h) => `"${h.phrase}" is a claim of the kind "${h.category}" that our own data does not make; remove it`),
    );
  }

  // ---- Refresh -------------------------------------------------------------
  {
    const keep = ctx.refreshOf?.keepSectionIds ?? [];
    const ids = g.sections.map((s) => s.id);
    const missing = keep.filter((id) => !ids.includes(id));
    add(
      'kept-sections',
      'Sections with hand-written links kept',
      ctx.refreshOf ? `${keep.length - missing.length} of ${keep.length}` : 'not a refresh',
      'a refresh keeps the id of every section a hand-written link hangs from',
      missing.map((id) => `the section "${id}" of the current page carries hand-written links and must be kept, with the same id`),
    );
  }

  return results;
}

/** Problems from every failed check, as sentences for the writer. */
export const problemsOf = (results: CheckResult[]) => [...new Set(results.flatMap((r) => r.problems))];
