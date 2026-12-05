import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { fetchJob } from "../lib/api";
import { capitalize, otherSources, timeAgo } from "../lib/format";

function Badge({ text, color }: { text: string; color: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>{text}</span>;
}

export default function JobDetails() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: job, isLoading, isError, error } = useQuery({
    queryKey: ["job", id],
    queryFn: () => fetchJob(id),
  });

  // "default" means the person opened this page directly (no earlier page on our site).
  function goBack() {
    if (location.key !== "default") navigate(-1);
    else navigate("/search");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      <button
        onClick={goBack}
        className="-ml-2 mb-4 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 hover:underline"
      >
        ← Back to results
      </button>

      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-slate-200" />}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
          {error.message}{" "}
          <Link to="/search" className="font-medium underline">
            Search other jobs
          </Link>
        </div>
      )}

      {job && (
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h1 className="text-xl font-bold leading-snug sm:text-2xl">{job.title}</h1>
          <p className="mt-1 text-lg text-slate-600">
            {job.company}
            {job.location ? ` · ${job.location}` : ""}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {job.experienceLevel !== "unknown" && job.levelConfidence !== "low" && (
              <Badge
                text={capitalize(job.experienceLevel)}
                color={
                  job.experienceLevel === "senior" || job.experienceLevel === "mid"
                    ? "bg-slate-100 text-slate-700"
                    : "bg-emerald-100 text-emerald-800"
                }
              />
            )}
            {job.isRemote && <Badge text="Remote" color="bg-sky-100 text-sky-800" />}
            {job.isRemote && job.remoteScope === "worldwide" && (
              <Badge text="Worldwide" color="bg-violet-100 text-violet-800" />
            )}
            {job.isRemote && job.remoteScope === "region-limited" && (
              <Badge text="Region limited" color="bg-amber-100 text-amber-800" />
            )}
            <Badge text={capitalize(job.jobType)} color="bg-slate-100 text-slate-700" />
          </div>

          {job.isRemote && job.remoteScope !== "worldwide" && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              {job.remoteScope === "region-limited"
                ? "This job seems limited to certain countries or regions. Check the original posting to see if you are eligible."
                : "We could not tell who can apply to this remote job. Check the original posting before you apply."}
            </p>
          )}

          {job.skills.length > 0 && (
            <div className="mt-4">
              <h2 className="mb-1.5 text-sm font-semibold">Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((s) => (
                  <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 sm:min-h-0 sm:w-auto"
            >
              Apply on {capitalize(job.source)}
            </a>
            <span className="text-sm text-slate-500">
              Posted {timeAgo(job.postedAt)} · via {capitalize(job.source)}
            </span>
          </div>

          <h2 className="mt-8 text-lg font-semibold">Job description</h2>
          {/* Plain text only. whitespace-pre-line keeps the line breaks. React escapes the text, so it is safe. */}
          <div className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">
            {job.description || "No description available. Open the original posting for details."}
          </div>

          {otherSources(job.source, job.alternativeSources).length > 0 && (
            <p className="mt-6 text-sm text-slate-600">
              Also listed on:{" "}
              {otherSources(job.source, job.alternativeSources).map((o, i) => (
                <span key={o.source}>
                  {i > 0 && ", "}
                  <a
                    href={o.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-indigo-700 hover:underline"
                  >
                    {capitalize(o.source)}
                  </a>
                </span>
              ))}
            </p>
          )}

          <p className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-500">
            CareerLens collects listings from other websites. Always check the original posting and your
            eligibility before applying.
          </p>
        </article>
      )}
    </div>
  );
}