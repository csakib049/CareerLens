/** "3 days ago", "today", ... */
export function timeAgo(iso: string | null): string {
  if (!iso) return "date unknown";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}


/** Other websites that list the same job (one link per website, not counting the main one). */
export function otherSources(
  mainSource: string,
  alternatives: { source: string; applyUrl: string }[] | undefined,
): { source: string; applyUrl: string }[] {
  const seen = new Set<string>([mainSource]);
  const result: { source: string; applyUrl: string }[] = [];
  for (const alt of alternatives ?? []) {
    if (seen.has(alt.source)) continue;
    seen.add(alt.source);
    result.push(alt);
  }
  return result;
}