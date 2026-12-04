import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { env } from "./config";
import { jobsRouter } from "./routes/jobs";
import { runAll } from "./ingestion/runAll";
import { startScheduler } from "./ingestion/scheduler";

const app = express();

// On a hosting service we sit behind their proxy. Without this, every visitor would look like
// the same IP address, and the rate limit below would block everyone at once.
if (env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet()); // safe default security headers
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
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

app.listen(env.PORT, () => {
  console.log(`CareerLens running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  console.log(existsSync(indexHtml) ? "[web] serving the built website" : "[web] no built website found (run it separately in development)");

  if (env.ENABLE_SCHEDULER === "true") {
    startScheduler({
      cronExpression: env.INGEST_CRON,
      task: async () => {
        await runAll();
      },
    });
  } else {
    console.log("[scheduler] OFF (set ENABLE_SCHEDULER=true to fetch jobs automatically)");
  }
});
