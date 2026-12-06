import { Clock, Dumbbell, Flag, Target } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemoBadge, DemoNotice, PageHeader, Panel, ProgressBar } from "@/components/proofpath/shared";
import { setTaskDone, useAppState } from "@/lib/proofpath/store";
import { formatMinutes, ROADMAP, TOTAL_MINUTES, TOTAL_TASKS, weekMinutes } from "@/lib/proofpath/roadmap";
import { SKILL_NAME } from "@/lib/proofpath/skills";
import { cn } from "@/lib/utils";

export default function Roadmap() {
  const { completed, analysis, profile } = useAppState();
  const doneCount = Object.keys(completed).length;
  const pct = Math.round((doneCount / TOTAL_TASKS) * 100);
  const prioritySkills = new Set(analysis?.priorities.map((p) => p.skillId) ?? []);
  const firstOpenWeek = ROADMAP.find((w) => w.tasks.some((t) => !completed[t.id]))?.week ?? 1;

  return (
    <div>
      <PageHeader eyebrow="Learning Roadmap" title="Your 4-week roadmap" description="Weekly goals and daily tasks with objectives, practical exercises and estimated time." action={<DemoBadge label="Demo roadmap content" />} />
      <DemoNotice testId="roadmap-demo-notice">
        <strong>Demo content.</strong> This roadmap is a sample plan for the Frontend Developer Intern role. Tasks matching your analysis priorities are highlighted; personalized AI roadmaps come in a later stage.
      </DemoNotice>

      <Panel title="Roadmap completion" testId="roadmap-summary-panel" className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="mb-2 flex items-baseline justify-between">
              <p className="text-sm text-slate-600"><span className="text-xl font-bold text-slate-900" data-testid="roadmap-completed-count">{doneCount}</span> of {TOTAL_TASKS} tasks completed</p>
              <p className="text-sm font-semibold text-blue-700" data-testid="roadmap-completion-percent">{pct}%</p>
            </div>
            <ProgressBar value={pct} testId="roadmap-progress-bar" />
          </div>
          <div className="flex gap-6 text-sm sm:border-l sm:border-slate-200 sm:pl-6">
            <div><p className="text-xs text-slate-500">Total time</p><p className="font-semibold text-slate-900">{formatMinutes(TOTAL_MINUTES)}</p></div>
            <div><p className="text-xs text-slate-500">Your pace</p><p className="font-semibold text-slate-900" data-testid="roadmap-pace">{profile ? `${profile.dailyHours} h/day` : "Not set"}</p></div>
          </div>
        </div>
      </Panel>

      <Tabs defaultValue={String(firstOpenWeek)} data-testid="roadmap-week-tabs">
        <TabsList className="mb-4 h-auto w-full flex-wrap justify-start gap-1 bg-slate-100 p-1 sm:w-auto">
          {ROADMAP.map((w) => {
            const d = w.tasks.filter((t) => completed[t.id]).length;
            return (
              <TabsTrigger key={w.week} value={String(w.week)} className="h-9 gap-2 px-3" data-testid={`roadmap-week-tab-${w.week}`}>
                Week {w.week}
                <span className={cn("rounded-full px-1.5 text-[10px] font-bold", d === w.tasks.length ? "bg-teal-100 text-teal-800" : "bg-slate-200 text-slate-600")}>{d}/{w.tasks.length}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {ROADMAP.map((w) => {
          const d = w.tasks.filter((t) => completed[t.id]).length;
          return (
            <TabsContent key={w.week} value={String(w.week)} data-testid={`roadmap-week-panel-${w.week}`}>
              <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-violet-600">Week {w.week}</p>
                    <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">{w.title}</h2>
                    <p className="mt-1 flex items-start gap-2 text-sm text-slate-600"><Flag className="mt-0.5 size-4 shrink-0 text-blue-600" /> <span><span className="font-medium text-slate-800">Weekly goal:</span> {w.goal}</span></p>
                  </div>
                  <div className="flex shrink-0 gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700"><Clock className="size-3.5" /> {formatMinutes(weekMinutes(w))}</span>
                    <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-1 font-medium text-teal-800" data-testid={`roadmap-week-${w.week}-status`}>{d === w.tasks.length ? "Completed" : d > 0 ? "In progress" : "Not started"}</span>
                  </div>
                </div>
                <ProgressBar value={Math.round((d / w.tasks.length) * 100)} className="mt-4" barClassName="bg-teal-600" />
              </div>

              <ul className="space-y-3">
                {w.tasks.map((t) => {
                  const done = !!completed[t.id];
                  return (
                    <li key={t.id} data-testid={`roadmap-task-${t.id}`}
                      className={cn("rounded-xl border bg-white p-4 transition-[border-color,box-shadow] duration-150 hover:shadow-sm sm:p-5", done ? "border-teal-200 bg-teal-50/30" : "border-slate-200")}>
                      <div className="flex gap-4">
                        <Checkbox checked={done} onCheckedChange={(c) => setTaskDone(t.id, c === true)} className="mt-1 size-5" aria-label={`Mark ${t.title} complete`} data-testid={`task-checkbox-${t.id}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-slate-400">DAY {t.day}</span>
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">{SKILL_NAME[t.skillId]}</span>
                            {prioritySkills.has(t.skillId) && <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700" data-testid={`task-priority-${t.id}`}>Your priority</span>}
                            <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500"><Clock className="size-3.5" /> {formatMinutes(t.minutes)}</span>
                          </div>
                          <p className={cn("mt-1.5 font-semibold", done ? "text-slate-500 line-through" : "text-slate-900")}>{t.title}</p>
                          <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                            <p className="flex gap-2 text-slate-600"><Target className="mt-0.5 size-4 shrink-0 text-violet-600" /><span><span className="font-medium text-slate-800">Objective:</span> {t.objective}</span></p>
                            <p className="flex gap-2 text-slate-600"><Dumbbell className="mt-0.5 size-4 shrink-0 text-teal-600" /><span><span className="font-medium text-slate-800">Exercise:</span> {t.exercise}</span></p>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
