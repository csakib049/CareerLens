/** The common format every adapter must return (plan.md, Section 8). */
export interface NormalizedJob {
  source: string;
  sourceJobId: string;
  title: string;
  company: string;
  description: string;
  location: string;
  isRemote: boolean;
  jobType: "full-time" | "part-time" | "contract" | "internship" | "other";
  applyUrl: string;
  applyDomain: string;
  postedAt: Date | null;
  dedupeHash: string;
}

export interface FetchResult {
  /** Jobs that passed validation and the tech filter. */
  jobs: NormalizedJob[];
  /** How many raw items the source returned (before validation). */
  fetchedCount: number;
  /** How many raw items we skipped because they were invalid or not tech. */
  skippedCount: number;
  /**
   * The posted date of the OLDEST valid job in the feed (taken BEFORE the tech filter).
   * Feeds list the newest jobs first, so any job posted after this date must be in the feed
   * if it is still open. We use it for safe expiry. null = unknown, so we never expire anything.
   */
  windowStart: Date | null;
}

export interface SourceAdapter {
  name: string;
  /** Safe mode: minimum minutes between two runs after a SUCCESSFUL run. */
  minIntervalMinutes: number;
  /** Safe mode: minimum minutes to wait after a FAILED run (never hammer a source that is erroring). */
  failureCooldownMinutes: number;
  /** Must THROW if the fetch fails. Never return an empty list for a failure. */
  fetchJobs(): Promise<FetchResult>;
}