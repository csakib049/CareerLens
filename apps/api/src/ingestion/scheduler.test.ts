import { describe, it, expect, vi } from "vitest";
import { createGuardedRunner, startScheduler } from "./scheduler";

describe("createGuardedRunner", () => {
  it("runs the task", async () => {
    const task = vi.fn(async () => {});
    const run = createGuardedRunner(task, () => {});
    await run("test");
    expect(task).toHaveBeenCalledTimes(1);
  });

  it("skips a run while another one is still going", async () => {
    let finish!: () => void;
    const task = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const logs: string[] = [];
    const run = createGuardedRunner(task, (m) => logs.push(m));

    const first = run("first");
    await run("second"); // starts while "first" is still running
    expect(task).toHaveBeenCalledTimes(1);
    expect(logs.some((m) => m.includes("skipped (second)"))).toBe(true);

    finish();
    await first;

    const third = run("third"); // fine again after the first one finished
    finish();
    await third;
    expect(task).toHaveBeenCalledTimes(2);
  });

  it("catches errors and keeps working afterwards", async () => {
    const task = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(undefined);
    const logs: string[] = [];
    const run = createGuardedRunner(task, (m) => logs.push(m));

    await expect(run("one")).resolves.toBeUndefined(); // does not throw
    expect(logs.some((m) => m.includes("FAILED") && m.includes("boom"))).toBe(true);

    await run("two");
    expect(task).toHaveBeenCalledTimes(2);
  });
});

describe("startScheduler", () => {
  it("rejects an invalid cron expression", () => {
    expect(() => startScheduler({ cronExpression: "not a cron", task: async () => {}, log: () => {} })).toThrow(
      /Invalid INGEST_CRON/,
    );
  });

  it("does one catch-up run shortly after start, and can be stopped", async () => {
    const task = vi.fn(async () => {});
    const scheduler = startScheduler({
      cronExpression: "0 */6 * * *",
      task,
      startupDelayMs: 10,
      log: () => {},
    });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(task).toHaveBeenCalledTimes(1);
    scheduler.stop();
  });

  it("does not run at all if stopped before the catch-up", async () => {
    const task = vi.fn(async () => {});
    const scheduler = startScheduler({
      cronExpression: "0 */6 * * *",
      task,
      startupDelayMs: 50,
      log: () => {},
    });
    scheduler.stop();
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(task).not.toHaveBeenCalled();
  });
});