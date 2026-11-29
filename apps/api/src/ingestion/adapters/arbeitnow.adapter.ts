import { z } from "zod";
import { env } from "../../config";
import type { FetchResult, NormalizedJob, SourceAdapter } from "../types";
import { getDomain, makeDedupeHash, stripHtml } from "../normalize";
import { isTechJob } from "../techFilter";

/**
 * SAFE MODE for Arbeitnow:
 *  - ONE request per run (page 1 only). No looping through pages yet.
 *  - The runner waits 6 hours between runs (12 hours after a failure).
 *  - No retry on 403/429.
 *  - We keep Arbeitnow's own job URL as the apply link (credit + link back).
 */
const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";

const arbeitnowJobSchema = z.object({
  slug: z.string().min(1),
  company_name: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional().default(""),
  remote: z.boolean().optional().default(false),
  url: z.string().url(),
  tags: z.array(z.string()).optional().default([]),
  job_types: z.array(z.string()).optional().default([]),
  location: z.string().optional().default(""),
  created_at: z.number().optional(),
});

const responseSchema = z.object({
  data: z.array(z.unknown()),
});

function mapJobType(types: string[]): NormalizedJob["jobType"] {
  const text = types.join(" ").toLowerCase();
  if (text.includes("intern")) return "internship";
  if (text.includes("part")) return "part-time";
  if (text.includes("contract") || text.includes("freelance")) return "contract";
  if (text.includes("full")) return "full-time";
  return "other";
}

function userAgent(): string {
  const contact = env.CONTACT_EMAIL ? `; contact: ${env.CONTACT_EMAIL}` : "";
  return `CareerLens/0.1 (portfolio project${contact})`;
}

export const arbeitnowAdapter: SourceAdapter = {
  name: "arbeitnow",
  minIntervalMinutes: 6 * 60,
  failureCooldownMinutes: 12 * 60,

  async fetchJobs(): Promise<FetchResult> {
    const res = await fetch(ARBEITNOW_URL, {
      headers: { "User-Agent": userAgent(), Accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
    });

    if (res.status === 429 || res.status === 403) {
      throw new Error(
        `Arbeitnow returned HTTP ${res.status} (rate limited or blocked). Stopping. Wait several hours before trying again.`,
      );
    }
    if (!res.ok) {
      throw new Error(`Arbeitnow responded with HTTP ${res.status}`);
    }

    const body = responseSchema.parse(await res.json());

    const jobs: NormalizedJob[] = [];
    let skippedCount = 0; // invalid jobs + non-tech jobs
    let windowStart: Date | null = null; // oldest posted date in the whole feed

    for (const raw of body.data) {
      const parsed = arbeitnowJobSchema.safeParse(raw);
      if (!parsed.success) {
        skippedCount++;
        continue;
      }
      const j = parsed.data;

      const postedAt = j.created_at ? new Date(j.created_at * 1000) : null;

      // Track the window BEFORE the tech filter, so the filter can never shrink it.
      if (postedAt && (windowStart === null || postedAt < windowStart)) windowStart = postedAt;

      if (!isTechJob(j.title, j.tags)) {
        skippedCount++;
        continue;
      }

      const location = j.location.trim() || (j.remote ? "Remote" : "");

      jobs.push({
        source: "arbeitnow",
        sourceJobId: j.slug,
        title: j.title.trim(),
        company: j.company_name.trim(),
        description: stripHtml(j.description),
        location,
        isRemote: j.remote,
        jobType: mapJobType(j.job_types),
        applyUrl: j.url, // Arbeitnow's own page = our link back
        applyDomain: getDomain(j.url),
        postedAt,
        dedupeHash: makeDedupeHash(j.company_name, j.title, location),
      });
    }

    return { jobs, fetchedCount: body.data.length, skippedCount, windowStart };
  },
};