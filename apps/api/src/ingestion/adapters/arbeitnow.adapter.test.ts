import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createArbeitnowAdapter } from "./arbeitnow.adapter";

function job(slug: string, title: string, createdAt: number, tags: string[] = []) {
  return {
    slug,
    company_name: "Acme",
    title,
    description: "<p>Hello</p>",
    remote: false,
    url: `https://www.arbeitnow.com/jobs/${slug}`,
    tags,
    job_types: ["Full time"],
    location: "Berlin",
    created_at: createdAt,
  };
}

function page(items: unknown[], hasNext: boolean) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ data: items, links: { next: hasNext ? "https://next" : null } }),
  } as Response;
}

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("arbeitnow adapter", () => {
  it("fetches several pages and stops when there is no next page", async () => {
    fetchMock
      .mockResolvedValueOnce(page([job("a", "Software Engineer", 1_800_000_300)], true))
      .mockResolvedValueOnce(page([job("b", "DevOps Engineer", 1_800_000_200)], false));
    const adapter = createArbeitnowAdapter({ maxPages: 3, pageDelayMs: 0 });
    const result = await adapter.fetchJobs();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.jobs.map((j) => j.sourceJobId)).toEqual(["a", "b"]);
    expect(result.fetchedCount).toBe(2);
  });

  it("never fetches more than maxPages", async () => {
    fetchMock.mockResolvedValue(page([job("x", "Software Engineer", 1_800_000_000)], true));
    const adapter = createArbeitnowAdapter({ maxPages: 3, pageDelayMs: 0 });
    await adapter.fetchJobs();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("stops at once and fails when a page is refused (429)", async () => {
    fetchMock
      .mockResolvedValueOnce(page([job("a", "Software Engineer", 1_800_000_300)], true))
      .mockResolvedValueOnce({ ok: false, status: 429 } as Response);
    const adapter = createArbeitnowAdapter({ maxPages: 3, pageDelayMs: 0 });
    await expect(adapter.fetchJobs()).rejects.toThrow(/429/);
    expect(fetchMock).toHaveBeenCalledTimes(2); // did not try page 3
  });

  it("window start is the oldest date over ALL jobs, even non-tech ones", async () => {
    fetchMock.mockResolvedValueOnce(
      page(
        [
          job("a", "Software Engineer", 1_800_000_300),
          job("b", "Chef de Cuisine", 1_800_000_100), // not tech, but it is the oldest
        ],
        false,
      ),
    );
    const adapter = createArbeitnowAdapter({ maxPages: 3, pageDelayMs: 0 });
    const result = await adapter.fetchJobs();
    expect(result.jobs).toHaveLength(1);
    expect(result.skippedCount).toBe(1);
    expect(result.windowStart?.getTime()).toBe(1_800_000_100 * 1000);
  });
});