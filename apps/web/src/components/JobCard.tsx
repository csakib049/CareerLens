import type { Job } from "../lib/api";
import { Link } from "react-router";
import { capitalize, otherSources, timeAgo } from "../lib/format";

// Only show a level badge when we are reasonably sure (plan.md, Section 13).
function showLevelBadge(job: Job): boolean {
  return job.experienceLevel !== "unknown" && job.levelConfidence !== "low";
}

function Badge({ text, color }: { text: string; color: string }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>{text}</span>;
}

export default function JobCard({ job }: { job: Job }) {
  const others = otherSources(job.source, job.alternativeSources);
  const levelColor =
    job.experienceLevel === "senior" || job.experienceLevel === "mid"
      ? "bg-slate-100 text-slate-700"
      : "bg-emerald-100 text-emerald-800";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug">
            <Link to={`/jobs/${job.id}`} className="hover:text-indigo-700">
              {job.title}
            </Link>
          </h3>
          <p className="text-slate-600">
            {job.company}
            {job.location ? ` · ${job.location}` : ""}
          </p>
        </div>
        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Apply
        </a>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {showLevelBadge(job) && <Badge text={capitalize(job.experienceLevel)} color={levelColor} />}
        {job.isRemote && <Badge text="Remote" color="bg-sky-100 text-sky-800" />}
        {job.isRemote && job.remoteScope === "worldwide" && (
          <Badge text="Worldwide" color="bg-violet-100 text-violet-800" />
        )}
        {job.isRemote && job.remoteScope === "region-limited" && (
          <Badge text="Region limited" color="bg-amber-100 text-amber-800" />
        )}
        <Badge text={capitalize(job.jobType)} color="bg-slate-100 text-slate-700" />
      </div>

      {job.isRemote && job.remoteScope === "unknown" && (
        <p className="mt-2 text-sm text-amber-700">Check location eligibility before applying.</p>
      )}

      {job.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 3).map((skill) => (
            <span key={skill} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
              {skill}
            </span>
          ))}
        </div>
      )}

      <p className="mt-3 text-sm text-slate-500">
        {timeAgo(job.postedAt)} · via {capitalize(job.source)}
        {others.length > 0 && ` · also on ${others.map((o) => capitalize(o.source)).join(", ")}`}
      </p>
    </article>
  );
}