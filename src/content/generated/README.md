One JSON file per guide written by the SEO pipeline (`scripts/seo-daily/`).

- File name is `<slug>.json`; the page is served at `/towing-jobs/<slug>` and rendered by
  `src/pages/TowingJobsChildPage.tsx`, the same template as the hand-written guides.
- The shape is `GeneratedGuide` in `../generatedGuide.ts`. Every string is plain text.
  The only markup is `**bold**` in a section's `detail` paragraphs, and the placeholders
  `{{service:<id>}}`, `{{stat:<case-study-id>}}` and `{{legalName}}`, which are filled
  from `src/data.ts` and `src/content/about.ts` when the site is built.
- A file whose slug is the slug of a hand-written guide is a refresh: it replaces that
  guide. Deleting the file brings the hand-written version back.
- Links are data, not text: `sections[].links` are the hand-offs shown after a section,
  and `inboundLinks` are hand-offs this page adds to older guides. Nothing else in the
  older guide changes, and deleting this file removes them.
- `sourceIds` name entries of the verified source list (`../sourceRegistry.ts`). A
  generated guide cannot carry a source of its own: a new source has to be read and
  dated by a person and added to a hand-written content file first.
- `index.ts` in this folder is built by `scripts/build-generated-index.mjs` and is not
  committed. `redirects.json` (optional) maps the address of a merged guide to the page
  it was merged into.
- Each guide also has one bullet in `public/llms.txt`, written from its `llmsSummary` by
  `npm run seo:llms`. `npm run seo:check` fails when the two disagree.
- To remove a guide: delete its JSON file and run `npm run seo:llms`.
