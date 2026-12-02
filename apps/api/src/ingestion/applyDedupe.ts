import { eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { jobs } from "../db/schema";
import { findDuplicates } from "./dedupe";

interface AltSource {
  source: string;
  applyUrl: string;
}

// Turns a list of alternative sources into one comparable text (order does not matter).
const altKey = (list: AltSource[]) =>
  list
    .map((a) => `${a.source}|${a.applyUrl}`)
    .sort()
    .join("\n");

/**
 * Recomputes duplicates for ALL active jobs and saves the result.
 * Safe to run any time and as often as you like: it only updates rows that changed.
 *  - duplicate_of  : set on the hidden copies (points to the main copy), NULL otherwise
 *  - alternative_sources : set on the main copy (links to the other sources)
 */
export async function applyDedupe(): Promise<{ groups: number; hidden: number; changed: number }> {
  const rows = await db
    .select({
      id: jobs.id,
      source: jobs.source,
      title: jobs.title,
      company: jobs.company,
      location: jobs.location,
      applyUrl: jobs.applyUrl,
      dedupeHash: jobs.dedupeHash,
      firstSeenAt: jobs.firstSeenAt,
      descriptionLength: sql<number>`length(${jobs.description})`,
      duplicateOf: jobs.duplicateOf,
      alternativeSources: jobs.alternativeSources,
    })
    .from(jobs)
    .where(eq(jobs.status, "active"));

  const duplicateOf = findDuplicates(
    rows.map((r) => ({
      id: r.id,
      source: r.source,
      title: r.title,
      company: r.company,
      location: r.location,
      dedupeHash: r.dedupeHash,
      firstSeenAt: r.firstSeenAt,
      descriptionLength: Number(r.descriptionLength),
    })),
  );

  const byId = new Map(rows.map((r) => [r.id, r]));
  const altByPrimary = new Map<string, AltSource[]>();
  for (const [dupId, primaryId] of duplicateOf) {
    const dup = byId.get(dupId)!;
    altByPrimary.set(primaryId, [
      ...(altByPrimary.get(primaryId) ?? []),
      { source: dup.source, applyUrl: dup.applyUrl },
    ]);
  }

  let changed = 0;
  await db.transaction(async (tx) => {
    for (const row of rows) {
      const wantDuplicateOf = duplicateOf.get(row.id) ?? null;
      const wantAlt = altByPrimary.get(row.id) ?? [];
      const haveAlt = (Array.isArray(row.alternativeSources) ? row.alternativeSources : []) as AltSource[];

      if (row.duplicateOf === wantDuplicateOf && altKey(haveAlt) === altKey(wantAlt)) continue;

      await tx
        .update(jobs)
        .set({ duplicateOf: wantDuplicateOf, alternativeSources: wantAlt })
        .where(eq(jobs.id, row.id));
      changed++;
    }
  });

  return { groups: altByPrimary.size, hidden: duplicateOf.size, changed };
}