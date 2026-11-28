import { describe, it, expect } from "vitest";
import { extractSkills } from "./extractSkills";

describe("extractSkills", () => {
  it("finds common skills in the title and description", () => {
    const skills = extractSkills("Full-Stack Developer", "We use React, Node.js, TypeScript and PostgreSQL.");
    expect(skills).toEqual(expect.arrayContaining(["react", "node.js", "typescript", "postgresql"]));
  });

  it("does not find 'java' inside 'javascript'", () => {
    const skills = extractSkills("Frontend Dev", "Strong JavaScript skills needed.");
    expect(skills).toContain("javascript");
    expect(skills).not.toContain("java");
  });

  it("does not find 'sql' inside 'mysql' or 'nosql'", () => {
    const skills = extractSkills("Dev", "We use MySQL and NoSQL stores.");
    expect(skills).toContain("mysql");
    expect(skills).not.toContain("sql");
  });

  it("handles symbols: C#, C++, .NET", () => {
    const skills = extractSkills("Software Engineer (.NET)", "You know C# and some C++.");
    expect(skills).toEqual(expect.arrayContaining([".net", "c#", "c++"]));
  });

  it("keeps react and react native separate", () => {
    expect(extractSkills("Mobile Dev", "React Native experience")).toEqual(["react native"]);
    expect(extractSkills("Web Dev", "React experience")).toEqual(["react"]);
  });

  it("finds Go only when it is clearly the language", () => {
    expect(extractSkills("Senior Backend Developer (Go)", "")).toContain("go");
    expect(extractSkills("Backend Developer", "Let's go build things.")).not.toContain("go");
    expect(extractSkills("Backend Developer", "We write Golang services.")).toContain("go");
  });

  it("finds devops skills", () => {
    const skills = extractSkills("DevOps Engineer", "Docker, Kubernetes, AWS, Terraform and CI/CD.");
    expect(skills).toEqual(expect.arrayContaining(["docker", "kubernetes", "aws", "terraform", "ci/cd"]));
  });

  it("returns an empty list when nothing matches", () => {
    expect(extractSkills("Office Assistant", "Answer phones.")).toEqual([]);
  });
});