import { useEffect, useState } from "react";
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
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 py-1 text-sm text-slate-700">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 shrink-0 accent-indigo-600" />
      {label}
    </label>
  );
}

export default function FilterSidebar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [open, setOpen] = useState(false); // mobile drawer only

  const { data: options } = useQuery({
    queryKey: ["filter-options"],
    queryFn: fetchFilterOptions,
    staleTime: 5 * 60_000,
  });

  // Lock the page behind the mobile drawer and close it with Escape.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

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
  const remote = searchParams.get("remote") === "true";
  const worldwide = searchParams.get("worldwide") === "true";
  const activeCount =
    levels.length + types.length + skills.length + (location ? 1 : 0) + (remote ? 1 : 0) + (worldwide ? 1 : 0);
  const hasFilters = activeCount > 0;

  const controls = (
    <>
      <Section title="Sort by">
        <select
          value={searchParams.get("sort") ?? "relevance"}
          onChange={(e) => setValue("sort", e.target.value === "relevance" ? "" : e.target.value)}
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-base sm:min-h-0 sm:text-sm"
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
        <Check label="Remote only" checked={remote} onChange={() => toggleFlag("remote")} />
        <Check label="Open to worldwide only" checked={worldwide} onChange={() => toggleFlag("worldwide")} />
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
          enterKeyHint="search"
          onBlur={(e) => {
            if (e.target.value.trim() !== location) setValue("location", e.target.value.trim());
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-base outline-none focus:border-indigo-500 sm:min-h-0 sm:text-sm"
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
                  type="button"
                  onClick={() => toggleInList("skills", s.value)}
                  className={`inline-flex min-h-9 items-center rounded-full border px-3 py-1 text-xs ${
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
    </>
  );

  return (
    <aside>
      {/* Phone: open the filters in a drawer instead of pushing results down the page. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="mb-4 flex min-h-11 w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm md:hidden"
      >
        <span>Filters{activeCount > 0 ? ` (${activeCount})` : ""}</span>
        <span className="text-slate-400" aria-hidden="true">
          ⌄
        </span>
      </button>

      {/* Desktop sidebar (unchanged placement) */}
      <div className="hidden rounded-xl border border-slate-200 bg-white px-4 md:block">
        {controls}
        {hasFilters && (
          <div className="py-3">
            <button onClick={clearAll} className="text-sm font-medium text-indigo-700 hover:underline">
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Phone: full-height drawer with a backdrop and sticky actions. */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search filters"
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="text-base font-semibold text-slate-900">Filters</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                autoFocus
                aria-label="Close filters"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <span aria-hidden="true" className="text-xl leading-none">
                  ×
                </span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4">{controls}</div>

            <div className="flex gap-3 border-t border-slate-200 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={clearAll}
                disabled={!hasFilters}
                className="min-h-11 flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-11 flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
