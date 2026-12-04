import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../db/client";
import { ingestionRuns, jobs } from "../db/schema";
import type { SourceAdapter } from "./types";
import { remotiveAdapter } from "./adapters/remotive.adapter";
import { arbeitnowAdapter } from "./adapters/arbeitnow.adapter";
import { detectLevel } from "./detectLevel";
import { detectRemote } from "./detectRemote";
import { extractSkills } from "./extractSkills";
import { applyExpiry } from "./expiry";
import { applyDedupe } from "./applyDedupe";

const adapters: SourceAdapter[] = [remotiveAdapter, arbeitnowAdapter];

export interface AdapterRunResult {
  source: string;
  status: "success" | "failed" | "skipped";
  message?: string;
}

export interface RunAllResult {
  sources: AdapterRunResult[];
  dedupeFailed: boolean;
}

/**
 * Safe mode: decide if it is too soon to call this source again.
 * Every attempt counts, including failed ones, so we never hammer a source that is erroring.
 */
async function tooSoon(adapter: SourceAdapter): Promise<string | null> {
  const [last] = await db
    .select({ startedAt: ingestionRuns.startedAt, status: ingestionRuns.status })
    .from(ingestionRuns)
    .where(eq(ingestionRuns.source, adapter.name))
    .orderBy(desc(ingestionRuns.startedAt))
    .limit(1);

  if (!last) return null;

  const minutesAgo = (Date.now() - last.startedAt.getTime()) / 60_000;
  const wait =
    last.status === "failed" ? adapter.failureCooldownMinutes : adapter.minIntervalMinutes;

  if (minutesAgo < wait) {
    const remaining = Math.ceil(wait - minutesAgo);
    return `last run (${last.status}) was ${Math.floor(minutesAgo)} min ago; wait ${remaining} more min`;
  }
  return null;
}

async function runAdapter(adapter: SourceAdapter, force: boolean): Promise<AdapterRunResult> {
  let runId: string | undefined;
  try {
    if (!force) {
      const reason = await tooSoon(adapter);
      if (reason) {
        console.log(`[${adapter.name}] SKIPPED (safe mode): ${reason}. Use --force only if you must.`);
        return { source: adapter.name, status: "skipped", message: reason };
      }
    } else {
      console.warn(`[${adapter.name}] --force used: safe-mode timer ignored. Be careful.`);
    }
    const [run] = await db
      .insert(ingestionRuns)
      .values({ source: adapter.name })
      .returning({ id: ingestionRuns.id });
    runId = run.id;

    const { jobs: fetched, fetchedCount, skippedCount, windowStart } = await adapter.fetchJobs();

    let saved = 0;
    for (const job of fetched) {
      const { level, confidence } = detectLevel(job.title, job.description);
      const skills = extractSkills(job.title, job.description);
      const remoteScope = detectRemote({
        title: job.title,
        description: job.description,
        location: job.location,
        isRemote: job.isRemote,
      });
      await db
        .insert(jobs)
        .values({ ...job, experienceLevel: level, levelConfidence: confidence, remoteScope, skills })
        .onConflictDoUpdate({
          target: [jobs.source, jobs.sourceJobId],
          set: {
            title: job.title,
            company: job.company,
            description: job.description,
            location: job.location,
            isRemote: job.isRemote,
            jobType: job.jobType,
            applyUrl: job.applyUrl,
            applyDomain: job.applyDomain,
            postedAt: job.postedAt,
            dedupeHash: job.dedupeHash,
            experienceLevel: level,
            levelConfidence: confidence,
            remoteScope,
            skills,
            // Seen again: update timestamps and bring it back to active.
            lastSeenAt: sql`now()`,
            missedRuns: 0,
            status: "active",
          },
        });
      saved++;
    }

    // Size of the last good run, so expiry can spot a suspiciously small run.
    const [previous] = await db
      .select({ n: ingestionRuns.jobsFetched })
      .from(ingestionRuns)
      .where(and(eq(ingestionRuns.source, adapter.name), eq(ingestionRuns.status, "success")))
      .orderBy(desc(ingestionRuns.startedAt))
      .limit(1);

    // Safe expiry runs ONLY here, after a successful fetch. A failed fetch never reaches this line.
    let expiryNote = "";
    try {
      const expiry = await applyExpiry({
        source: adapter.name,
        runId: run.id,
        windowStart,
        fetchedCount,
        previousFetchedCount: previous ? previous.n : null,
      });
      expiryNote = expiry.skippedReason
        ? `expiry skipped (${expiry.skippedReason})`
        : `missed +1: ${expiry.missed}, expired: ${expiry.expired}`;
    } catch (err) {
      expiryNote = `expiry error: ${err instanceof Error ? err.message : String(err)}`;
    }

    await db
      .update(ingestionRuns)
      .set({
        status: "success",
        finishedAt: sql`now()`,
        jobsFetched: fetchedCount,
        jobsSaved: saved,
        jobsSkipped: skippedCount,
      })
      .where(eq(ingestionRuns.id, run.id));

    console.log(
      `[${adapter.name}] success: fetched ${fetchedCount}, saved ${saved}, skipped ${skippedCount} | ${expiryNote}`,
    );
    return { source: adapter.name, status: "success" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // A failed fetch does not expire jobs. Keep the run failure visible even if recording it fails.
    if (runId) {
      try {
        await db
          .update(ingestionRuns)
          .set({ status: "failed", finishedAt: sql`now()`, error: message })
          .where(eq(ingestionRuns.id, runId));
      } catch (recordError) {
        console.error(`[${adapter.name}] could not record failure: ${recordError instanceof Error ? recordError.message : String(recordError)}`);
      }
    }
    console.error(`[${adapter.name}] FAILED: ${message}`);
    return { source: adapter.name, status: "failed", message };
  }
}

/**
 * Runs every source once (safe mode still applies), then hides duplicates.
 * Used by the command line (npm run ingest) AND by the scheduler.
 * It does NOT close the database connection, so the web server can keep using it.
 */
export async function runAll(force = false): Promise<RunAllResult> {
  const sources: AdapterRunResult[] = [];
  for (const adapter of adapters) {
    sources.push(await runAdapter(adapter, force));
  }

  // After all sources are saved, hide duplicates. A failure here must not break the run.
  let dedupeFailed = false;
  try {
    const d = await applyDedupe();
    console.log(`[dedupe] ${d.hidden} duplicate jobs hidden in ${d.groups} groups (${d.changed} rows updated)`);
  } catch (err) {
    dedupeFailed = true;
    console.error(`[dedupe] FAILED: ${err instanceof Error ? err.message : String(err)}`);
  }

  const succeeded = sources.filter((result) => result.status === "success").length;
  const skipped = sources.filter((result) => result.status === "skipped").length;
  const failed = sources.filter((result) => result.status === "failed").length;
  const summary = `[ingestion] finished: ${succeeded} succeeded, ${skipped} skipped, ${failed} failed${dedupeFailed ? ", dedupe failed" : ""}`;
  if (failed || dedupeFailed) console.error(summary);
  else console.log(summary);

  return { sources, dedupeFailed };
}
