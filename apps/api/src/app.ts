import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { sql } from "drizzle-orm";
import { env } from "./config";
import { db } from "./db/client";
import { jobsRouter } from "./routes/jobs";

/** The health check must answer quickly even when the database is asleep or unreachable. */
const DB_HEALTH_TIMEOUT_MS = 3_000;

async function databaseIsHealthy(): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      db.execute(sql`select 1`),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("database health check timed out")), DB_HEALTH_TIMEOUT_MS);
      }),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Builds the Express app without starting a listener.
 * Keeping this separate from server.ts lets tests exercise the real routes.
 */
export function createApp(): express.Express {
  const app = express();

  // On a hosting service we sit behind their proxy. Without this, every visitor would look like
  // the same IP address, and the rate limit below would block everyone at once.
  if (env.NODE_ENV === "production") app.set("trust proxy", 1);

  app.use(helmet()); // safe default security headers
  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json());

  // Health is intentionally registered before the rate limiter, so monitors are never throttled.
  // It also checks the database, so a "healthy" answer means the API can actually serve requests.
  app.get("/api/health", async (_req, res) => {
    const database = await databaseIsHealthy();
    if (database) {
      res.json({ status: "ok", database: "ok" });
    } else {
      res.status(503).json({ status: "degraded", database: "unreachable" });
    }
  });

  // Slow down anyone who sends too many requests (protects the free database).
  app.use(
    "/api",
    rateLimit({
      windowMs: 60_000,
      limit: env.RATE_LIMIT_PER_MINUTE,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many requests. Please slow down." },
    }),
  );

  app.use("/api", jobsRouter);

  // Unknown API route: answer with JSON, never with the website.
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // ---- Serve the built website (only if it exists, so development is not affected) ----
  const webDist = fileURLToPath(new URL("../../web/dist/", import.meta.url));
  const indexHtml = fileURLToPath(new URL("../../web/dist/index.html", import.meta.url));

  if (existsSync(indexHtml)) {
    // Files in /assets have a hash in their name, so browsers can keep them for a long time.
    app.use("/assets", express.static(webDist + "assets", { maxAge: "1y", immutable: true }));
    app.use(express.static(webDist, { index: false }));

    // Any other page (like /search or /jobs/123) is handled by React in the browser.
    app.use((req, res, next) => {
      if (req.method !== "GET") return next();
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(indexHtml);
    });
  }

  // Anything else
  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // Any error we did not expect. Never show internal details to users.
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  });

  return app;
}
