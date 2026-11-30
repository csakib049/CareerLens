// Rough "is this a tech job?" filter, shared by all adapters.
// Arbeitnow gives tags, Remotive does not, so tags are optional.
const TECH_TAGS = ["information technology", "software development"];

// Word STARTS (no right boundary): "software" also matches "softwareentwickler".
const TECH_STEMS =
  /\b(software|entwickl|developer|devops|front-?end|back-?end|full[- ]?stack|programm|machine learning|cybersecurity|data scien|data engineer|data analy|test engineer|automation|systems? engineer|infrastructure|platform engineer|security engineer|database|solutions? architect|forward deployed|service desk|help ?desk|sysadmin|system administrator)/i;

// Whole words only.
const TECH_WORDS = /\b(qa|sre|sdet|java|python|react|node|ios|android|cloud|tester|angular|golang|rust|ai|ml|it)\b/i;

export function isTechJob(title: string, tags: string[] = []): boolean {
  const lowerTags = tags.map((t) => t.toLowerCase());
  if (TECH_TAGS.some((t) => lowerTags.includes(t))) return true;
  return TECH_STEMS.test(title) || TECH_WORDS.test(title);
}