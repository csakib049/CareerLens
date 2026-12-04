import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { sql } from "drizzle-orm";
import { db, pool } from "../db/client";

const requestedSize = Number(process.argv[2] ?? 50);
const sampleSize = Number.isInteger(requestedSize) && requestedSize > 0 ? Math.min(requestedSize, 200) : 50;
const outputPath = resolve(process.argv[3] ?? "../../docs/accuracy-review.csv");
const titleSearch = process.argv[4]?.trim();
const titleFilter = titleSearch ? sql`title ILIKE ${`%${titleSearch}%`}` : sql`true`;

function csvCell(value: unknown): string {
  let text = value == null ? "" : typeof value === "string" ? value : JSON.stringify(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // Avoid spreadsheet formula execution.
  return `"${text.replaceAll('"', '""')}"`;
}

try {
  const result = await db.execute(sql`
    WITH source_counts AS (
      SELECT source, count(*) AS total FROM jobs WHERE ${titleFilter} GROUP BY source
    ), ranked_jobs AS (
      SELECT jobs.id, jobs.source, jobs.source_job_id, jobs.title, jobs.company, jobs.location,
             jobs.is_remote, jobs.remote_scope, jobs.experience_level, jobs.level_confidence,
             jobs.job_type, jobs.skills, jobs.apply_url, jobs.posted_at, jobs.status,
             jobs.duplicate_of, jobs.description,
             primary_job.title AS duplicate_primary_title,
             primary_job.company AS duplicate_primary_company,
             primary_job.location AS duplicate_primary_location,
             primary_job.source AS duplicate_primary_source,
             primary_job.source_job_id AS duplicate_primary_source_job_id,
             primary_job.apply_url AS duplicate_primary_apply_url,
             primary_job.description AS duplicate_primary_description,
             row_number() OVER (PARTITION BY jobs.source ORDER BY random()) AS source_rank,
             (SELECT count(*) FROM source_counts) AS source_count
      FROM jobs
      LEFT JOIN jobs AS primary_job ON primary_job.id = jobs.duplicate_of
      WHERE jobs.id IN (SELECT id FROM jobs WHERE ${titleFilter})
    ), balanced AS (
      SELECT * FROM ranked_jobs
      WHERE source_rank <= ceil(${sampleSize}::numeric / source_count)
    ), completed AS (
      SELECT * FROM ranked_jobs
      WHERE source_rank > ceil(${sampleSize}::numeric / source_count)
      ORDER BY random()
      LIMIT greatest(0, ${sampleSize} - (SELECT count(*) FROM balanced))
    ), picked AS (
      SELECT * FROM balanced
      UNION ALL
      SELECT * FROM completed
    )
    SELECT id, source, source_job_id, title, company, location, is_remote,
           remote_scope, experience_level, level_confidence, job_type, skills,
           apply_url, posted_at, status, duplicate_of, description,
           duplicate_primary_title, duplicate_primary_company, duplicate_primary_location,
           duplicate_primary_source, duplicate_primary_source_job_id, duplicate_primary_apply_url,
           duplicate_primary_description
    FROM picked
    ORDER BY random()
    LIMIT ${sampleSize}
  `);

  const headers = [
    "id", "source", "source_job_id", "title", "company", "location", "is_remote",
    "remote_scope", "experience_level", "level_confidence", "job_type", "skills",
    "apply_url", "posted_at", "status", "duplicate_of", "description",
    "duplicate_primary_title", "duplicate_primary_company", "duplicate_primary_location",
    "duplicate_primary_source", "duplicate_primary_source_job_id", "duplicate_primary_apply_url",
    "duplicate_primary_description",
    "human_experience_level", "human_remote_scope", "human_is_duplicate",
    "human_is_tech_role", "source_posting_open", "review_notes",
  ];
  const lines = [headers.map(csvCell).join(",")];
  for (const row of result.rows as Record<string, unknown>[]) {
    lines.push([
      row.id, row.source, row.source_job_id, row.title, row.company, row.location, row.is_remote,
      row.remote_scope, row.experience_level, row.level_confidence, row.job_type, row.skills,
      row.apply_url, row.posted_at, row.status, row.duplicate_of, row.description,
      row.duplicate_primary_title, row.duplicate_primary_company, row.duplicate_primary_location,
      row.duplicate_primary_source, row.duplicate_primary_source_job_id,
      row.duplicate_primary_apply_url, row.duplicate_primary_description,
      "", "", "", "", "", "",
    ].map(csvCell).join(","));
  }

  await writeFile(outputPath, `${lines.join("\n")}\n`, "utf8");
  console.log(`Exported ${result.rows.length} jobs to ${outputPath}`);
} finally {
  await pool.end();
}
