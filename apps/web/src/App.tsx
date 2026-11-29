import { Link, Route, Routes } from "react-router";
import Home from "./pages/Home";
import JobDetails from "./pages/JobDetails";
import Search from "./pages/Search";

export default function App() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-3">
          <Link to="/" className="text-xl font-bold text-indigo-700">
            CareerLens
          </Link>
        </div>
      </header>

      <main>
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