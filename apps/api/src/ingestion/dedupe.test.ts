import { describe, it, expect } from "vitest";
import {
  companyKey,
  findDuplicates,
  isDuplicate,
  levelWords,
  locationsCompatible,
  titleSimilarity,
  type DedupeJob,
} from "./dedupe";

let counter = 0;
function job(over: Partial<DedupeJob> = {}): DedupeJob {
  counter++;
  return {
    id: `id-${counter}`,
    source: "remotive",
    title: "Backend Developer",
    company: "Acme",
    location: "Berlin",
    dedupeHash: `hash-${counter}`,
    firstSeenAt: new Date("2026-11-01T00:00:00Z"),
    descriptionLength: 100,
    ...over,
  };
}

describe("companyKey", () => {
  it("ignores legal suffixes, case and punctuation", () => {
    expect(companyKey("Acme GmbH")).toBe("acme");
    expect(companyKey("ACME, Inc.")).toBe("acme");
    expect(companyKey("coni+partner AG")).toBe("coni partner");
  });
});

describe("title helpers", () => {
  it("ignores gender tags like (m/w/d)", () => {
    expect(titleSimilarity("Software Engineer (m/w/d)", "Software Engineer")).toBe(1);
    expect(titleSimilarity("DevOps Engineer (f/m/*)", "DevOps Engineer (all genders)")).toBe(1);
  });

  it("finds seniority words", () => {
    expect(levelWords("Senior Backend Developer")).toBe("senior");
    expect(levelWords("Sr. Backend Developer")).toBe("senior");
    expect(levelWords("Software Engineering Internship")).toBe("intern");
    expect(levelWords("Backend Developer")).toBe("");
  });
});

describe("locationsCompatible", () => {
  it("accepts same place written differently", () => {
    expect(locationsCompatible("Berlin", "Berlin, Germany")).toBe(true);
  });
  it("rejects different places", () => {
    expect(locationsCompatible("Berlin", "Munich")).toBe(false);
  });
  it("treats all remote-style locations as the same kind", () => {
    expect(locationsCompatible("Worldwide", "Remote")).toBe(true);
  });
  it("does not mix remote with a named place", () => {
    expect(locationsCompatible("Remote", "Berlin")).toBe(false);
  });
});

describe("isDuplicate: should merge", () => {
  it("same job on two sources, written slightly differently", () => {
    const a = job({ source: "remotive", company: "Acme GmbH", title: "Senior Backend Developer (m/w/d)", location: "Berlin" });
    const b = job({ source: "arbeitnow", company: "Acme", title: "Senior Backend Developer", location: "Berlin, Germany" });
    expect(isDuplicate(a, b)).toBe(true);
  });

  it("same fingerprint", () => {
    const a = job({ dedupeHash: "same" });
    const b = job({ dedupeHash: "same" });
    expect(isDuplicate(a, b)).toBe(true);
  });
});

describe("isDuplicate: must NOT merge", () => {
  it("different roles at the same company (Frontend vs Backend intern)", () => {
    const a = job({ title: "Frontend Intern" });
    const b = job({ title: "Backend Intern" });
    expect(isDuplicate(a, b)).toBe(false);
  });

  it("junior vs senior with the same title", () => {
    const a = job({ title: "Junior Backend Developer Python" });
    const b = job({ title: "Senior Backend Developer Python" });
    expect(isDuplicate(a, b)).toBe(false);
  });

  it("same title in different cities", () => {
    const a = job({ location: "Berlin" });
    const b = job({ location: "Munich" });
    expect(isDuplicate(a, b)).toBe(false);
  });

  it("same title at different companies", () => {
    const a = job({ company: "Acme" });
    const b = job({ company: "Globex" });
    expect(isDuplicate(a, b)).toBe(false);
  });

  it("Engineer II vs Engineer III", () => {
    const a = job({ title: "Backend Engineer II" });
    const b = job({ title: "Backend Engineer III" });
    expect(isDuplicate(a, b)).toBe(false);
  });

  it("a job is never a duplicate of itself", () => {
    const a = job();
    expect(isDuplicate(a, a)).toBe(false);
  });
});

describe("findDuplicates", () => {
  it("picks the job with the longest description as the main copy", () => {
    const short = job({ source: "remotive", descriptionLength: 50, location: "Berlin" });
    const long = job({ source: "arbeitnow", descriptionLength: 900, location: "Berlin" });
    const map = findDuplicates([short, long]);
    expect(map.get(short.id)).toBe(long.id);
    expect(map.has(long.id)).toBe(false);
  });

  it("on a tie, the older job is the main copy", () => {
    const older = job({ firstSeenAt: new Date("2026-11-01T00:00:00Z") });
    const newer = job({ firstSeenAt: new Date("2026-11-20T00:00:00Z") });
    const map = findDuplicates([newer, older]);
    expect(map.get(newer.id)).toBe(older.id);
  });

  it("groups three copies under one main copy", () => {
    const a = job({ descriptionLength: 10 });
    const b = job({ descriptionLength: 20 });
    const c = job({ descriptionLength: 300 });
    const map = findDuplicates([a, b, c]);
    expect(map.get(a.id)).toBe(c.id);
    expect(map.get(b.id)).toBe(c.id);
    expect(map.size).toBe(2);
  });

  it("leaves unrelated jobs alone", () => {
    const a = job({ title: "Frontend Intern" });
    const b = job({ title: "Backend Intern" });
    const c = job({ company: "Globex" });
    expect(findDuplicates([a, b, c]).size).toBe(0);
  });

  it("gives the same answer every time", () => {
    const jobs = [job(), job(), job({ title: "Data Engineer" })];
    expect([...findDuplicates(jobs)]).toEqual([...findDuplicates(jobs)]);
  });
});