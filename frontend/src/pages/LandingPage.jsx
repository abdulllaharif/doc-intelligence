import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  ChevronRight,
  Cpu,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files,
  Github,
  Layers,
  MessageCircle,
  Sparkles,
  StickyNote,
  Upload as UploadIcon,
  Zap,
} from "lucide-react";

import Upload from "./Upload.jsx";

/* ---------- Reveal-on-scroll helper ---------- */

function Reveal({ children, className = "", delay = 0, as: Tag = "div" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("visible");
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

/* ---------- Navbar ---------- */

function NavBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#0a0a0f]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <a href="#top" className="flex items-center gap-2 font-semibold text-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          DocIntel
        </a>

        <nav className="hidden items-center gap-1 text-sm md:flex">
          <a href="#features" className="px-3 py-2 text-slate-300 transition hover:text-white">
            Features
          </a>
          <a href="#how" className="px-3 py-2 text-slate-300 transition hover:text-white">
            How it Works
          </a>
          <a href="#demo" className="px-3 py-2 text-slate-300 transition hover:text-white">
            Try it
          </a>
        </nav>

        <Link
          to="/dashboard"
          className="group relative rounded-xl bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 p-[1.5px] transition hover:shadow-lg hover:shadow-purple-500/30"
        >
          <span className="flex items-center gap-1.5 rounded-[10px] bg-[#0a0a0f] px-4 py-2 text-sm font-medium text-white">
            Launch App
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */

// Doc icons floating around the brain — positioned in percentages
const FLOATING_DOCS = [
  { Icon: FileText, top: "16%", left: "6%", delay: "0s", tint: "text-purple-300" },
  { Icon: FileSpreadsheet, top: "12%", right: "8%", delay: "0.6s", tint: "text-cyan-300" },
  { Icon: FileImage, bottom: "22%", left: "8%", delay: "1.1s", tint: "text-blue-300" },
  { Icon: FileCode, bottom: "16%", right: "6%", delay: "1.7s", tint: "text-fuchsia-300" },
  { Icon: Files, top: "44%", left: "2%", delay: "0.9s", tint: "text-cyan-300" },
  { Icon: Layers, top: "48%", right: "3%", delay: "1.4s", tint: "text-blue-300" },
];

// Approximate coords (in viewBox 0-100) for the SVG lines from each doc to the brain
const LINE_ENDPOINTS = [
  [6, 16],
  [92, 12],
  [8, 78],
  [94, 84],
  [2, 44],
  [97, 48],
];
const BRAIN_CENTER = [50, 38];

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-6 pt-32 pb-28">
      {/* Atmospheric gradient blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute left-1/4 top-1/3 h-[400px] w-[400px] rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-[400px] w-[400px] rounded-full bg-cyan-500/15 blur-3xl" />
      </div>

      {/* Connecting "particle" lines */}
      <svg
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lp-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        {LINE_ENDPOINTS.map(([x, y], i) => (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={BRAIN_CENTER[0]}
            y2={BRAIN_CENTER[1]}
            stroke="url(#lp-line)"
            strokeWidth="0.15"
            strokeDasharray="0.6 1.2"
            className="dash-flow"
            style={{ animationDelay: `${i * 0.35}s` }}
          />
        ))}
      </svg>

      {/* Floating document icons (hidden on small screens to keep things uncluttered) */}
      {FLOATING_DOCS.map(({ Icon, tint, delay, ...pos }, i) => (
        <div
          key={i}
          className={`absolute hidden h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 backdrop-blur-md md:flex float-y ${tint}`}
          style={{ ...pos, animationDelay: delay }}
        >
          <Icon className="h-5 w-5" />
        </div>
      ))}

      {/* Hero content */}
      <div className="relative mx-auto max-w-4xl text-center">
        <Reveal>
          <div className="mb-6 inline-flex items-center justify-center">
            <div className="relative h-16 w-16 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 p-[1.5px] glow-pulse">
              <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#0a0a0f]">
                <Brain className="h-7 w-7 text-white" />
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            AI-powered document intelligence
          </div>
        </Reveal>

        <Reveal delay={140} as="h1">
          <span className="block text-5xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl">
            Turn Any Document Into{" "}
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Intelligence
            </span>
          </span>
        </Reveal>

        <Reveal delay={240} as="p">
          <span className="mx-auto mt-6 block max-w-2xl text-lg leading-relaxed text-slate-400">
            Upload PDFs, Word docs, spreadsheets, or images. Get AI summaries, extracted fields,
            and natural-language answers — all in one searchable dashboard.
          </span>
        </Reveal>

        <Reveal delay={360}>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#demo"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-600/30 transition-all hover:scale-[1.02] hover:shadow-purple-500/50"
            >
              Try it Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#how"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/10"
            >
              See How it Works
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Stats strip ---------- */

const STATS = [
  { value: "5", label: "File Types Supported", sub: "PDF · Word · Excel · PNG · JPG" },
  { value: "3", label: "AI Features", sub: "Summary · Extraction · Q&A" },
  { value: "⚡", label: "Instant Processing", sub: "Background pipeline · live status" },
];

function Stats() {
  return (
    <section className="relative z-10 -mt-8 px-6">
      <Reveal className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 gap-6 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl md:grid-cols-3 md:divide-x md:divide-white/10 md:p-8">
          {STATS.map((s, i) => (
            <div key={i} className="text-center md:px-6">
              <div className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-300 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
                {s.value}
              </div>
              <div className="mt-1 text-sm font-medium text-slate-200">{s.label}</div>
              <div className="mt-0.5 text-xs text-slate-500">{s.sub}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- How it Works ---------- */

const STEPS = [
  {
    Icon: UploadIcon,
    title: "Upload Document",
    desc: "Drag & drop any PDF, Word doc, spreadsheet, or image. We handle the parsing.",
  },
  {
    Icon: Cpu,
    title: "AI Processes",
    desc: "Gemini reads the document, extracts key fields, and writes a clean summary.",
  },
  {
    Icon: Sparkles,
    title: "Get Insights",
    desc: "Browse the dashboard, ask questions, and capture notes — everything searchable.",
  },
];

function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 px-6 py-28">
      <Reveal className="mx-auto max-w-6xl text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-purple-400">
          How it Works
        </p>
        <h2 className="mt-2 text-3xl font-bold text-white md:text-4xl">
          From file to insight in three steps
        </h2>
      </Reveal>

      <div className="relative mx-auto mt-16 max-w-6xl">
        {/* Animated dashed connector (desktop only) */}
        <div className="pointer-events-none absolute left-0 right-0 top-10 hidden md:block">
          <svg
            className="mx-auto h-1 w-[66%]"
            viewBox="0 0 100 1"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="lp-step-line" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1="0.5"
              x2="100"
              y2="0.5"
              stroke="url(#lp-step-line)"
              strokeWidth="0.4"
              strokeDasharray="2 2"
              className="dash-flow"
            />
          </svg>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-4">
          {STEPS.map(({ Icon, title, desc }, i) => (
            <Reveal key={i} delay={i * 150} className="relative text-center">
              <div className="relative z-10 mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-[#0a0a0f] p-[1.5px]">
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 via-blue-500/20 to-cyan-400/20">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 shadow-lg shadow-purple-500/30">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
              <div className="mb-1 text-xs font-medium uppercase tracking-wider text-purple-400">
                Step {i + 1}
              </div>
              <h3 className="text-xl font-semibold text-white">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-400">
                {desc}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Features ---------- */

const FEATURES = [
  {
    Icon: FileText,
    title: "AI Summary",
    desc: "Get a 3–5 sentence executive summary in seconds. Regenerate any time the document changes.",
    color: "from-purple-500 to-blue-500",
  },
  {
    Icon: Zap,
    title: "Key Field Extraction",
    desc: "Dates, amounts, names, reference numbers — pulled into a clean structured table with confidence scores.",
    color: "from-blue-500 to-cyan-400",
  },
  {
    Icon: MessageCircle,
    title: "Ask Questions",
    desc: "Chat with any document. Get grounded answers based only on the file's actual content.",
    color: "from-cyan-400 to-emerald-400",
  },
  {
    Icon: StickyNote,
    title: "Smart Notes",
    desc: "Capture annotations alongside each document. Edit, delete, and search through them later.",
    color: "from-fuchsia-500 to-purple-500",
  },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-24 px-6 py-28">
      <Reveal className="mx-auto max-w-6xl text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-purple-400">Features</p>
        <h2 className="mt-2 text-3xl font-bold text-white md:text-4xl">
          Everything you need to understand documents
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-slate-400">
          Four AI capabilities, one polished workflow.
        </p>
      </Reveal>

      <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-5 md:grid-cols-2">
        {FEATURES.map(({ Icon, title, desc, color }, i) => (
          <Reveal key={i} delay={i * 100}>
            <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-white/20">
              {/* Hover glow */}
              <div
                className={`pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r ${color} opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25`}
              />
              <div className="relative">
                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${color}`}
                >
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Demo ---------- */

const SAMPLE_DOCS = [
  {
    name: "Invoice_2025_Q1.pdf",
    type: "PDF",
    when: "just now",
    status: "done",
    Icon: FileText,
    tint: "from-red-500/20 to-red-600/20",
    iconTint: "text-red-300",
  },
  {
    name: "Quarterly_Report.docx",
    type: "Word",
    when: "2 min ago",
    status: "done",
    Icon: FileText,
    tint: "from-blue-500/20 to-blue-600/20",
    iconTint: "text-blue-300",
  },
  {
    name: "Financials.xlsx",
    type: "Excel",
    when: "5 min ago",
    status: "processing",
    Icon: FileSpreadsheet,
    tint: "from-emerald-500/20 to-emerald-600/20",
    iconTint: "text-emerald-300",
  },
];

function DashboardPreview() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">Your dashboard</h3>
          <p className="text-xs text-slate-500">A preview of what you'll see after upload</p>
        </div>
        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-300">
          live
        </span>
      </div>

      <div className="space-y-2.5">
        {SAMPLE_DOCS.map(({ Icon, iconTint, tint, name, type, when, status }, i) => (
          <div
            key={i}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:bg-white/[0.06]"
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${tint}`}
              >
                <Icon className={`h-5 w-5 ${iconTint}`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-white">{name}</div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {type} · {when}
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  status === "done"
                    ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                    : "border border-blue-500/20 bg-blue-500/10 text-blue-300"
                }`}
              >
                {status}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-sm font-medium text-purple-400 transition hover:text-purple-300"
        >
          Open the full dashboard
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

function Demo() {
  return (
    <section id="demo" className="scroll-mt-24 px-6 py-28">
      <Reveal className="mx-auto max-w-6xl text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-purple-400">Live Demo</p>
        <h2 className="mt-2 text-3xl font-bold text-white md:text-4xl">See it in Action</h2>
        <p className="mx-auto mt-4 max-w-2xl text-slate-400">
          Drop a real file below. It uploads, parses, and processes — same as the real app.
        </p>
      </Reveal>

      <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-2">
        <Reveal>
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/10 via-blue-500/5 to-cyan-400/10 p-6 shadow-2xl shadow-purple-500/10 backdrop-blur-xl">
            <Upload />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <DashboardPreview />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Tech Stack ---------- */

const TECH = [
  "Python",
  "FastAPI",
  "SQLite",
  "Google Gemini AI",
  "React",
  "Tailwind CSS",
];

function TechStack() {
  return (
    <section className="px-6 py-20">
      <Reveal className="mx-auto max-w-5xl text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-purple-400">Built with</p>
        <h2 className="mt-2 text-2xl font-bold text-white md:text-3xl">
          A modern, production-grade stack
        </h2>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 md:gap-3">
          {TECH.map((name, i) => (
            <div
              key={i}
              className="group rounded-full bg-gradient-to-r from-white/10 to-white/5 p-[1px] transition hover:from-purple-500/50 hover:via-blue-500/50 hover:to-cyan-400/50"
            >
              <span className="block rounded-full bg-[#0a0a0f]/90 px-4 py-1.5 text-sm font-medium text-slate-200 transition group-hover:text-white">
                {name}
              </span>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  return (
    <footer className="mt-8 border-t border-white/5 px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400">
            <Sparkles className="h-3 w-3 text-white" />
          </div>
          Built by Your Name · CSE Student · 2025
        </div>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <Github className="h-4 w-4" />
          View on GitHub
        </a>
      </div>
    </footer>
  );
}

/* ---------- Page ---------- */

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0a0a0f] text-slate-100">
      <NavBar />
      <Hero />
      <Stats />
      <HowItWorks />
      <Features />
      <Demo />
      <TechStack />
      <Footer />
    </div>
  );
}
