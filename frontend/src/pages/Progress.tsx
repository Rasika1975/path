import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { BarChart3, CheckCircle2, Clock, ListTodo, Map, RotateCcw, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, ErrorNotice, LoadingBlock, PageHeader, Panel, ProgressBar, ProgressRing, StatCard } from "@/components/proofpath/shared";
import { errorMessage, useProfile, useResetRoadmap, useRoadmap, useRoadmaps } from "@/lib/proofpath/queries";
import { formatMinutes, PROFICIENCY_LABEL } from "@/lib/proofpath/skills";

export default function Progress() {
  const roadmapsQ = useRoadmaps();
  const latestId = roadmapsQ.data?.[0]?.id;
  const roadmapQ = useRoadmap(latestId);
  const { data: profile } = useProfile();
  const reset = useResetRoadmap(latestId ?? "");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const roadmap = roadmapQ.data;

  const tasks = roadmap?.weeks.flatMap((w) => w.tasks) ?? [];
  const doneTasks = tasks.filter((t) => t.status === "completed");
  const total = tasks.length;
  const doneCount = doneTasks.length;
  const pending = total - doneCount;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  const minutesDone = doneTasks.reduce((s, t) => s + t.minutes, 0);

  const weekly = (roadmap?.weeks ?? []).map((w) => {
    const d = w.tasks.filter((t) => t.status === "completed").length;
    return { name: `Week ${w.week}`, week: w.week, title: w.title, done: d, total: w.tasks.length, pct: w.tasks.length ? Math.round((d / w.tasks.length) * 100) : 0 };
  });
  const skillIds = [...new Set(tasks.map((t) => t.skill_id))];
  const skillRows = skillIds.map((id) => {
    const st = tasks.filter((t) => t.skill_id === id);
    const d = st.filter((t) => t.status === "completed").length;
    return { id, name: st[0].skill_name, done: d, total: st.length, pct: Math.round((d / st.length) * 100) };
  });
  const recent = [...doneTasks].sort((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? "")).slice(0, 5);
  const maxWeek = Math.max(1, ...weekly.map((w) => w.total));

  const header = (
    <PageHeader eyebrow="My Progress" title="Learning progress" description={roadmap ? `Tracked from your saved ${roadmap.role_name} roadmap.` : "Tracked from the tasks you complete in your Learning Roadmap."}
      action={doneCount > 0 ? <Button variant="outline" onClick={() => setConfirmOpen(true)} data-testid="progress-reset-button"><RotateCcw className="size-4" /> Reset progress</Button> : undefined} />
  );

  const loadErr = roadmapsQ.error ?? roadmapQ.error;
  if (loadErr) return <div>{header}<ErrorNotice message={errorMessage(loadErr)} onRetry={() => { void roadmapsQ.refetch(); void roadmapQ.refetch(); }} testId="progress-error" /></div>;
  if (roadmapsQ.isLoading || (latestId && roadmapQ.isLoading)) return <div>{header}<LoadingBlock className="h-64" testId="progress-loading" /></div>;
  if (!roadmap) {
    return (
      <div>
        {header}
        <EmptyState testId="progress-no-roadmap" icon={<Map className="size-5" />} title="No roadmap yet" description="Generate your 4-week roadmap first — completed tasks, weekly progress and skill improvement will be tracked here." actionLabel="Open Learning Roadmap" actionTo="/roadmap" />
      </div>
    );
  }

  return (
    <div>
      {header}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard testId="progress-stat-completed" icon={<CheckCircle2 className="size-4" />} label="Completed tasks" tone="teal" value={doneCount} hint={`of ${total} roadmap tasks`} />
        <StatCard testId="progress-stat-pending" icon={<ListTodo className="size-4" />} label="Pending tasks" tone="amber" value={pending} hint="still to complete" />
        <StatCard testId="progress-stat-completion" icon={<TrendingUp className="size-4" />} label="Roadmap completion" tone="blue" value={`${pct}%`} hint={<ProgressBar value={pct} className="mt-1.5" />} />
        <StatCard testId="progress-stat-time" icon={<Clock className="size-4" />} label="Study time logged" tone="purple" value={minutesDone ? formatMinutes(minutesDone) : "0 min"} hint="estimated from completed tasks" />
      </div>

      {doneCount === 0 ? (
        <EmptyState testId="progress-empty" icon={<BarChart3 className="size-5" />} title="No progress yet" description="Complete your first task in the Learning Roadmap — weekly progress, roadmap completion and skill improvement will appear here automatically." actionLabel="Open Learning Roadmap" actionTo="/roadmap" />
      ) : (
        <div className="space-y-6" data-testid="progress-content">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Weekly progress" subtitle="Tasks completed in each roadmap week" testId="progress-weekly-panel">
              <div className="h-56" data-testid="progress-weekly-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly} margin={{ left: -24, right: 8 }}>
                    <CartesianGrid vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#475569" }} />
                    <YAxis allowDecimals={false} domain={[0, maxWeek]} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                    <Tooltip cursor={{ fill: "#F8FAFC" }} formatter={(value: number) => [`${value} tasks`, "Completed"]} />
                    <Bar dataKey="done" fill="#0D9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {weekly.map((w) => (
                  <li key={w.week} data-testid={`progress-week-${w.week}`}>
                    <div className="mb-1 flex justify-between gap-2 text-xs"><span className="truncate font-medium text-slate-700">{w.name} · {w.title}</span><span className="shrink-0 text-slate-500">{w.done}/{w.total}</span></div>
                    <ProgressBar value={w.pct} barClassName="bg-teal-600" />
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Roadmap completion" testId="progress-ring-panel">
              <div className="flex flex-col items-center py-2">
                <ProgressRing value={pct} size={160} stroke={14} label="complete" testId="progress-ring" />
                <p className="mt-4 text-sm text-slate-600">{doneCount} done · {pending} pending</p>
              </div>
            </Panel>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Skill improvement overview" subtitle="Practice completed per skill, with your profile level" testId="progress-skills-panel">
              <ul className="space-y-4">
                {skillRows.map((s) => (
                  <li key={s.id} data-testid={`progress-skill-${s.id}`}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">{s.name}{profile?.skills[s.id] && <span className="ml-2 text-xs font-normal text-slate-500">({PROFICIENCY_LABEL[profile.skills[s.id]]})</span>}</span>
                      <span className="text-xs text-slate-500">{s.done}/{s.total} practice tasks</span>
                    </div>
                    <ProgressBar value={s.pct} barClassName="bg-violet-600" />
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Recently completed" testId="progress-recent-panel">
              <ul className="space-y-3">
                {recent.map((t) => (
                  <li key={t.id} className="flex items-start gap-3" data-testid={`progress-recent-${t.id}`}>
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-600" />
                    <div className="min-w-0">
                      <p className="truncate text-sm text-slate-800">{t.topic}</p>
                      <p className="text-xs text-slate-400">{t.completed_at ? formatDistanceToNow(new Date(t.completed_at), { addSuffix: true }) : ""}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent data-testid="progress-reset-dialog">
          <DialogHeader>
            <DialogTitle>Reset roadmap progress?</DialogTitle>
            <DialogDescription>This marks all {doneCount} completed tasks as pending again. Your profile, assessment and roadmap stay saved.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" data-testid="progress-reset-cancel" />}>Cancel</DialogClose>
            <Button variant="destructive" disabled={reset.isPending} data-testid="progress-reset-confirm"
              onClick={() => reset.mutate(undefined, {
                onSuccess: () => { setConfirmOpen(false); toast.success("Progress reset"); },
                onError: (err) => toast.error("Could not reset progress", { description: errorMessage(err) }),
              })}>Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
