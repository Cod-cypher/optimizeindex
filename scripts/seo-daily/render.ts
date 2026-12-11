/**
 * Renders a guide through the site's own template, outside the build.
 *
 * The pipeline does this once per guide before anything is saved, so a guide
 * the template cannot render never reaches a pull request. It is the same
 * component scripts/prerender.ts renders, wrapped in the same router.
 */

import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';

import { guidePath } from '../../src/content/generatedGuide';
import type { TowingJobsChild } from '../../src/content/towingJobsCluster';
import TowingJobsChildPage from '../../src/pages/TowingJobsChildPage';

/** The page's HTML. Throws if the template cannot render it. */
export function renderGuide(child: TowingJobsChild): string {
  const html = renderToString(createElement(StaticRouter, { location: guidePath(child.slug) }, createElement(TowingJobsChildPage, { child })));
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g) ?? [];
  if (h1.length !== 1) throw new Error(`the rendered page has ${h1.length} h1 elements, expected exactly 1`);
  for (const s of child.sections) {
    if (!html.includes(`id="${s.id}"`)) throw new Error(`the rendered page is missing the section "${s.id}"`);
  }
  return html;
}

/** The text of rendered HTML, on one line. */
export const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
