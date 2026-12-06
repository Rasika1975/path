import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Activity as ActivityIcon, ArrowRight, Briefcase, CheckCircle2, Clock, Map, Radar, RotateCcw, Route, UserRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, ErrorNotice, PageHeader, Panel, ProgressBar, StatCard } from "@/components/proofpath/shared";
import { errorMessage, isReportCurrent, useActivity, useLatestReport, useProfile, useRoadmap, useRoadmaps, useRoles } from "@/lib/proofpath/queries";
import { PROFICIENCY_LABEL, PROFICIENCY_SCORE } from "@/lib/proofpath/skills";
import type { ActivityType } from "@/lib/proofpath/types";
import { cn } from "@/lib/utils";

const ACTIVITY_ICON: Record<ActivityType, typeof UserRound> = { profile: UserRound, analysis: Radar, roadmap: Route, task: CheckCircle2, reset: RotateCcw };
const ACTIVITY_TONE: Record<ActivityType, string> = { profile: "bg-blue-50 text-blue-700", analysis: "bg-violet-50 text-violet-700", roadmap: "bg-amber-50 text-amber-700", task: "bg-teal-50 text-teal-700", reset: "bg-slate-100 text-slate-600" };

export default function Dashboard() {
  const profileQ = useProfile();
  const reportQ = useLatestReport();
  const roadmapsQ = useRoadmaps();
  const activityQ = useActivity();
  const rolesQ = useRoles();
  const latestId = roadmapsQ.data?.[0]?.id;
  const roadmapQ = useRoadmap(latestId);

  const profile = profileQ.data ?? null;
  const report = reportQ.data ?? null;
  const roadmap = roadmapQ.data;
  const role = rolesQ.data?.find((r) => r.id === profile?.target_role);
  const reportCurrent = isReportCurrent(report, profile);
  const tasks = roadmap?.weeks.flatMap((w) => w.tasks) ?? [];
  const doneCount = roadmap?.completed_tasks ?? 0;
  const total = roadmap?.total_tasks ?? 0;
  const roadmapPct = total ? Math.round((doneCount / total) * 100) : 0;
  const nextTask = tasks.find((t) => t.status !== "completed");
  const firstName = profile?.name.trim().split(/\s+/)[0];
  const loadError = profileQ.error ?? reportQ.error ?? roadmapsQ.error;

  const stage = !profile ? "profile" : !reportCurrent ? "analysis" : !roadmap ? "roadmap" : "learn";
  const cta = {
    profile: { to: "/profile", label: "Complete profile", title: "Start by building your skill profile", text: "Choose your career role and rate your current skills to unlock your assessment and roadmap." },
    analysis: { to: "/skill-analyzer", label: "Analyze my skills", title: report ? "Your profile changed — re-run your skill analysis" : "Your profile is ready — analyze your skills next", text: "Run the Skill Analyzer to see strengths, gaps and priority areas for your target role." },
    roadmap: { to: "/roadmap", label: "Generate roadmap", title: "Your assessment is ready — generate your roadmap", text: "Create a personalised 4-week plan based on your gaps and daily study time." },
    learn: { to: "/roadmap", label: "Open roadmap", title: nextTask ? `Next up: ${nextTask.topic}` : "Roadmap complete — great work!", text: nextTask ? `Week ${nextTask.week} · Day ${nextTask.day} — ${nextTask.objective}` : "You finished every task in your 4-week roadmap." },
  }[stage];

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title={firstName ? `Welcome back, ${firstName}` : "Welcome to ProofPath"} description="Your career readiness at a glance — profile, skill assessment and roadmap progress." />
      {loadError && <ErrorNotice message={errorMessage(loadError)} onRetry={() => { void profileQ.refetch(); void reportQ.refetch(); void roadmapsQ.refetch(); }} testId="dashboard-error" />}

      <section className="relative mb-6 overflow-hidden rounded-2xl bg-[#0B192C] p-6 text-white sm:p-8" data-testid="dashboard-welcome-banner">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-sky-300" data-testid="dashboard-selected-role">
              <Briefcase className="size-3.5" /> {profile?.target_role_name ?? "No career role selected"}
            </span>
            <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl" data-testid="dashboard-banner-title">{cta.title}</h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-400">{cta.text}</p>
          </div>
          <Link to={cta.to} className={cn(buttonVariants({ size: "lg" }), "h-11 shrink-0 px-5")} data-testid="dashboard-primary-cta">
            {cta.label} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard testId="stat-profile" icon={<UserRound className="size-4" />} label="Profile" tone="blue"
          value={profile ? "Complete" : "Not started"} hint={profile ? `Updated ${formatDistanceToNow(new Date(profile.updated_at), { addSuffix: true })}` : "Add your skills to begin"} />
        <StatCard testId="stat-analysis" icon={<Radar className="size-4" />} label="Skill assessment" tone="purple"
          value={report ? `${report.readiness}% · ${report.readiness_band}` : "Not analyzed"}
          hint={report ? (reportCurrent ? "Rule-based readiness indicator" : "Profile changed — re-run analysis") : "Run the Skill Analyzer"} />
        <StatCard testId="stat-roadmap" icon={<Map className="size-4" />} label="Learning roadmap" tone="teal"
          value={roadmap ? `${doneCount}/${total} tasks` : "No roadmap"} hint={roadmap ? <ProgressBar value={roadmapPct} className="mt-1.5" barClassName="bg-teal-600" /> : "Generate after your analysis"} />
        <StatCard testId="stat-study-time" icon={<Clock className="size-4" />} label="Daily study time" tone="amber"
          value={profile ? `${profile.daily_hours} h / day` : "—"} hint={profile ? "From your profile" : "Set in My Profile"} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Skill development overview" subtitle={role ? `Your current level compared with ${role.name} requirements` : "Your current level compared with the role expectation"} testId="skill-overview-panel"
          action={profile ? <Link to="/profile" className="text-xs font-semibold text-blue-600 hover:underline" data-testid="skill-overview-edit-link">Edit</Link> : undefined}>
          {profile && role ? (
            <ul className="space-y-4">
              {role.skills.map((s) => {
                const lvl = profile.skills[s.id] ?? "none";
                const cur = PROFICIENCY_SCORE[lvl];
                const tgt = PROFICIENCY_SCORE[s.required_level];
                return (
                  <li key={s.id} data-testid={`skill-overview-${s.id}`}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">{s.name}</span>
                      <span className="text-xs text-slate-500">{PROFICIENCY_LABEL[lvl]} <span className="text-slate-300">/</span> target {PROFICIENCY_LABEL[s.required_level]}</span>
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
            <EmptyState testId="skill-overview-empty" icon={<UserRound className="size-5" />} title={profileQ.isLoading ? "Loading your profile…" : "No skill data yet"} description="Complete your profile to see how your skills compare with your target career role." actionLabel={profileQ.isLoading ? undefined : "Complete profile"} actionTo="/profile" />
          )}
        </Panel>

        <Panel title="Recent learning activity" subtitle="Your latest actions in ProofPath" testId="recent-activity-panel">
          {activityQ.data?.length ? (
            <ul className="space-y-3" data-testid="recent-activity-list">
              {activityQ.data.slice(0, 7).map((a) => {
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
            <EmptyState testId="recent-activity-empty" icon={<ActivityIcon className="size-5" />} title={activityQ.isLoading ? "Loading activity…" : "No activity yet"} description="Your profile updates, assessments, roadmaps and completed tasks will appear here." />
          )}
        </Panel>
      </div>
    </div>
  );
}
