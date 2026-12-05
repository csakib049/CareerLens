import { Router } from "express";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/client";
import { jobs, type JobRow } from "../db/schema";
import { searchJobs } from "../services/searchJobs";

export const jobsRouter = Router();

/** The public shape of a job details page. Internal bookkeeping stays on the server. */
export interface PublicJobDetail {
  id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  isRemote: boolean;
  remoteScope: string;
  experienceLevel: string;
  levelConfidence: string;
  jobType: string;
  skills: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  applyUrl: string;
  applyDomain: string;
  alternativeSources: { source: string; applyUrl: string }[];
  postedAt: Date | null;
  source: string;
}

export function toPublicJob(job: JobRow): PublicJobDetail {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    description: job.description,
    location: job.location,
    isRemote: job.isRemote,
    remoteScope: job.remoteScope,
    experienceLevel: job.experienceLevel,
    levelConfidence: job.levelConfidence,
    jobType: job.jobType,
    skills: job.skills,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryCurrency: job.salaryCurrency,
    applyUrl: job.applyUrl,
    applyDomain: job.applyDomain,
    alternativeSources: (job.alternativeSources ?? []) as { source: string; applyUrl: string }[],
    postedAt: job.postedAt,
    source: job.source,
  };
}

const LEVELS = ["intern", "entry", "junior", "mid", "senior", "unknown"] as const;
const JOB_TYPES = ["full-time", "part-time", "contract", "internship", "other"] as const;

// "a,b,c" -> ["a","b","c"] (and drops empty pieces)
const csv = z
  .string()
  .optional()
  .transform((v) => (v ? v.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : []));

const searchQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  level: csv.pipe(z.array(z.enum(LEVELS))),
  type: csv.pipe(z.array(z.enum(JOB_TYPES))),
  skills: csv.pipe(z.array(z.string().max(30)).max(10)),
  location: z.string().trim().max(100).optional(),
  remote: z.enum(["true", "false"]).optional().transform((v) => v === "true"),
  worldwide: z.enum(["true", "false"]).optional().transform((v) => v === "true"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["relevance", "newest"]).default("relevance"),
});

// GET /api/jobs?q=react&level=intern,junior&remote=true&page=1
jobsRouter.get("/jobs", async (req, res, next) => {
  try {
    const parsed = searchQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid query", details: parsed.error.flatten().fieldErrors });
    }
    const q = parsed.data;
    const result = await searchJobs({
      q: q.q || undefined,
      levels: q.level,
      jobTypes: q.type,
      skills: q.skills,
      location: q.location || undefined,
      remote: q.remote,
      worldwide: q.worldwide,
      page: q.page,
      limit: q.limit,
      sort: q.sort,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs/:id
jobsRouter.get("/jobs/:id", async (req, res, next) => {
  try {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: "Invalid job id" });

    // Match search results: stale jobs and hidden duplicate copies are not public listings.
    const [job] = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, id.data), eq(jobs.status, "active"), isNull(jobs.duplicateOf)))
      .limit(1);
    if (!job) return res.status(404).json({ error: "Job not found" });

    res.json({ data: toPublicJob(job) });
  } catch (err) {
    next(err);
  }
});

// GET /api/filters  (options for the filter sidebar)
jobsRouter.get("/filters", async (_req, res, next) => {
  try {
    const levels = await db.execute(
      sql`SELECT experience_level AS value, count(*)::int AS count FROM jobs WHERE status='active' AND duplicate_of IS NULL GROUP BY 1 ORDER BY 2 DESC`,
    );
    const types = await db.execute(
      sql`SELECT job_type AS value, count(*)::int AS count FROM jobs WHERE status='active' AND duplicate_of IS NULL GROUP BY 1 ORDER BY 2 DESC`,
    );
    const skills = await db.execute(
      sql`SELECT s AS value, count(*)::int AS count FROM jobs, unnest(skills) s WHERE status='active' AND duplicate_of IS NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 30`,
    );
    res.json({ levels: levels.rows, jobTypes: types.rows, skills: skills.rows });
  } catch (err) {
    next(err);
  }
});
