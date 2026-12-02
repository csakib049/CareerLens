import { sql, type SQL } from "drizzle-orm";
import { db } from "../db/client";

export interface SearchParams {
  q?: string;
  levels: string[];
  remote: boolean;
  worldwide: boolean;
  jobTypes: string[];
  location?: string;
  skills: string[];
  page: number;
  limit: number;
  sort: "relevance" | "newest";
}

// Turns ["a","b"] into $1, $2 (safe, parameterized) for IN (...) and ARRAY[...].
const list = (values: string[]) => sql.join(values.map((v) => sql`${v}`), sql`, `);

// ---- Ranking pieces (plan.md, Section 11) ----

// Level boost x confidence factor. Unknown level or low confidence = no boost.
const LEVEL_BOOST = sql`(
  CASE experience_level
    WHEN 'intern' THEN 1.0
    WHEN 'entry'  THEN 0.8
    WHEN 'junior' THEN 0.6
    WHEN 'mid'    THEN -0.2
    WHEN 'senior' THEN -0.5
    ELSE 0
  END
  *
  CASE level_confidence
    WHEN 'high'   THEN 1.0
    WHEN 'medium' THEN 0.5
    ELSE 0
  END
)`;

// Newer jobs get more. Old jobs are NOT hidden, they only rank lower.
const FRESHNESS_BOOST = sql`(
  CASE
    WHEN now() - coalesce(posted_at, first_seen_at) <= interval '3 days'  THEN 0.5
    WHEN now() - coalesce(posted_at, first_seen_at) <= interval '7 days'  THEN 0.3
    WHEN now() - coalesce(posted_at, first_seen_at) <= interval '14 days' THEN 0.1
    WHEN now() - coalesce(posted_at, first_seen_at) <= interval '30 days' THEN 0
    ELSE -0.2
  END
)`;

export interface JobSummary {
  id: string;
  title: string;
  company: string;
  location: string;
  isRemote: boolean;
  remoteScope: string;
  experienceLevel: string;
  levelConfidence: string;
  jobType: string;
  skills: string[];
  applyUrl: string;
  source: string;
  alternativeSources: { source: string; applyUrl: string }[];
  postedAt: string | null;
  score: number;
}

export async function searchJobs(p: SearchParams) {
  // ---- WHERE conditions ----
  const where: SQL[] = [sql`status = 'active'`, sql`duplicate_of IS NULL`];

  if (p.q) where.push(sql`search_vector @@ websearch_to_tsquery('english', ${p.q})`);
  if (p.levels.length) where.push(sql`experience_level IN (${list(p.levels)})`);
  if (p.jobTypes.length) where.push(sql`job_type IN (${list(p.jobTypes)})`);
  if (p.remote) where.push(sql`is_remote = true`);
  if (p.worldwide) where.push(sql`remote_scope = 'worldwide'`);
  if (p.location) where.push(sql`location ILIKE ${"%" + p.location + "%"}`);
  // A job must have ALL the selected skills.
  if (p.skills.length) where.push(sql`skills @> ARRAY[${list(p.skills)}]::text[]`);

  const whereSql = sql.join(where, sql` AND `);

  // ---- Ordering ----
  const textScore = p.q
    ? sql`ts_rank(search_vector, websearch_to_tsquery('english', ${p.q}))`
    : sql`0`;
  const scoreSql = sql`(${textScore} + ${LEVEL_BOOST} + ${FRESHNESS_BOOST})`;

  const orderSql =
    p.sort === "newest"
      ? sql`coalesce(posted_at, first_seen_at) DESC`
      : sql`${scoreSql} DESC, coalesce(posted_at, first_seen_at) DESC`;

  const offset = (p.page - 1) * p.limit;

  // ---- Run both queries ----
  const countResult = await db.execute(sql`SELECT count(*)::int AS total FROM jobs WHERE ${whereSql}`);
  const total = Number((countResult.rows[0] as { total: number }).total);

  const rowsResult = await db.execute(sql`
    SELECT id, title, company, location, is_remote, remote_scope, experience_level,
                      level_confidence, job_type, skills, apply_url, source, alternative_sources, posted_at,
           ${scoreSql} AS score
    FROM jobs
    WHERE ${whereSql}
    ORDER BY ${orderSql}
    LIMIT ${p.limit} OFFSET ${offset}
  `);

  const data: JobSummary[] = rowsResult.rows.map((r: any) => ({
    id: r.id,
    title: r.title,
    company: r.company,
    location: r.location,
    isRemote: r.is_remote,
    remoteScope: r.remote_scope,
    experienceLevel: r.experience_level,
    levelConfidence: r.level_confidence,
    jobType: r.job_type,
    skills: r.skills,
    applyUrl: r.apply_url,
    source: r.source,
    alternativeSources: r.alternative_sources ?? [],
    postedAt: r.posted_at ? new Date(r.posted_at).toISOString() : null,
    score: Number(Number(r.score).toFixed(3)),
  }));

  return {
    data,
    pagination: {
      page: p.page,
      limit: p.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / p.limit)),
    },
  };
}