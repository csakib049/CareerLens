import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

interface Props {
  initialValue?: string;
}

export default function SearchBar({ initialValue = "" }: Props) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();
  const location = useLocation();

  function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    const q = value.trim();

    // On the results page, keep the current filters and only change the text query.
    if (location.pathname === "/search") {
      const next = new URLSearchParams(location.search);
      if (q) next.set("q", q);
      else next.delete("q");
      next.delete("page");
      navigate({ pathname: "/search", search: next.toString() });
      return;
    }

    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="flex w-full flex-col gap-2 sm:flex-row">
      <div className="relative min-w-0 flex-1">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Search jobs"
          placeholder="Search jobs, skills, or companies (e.g. React Intern)"
          className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-11 pr-11 text-base shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        {value && (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <span aria-hidden="true">✕</span>
          </button>
        )}
      </div>

      <button
        type="submit"
        className="inline-flex min-h-12 items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white transition-colors hover:bg-indigo-700 sm:min-h-0"
      >
        Search
      </button>
    </form>
  );
}
