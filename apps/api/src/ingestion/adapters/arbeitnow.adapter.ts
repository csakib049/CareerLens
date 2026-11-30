import { z } from "zod";
import { env } from "../../config";
import type { FetchResult, NormalizedJob, SourceAdapter } from "../types";
import { getDomain, makeDedupeHash, stripHtml } from "../normalize";
import { isTechJob } from "../techFilter";

/**
 * SAFE MODE for Arbeitnow:
 *  - At most MAX_PAGES requests per run (one page = about 300 jobs), with a pause between pages.
 *  - The runner waits 6 hours between runs (12 hours after a failure).
 *  - No retry on 403/429. If ANY page is refused, the whole run stops and counts as failed.
 *  - We keep Arbeitnow's own job URL as the apply link (credit + link back).
 */
const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";
const MAX_PAGES = 3;
const PAGE_DELAY_MS = 3000;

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
  links: z.object({ next: z.string().nullable().optional() }).optional(),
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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(page: number) {
  const res = await fetch(`${ARBEITNOW_URL}?page=${page}`, {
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
  return responseSchema.parse(await res.json());
}

// A factory so tests can use small numbers. The app uses the default adapter below.
export function createArbeitnowAdapter(options: { maxPages?: number; pageDelayMs?: number } = {}): SourceAdapter {
  const maxPages = options.maxPages ?? MAX_PAGES;
  const pageDelayMs = options.pageDelayMs ?? PAGE_DELAY_MS;

  return {
    name: "arbeitnow",
    minIntervalMinutes: 6 * 60,
    failureCooldownMinutes: 12 * 60,

    async fetchJobs(): Promise<FetchResult> {
      // 1) Collect raw items from up to maxPages pages.
      const rawItems: unknown[] = [];
      for (let page = 1; page <= maxPages; page++) {
        if (page > 1) await sleep(pageDelayMs); // be polite
        const body = await fetchPage(page);
        rawItems.push(...body.data);
        if (body.data.length === 0 || !body.links?.next) break; // no more pages
      }

      // 2) Validate, find the feed window, filter, and convert.
      const jobs: NormalizedJob[] = [];
      let skippedCount = 0; // invalid jobs + non-tech jobs
      let windowStart: Date | null = null; // oldest posted date in the whole feed

      for (const raw of rawItems) {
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

      return { jobs, fetchedCount: rawItems.length, skippedCount, windowStart };
    },
  };
}

export const arbeitnowAdapter: SourceAdapter = createArbeitnowAdapter();