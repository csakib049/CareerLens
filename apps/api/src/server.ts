import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "./app";
import { env } from "./config";
import { pool } from "./db/client";
import { runAll } from "./ingestion/runAll";
import { startScheduler } from "./ingestion/scheduler";

const app = createApp();

const indexHtml = fileURLToPath(new URL("../../web/dist/index.html", import.meta.url));
let scheduler: { stop: () => void } | undefined;

const server = app.listen(env.PORT, () => {
  console.log(`CareerLens running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  console.log(existsSync(indexHtml) ? "[web] serving the built website" : "[web] no built website found (run it separately in development)");

  if (env.ENABLE_SCHEDULER === "true") {
    scheduler = startScheduler({
      cronExpression: env.INGEST_CRON,
      task: async () => {
        await runAll();
      },
    });
  } else {
    console.log("[scheduler] OFF (set ENABLE_SCHEDULER=true to fetch jobs automatically)");
  }
});

let shuttingDown = false;

/**
 * Stop accepting new work, let in-flight requests finish, then close the database pool.
 * Hosting platforms send SIGTERM before they kill a process; closing cleanly avoids
 * leaving half-finished ingestion runs and open database connections behind.
 */
function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[server] ${signal} received; shutting down...`);

  scheduler?.stop();

  // Never hang forever: if a connection refuses to close, exit after a short grace period.
  const forceExit = setTimeout(() => {
    console.error("[server] shutdown took too long; forcing exit");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close((err) => {
    void (async () => {
      try {
        await pool.end();
      } catch (poolError) {
        console.error(
          "[server] could not close the database pool:",
          poolError instanceof Error ? poolError.message : String(poolError),
        );
      }
      clearTimeout(forceExit);

      if (err) {
        console.error("[server] error while closing the HTTP server:", err.message);
        process.exit(1);
      }
      console.log("[server] shutdown complete");
      process.exit(0);
    })();
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
