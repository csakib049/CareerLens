import { sql } from "drizzle-orm";
import { db } from "../db/client";

/** A job expires after this many SUCCESSFUL runs in a row where it should have been in the feed but was not. */
export const MAX_MISSED_RUNS = 3;

/** If a run returns fewer than half of what the last good run returned, we do not trust it. */
const MIN_RATIO = 0.5;

/** Pure function (easy to test): can we trust this run enough to judge missing jobs? */
export function isRunTrustworthy(fetchedCount: number, previousFetchedCount: number | null): boolean {
  if (fetchedCount === 0) return false;
  if (previousFetchedCount === null || previousFetchedCount === 0) return true;
  return fetchedCount >= previousFetchedCount * MIN_RATIO;
}

export interface ExpiryResult {
  skippedReason: string | null;
  missed: number;
  expired: number;
}

/**
 * Safe expiry (plan.md, Section 10, Step 9). Only call this after a SUCCESSFUL fetch.
 *
 * A job is judged ONLY if it was posted AFTER the oldest job in the feed (windowStart).
 * Such a job must be in the feed if it is still open. Older jobs may simply have slid off
 * the end of the list, so we leave them alone.
 */
export async function applyExpiry(args: {
  source: string;
  runId: string;
  windowStart: Date | null;
  fetchedCount: number;
  previousFetchedCount: number | null;
}): Promise<ExpiryResult> {
  if (!args.windowStart) {
    return { skippedReason: "feed had no dates", missed: 0, expired: 0 };
  }
  if (!isRunTrustworthy(args.fetchedCount, args.previousFetchedCount)) {
    return {
      skippedReason: `run looks too small (${args.fetchedCount} vs ${args.previousFetchedCount} last time)`,
      missed: 0,
      expired: 0,
    };
  }

  // +1 missed run for jobs that should have been in this feed but were not.
  // "Seen in this run" = last_seen_at was updated after this run started.
  const missed = await db.execute(sql`
    UPDATE jobs
    SET missed_runs = missed_runs + 1
    WHERE source = ${args.source}
      AND status = 'active'
      AND posted_at IS NOT NULL
      AND posted_at > ${args.windowStart}
      AND last_seen_at < (SELECT started_at FROM ingestion_runs WHERE id = ${args.runId})
  `);

  const expired = await db.execute(sql`
    UPDATE jobs
    SET status = 'expired'
    WHERE source = ${args.source}
      AND status = 'active'
      AND missed_runs >= ${MAX_MISSED_RUNS}
  `);

  return { skippedReason: null, missed: missed.rowCount ?? 0, expired: expired.rowCount ?? 0 };
}