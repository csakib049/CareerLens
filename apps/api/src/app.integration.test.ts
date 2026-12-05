import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

// The HTTP layer is exercised end-to-end, with the database and the search service mocked.
// This keeps the tests fast and database-free while still testing real routing, validation
// and response shaping.
const mocks = vi.hoisted(() => ({
  execute: vi.fn(),
  select: vi.fn(),
  searchJobs: vi.fn(),
  poolEnd: vi.fn(),
}));

vi.mock("./db/client", () => ({
  db: { execute: mocks.execute, select: mocks.select },
  pool: { end: mocks.poolEnd },
}));

vi.mock("./services/searchJobs", () => ({
  searchJobs: mocks.searchJobs,
}));

// Imported after the mocks are registered, so the app actually uses the fakes.
const { createApp } = await import("./app");

const JOB_ID = "11111111-1111-1111-1111-111111111111";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const app = createApp();
  server = await new Promise<Server>((resolve, reject) => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
    listening.on("error", reject);
  });
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
});

beforeEach(() => {
  mocks.execute.mockReset();
  mocks.select.mockReset();
  mocks.searchJobs.mockReset();
  mocks.poolEnd.mockReset();
});

function stubJobRow(overrides: Record<string, unknown> = {}) {
  return {
    id: JOB_ID,
    source: "remotive",
    sourceJobId: "42",
    title: "Junior React Developer",
    company: "Acme",
    description: "Build things.",
    location: "Remote",
    country: null,
    isRemote: true,
    remoteScope: "worldwide",
    experienceLevel: "junior",
    levelConfidence: "high",
    jobType: "full-time",
    skills: ["react", "typescript"],
    salaryMin: null,
    salaryMax: null,
    salaryCurrency: null,
    applyUrl: "https://example.com/jobs/42",
    applyDomain: "example.com",
    alternativeSources: [],
    postedAt: new Date("2026-01-01T00:00:00Z"),
    firstSeenAt: new Date("2026-01-02T00:00:00Z"),
    lastSeenAt: new Date("2026-01-03T00:00:00Z"),
    lastCheckedAt: null,
    missedRuns: 2,
    status: "active",
    dedupeHash: "internal-fingerprint",
    duplicateOf: null,
    ...overrides,
  };
}

function stubSelectResult(rows: unknown[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn(() => ({ limit }));
  const from = vi.fn(() => ({ where }));
  mocks.select.mockReturnValue({ from });
}

describe("GET /api/health", () => {
  it("reports ok when the database answers", async () => {
    mocks.execute.mockResolvedValueOnce({ rows: [{ "?column?": 1 }] });
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", database: "ok" });
  });

  it("returns 503 when the database is unreachable", async () => {
    mocks.execute.mockRejectedValueOnce(new Error("connection refused"));
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ status: "degraded", database: "unreachable" });
  });
});

describe("GET /api/jobs", () => {
  it("rejects invalid filter values before touching the search service", async () => {
    const res = await fetch(`${baseUrl}/api/jobs?level=wizard`);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "Invalid query" });
    expect(mocks.searchJobs).not.toHaveBeenCalled();
  });

  it("passes validated filters to the search service", async () => {
    mocks.searchJobs.mockResolvedValueOnce({
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    const res = await fetch(`${baseUrl}/api/jobs?q=react&level=intern,junior&remote=true&limit=10`);
    expect(res.status).toBe(200);
    expect(mocks.searchJobs).toHaveBeenCalledWith(
      expect.objectContaining({
        q: "react",
        levels: ["intern", "junior"],
        remote: true,
        limit: 10,
      }),
    );
  });
});

describe("GET /api/jobs/:id", () => {
  it("returns only public job fields", async () => {
    stubSelectResult([stubJobRow()]);
    const res = await fetch(`${baseUrl}/api/jobs/${JOB_ID}`);
    expect(res.status).toBe(200);

    const body = (await res.json()) as { data: Record<string, unknown> };
    expect(body.data).toMatchObject({
      id: JOB_ID,
      title: "Junior React Developer",
      experienceLevel: "junior",
      skills: ["react", "typescript"],
    });

    // Internal bookkeeping must never leak to the browser.
    for (const field of [
      "dedupeHash",
      "missedRuns",
      "duplicateOf",
      "status",
      "sourceJobId",
      "firstSeenAt",
      "lastSeenAt",
      "lastCheckedAt",
      "country",
    ]) {
      expect(body.data).not.toHaveProperty(field);
    }
  });

  it("rejects a malformed id", async () => {
    const res = await fetch(`${baseUrl}/api/jobs/not-a-uuid`);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid job id" });
  });

  it("returns 404 for a missing job", async () => {
    stubSelectResult([]);
    const res = await fetch(`${baseUrl}/api/jobs/${JOB_ID}`);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Job not found" });
  });
});

describe("unknown API routes", () => {
  it("answer with JSON instead of the website", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Not found" });
  });
});
