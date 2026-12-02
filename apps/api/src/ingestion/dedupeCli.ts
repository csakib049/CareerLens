import { pool } from "../db/client";
import { applyDedupe } from "./applyDedupe";

// Run with: npm run dedupe
applyDedupe()
  .then(async (r) => {
    console.log(`[dedupe] ${r.hidden} duplicate jobs hidden in ${r.groups} groups (${r.changed} rows updated)`);
    await pool.end();
  })
  .catch(async (err) => {
    console.error(err);
    await pool.end();
    process.exit(1);
  });