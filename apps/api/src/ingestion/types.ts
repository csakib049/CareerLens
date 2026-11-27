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
  /** Jobs that passed validation. */
  jobs: NormalizedJob[];
  /** How many raw items the source returned (before validation). */
  fetchedCount: number;
  /** How many raw items we skipped because they were invalid. */
  skippedCount: number;
}

export interface SourceAdapter {
  name: string;
  /** Must THROW if the fetch fails. Never return an empty list for a failure. */
  fetchJobs(): Promise<FetchResult>;
}


export interface SourceAdapter {
  name: string;
  /** Safe mode: minimum minutes between two runs after a SUCCESSFUL run. */
  minIntervalMinutes: number;
  /** Safe mode: minimum minutes to wait after a FAILED run. */
  failureCooldownMinutes: number;
  /** Must THROW if the fetch fails. */
  fetchJobs(): Promise<FetchResult>;
}