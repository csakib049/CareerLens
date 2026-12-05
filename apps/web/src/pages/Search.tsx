import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import FilterSidebar from "../components/FilterSidebar";
import JobCard from "../components/JobCard";
import SearchBar from "../components/SearchBar";
import { fetchJobs } from "../lib/api";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  // The URL is the single source of truth: same URL = same results (shareable links).
  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["jobs", searchParams.toString()],
    queryFn: () => fetchJobs(searchParams),
    placeholderData: keepPreviousData,
  });

  function goToPage(newPage: number) {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(newPage));
    setSearchParams(next);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      {/* key= resets the input when the URL's q changes */}
      <SearchBar key={q} initialValue={q} />

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 md:grid-cols-[16rem_1fr]">
        <FilterSidebar />

        <div>
          {isLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-32 animate-pulse rounded-xl bg-slate-200" />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
              Something went wrong: {error.message}. Is the API running on port 3000?
            </div>
          )}

          {data && (
            <>
              <p className="mb-4 text-sm text-slate-600" aria-live="polite">
                {data.pagination.total} {data.pagination.total === 1 ? "job" : "jobs"} found
                {isFetching ? " · updating…" : ""}
              </p>

              {data.data.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  No jobs match your search. Try fewer filters or different words.
                </div>
              ) : (
                <div className="space-y-4">
                  {data.data.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              )}

              {data.pagination.totalPages > 1 && (
                <div className="mt-6 sm:mt-8">
                  <p className="mb-2 text-center text-sm text-slate-600 sm:hidden">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() => goToPage(page - 1)}
                      className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 disabled:opacity-40 sm:min-h-0 sm:flex-none"
                    >
                      Previous
                    </button>
                    <span className="hidden text-sm text-slate-600 sm:block">
                      Page {data.pagination.page} of {data.pagination.totalPages}
                    </span>
                    <button
                      disabled={page >= data.pagination.totalPages}
                      onClick={() => goToPage(page + 1)}
                      className="min-h-11 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 disabled:opacity-40 sm:min-h-0 sm:flex-none"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}