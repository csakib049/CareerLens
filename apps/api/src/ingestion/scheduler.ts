import cron from "node-cron";

type Log = (message: string) => void;

/**
 * Wraps a task so two runs can never overlap.
 * If a run is still going when the next one is due, the new one is skipped.
 * Errors are caught and logged, so one bad run never crashes the server.
 */
export function createGuardedRunner(task: () => Promise<void>, log: Log = console.log) {
  let running = false;

  return async function run(reason: string): Promise<void> {
    if (running) {
      log(`[scheduler] skipped (${reason}): a run is already in progress`);
      return;
    }
    running = true;
    log(`[scheduler] starting run (${reason})`);
    try {
      await task();
      log(`[scheduler] run finished (${reason})`);
    } catch (err) {
      log(`[scheduler] run FAILED (${reason}): ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      running = false;
    }
  };
}

export interface SchedulerOptions {
  // When to run, in cron format. The default means: every 6 hours, at minute 0.
  cronExpression: string;
  /** What to run. */
  task: () => Promise<void>;
  /** One catch-up run this many ms after start (in case the server was asleep or off). */
  startupDelayMs?: number;
  log?: Log;
}

export function startScheduler(options: SchedulerOptions): { stop: () => void } {
  const { cronExpression, task, startupDelayMs = 30_000, log = console.log } = options;

  if (!cron.validate(cronExpression)) {
    throw new Error(`Invalid INGEST_CRON value: "${cronExpression}"`);
  }

  const run = createGuardedRunner(task, log);

  const scheduled = cron.schedule(cronExpression, () => {
    void run("schedule");
  });

  // Catch-up run. Safe mode inside the task still blocks sources that were fetched recently.
  const startupTimer = setTimeout(() => {
    void run("startup catch-up");
  }, startupDelayMs);

  log(`[scheduler] ON: runs on "${cronExpression}" and once ${Math.round(startupDelayMs / 1000)}s after start`);

  return {
    stop() {
      clearTimeout(startupTimer);
      scheduled.stop();
    },
  };
}