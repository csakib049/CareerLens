import { describe, it, expect } from "vitest";
import { isTechJob } from "./techFilter";

// Real titles from the Remotive and Arbeitnow feeds.
const TECH = [
  "Senior Java/Angular Engineer",
  "Full-Stack Developer",
  "Inhouse DevOps / Platform Engineer (m/w/d) - 100% remote",
  "Software Test Engineer",
  "Automation Test Engineer (f/m/d)",
  "AI Solution Architect (m/w/d)",
  "Forward Deployed Engineer (m/f/d)",
  "Lead Deployment Architect - AI",
  "Tier III Service Desk Engineer",
  "IT-Administrator (m/w/d)",
  "Werkstudent Softwareentwicklung",
];

const NOT_TECH = [
  "Content Reviewer - United States",
  "Content Creator - YouTube",
  "Remote Office Assistant",
  "Customer Service Representative",
  "Inside Sales Contractor",
  "US Remote Patient Care Advocate (Customer Service)",
  "Freelance Writer",
  "Freelance Copywriter",
  "Produktspezialist:in (German-speaking)",
  "Senior Event Specialist (f/m/d)",
  "Chief of Staff (f/d/m)",
  "Senior Hardware Project Manager (All genders)",
  "Principal Electrical Engineer",
  "Photonic Design Engineer (f/m/d)",
  "Manager / Director Bereich Tierhaltung Geflügel (m/w/d)",
  "Werkstudent Office & Team Management - Aachen (F/M/*)",
];

describe("isTechJob", () => {
  it.each(TECH)("accepts: %s", (title) => {
    expect(isTechJob(title)).toBe(true);
  });

  it.each(NOT_TECH)("rejects: %s", (title) => {
    expect(isTechJob(title)).toBe(false);
  });

  it("trusts Arbeitnow's IT tags", () => {
    expect(isTechJob("Specialist", ["Information Technology"])).toBe(true);
  });
});