import { Link } from "react-router-dom";
import { Show } from "@clerk/react";
import { ArrowRight, BarChart3, CheckCircle2, Compass, Map, Radar, Target, TrendingUp, UserRound, XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BrandMark } from "@/components/proofpath/shared";
import { cn } from "@/lib/utils";

const PROBLEMS = [
  "Not sure which skills internships actually require",
  "No clear picture of personal skill gaps",
  "Too many tutorials, no idea what to learn next",
  "Little practical experience to show recruiters",
];
const SOLUTIONS = [
  "Role-based skill benchmarks for Frontend Developer Interns",
  "Personal skill gap analysis from your own profile",
  "A structured 4-week roadmap with daily tasks",
  "Practical exercises and progress you can prove",
];
const FEATURES = [
  { icon: UserRound, title: "Skill Profile", text: "Rate yourself across seven core frontend skills and set your daily study time.", tone: "bg-blue-50 text-blue-700" },
  { icon: Radar, title: "Skill Gap Analyzer", text: "See strengths, missing skills and priority areas with clear comparison charts.", tone: "bg-violet-50 text-violet-700" },
  { icon: Map, title: "Learning Roadmap", text: "Follow four focused weeks of daily tasks, objectives and practical exercises.", tone: "bg-teal-50 text-teal-700" },
  { icon: TrendingUp, title: "Progress Tracking", text: "Tick off tasks and watch weekly progress and roadmap completion update.", tone: "bg-amber-50 text-amber-700" },
];
const STEPS = ["Build your profile", "Analyze your skills", "Follow the roadmap", "Prove your progress"];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="absolute inset-x-0 top-0 z-10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5" data-testid="landing-brand">
            <BrandMark />
            <span className="text-[17px] font-bold tracking-tight text-white">ProofPath</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-5">
            <a href="#features" className="hidden text-sm font-medium text-slate-300 hover:text-white sm:inline" data-testid="landing-nav-features">Features</a>
            <a href="#how" className="hidden text-sm font-medium text-slate-300 hover:text-white sm:inline" data-testid="landing-nav-how">How it works</a>
            <Show when="signed-out">
              <Link to="/sign-in" className="text-sm font-medium text-slate-300 hover:text-white" data-testid="landing-header-sign-in">Sign in</Link>
            </Show>
            <Link to="/dashboard" className={cn(buttonVariants({ size: "sm" }), "bg-white text-[#0B192C] hover:bg-slate-100")} data-testid="landing-header-open-app">
              Open app
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B192C] pb-20 pt-32 sm:pt-36">
        <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-10 size-[380px] rounded-full bg-teal-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-slate-800/60 px-3 py-1 text-xs font-semibold text-sky-300" data-testid="hero-pill">
              <Target className="size-3.5" /> Built for Frontend Developer Interns
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[56px]" data-testid="hero-tagline">
              From Learning Skills
              <br />
              to <span className="bg-gradient-to-r from-sky-400 via-violet-400 to-teal-300 bg-clip-text text-transparent">Proving Skills.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg" data-testid="hero-intro">
              ProofPath is an AI-powered career readiness platform for college students and fresh graduates. Discover the skills internships expect, find your gaps, and follow a practical roadmap that turns learning into proof.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/dashboard" className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-[15px]")} data-testid="hero-get-started-button">
                Get Started <ArrowRight className="size-4" />
              </Link>
              <a href="#features" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 border-white/20 bg-transparent px-6 text-[15px] text-white hover:bg-white/10 hover:text-white")} data-testid="hero-explore-features">
                Explore features
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1534665482403-a909d0d97c67?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200"
                alt="Student coding on a laptop"
                className="h-[340px] w-full object-cover sm:h-[400px]"
                data-testid="hero-image"
              />
            </div>
            <div className="absolute -bottom-8 left-4 right-4 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur sm:left-auto sm:right-[-12px] sm:w-72">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Your path</p>
              <ol className="mt-2 space-y-2">
                {STEPS.map((s, i) => (
                  <li key={s} className="flex items-center gap-2.5 text-sm text-slate-800">
                    <span className="flex size-6 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Problem / solution */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8" data-testid="problem-solution-section">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-blue-600">The problem</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Learning is easy to start. Getting internship-ready is not.</h2>
          <p className="mt-3 text-slate-500">Students prepare for technical internships without a clear target. ProofPath replaces guesswork with a personal, structured path.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6" data-testid="problem-card">
            <p className="font-semibold text-slate-900">Without ProofPath</p>
            <ul className="mt-4 space-y-3">
              {PROBLEMS.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-slate-600"><XCircle className="mt-0.5 size-4 shrink-0 text-rose-500" />{p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6" data-testid="solution-card">
            <p className="font-semibold text-slate-900">With ProofPath</p>
            <ul className="mt-4 space-y-3">
              {SOLUTIONS.map((s) => (
                <li key={s} className="flex gap-3 text-sm text-slate-700"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-600" />{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-slate-200 bg-[#F8FAFC] py-24" data-testid="features-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-violet-600">Key features</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Everything you need to become internship-ready</h2>
            </div>
            <p className="max-w-sm text-sm text-slate-500">Four connected tools that take you from self-assessment to proof of skill.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-md" data-testid={`feature-card-${f.title.toLowerCase().replace(/\s+/g, "-")}`}>
                <span className={cn("flex size-10 items-center justify-center rounded-xl", f.tone)}><f.icon className="size-5" /></span>
                <p className="mt-5 font-semibold text-slate-900">{f.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8" data-testid="how-section">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-teal-600">How it works</p>
        <h2 className="mt-2 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">Four steps from learner to proven candidate</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {[
            { icon: UserRound, t: "Profile", d: "Tell us your current level in each skill." },
            { icon: BarChart3, t: "Analyze", d: "Compare yourself with role expectations." },
            { icon: Compass, t: "Learn", d: "Work through daily tasks and exercises." },
            { icon: TrendingUp, t: "Prove", d: "Track completed work and growth." },
          ].map((s, i) => (
            <div key={s.t} className="border-t-2 border-slate-900 pt-5">
              <p className="font-mono text-xs text-slate-400">0{i + 1}</p>
              <s.icon className="mt-3 size-5 text-blue-600" />
              <p className="mt-3 font-semibold">{s.t}</p>
              <p className="mt-1 text-sm text-slate-500">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#0B192C] p-8 sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Start proving your skills today.</h2>
            <p className="mt-2 text-slate-400">Create your profile in two minutes — sign in with Google to save your progress.</p>
          </div>
          <Link to="/profile" className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")} data-testid="cta-get-started-button">
            Get Started <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-sm text-slate-500 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} ProofPath</p>
          <p>From Learning Skills to Proving Skills.</p>
        </div>
      </footer>
    </div>
  );
}
