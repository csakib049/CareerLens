import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { fetchFilterOptions } from "../lib/api";

const LEVELS = [
  { value: "intern", label: "Intern" },
  { value: "entry", label: "Entry level" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "Mid-level" },
  { value: "senior", label: "Senior" },
];

const JOB_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

const SORTS = [
  { value: "relevance", label: "Best match (junior first)" },
  { value: "newest", label: "Newest first" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-slate-200 py-4 last:border-b-0">
      <h3 className="mb-2 text-sm font-semibold text-slate-900">{title}</h3>
      {children}
    </div>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 py-0.5 text-sm text-slate-700">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-indigo-600" />
      {label}
    </label>
  );
}

export default function FilterSidebar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState(false); // only matters on phones

  const { data: options } = useQuery({
    queryKey: ["filter-options"],
    queryFn: fetchFilterOptions,
    staleTime: 5 * 60_000,
  });

  // ---- helpers: every change updates the URL, and goes back to page 1 ----
  function update(change: (p: URLSearchParams) => void) {
    const next = new URLSearchParams(searchParams);
    change(next);
    next.delete("page");
    setSearchParams(next);
  }

  function getList(name: string): string[] {
    return (searchParams.get(name) ?? "").split(",").filter(Boolean);
  }

  function toggleInList(name: string, value: string) {
    update((p) => {
      const list = getList(name);
      const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
      if (next.length) p.set(name, next.join(","));
      else p.delete(name);
    });
  }

  function toggleFlag(name: string) {
    update((p) => {
      if (p.get(name) === "true") p.delete(name);
      else p.set(name, "true");
    });
  }

  function setValue(name: string, value: string) {
    update((p) => {
      if (value) p.set(name, value);
      else p.delete(name);
    });
  }

  function clearAll() {
    const q = searchParams.get("q");
    setSearchParams(q ? { q } : {});
  }

  const levels = getList("level");
  const types = getList("type");
  const skills = getList("skills");
  const location = searchParams.get("location") ?? "";
  const hasFilters = ["level", "type", "skills", "location", "remote", "worldwide"].some((k) =>
    searchParams.has(k),
  );

  return (
    <aside>
      {/* Phone only: button that shows/hides the filters */}
      <button
        onClick={() => setOpen(!open)}
        className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium md:hidden"
      >
        {open ? "Hide filters" : "Show filters"}
      </button>

      <div className={`${open ? "block" : "hidden"} rounded-xl border border-slate-200 bg-white px-4 md:block`}>
        <Section title="Sort by">
          <select
            value={searchParams.get("sort") ?? "relevance"}
            onChange={(e) => setValue("sort", e.target.value === "relevance" ? "" : e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Section>

        <Section title="Experience level">
          {LEVELS.map((l) => (
            <Check
              key={l.value}
              label={l.label}
              checked={levels.includes(l.value)}
              onChange={() => toggleInList("level", l.value)}
            />
          ))}
        </Section>

        <Section title="Remote">
          <Check
            label="Remote only"
            checked={searchParams.get("remote") === "true"}
            onChange={() => toggleFlag("remote")}
          />
          <Check
            label="Open to worldwide only"
            checked={searchParams.get("worldwide") === "true"}
            onChange={() => toggleFlag("worldwide")}
          />
        </Section>

        <Section title="Job type">
          {JOB_TYPES.map((t) => (
            <Check
              key={t.value}
              label={t.label}
              checked={types.includes(t.value)}
              onChange={() => toggleInList("type", t.value)}
            />
          ))}
        </Section>

        <Section title="Location">
          {/* key= makes the box refresh if the URL changes (for example "Clear all") */}
          <input
            key={location}
            defaultValue={location}
            placeholder="City or country"
            onBlur={(e) => {
              if (e.target.value.trim() !== location) setValue("location", e.target.value.trim());
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
          />
        </Section>

        {options && options.skills.length > 0 && (
          <Section title="Skills (job needs all selected)">
            <div className="flex flex-wrap gap-1.5">
              {options.skills.slice(0, 15).map((s) => {
                const active = skills.includes(s.value);
                return (
                  <button
                    key={s.value}
                    onClick={() => toggleInList("skills", s.value)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400"
                    }`}
                  >
                    {s.value}
                  </button>
                );
              })}
            </div>
          </Section>
        )}

        {hasFilters && (
          <div className="py-3">
            <button onClick={clearAll} className="text-sm font-medium text-indigo-700 hover:underline">
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}