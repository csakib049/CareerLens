import { createHash } from "node:crypto";

/** Remove HTML tags and fix common entities. Good enough for descriptions. */
export function stripHtml(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

const COMPANY_SUFFIXES = /\b(inc|ltd|llc|gmbh|corp|corporation|co|limited|plc)\b\.?/g;

function clean(text: string): string {
  return text
    .toLowerCase()
    .replace(COMPANY_SUFFIXES, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Check 1 of duplicate detection: exact fingerprint (plan.md, Section 10, Step 7). */
export function makeDedupeHash(company: string, title: string, location: string): string {
  return createHash("sha1")
    .update(`${clean(company)}|${clean(title)}|${clean(location)}`)
    .digest("hex");
}
