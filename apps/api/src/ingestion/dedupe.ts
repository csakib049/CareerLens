/**
 * Duplicate detection (plan.md, Section 10, Step 7). Pure functions: no database here.
 *
 * Two jobs are duplicates when they have the SAME COMPANY and either:
 *   1) the exact same fingerprint (dedupe_hash), or
 *   2) the same seniority words, a VERY similar title, and a compatible location.
 * When unsure, we say "not a duplicate" and keep both jobs.
 */

export interface DedupeJob {
  id: string;
  source: string;
  title: string;
  company: string;
  location: string;
  dedupeHash: string;
  firstSeenAt: Date;
  descriptionLength: number;
}

/** Title similarity needed (0 to 1) for two jobs to count as the same job. */
export const TITLE_SIMILARITY_THRESHOLD = 0.9;

// ---------- company ----------

const COMPANY_SUFFIXES = new Set([
  "inc", "ltd", "llc", "gmbh", "ag", "se", "kg", "ug", "mbh", "corp", "corporation",
  "co", "limited", "plc", "sa", "sas", "bv", "nv", "srl", "sarl", "pty",
]);

/** "Acme GmbH", "ACME Inc." and "acme" all become "acme". */
export function companyKey(company: string): string {
  return company
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t && !COMPANY_SUFFIXES.has(t))
    .join(" ");
}

// ---------- title ----------

// "(m/w/d)", "(f/m/*)", "(all genders)" are not part of the real title.
const GENDER_IN_PARENS = /\(\s*(?:[mwfdx*](?:\s*[/*]\s*[mwfdx*])+|all genders?|gn)\s*\)/gi;
const GENDER_BARE = /\b[mwfdx](?:\/[mwfdx]){1,2}\b/gi;

export function titleTokens(title: string): string[] {
  const tokens = title
    .toLowerCase()
    .replace(GENDER_IN_PARENS, " ")
    .replace(GENDER_BARE, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
  return [...new Set(tokens)];
}

/** Dice coefficient on word sets: 1 = same words, 0 = nothing in common. */
export function titleSimilarity(a: string, b: string): number {
  const ta = titleTokens(a);
  const tb = new Set(titleTokens(b));
  if (ta.length === 0 || tb.size === 0) return 0;
  const shared = ta.filter((t) => tb.has(t)).length;
  return (2 * shared) / (ta.length + tb.size);
}

const LEVEL_WORDS: Record<string, string> = {
  senior: "senior", sr: "senior",
  junior: "junior", jr: "junior",
  lead: "lead", principal: "principal", staff: "staff", head: "head",
  director: "director", manager: "manager",
  intern: "intern", internship: "intern", trainee: "intern",
  werkstudent: "intern", praktikant: "intern", praktikum: "intern",
  entry: "entry", graduate: "entry",
};

/** The seniority words in a title. "Senior X" and "Junior X" must never be merged. */
export function levelWords(title: string): string {
  const found = new Set<string>();
  for (const token of titleTokens(title)) {
    const mapped = LEVEL_WORDS[token];
    if (mapped) found.add(mapped);
  }
  return [...found].sort().join(",");
}

// ---------- location ----------

const GENERIC_LOCATIONS = new Set(["", "remote", "remote job", "worldwide", "anywhere", "global", "home office"]);

function locationKey(location: string): string {
  return location
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** "Berlin" and "Berlin, Germany" fit. "Berlin" and "Munich" do not. "Remote" and "Berlin" do not. */
export function locationsCompatible(a: string, b: string): boolean {
  const x = locationKey(a);
  const y = locationKey(b);
  const genericX = GENERIC_LOCATIONS.has(x);
  const genericY = GENERIC_LOCATIONS.has(y);
  if (genericX && genericY) return true;
  if (genericX !== genericY) return false;
  return x === y || x.includes(y) || y.includes(x);
}

// ---------- the decision ----------

export function isDuplicate(a: DedupeJob, b: DedupeJob): boolean {
  if (a.id === b.id) return false;
  const company = companyKey(a.company);
  if (!company || company !== companyKey(b.company)) return false;

  // Check 1: exact fingerprint.
  if (a.dedupeHash === b.dedupeHash) return true;

  // Check 2: fuzzy match.
  if (levelWords(a.title) !== levelWords(b.title)) return false;
  if (titleSimilarity(a.title, b.title) < TITLE_SIMILARITY_THRESHOLD) return false;
  return locationsCompatible(a.location, b.location);
}

/** The "main copy" of a group: the one with the longest description, then the oldest, then the lowest id. */
function pickPrimary(group: DedupeJob[]): DedupeJob {
  return [...group].sort(
    (x, y) =>
      y.descriptionLength - x.descriptionLength ||
      x.firstSeenAt.getTime() - y.firstSeenAt.getTime() ||
      x.id.localeCompare(y.id),
  )[0];
}

/**
 * Returns a map: duplicate job id -> id of its main copy.
 * Jobs that are not duplicates (and main copies) do not appear in the map.
 */
export function findDuplicates(jobs: DedupeJob[]): Map<string, string> {
  // Only compare jobs of the same company (this keeps it fast).
  const byCompany = new Map<string, DedupeJob[]>();
  for (const job of jobs) {
    const key = companyKey(job.company);
    if (!key) continue;
    byCompany.set(key, [...(byCompany.get(key) ?? []), job]);
  }

  const result = new Map<string, string>();

  for (const block of byCompany.values()) {
    if (block.length < 2) continue;

    // Union-find: connect every pair of duplicates into groups.
    const parent = new Map(block.map((j) => [j.id, j.id]));
    const find = (id: string): string => {
      let root = id;
      while (parent.get(root) !== root) root = parent.get(root)!;
      parent.set(id, root);
      return root;
    };
    for (let i = 0; i < block.length; i++) {
      for (let j = i + 1; j < block.length; j++) {
        if (isDuplicate(block[i], block[j])) parent.set(find(block[i].id), find(block[j].id));
      }
    }

    const groups = new Map<string, DedupeJob[]>();
    for (const job of block) {
      const root = find(job.id);
      groups.set(root, [...(groups.get(root) ?? []), job]);
    }

    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const primary = pickPrimary(group);
      for (const job of group) if (job.id !== primary.id) result.set(job.id, primary.id);
    }
  }

  return result;
}