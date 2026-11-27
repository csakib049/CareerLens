import { z } from "zod";
import { env } from "../../config";
import type { FetchResult, NormalizedJob, SourceAdapter } from "../types";
import { getDomain, makeDedupeHash, stripHtml } from "../normalize";

/**
 * SAFE MODE rules for Remotive (see docs/sources.md):
 *  - ONE request per run. The runner waits 6 hours between runs (12 hours after a failure).
 *  - We never retry on 403/429. If we are blocked, we stop and wait.
 *  - We never paginate or loop.
 *  - Every job keeps its Remotive URL as the apply link, and we always show "via Remotive".
 */
const REMOTIVE_URL = "https://remotive.com/api/remote-jobs?category=software-dev";

const remotiveJobSchema = z.object({
  id: z.union([z.number(), z.string()]),
  url: z.string().url(),
  title: z.string().min(1),
  company_name: z.string().min(1),
  job_type: z.string().optional().default(""),
  publication_date: z.string().optional().default(""),
  candidate_required_location: z.string().optional().default(""),
  description: z.string().optional().default(""),
});

const responseSchema = z.object({
  jobs: z.array(z.unknown()),
});

function mapJobType(raw: string): NormalizedJob["jobType"] {
  switch (raw.toLowerCase()) {
    case "full_time":
      return "full-time";
    case "part_time":
      return "part-time";
    case "contract":
    case "freelance":
      return "contract";
    case "internship":
      return "internship";
    default:
      return "other";
  }
}

function userAgent(): string {
  const contact = env.CONTACT_EMAIL ? `; contact: ${env.CONTACT_EMAIL}` : "";
  return `CareerLens/0.1 (portfolio project${contact})`;
}

export const remotiveAdapter: SourceAdapter = {
  name: "remotive",
  minIntervalMinutes: 6 * 60,
  failureCooldownMinutes: 12 * 60,

  async fetchJobs(): Promise<FetchResult> {
    const res = await fetch(REMOTIVE_URL, {
      headers: { "User-Agent": userAgent(), Accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
    });

    if (res.status === 429 || res.status === 403) {
      // Do NOT retry. Retrying is how people get permanently blocked.
      throw new Error(
        `Remotive returned HTTP ${res.status} (rate limited or blocked). Stopping. Wait several hours before trying again.`,
      );
    }
    if (!res.ok) {
      throw new Error(`Remotive responded with HTTP ${res.status}`);
    }

    const body = responseSchema.parse(await res.json());

    const jobs: NormalizedJob[] = [];
    let skippedCount = 0;

    for (const raw of body.jobs) {
      const parsed = remotiveJobSchema.safeParse(raw);
      if (!parsed.success) {
        skippedCount++;
        continue;
      }
      const j = parsed.data;
      const postedAt = j.publication_date ? new Date(j.publication_date) : null;

      jobs.push({
        source: "remotive",
        sourceJobId: String(j.id),
        title: j.title.trim(),
        company: j.company_name.trim(),
        description: stripHtml(j.description),
        location: j.candidate_required_location.trim() || "Remote",
        isRemote: true, // Remotive lists remote jobs only
        jobType: mapJobType(j.job_type),
        applyUrl: j.url, // Remotive's own job page = our required link back
        applyDomain: getDomain(j.url),
        postedAt: postedAt && !Number.isNaN(postedAt.getTime()) ? postedAt : null,
        dedupeHash: makeDedupeHash(j.company_name, j.title, j.candidate_required_location),
      });
    }

    return { jobs, fetchedCount: body.jobs.length, skippedCount };
  },
};