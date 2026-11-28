/**
 * Finds known tech skills in a job's title and description.
 * Simple on purpose: a list of skills, each with a pattern that must match as a WHOLE word.
 * To add a skill later, add one line to SKILLS.
 */

// Wrap a pattern so it only matches whole words ("java" must not match inside "javascript").
function whole(source: string, flags = "i"): RegExp {
  return new RegExp(String.raw`(?<![\w])(?:${source})(?![\w])`, flags);
}

interface Skill {
  name: string;
  pattern: RegExp;
}

const SKILLS: Skill[] = [
  // Languages
  { name: "javascript", pattern: whole(String.raw`javascript|ecmascript`) },
  { name: "typescript", pattern: whole(String.raw`typescript`) },
  { name: "python", pattern: whole(String.raw`python`) },
  { name: "java", pattern: whole(String.raw`java`) },
  { name: "kotlin", pattern: whole(String.raw`kotlin`) },
  { name: "swift", pattern: whole(String.raw`swift|swiftui`, "") }, // case-sensitive: avoids "swift delivery"
  { name: "go", pattern: whole(String.raw`golang`) },
  { name: "rust", pattern: whole(String.raw`rust`) },
  { name: "c#", pattern: whole(String.raw`c#`) },
  { name: "c++", pattern: whole(String.raw`c\+\+`) },
  { name: ".net", pattern: whole(String.raw`\.net|asp\.net|dotnet`) },
  { name: "php", pattern: whole(String.raw`php`) },
  { name: "ruby", pattern: whole(String.raw`ruby`) },
  { name: "scala", pattern: whole(String.raw`scala`) },

  // Frontend
  { name: "react", pattern: whole(String.raw`react(?:\.js|js)?(?!\s+native)`) },
  { name: "react native", pattern: whole(String.raw`react[- ]native`) },
  { name: "next.js", pattern: whole(String.raw`next\.?js`) },
  { name: "vue", pattern: whole(String.raw`vue(?:\.js|js)?`) },
  { name: "angular", pattern: whole(String.raw`angular(?:js)?`) },
  { name: "html", pattern: whole(String.raw`html5?`) },
  { name: "css", pattern: whole(String.raw`css3?`) },
  { name: "tailwind", pattern: whole(String.raw`tailwind(?:css)?`) },

  // Backend
  { name: "node.js", pattern: whole(String.raw`node(?:\.js|js)?`) },
  { name: "express", pattern: whole(String.raw`express\.?js`) },
  { name: "nestjs", pattern: whole(String.raw`nest\.?js`) },
  { name: "django", pattern: whole(String.raw`django`) },
  { name: "flask", pattern: whole(String.raw`flask`) },
  { name: "fastapi", pattern: whole(String.raw`fastapi`) },
  { name: "spring", pattern: whole(String.raw`spring boot|spring framework`) },
  { name: "laravel", pattern: whole(String.raw`laravel`) },
  { name: "rails", pattern: whole(String.raw`ruby on rails|rails`) },
  { name: "graphql", pattern: whole(String.raw`graphql`) },
  { name: "rest api", pattern: whole(String.raw`rest(?:ful)?\s+apis?`) },

  // Data
  { name: "sql", pattern: whole(String.raw`sql`) },
  { name: "postgresql", pattern: whole(String.raw`postgres(?:ql)?`) },
  { name: "mysql", pattern: whole(String.raw`mysql`) },
  { name: "mongodb", pattern: whole(String.raw`mongodb|mongo`) },
  { name: "redis", pattern: whole(String.raw`redis`) },
  { name: "kafka", pattern: whole(String.raw`kafka`) },
  { name: "spark", pattern: whole(String.raw`pyspark|apache spark`) },
  { name: "airflow", pattern: whole(String.raw`airflow`) },
  { name: "machine learning", pattern: whole(String.raw`machine learning|ml`) },
  { name: "tensorflow", pattern: whole(String.raw`tensorflow`) },
  { name: "pytorch", pattern: whole(String.raw`pytorch`) },

  // DevOps / Cloud
  { name: "docker", pattern: whole(String.raw`docker`) },
  { name: "kubernetes", pattern: whole(String.raw`kubernetes|k8s`) },
  { name: "aws", pattern: whole(String.raw`aws|amazon web services`) },
  { name: "azure", pattern: whole(String.raw`azure`) },
  { name: "gcp", pattern: whole(String.raw`gcp|google cloud`) },
  { name: "terraform", pattern: whole(String.raw`terraform`) },
  { name: "linux", pattern: whole(String.raw`linux`) },
  { name: "git", pattern: whole(String.raw`git`) },
  { name: "ci/cd", pattern: whole(String.raw`ci\s*/\s*cd`) },

  // Mobile / other
  { name: "android", pattern: whole(String.raw`android`) },
  { name: "ios", pattern: whole(String.raw`ios`) },
  { name: "flutter", pattern: whole(String.raw`flutter`) },
  { name: "wordpress", pattern: whole(String.raw`wordpress`) },
];

// "Go" is a real language but also a normal word. Only trust a capital "Go" in the TITLE.
const GO_IN_TITLE = /(?<![\w])Go(?![\w])/;

export function extractSkills(title: string, description: string): string[] {
  const text = `${title}\n${description}`;
  const found = new Set<string>();

  for (const skill of SKILLS) {
    if (skill.pattern.test(text)) found.add(skill.name);
  }
  if (GO_IN_TITLE.test(title)) found.add("go");

  return [...found];
}