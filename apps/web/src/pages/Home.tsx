import { Link } from "react-router";
import SearchBar from "../components/SearchBar";

const QUICK_LINKS = [
  { label: "Internships", to: "/search?level=intern" },
  { label: "Junior & entry level", to: "/search?level=junior,entry" },
  { label: "Remote, open worldwide", to: "/search?worldwide=true" },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-4xl font-bold tracking-tight">See opportunities.</h1>
      <p className="mt-3 text-lg text-slate-600">
        Tech jobs and internships for students and junior developers, in one place.
      </p>

      <div className="mt-8">
        <SearchBar />
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="rounded-full border border-slate-300 bg-white px-4 py-1.5 text-sm text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}