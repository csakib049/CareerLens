import { describe, it, expect } from "vitest";
import { detectLevel } from "./detectLevel";

describe("detectLevel", () => {
  it("finds interns in the title", () => {
    expect(detectLevel("Software Engineering Intern", "")).toEqual({ level: "intern", confidence: "high" });
  });

  it("does not treat 'Internal' or 'International' as intern", () => {
    expect(detectLevel("Internal Tools Engineer", "").level).toBe("unknown");
    expect(detectLevel("International Sales Developer", "").level).toBe("unknown");
  });

  it("finds junior", () => {
    expect(detectLevel("Junior React Developer", "")).toEqual({ level: "junior", confidence: "high" });
  });

  it("finds senior and lead", () => {
    expect(detectLevel("Senior Backend Engineer", "").level).toBe("senior");
    expect(detectLevel("Team Lead, Platform", "").level).toBe("senior");
  });

  it("treats mid-senior as mid, not senior", () => {
    expect(detectLevel("Mid-Senior Developer", "").level).toBe("mid");
  });

  it("understands German working student", () => {
    expect(detectLevel("Werkstudent Softwareentwicklung", "").level).toBe("intern");
  });

  it("uses years of experience when the title has no clue", () => {
    expect(detectLevel("Software Engineer", "We need 3+ years of experience in Node.")).toEqual({
      level: "mid",
      confidence: "medium",
    });
    expect(detectLevel("Software Engineer", "0-1 years of experience is fine.")).toEqual({
      level: "entry",
      confidence: "medium",
    });
  });

  it("says unknown when there is no clue", () => {
    expect(detectLevel("Software Engineer", "Build cool things.")).toEqual({
      level: "unknown",
      confidence: "low",
    });
  });

  it("lowers confidence when title and description disagree", () => {
    expect(detectLevel("Junior Developer", "Requires 8+ years of experience.")).toEqual({
      level: "junior",
      confidence: "low",
    });
  });


    it("treats '2 to 3 years' as mid and '1-2 years' as junior", () => {
    expect(detectLevel("Data Scientist", "2 to 3 years of professional experience").level).toBe("mid");
    expect(detectLevel("Data Scientist", "1-2 years of experience").level).toBe("junior");
  });
});