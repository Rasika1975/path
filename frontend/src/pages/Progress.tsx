import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { BarChart3, CheckCircle2, Clock, ListTodo, RotateCcw, Sparkles, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, PageHeader, Panel, ProgressBar, ProgressRing, StatCard } from "@/components/proofpath/shared";
import { resetProgress, useAppState } from "@/lib/proofpath/store";
import { ALL_TASKS, formatMinutes, ROADMAP, TOTAL_TASKS } from "@/lib/proofpath/roadmap";
import { PROFICIENCY_LABEL, SKILLS } from "@/lib/proofpath/skills";

export default function Progress() {
  const { completed, profile } = useAppState();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const doneTasks = ALL_TASKS.filter((t) => completed[t.id]);
  const doneCount = doneTasks.length;
  const pending = TOTAL_TASKS - doneCount;
  const pct = Math.round((doneCount / TOTAL_TASKS) * 100);
  const minutesDone = doneTasks.reduce((s, t) => s + t.minutes, 0);

  const weekly = ROADMAP.map((w) => {
    const d = w.tasks.filter((t) => completed[t.id]).length;
    return { name: `Week ${w.week}`, week: w.week, title: w.title, done: d, total: w.tasks.length, pct: Math.round((d / w.tasks.length) * 100) };
  });

  const skillRows = SKILLS.map((s) => {
    const tasks = ALL_TASKS.filter((t) => t.skillId === s.id);
    const d = tasks.filter((t) => completed[t.id]).length;
    return { ...s, done: d, total: tasks.length, pct: tasks.length ? Math.round((d / tasks.length) * 100) : 0 };
  });

  const recent = [...doneTasks].sort((a, b) => completed[b.id].localeCompare(completed[a.id])).slice(0, 5);

  return (
    <div>
      <PageHeader eyebrow="My Progress" title="Learning progress" description="Tracked automatically from the tasks you complete in your Learning Roadmap."
        action={doneCount > 0 ? (
          <Button variant="outline" onClick={() => setConfirmOpen(true)} data-testid="progress-reset-button"><RotateCcw className="size-4" /> Reset progress</Button>
        ) : undefined} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard testId="progress-stat-completed" icon={<CheckCircle2 className="size-4" />} label="Completed tasks" tone="teal" value={doneCount} hint={`of ${TOTAL_TASKS} roadmap tasks`} />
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
                    <YAxis allowDecimals={false} domain={[0, 5]} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                    <Tooltip cursor={{ fill: "#F8FAFC" }} formatter={(value: number) => [`${value} tasks`, "Completed"]} />
                    <Bar dataKey="done" fill="#0D9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {weekly.map((w) => (
                  <li key={w.week} data-testid={`progress-week-${w.week}`}>
                    <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-slate-700">{w.name} · {w.title}</span><span className="text-slate-500">{w.done}/{w.total}</span></div>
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
                      <span className="font-medium text-slate-800">{s.name}{profile && <span className="ml-2 text-xs font-normal text-slate-500">({PROFICIENCY_LABEL[profile.skills[s.id]]})</span>}</span>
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
                      <p className="truncate text-sm text-slate-800">{t.title}</p>
                      <p className="text-xs text-slate-400">{formatDistanceToNow(new Date(completed[t.id]), { addSuffix: true })}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400"><Sparkles className="size-3" /> Verified skill proof arrives in a later stage.</p>
            </Panel>
          </div>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent data-testid="progress-reset-dialog">
          <DialogHeader>
            <DialogTitle>Reset roadmap progress?</DialogTitle>
            <DialogDescription>This un-ticks all {doneCount} completed tasks. Your profile and skill analysis stay unchanged.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" data-testid="progress-reset-cancel" />}>Cancel</DialogClose>
            <Button variant="destructive" data-testid="progress-reset-confirm" onClick={() => { resetProgress(); setConfirmOpen(false); toast.success("Progress reset"); }}>Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
