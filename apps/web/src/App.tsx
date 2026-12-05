import { Link, Route, Routes, useLocation } from "react-router";
import Home from "./pages/Home";
import JobDetails from "./pages/JobDetails";
import Search from "./pages/Search";

export default function App() {
  const { pathname, search } = useLocation();
  const onSearch = pathname === "/search";
  const homeActive = pathname === "/";
  const levels = (new URLSearchParams(search).get("level") ?? "").split(",");
  const internshipsActive = onSearch && levels.includes("intern");
  const jobsActive = (onSearch || pathname.startsWith("/jobs/")) && !internshipsActive;

  const navLink = (active: boolean) =>
    `inline-flex min-h-9 items-center rounded-full px-3 text-sm font-medium transition-colors ${
      active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          <Link to="/" aria-label="CareerLens home" className="shrink-0 rounded focus-visible:outline-2 focus-visible:outline-indigo-600">
            <img src="/careerlens-icon.svg" alt="" className="h-8 w-8 sm:hidden" />
            <img src="/careerlens-logo.svg" alt="CareerLens" className="hidden h-8 w-auto sm:block" />
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-0.5 sm:gap-1">
            <Link to="/" className={navLink(homeActive)} aria-current={homeActive ? "page" : undefined}>
              Home
            </Link>
            <Link
              to="/search"
              className={navLink(jobsActive)}
              aria-current={jobsActive ? "page" : undefined}
            >
              Jobs
            </Link>
            <Link
              to="/search?level=intern"
              className={navLink(internshipsActive)}
              aria-current={internshipsActive ? "page" : undefined}
            >
              Internships
            </Link>
            <a href="https://github.com/csakib049/CareerLens" target="_blank" rel="noreferrer" aria-label="CareerLens on GitHub" className="inline-flex min-h-9 items-center rounded-full px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-3">
              <span className="sm:hidden" aria-hidden="true">GH</span><span className="hidden sm:inline">GitHub</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="min-h-[calc(100dvh-3.25rem)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="*" element={<p className="p-8 text-center">Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
