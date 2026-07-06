import { Link, NavLink, Outlet, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ArrowLeft, ArrowRight, Sparkles, Upload as UploadIcon } from "lucide-react";

import LandingPage from "./pages/LandingPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Upload from "./pages/Upload.jsx";
import Document from "./pages/Document.jsx";

const navLinkClasses = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive
      ? "bg-white/10 text-white border border-white/10"
      : "text-slate-400 hover:bg-white/5 hover:text-white"
  }`;

function AppLayout() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#0a0a0f] text-slate-200">
      {/* Ambient gradient backdrop — subtle, ties the app to the landing aesthetic */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-32 left-1/3 h-[500px] w-[500px] rounded-full bg-purple-600/10 blur-3xl" />
        <div className="absolute top-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-blue-600/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-[400px] w-[400px] rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0a0a0f]/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-semibold text-white"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            DocIntel
          </Link>

          <nav className="flex items-center gap-1">
            <NavLink to="/dashboard" end className={navLinkClasses}>
              Dashboard
            </NavLink>
            <NavLink to="/upload" className={navLinkClasses}>
              <UploadIcon className="h-4 w-4" />
              Upload
            </NavLink>
            <Link
              to="/"
              className="ml-2 inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-slate-500 transition hover:text-slate-300"
              title="Back to landing page"
            >
              <ArrowLeft className="h-3 w-3" />
              Landing
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/document/:id" element={<Document />} />
        </Route>
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(15, 15, 25, 0.92)",
            color: "#e2e8f0",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.4)",
          },
          success: { iconTheme: { primary: "#a78bfa", secondary: "#0a0a0f" } },
          error: { iconTheme: { primary: "#f87171", secondary: "#0a0a0f" } },
        }}
      />
    </>
  );
}
