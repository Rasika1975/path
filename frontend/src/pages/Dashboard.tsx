import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Activity as ActivityIcon, ArrowRight, Briefcase, CheckCircle2, Clock, Map, Radar, RotateCcw, UserRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel, ProgressBar, StatCard } from "@/components/proofpath/shared";
import { useAppState } from "@/lib/proofpath/store";
import { PROFICIENCY_LABEL, PROFICIENCY_SCORE, SKILLS, TARGET_ROLE } from "@/lib/proofpath/skills";
import { ALL_TASKS, ROADMAP, TOTAL_TASKS } from "@/lib/proofpath/roadmap";
import type { ActivityType } from "@/lib/proofpath/types";
import { cn } from "@/lib/utils";

const ACTIVITY_ICON: Record<ActivityType, typeof UserRound> = { profile: UserRound, analysis: Radar, task: CheckCircle2, reset: RotateCcw };
const ACTIVITY_TONE: Record<ActivityType, string> = { profile: "bg-blue-50 text-blue-700", analysis: "bg-violet-50 text-violet-700", task: "bg-teal-50 text-teal-700", reset: "bg-slate-100 text-slate-600" };

export default function Dashboard() {
  const { profile, analysis, completed, activities } = useAppState();
  const doneCount = Object.keys(completed).length;
  const roadmapPct = Math.round((doneCount / TOTAL_TASKS) * 100);
  const nextTask = ALL_TASKS.find((t) => !completed[t.id]);
  const nextWeek = nextTask ? ROADMAP.find((w) => w.tasks.some((t) => t.id === nextTask.id)) : undefined;
  const analysisStale = analysis && profile && analysis.profileUpdatedAt !== profile.updatedAt;
  const firstName = profile?.name.trim().split(/\s+/)[0];

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title={firstName ? `Welcome back, ${firstName}` : "Welcome to ProofPath"} description="Your career readiness at a glance — profile, skill analysis and roadmap progress." />

      <section className="relative mb-6 overflow-hidden rounded-2xl bg-[#0B192C] p-6 text-white sm:p-8" data-testid="dashboard-welcome-banner">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-sky-300" data-testid="dashboard-selected-role">
              <Briefcase className="size-3.5" /> {profile?.targetRole ?? TARGET_ROLE}
            </span>
            <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
              {!profile ? "Start by building your skill profile" : !analysis ? "Your profile is ready — analyze your skills next" : nextTask ? `Next up: ${nextTask.title}` : "Roadmap complete — great work!"}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-400">
              {!profile ? "Tell us your current level in seven core frontend skills to unlock your analysis and roadmap." : !analysis ? "Run the Skill Analyzer to see strengths, gaps and priority areas." : nextTask && nextWeek ? `Week ${nextWeek.week} · Day ${nextTask.day} — ${nextTask.objective}` : "You finished every task in the 4-week roadmap."}
            </p>
          </div>
          <Link
            to={!profile ? "/profile" : !analysis ? "/skill-analyzer" : "/roadmap"}
            className={cn(buttonVariants({ size: "lg" }), "h-11 shrink-0 px-5")}
            data-testid="dashboard-primary-cta"
          >
            {!profile ? "Complete profile" : !analysis ? "Analyze my skills" : "Open roadmap"} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard testId="stat-profile" icon={<UserRound className="size-4" />} label="Profile" tone="blue"
          value={profile ? "Complete" : "Not started"} hint={profile ? `Updated ${formatDistanceToNow(new Date(profile.updatedAt), { addSuffix: true })}` : "Add your skills to begin"} />
        <StatCard testId="stat-analysis" icon={<Radar className="size-4" />} label="Skill analysis" tone="purple"
          value={analysis ? `${analysis.readiness}% ready` : "Not analyzed"}
          hint={analysis ? (analysisStale ? "Profile changed — re-run analysis" : "Demo rule-based analysis") : "Run the Skill Analyzer"} />
        <StatCard testId="stat-roadmap" icon={<Map className="size-4" />} label="Learning roadmap" tone="teal"
          value={`${doneCount}/${TOTAL_TASKS} tasks`} hint={<ProgressBar value={roadmapPct} className="mt-1.5" barClassName="bg-teal-600" />} />
        <StatCard testId="stat-study-time" icon={<Clock className="size-4" />} label="Daily study time" tone="amber"
          value={profile ? `${profile.dailyHours} h / day` : "—"} hint={profile ? "From your profile" : "Set in My Profile"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Skill development overview" subtitle="Your current level compared with the role expectation" testId="skill-overview-panel"
          action={profile ? <Link to="/profile" className="text-xs font-semibold text-blue-600 hover:underline" data-testid="skill-overview-edit-link">Edit</Link> : undefined}>
          {profile ? (
            <ul className="space-y-4">
              {SKILLS.map((s) => {
                const lvl = profile.skills[s.id];
                const cur = PROFICIENCY_SCORE[lvl];
                const tgt = PROFICIENCY_SCORE[s.target];
                return (
                  <li key={s.id} data-testid={`skill-overview-${s.id}`}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">{s.name}</span>
                      <span className="text-xs text-slate-500">{PROFICIENCY_LABEL[lvl]} <span className="text-slate-300">/</span> target {PROFICIENCY_LABEL[s.target]}</span>
                    </div>
                    <div className="relative">
                      <ProgressBar value={cur} barClassName={cur >= tgt ? "bg-teal-600" : "bg-blue-600"} />
                      <span className="absolute -top-0.5 h-3 w-0.5 rounded bg-slate-900" style={{ left: `calc(${tgt}% - 1px)` }} title="Target" />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState testId="skill-overview-empty" icon={<UserRound className="size-5" />} title="No skill data yet" description="Complete your profile to see how your skills compare with the Frontend Developer Intern role." actionLabel="Complete profile" actionTo="/profile" />
          )}
        </Panel>

        <Panel title="Recent learning activity" subtitle="Your latest actions in ProofPath" testId="recent-activity-panel">
          {activities.length ? (
            <ul className="space-y-3" data-testid="recent-activity-list">
              {activities.slice(0, 7).map((a) => {
                const Icon = ACTIVITY_ICON[a.type];
                return (
                  <li key={a.id} className="flex items-start gap-3" data-testid="recent-activity-item">
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", ACTIVITY_TONE[a.type])}><Icon className="size-4" /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-800">{a.message}</p>
                      <p className="text-xs text-slate-400">{formatDistanceToNow(new Date(a.at), { addSuffix: true })}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState testId="recent-activity-empty" icon={<ActivityIcon className="size-5" />} title="No activity yet" description="Your profile updates, analyses and completed tasks will appear here." />
          )}
        </Panel>
      </div>
    </div>
  );
}
