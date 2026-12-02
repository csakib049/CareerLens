// Types match what our backend returns (apps/api/src/services/searchJobs.ts).
export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  isRemote: boolean;
  remoteScope: "worldwide" | "region-limited" | "unknown";
  experienceLevel: "intern" | "entry" | "junior" | "mid" | "senior" | "unknown";
  levelConfidence: "high" | "medium" | "low";
  jobType: string;
  skills: string[];
  applyUrl: string;
  source: string;
  alternativeSources: { source: string; applyUrl: string }[];
  postedAt: string | null;
  score: number;
}

// One job with ALL its fields (GET /api/jobs/:id)
export interface JobDetail extends Omit<Job, "score"> {
  description: string;
  applyDomain: string;
}

export interface SearchResponse {
  data: Job[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface FilterOption {
  value: string;
  count: number;
}

export interface FilterOptions {
  levels: FilterOption[];
  jobTypes: FilterOption[];
  skills: FilterOption[];
}

export async function fetchJobs(params: URLSearchParams): Promise<SearchResponse> {
  const res = await fetch(`/api/jobs?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`The server answered with an error (${res.status})`);
  }
  return res.json();
}

export async function fetchJob(id: string): Promise<JobDetail> {
  const res = await fetch(`/api/jobs/${encodeURIComponent(id)}`);
  if (res.status === 404) throw new Error("This job was not found. It may have been removed.");
  if (!res.ok) throw new Error(`The server answered with an error (${res.status})`);
  const body = (await res.json()) as { data: JobDetail };
  return body.data;
}

export async function fetchFilterOptions(): Promise<FilterOptions> {
  const res = await fetch("/api/filters");
  if (!res.ok) throw new Error(`The server answered with an error (${res.status})`);
  return res.json();
}