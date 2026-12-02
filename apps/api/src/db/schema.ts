import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * jobs table (see plan.md, Section 9).
 * NOTE: the `search_vector` column + GIN index are added in Phase 4 with a custom migration.
 */
export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    source: text("source").notNull(),
    sourceJobId: text("source_job_id").notNull(),

    title: text("title").notNull(),
    company: text("company").notNull(),
    description: text("description").notNull().default(""),

    location: text("location").notNull().default(""),
    country: text("country"),
    isRemote: boolean("is_remote").notNull().default(false),
    // worldwide | region-limited | unknown
    remoteScope: text("remote_scope").notNull().default("unknown"),

    // intern | entry | junior | mid | senior | unknown
    experienceLevel: text("experience_level").notNull().default("unknown"),
    // high | medium | low
    levelConfidence: text("level_confidence").notNull().default("low"),
    // full-time | part-time | contract | internship | other
    jobType: text("job_type").notNull().default("other"),

    skills: text("skills").array().notNull().default([]),

    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    salaryCurrency: text("salary_currency"),

    applyUrl: text("apply_url").notNull(),
    applyDomain: text("apply_domain").notNull().default(""),
    alternativeSources: jsonb("alternative_sources").notNull().default([]),

    postedAt: timestamp("posted_at", { withTimezone: true }),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
    missedRuns: integer("missed_runs").notNull().default(0),

    // active | expired
    status: text("status").notNull().default("active"),
    dedupeHash: text("dedupe_hash").notNull(),
    // If this job is a copy of another job, this points to the main copy. Search hides such jobs.
    duplicateOf: uuid("duplicate_of"),
  },
  (t) => [
    uniqueIndex("jobs_source_unique").on(t.source, t.sourceJobId),
    index("jobs_experience_level_idx").on(t.experienceLevel),
    index("jobs_is_remote_idx").on(t.isRemote),
    index("jobs_posted_at_idx").on(t.postedAt),
    index("jobs_status_idx").on(t.status),
    index("jobs_dedupe_hash_idx").on(t.dedupeHash),
    index("jobs_duplicate_of_idx").on(t.duplicateOf),
  ],
);

/** One row per fetch attempt. Needed for the safe-expiry rules (plan.md, Section 10, Step 9). */
export const ingestionRuns = pgTable("ingestion_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  source: text("source").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  // running | success | failed
  status: text("status").notNull().default("running"),
  jobsFetched: integer("jobs_fetched").notNull().default(0),
  jobsSaved: integer("jobs_saved").notNull().default(0),
  jobsSkipped: integer("jobs_skipped").notNull().default(0),
  error: text("error"),
});

export type JobRow = typeof jobs.$inferSelect;
export type NewJobRow = typeof jobs.$inferInsert;
