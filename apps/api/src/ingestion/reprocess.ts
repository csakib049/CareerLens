import { eq } from "drizzle-orm";
import { db, pool } from "../db/client";
import { jobs } from "../db/schema";
import { detectLevel } from "./detectLevel";
import { detectRemote } from "./detectRemote";
import { extractSkills } from "./extractSkills";

/**
 * Re-runs our detection code on jobs that are ALREADY in the database.
 * It makes NO network calls, so it is 100% safe to run as often as you like.
 */
async function main() {
  const rows = await db
    .select({
      id: jobs.id,
      title: jobs.title,
      description: jobs.description,
      location: jobs.location,
      isRemote: jobs.isRemote,
    })
    .from(jobs);

  for (const row of rows) {
    const { level, confidence } = detectLevel(row.title, row.description);
    const remoteScope = detectRemote({
      title: row.title,
      description: row.description,
      location: row.location,
      isRemote: row.isRemote,
    });
    const skills = extractSkills(row.title, row.description);

    await db
      .update(jobs)
      .set({ experienceLevel: level, levelConfidence: confidence, remoteScope, skills })
      .where(eq(jobs.id, row.id));
  }

  console.log(`Reprocessed ${rows.length} jobs.`);
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});