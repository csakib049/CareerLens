export type RemoteScope = "worldwide" | "region-limited" | "unknown";

export interface RemoteInput {
  title: string;
  description: string;
  location: string;
  isRemote: boolean;
}

// Text that clearly limits WHERE the person must live.
const RESTRICTION_PATTERNS: RegExp[] = [
  /\b(us|u\.s\.|usa|uk|eu|canada|europe|european|emea|apac|latam|north america)[- ]only\b/i,
  /\b(european|us|uk|eu|north american) time ?zones?\b/i,
  /\btime ?zones?\b[^.\n]{0,40}\b(overlap|between|within)\b/i,
  /\b(?:remote|hybrid)(?:\s+or\s+(?:remote|hybrid))?\s+(?:working\s+)?setup\b[^.\n]{0,80}\b(?:in|across|within)\b/i,
  /\bdach\b/i,
  /\bmust (?:be )?(?:located|based|reside|live)\b/i,
  /\b(?:need|required) to (?:be )?(?:located|based|reside|live)\b/i,
  /\bbased in the (?:us|usa|united states|uk|eu|european union)\b/i,
  /\b(?:authori[sz]ed|eligible|legally entitled) to work in\b/i,
  /\bwork authori[sz]ation\b/i,
];

// "anywhere in Germany" / "anywhere within the EU" is a LIMIT, not worldwide.
// Only "anywhere in the world" is allowed after the word "in".
const NOT_LIMITED = String.raw`(?!\s+(?:in|within|across|inside|throughout)\s+(?!the world\b))`;
const NOT_TEMPORARY = String.raw`(?![^.\n]{0,40}\bfor\s+\d+\s+(?:days?|weeks?|months?)\b)`;

// Text that clearly says anyone in the world can apply.
const WORLDWIDE_PATTERNS: RegExp[] = [
  new RegExp(String.raw`\bwork(?:ing)? from anywhere\b${NOT_TEMPORARY}${NOT_LIMITED}`, "i"),
  /\banywhere in the world\b/i,
  /\b(?:worldwide|global(?:ly)?) remote\b/i,
  new RegExp(
    String.raw`\b(?:hiring|recruiting|candidates?|applicants?|apply)\b[^.\n]{0,40}\b(?:worldwide|globally|anywhere)\b${NOT_LIMITED}`,
    "i",
  ),
];

// Locations that do NOT name a real place ("Remote", "Remote job", "100% remote", "Home office"...).
const GENERIC_LOCATION_RE =
  /^(?:100% |fully )?(?:remote|home ?office|work from home)(?: (?:work|job|jobs|position|role))?$/i;

export function detectRemote(input: RemoteInput): RemoteScope {
  // Not a remote job: remote scope does not apply.
  if (!input.isRemote) return "unknown";

  const location = input.location.trim().toLowerCase();
  const text = `${input.title}\n${input.location}\n${input.description}`;

  // 1) Restrictions win. If ANY restriction is found, never say worldwide.
  if (RESTRICTION_PATTERNS.some((re) => re.test(text))) return "region-limited";

  // 2) The location field says it clearly.
  if (location === "worldwide" || location === "anywhere" || location === "global") {
    return "worldwide";
  }

  // 3) A real place is named ("Munich", "Germany"). That beats any worldwide wording in the text,
  //    because a wrong "worldwide" label is the worst mistake we can make.
  const isGeneric = location === "" || GENERIC_LOCATION_RE.test(location);
  if (!isGeneric) return "region-limited";

  // 4) Location is generic. Look for clear worldwide wording in the text.
  if (WORLDWIDE_PATTERNS.some((re) => re.test(text))) return "worldwide";

  // 5) Nothing clear. Do NOT guess.
  return "unknown";
}
