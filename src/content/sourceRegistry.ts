/**
 * Every primary source a person has read and dated, in one list.
 *
 * The hand-written towing pages each carry their own `sources`, with a
 * `checkedAt` date and a `supports` line saying exactly what the source was
 * read for (the sourcing rules are in the header of towing.ts). This file
 * gathers them so a guide written by the SEO pipeline can cite one by id.
 *
 * That is the whole point of the indirection: a generated guide can never
 * carry a URL of its own. A model cannot open a statute and confirm a claim
 * against it, so the only outside sources a generated guide may rely on are
 * the ones already confirmed here, and only for what `supports` says. A new
 * source enters this list the way it always has: a person reads it and adds it
 * to a hand-written content file.
 *
 * Imports the guide files directly rather than the cluster index, because
 * the index imports the generated guides, which import this.
 */

import { TOWING_PILLAR, TOWING_STATES, type SourceRef } from './towing';
import { TOWING_JOBS } from './towingJobs';
import { commercialAccounts } from './towingJobsCluster/commercialAccounts';
import { directCalls } from './towingJobsCluster/directCalls';
import { heavyDutyAccounts } from './towingJobsCluster/heavyDutyAccounts';
import { motorClub } from './towingJobsCluster/motorClub';
import { municipalContracts } from './towingJobsCluster/municipalContracts';
import { nearMeSearches } from './towingJobsCluster/nearMeSearches';
import { paidLeads } from './towingJobsCluster/paidLeads';
import { policeRotation } from './towingJobsCluster/policeRotation';
import { privatePropertyContracts } from './towingJobsCluster/privatePropertyContracts';
import { profileSuspended } from './towingJobsCluster/profileSuspended';
import { salvageAuctions } from './towingJobsCluster/salvageAuctions';

export interface RegisteredSource extends SourceRef {
  /** Stable id a generated guide cites: built from the label. */
  id: string;
  /** Paths of the hand-written pages that cite it. */
  citedOn: string[];
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56)
    .replace(/-+$/, '');

function build(): RegisteredSource[] {
  const pages: { path: string; sources?: SourceRef[] }[] = [
    { path: '/towing-companies', sources: TOWING_PILLAR.sources },
    ...TOWING_STATES.map((s) => ({ path: `/towing-companies/${s.slug}`, sources: s.sources })),
    { path: '/towing-jobs', sources: TOWING_JOBS.sources },
    ...[
      directCalls,
      nearMeSearches,
      profileSuspended,
      commercialAccounts,
      heavyDutyAccounts,
      policeRotation,
      municipalContracts,
      motorClub,
      salvageAuctions,
      privatePropertyContracts,
      paidLeads,
    ].map((c) => ({ path: `/towing-jobs/${c.slug}`, sources: c.sources })),
  ];

  // One entry per URL. The same document is sometimes cited on two pages for
  // two different things; the entry then supports both, and carries the older
  // of the two checked dates, which is the cautious one.
  const byUrl = new Map<string, RegisteredSource>();
  const ids = new Set<string>();
  for (const page of pages) {
    for (const s of page.sources ?? []) {
      const known = byUrl.get(s.url);
      if (known) {
        if (!known.citedOn.includes(page.path)) known.citedOn.push(page.path);
        if (!known.supports.includes(s.supports)) known.supports = `${known.supports} ${s.supports}`;
        if (s.checkedAt < known.checkedAt) known.checkedAt = s.checkedAt;
        continue;
      }
      let id = slugify(s.label);
      for (let n = 2; ids.has(id); n++) id = `${slugify(s.label)}-${n}`;
      ids.add(id);
      byUrl.set(s.url, { ...s, id, citedOn: [page.path] });
    }
  }
  return [...byUrl.values()];
}

export const SOURCE_REGISTRY: RegisteredSource[] = build();

export function findSource(id: string): RegisteredSource | undefined {
  return SOURCE_REGISTRY.find((s) => s.id === id);
}
