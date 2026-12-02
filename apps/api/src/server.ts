import express from "express";
import cors from "cors";
import { env } from "./config";
import { jobsRouter } from "./routes/jobs";
import { runAll } from "./ingestion/runAll";
import { startScheduler } from "./ingestion/scheduler";

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", jobsRouter);

// Unknown route
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Any error we did not expect. Never show internal details to users.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(env.PORT, () => {
  console.log(`CareerLens API running on http://localhost:${env.PORT}`);

  if (env.ENABLE_SCHEDULER === "true") {
    startScheduler({ cronExpression: env.INGEST_CRON, task: () => runAll() });
  } else {
    console.log("[scheduler] OFF (set ENABLE_SCHEDULER=true to fetch jobs automatically)");
  }
});