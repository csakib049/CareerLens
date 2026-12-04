export type Level = "intern" | "entry" | "junior" | "mid" | "senior" | "unknown";
export type Confidence = "high" | "medium" | "low";

export interface LevelResult {
  level: Level;
  confidence: Confidence;
}

// Words in the TITLE (the most reliable place).
const MID_RE = /\b(mid[- ]level|mid[- ]senior|intermediate)\b/i;
const SENIOR_RE = /\b(senior|sr|lead|principal|staff|architect|head of|director|vp)\b/i;
const INTERN_RE =
  /\b(intern|internship|trainee|apprentice|apprenticeship|co-?op|praktikum|praktikant(?:in)?|werkstudent(?:in)?|working student|ausbildung)\b/i;
// In Dutch and French job titles, "stage" means an internship. Require a tech role word to
// avoid treating unrelated stage jobs (for example, event stage crew) as internships.
const TECH_STAGE_RE = /\bstage\s+(?:front[- ]?end|back[- ]?end|software|web|data|developer|engineer)\b/i;
const ENTRY_RE = /\b(entry[- ]level|graduate|fresher|new grad|berufseinsteiger)\b/i;
const JUNIOR_RE = /\b(junior|jr)\b/i;

// "3+ years of experience", "0-1 years experience", "2 to 4 years of relevant experience"
const YEARS_RE =
  /(\d{1,2})\s*(?:\+|plus)?\s*(?:(?:-|–|to)\s*(\d{1,2})\s*\+?)?\s*years?[^.\n]{0,40}?experience/i;

/** Finds the MINIMUM years of experience in the description, or null if not found. */
function findMinYears(description: string): number | null {
  const match = description.match(YEARS_RE);
  return match ? Number(match[1]) : null;
}

function levelFromYears(years: number): Level {
  if (years === 0) return "entry";
  if (years === 1) return "junior";
  if (years <= 4) return "mid";
  return "senior";
}

export function detectLevel(title: string, description: string): LevelResult {
  const minYears = findMinYears(description);

  // "mid-senior" contains the word "senior", so we remove mid-level phrases first.
  const titleNoMid = title.replace(MID_RE, " ");

  // 1) Look at the TITLE first. Order matters: senior wins over junior if both appear.
  let titleLevel: Level = "unknown";
  if (SENIOR_RE.test(titleNoMid)) titleLevel = "senior";
  else if (INTERN_RE.test(title) || TECH_STAGE_RE.test(title)) titleLevel = "intern";
  else if (ENTRY_RE.test(title)) titleLevel = "entry";
  else if (JUNIOR_RE.test(title)) titleLevel = "junior";
  else if (MID_RE.test(title)) titleLevel = "mid";

  if (titleLevel !== "unknown") {
    // Conflict: title says beginner, but the description asks for 5+ years. Don't trust it.
    const beginner = ["intern", "entry", "junior"].includes(titleLevel);
    if (beginner && minYears !== null && minYears >= 5) {
      return { level: titleLevel, confidence: "low" };
    }
    return { level: titleLevel, confidence: "high" };
  }

  // 2) Title gave no clue. Try the years of experience in the description.
  if (minYears !== null) {
    return { level: levelFromYears(minYears), confidence: "medium" };
  }

  // 3) No clue anywhere. Do NOT guess.
  return { level: "unknown", confidence: "low" };
}
