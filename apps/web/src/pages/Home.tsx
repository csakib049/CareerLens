import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import JobCard from "../components/JobCard";
import SearchBar from "../components/SearchBar";
import { fetchJobs } from "../lib/api";

const quickLinks = [
  { label: "Internships", href: "/search?level=intern" },
  { label: "Junior & entry level", href: "/search?level=junior%2Centry" },
  { label: "Remote", href: "/search?remote=true" },
];

const categories = [
  { title: "Frontend", query: "frontend", icon: "⌘" },
  { title: "Backend", query: "backend", icon: "{}" },
  { title: "Full stack", query: "full stack", icon: "▤" },
  { title: "AI & machine learning", query: "AI machine learning", icon: "✳" },
  { title: "DevOps", query: "DevOps", icon: "⌁" },
  { title: "Software engineering", query: "software engineer", icon: "</>" },
];

const benefits = [
  { title: "Opportunities for your next step", body: "Find internships and early-career roles gathered in one place." },
  { title: "Search that gets specific", body: "Look for the skills, job titles, and companies that fit your goals." },
  { title: "Remote roles, with context", body: "Spot remote opportunities and check their location eligibility." },
];

function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return <div className="mb-6"><p className="text-sm font-semibold uppercase tracking-[0.12em] text-indigo-600">{eyebrow}</p><h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h2><p className="mt-2 max-w-2xl text-slate-600">{text}</p></div>;
}

export default function Home() {
  const latest = useQuery({
    queryKey: ["jobs", "home", "latest"],
    queryFn: () => fetchJobs(new URLSearchParams({ sort: "newest", limit: "6" })),
  });

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-32 h-96 w-96 rounded-full bg-violet-200/40 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-[28%] h-80 w-80 rounded-full bg-sky-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_0.78fr] lg:gap-12 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/90 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-indigo-700 shadow-sm"><span className="h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-indigo-100" /> Built for your first steps</p>
            <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem]">Find Your <span className="text-indigo-700">Next Opportunity.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">Discover jobs and internships for students, fresh graduates, and junior developers — all in one place.</p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-600"><span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-indigo-600">✓</span> Internships</span><span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-indigo-600">✓</span> Entry-level roles</span><span className="inline-flex items-center gap-2"><span aria-hidden="true" className="text-indigo-600">✓</span> Remote options</span></div>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-white p-4 shadow-[0_24px_70px_-32px_rgba(79,70,229,0.4)] sm:p-6">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" />
            <div className="mb-4 flex items-center gap-3"><span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><svg viewBox="0 0 24 24" fill="none" className="h-5 w-5"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8"/><path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg></span><div><p className="text-sm font-semibold text-slate-900">Search opportunities</p><p className="text-xs text-slate-500">Find a role that fits your next step</p></div></div>
            <SearchBar />
            <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Quick searches</p>
            <div className="mt-2 flex flex-wrap gap-2">{quickLinks.map((item) => <Link key={item.label} to={item.href} className="rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700">{item.label}</Link>)}</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16" aria-labelledby="latest-heading">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold uppercase tracking-[0.12em] text-indigo-600">Freshly listed</p><h2 id="latest-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Latest Opportunities</h2><p className="mt-2 text-slate-600">Recently posted roles from across our job sources.</p></div>
          <Link to="/search?sort=newest" className="inline-flex min-h-11 items-center font-semibold text-indigo-700 hover:text-indigo-900">View all jobs <span aria-hidden="true" className="ml-2">→</span></Link>
        </div>
        {latest.isPending ? <div className="grid gap-3" aria-label="Loading latest opportunities" aria-live="polite">{Array.from({ length: 3 }, (_, i) => <div key={i} className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"><div className="h-5 w-2/3 rounded bg-slate-200"/><div className="mt-3 h-4 w-1/3 rounded bg-slate-100"/><div className="mt-5 h-4 w-1/2 rounded bg-slate-100"/></div>)}</div>
          : latest.isError ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5"><p className="font-semibold text-slate-900">We couldn’t load opportunities right now.</p><p className="mt-1 text-sm text-slate-600">Please check your connection and try again.</p><button type="button" onClick={() => void latest.refetch()} className="mt-4 min-h-11 rounded-lg bg-indigo-600 px-4 font-semibold text-white hover:bg-indigo-700">Try again</button></div>
          : latest.data.data.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center"><h3 className="font-semibold text-slate-900">No opportunities found yet</h3><p className="mt-1 text-sm text-slate-600">Check back soon or browse all jobs.</p><Link to="/search" className="mt-4 inline-flex min-h-11 items-center font-semibold text-indigo-700">Browse jobs →</Link></div>
          : <div className="grid gap-3">{latest.data.data.map((job) => <JobCard key={job.id} job={job} />)}</div>}
      </section>

      <section className="border-y border-slate-100 bg-violet-50/50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14"><SectionTitle eyebrow="Explore by interest" title="Find your kind of work" text="Start with a field you’re curious about, then refine your search."/><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{categories.map((category) => <Link key={category.title} to={`/search?q=${encodeURIComponent(category.query)}`} className="group flex min-h-28 flex-col justify-between rounded-xl border border-violet-100 bg-white p-4 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 font-semibold text-indigo-700" aria-hidden="true">{category.icon}</span><span className="mt-3 text-sm font-semibold leading-snug text-slate-800 group-hover:text-indigo-700">{category.title}</span></Link>)}</div></div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16"><SectionTitle eyebrow="Made for the beginning" title="A simpler way to find your next step" text="Spend less time jumping between listings and more time finding roles that fit."/><div className="grid gap-4 md:grid-cols-3">{benefits.map((benefit, i) => <article key={benefit.title} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">0{i + 1}</span><h3 className="mt-4 font-semibold text-slate-900">{benefit.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{benefit.body}</p></article>)}</div></section>

      <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between"><div><Link to="/" aria-label="CareerLens home"><img src="/careerlens-logo.svg" alt="CareerLens" className="h-8 w-auto" /></Link><p className="mt-2 max-w-sm text-sm text-slate-600">Tech jobs and internships for your next step.</p></div><nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-600"><Link className="hover:text-indigo-700" to="/search">Jobs</Link><Link className="hover:text-indigo-700" to="/search?level=intern">Internships</Link><a className="hover:text-indigo-700" href="https://github.com/csakib049/CareerLens" target="_blank" rel="noreferrer">GitHub</a></nav><p className="text-sm text-slate-500">© {new Date().getFullYear()} CareerLens</p></div><div className="border-t border-slate-100 px-4 py-3 text-center text-xs text-slate-500"><span>Made with </span><span className="text-rose-500" aria-label="love">♡</span><span> by </span><span className="font-medium text-pink-600">Sakib</span></div></footer>
    </>
  );
}
