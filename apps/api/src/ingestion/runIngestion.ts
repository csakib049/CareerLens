import { pool } from "../db/client";
import { runAll } from "./runAll";

// Run with: npm run ingest        (add --force to ignore the safe-mode timer, use with care)
const force = process.argv.includes("--force");

runAll(force)
  .then(async (result) => {
    if (result.dedupeFailed || result.sources.some((source) => source.status === "failed")) {
      process.exitCode = 1;
    }
    await pool.end();
  })
  .catch(async (err) => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });
