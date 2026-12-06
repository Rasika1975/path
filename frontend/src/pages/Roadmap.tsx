import { useState } from "react";
import { toast } from "sonner";
import { BookOpen, Clock, Dumbbell, ExternalLink, Flag, Loader2, Package, Radar, Sparkles, Target, Trophy, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemoBadge, DemoNotice, EmptyState, ErrorNotice, LoadingBlock, PageHeader, Panel, ProgressBar } from "@/components/proofpath/shared";
import { errorMessage, isReportCurrent, useGenerateRoadmap, useLatestReport, useProfile, useRoadmap, useRoadmaps, useSetTaskStatus } from "@/lib/proofpath/queries";
import { formatMinutes } from "@/lib/proofpath/skills";
import type { Roadmap as RoadmapT } from "@/lib/proofpath/types";
import { cn } from "@/lib/utils";

function RoadmapView({ roadmap, prioritySkills }: { roadmap: RoadmapT; prioritySkills: Set<string> }) {
  const setStatus = useSetTaskStatus(roadmap.id);
  const doneCount = roadmap.completed_tasks;
  const pct = roadmap.total_tasks ? Math.round((doneCount / roadmap.total_tasks) * 100) : 0;
  const totalMin = roadmap.weeks.reduce((s, w) => s + w.tasks.reduce((a, t) => a + t.minutes, 0), 0);
  const firstOpenWeek = roadmap.weeks.find((w) => w.tasks.some((t) => t.status !== "completed"))?.week ?? 1;

  function toggle(taskId: string, done: boolean) {
    setStatus.mutate({ taskId, status: done ? "completed" : "pending" }, {
      onError: (err) => toast.error("Could not update task", { description: errorMessage(err) }),
    });
  }

  return (
    <>
      <Panel title="Roadmap completion" subtitle={`${roadmap.role_name} · generated ${new Date(roadmap.created_at).toLocaleDateString()}`} testId="roadmap-summary-panel" className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="mb-2 flex items-baseline justify-between">
              <p className="text-sm text-slate-600"><span className="text-xl font-bold text-slate-900" data-testid="roadmap-completed-count">{doneCount}</span> of {roadmap.total_tasks} tasks completed</p>
              <p className="text-sm font-semibold text-blue-700" data-testid="roadmap-completion-percent">{pct}%</p>
            </div>
            <ProgressBar value={pct} testId="roadmap-progress-bar" />
          </div>
          <div className="flex gap-6 text-sm sm:border-l sm:border-slate-200 sm:pl-6">
            <div><p className="text-xs text-slate-500">Total time</p><p className="font-semibold text-slate-900">{formatMinutes(totalMin)}</p></div>
            <div><p className="text-xs text-slate-500">Your pace</p><p className="font-semibold text-slate-900" data-testid="roadmap-pace">{roadmap.daily_hours} h/day · {roadmap.tasks_per_day} task{roadmap.tasks_per_day > 1 ? "s" : ""}/day</p></div>
          </div>
        </div>
      </Panel>

      <Tabs key={roadmap.id} defaultValue={String(firstOpenWeek)} data-testid="roadmap-week-tabs">
        <TabsList className="mb-4 h-auto w-full flex-wrap justify-start gap-1 bg-slate-100 p-1 sm:w-auto">
          {roadmap.weeks.map((w) => {
            const d = w.tasks.filter((t) => t.status === "completed").length;
            return (
              <TabsTrigger key={w.week} value={String(w.week)} className="h-9 gap-2 px-3" data-testid={`roadmap-week-tab-${w.week}`}>
                Week {w.week}
                <span className={cn("rounded-full px-1.5 text-[10px] font-bold", d === w.tasks.length ? "bg-teal-100 text-teal-800" : "bg-slate-200 text-slate-600")}>{d}/{w.tasks.length}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {roadmap.weeks.map((w) => {
          const d = w.tasks.filter((t) => t.status === "completed").length;
          const minutes = w.tasks.reduce((a, t) => a + t.minutes, 0);
          return (
            <TabsContent key={w.week} value={String(w.week)} data-testid={`roadmap-week-panel-${w.week}`}>
              <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-violet-600">Week {w.week}</p>
                    <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900" data-testid={`roadmap-week-${w.week}-title`}>{w.title}</h2>
                    <p className="mt-1 flex items-start gap-2 text-sm text-slate-600"><Flag className="mt-0.5 size-4 shrink-0 text-blue-600" /> <span><span className="font-medium text-slate-800">Weekly objective:</span> {w.objective}</span></p>
                    <p className="mt-1 flex items-start gap-2 text-sm text-slate-600"><Package className="mt-0.5 size-4 shrink-0 text-amber-600" /> <span><span className="font-medium text-slate-800">Project deliverable:</span> <span data-testid={`roadmap-week-${w.week}-deliverable`}>{w.deliverable}</span></span></p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {w.skills.map((s) => <span key={s} className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">{s}</span>)}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700"><Clock className="size-3.5" /> {formatMinutes(minutes)}</span>
                    <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-1 font-medium text-teal-800" data-testid={`roadmap-week-${w.week}-status`}>{d === w.tasks.length ? "Completed" : d > 0 ? "In progress" : "Not started"}</span>
                  </div>
                </div>
                <ProgressBar value={w.tasks.length ? Math.round((d / w.tasks.length) * 100) : 0} className="mt-4" barClassName="bg-teal-600" />
                {w.resources.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3" data-testid={`roadmap-week-${w.week}-resources`}>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"><BookOpen className="size-3.5" /> Curated learning resources</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {w.resources.map((r) => (
                        <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">{r.title} <ExternalLink className="size-3" /></a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <ul className="space-y-3">
                {w.tasks.map((t) => {
                  const done = t.status === "completed";
                  return (
                    <li key={t.id} data-testid={`roadmap-task-${t.id}`}
                      className={cn("rounded-xl border bg-white p-4 transition-[border-color,box-shadow] duration-150 hover:shadow-sm sm:p-5", done ? "border-teal-200 bg-teal-50/30" : "border-slate-200")}>
                      <div className="flex gap-4">
                        <Checkbox checked={done} onCheckedChange={(c) => toggle(t.id, c === true)} className="mt-1 size-5" aria-label={`Mark ${t.topic} ${done ? "pending" : "completed"}`} data-testid={`task-checkbox-${t.id}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-slate-400">W{t.week} · DAY {t.day}</span>
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">{t.skill_name}</span>
                            {t.is_project && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800"><Trophy className="size-3" /> Capstone</span>}
                            {prioritySkills.has(t.skill_id) && <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700" data-testid={`task-priority-${t.id}`}>Your priority</span>}
                            <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", done ? "bg-teal-100 text-teal-800" : "bg-slate-100 text-slate-600")} data-testid={`task-status-${t.id}`}>{done ? "Completed" : "Pending"}</span>
                            <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500"><Clock className="size-3.5" /> {formatMinutes(t.minutes)}</span>
                          </div>
                          <p className={cn("mt-1.5 font-semibold", done ? "text-slate-500 line-through" : "text-slate-900")}>{t.topic}</p>
                          <p className="mt-0.5 text-sm text-slate-500">{t.description}</p>
                          <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
                            <p className="flex gap-2 text-slate-600"><Target className="mt-0.5 size-4 shrink-0 text-violet-600" /><span><span className="font-medium text-slate-800">Objective:</span> {t.objective}</span></p>
                            <p className="flex gap-2 text-slate-600"><Dumbbell className="mt-0.5 size-4 shrink-0 text-teal-600" /><span><span className="font-medium text-slate-800">Exercise:</span> {t.exercise}</span></p>
                            <p className="flex gap-2 text-slate-600"><Package className="mt-0.5 size-4 shrink-0 text-amber-600" /><span><span className="font-medium text-slate-800">Deliverable:</span> {t.deliverable}</span></p>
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
    </>
  );
}

export default function Roadmap() {
  const profileQ = useProfile();
  const reportQ = useLatestReport();
  const roadmapsQ = useRoadmaps();
  const generate = useGenerateRoadmap();
  const [selected, setSelected] = useState<string | null>(null);
  const list = roadmapsQ.data ?? [];
  const activeId = selected && list.some((r) => r.id === selected) ? selected : list[0]?.id;
  const roadmapQ = useRoadmap(activeId);

  const profile = profileQ.data ?? null;
  const report = reportQ.data ?? null;
  const reportOk = isReportCurrent(report, profile);
  const latest = list[0];
  const hasRoadmapForReport = !!report && !!latest && latest.report_id === report.id;
  const prioritySkills = new Set(reportOk && report && roadmapQ.data?.report_id === report.id ? report.high_priority.map((p) => p.skill_id) : []);

  function onGenerate() {
    generate.mutate(undefined, {
      onSuccess: (rm) => { setSelected(rm.id); toast.success("Roadmap generated", { description: `${rm.total_tasks} tasks over 4 weeks for ${rm.role_name}.` }); },
      onError: (err) => toast.error("Could not generate roadmap", { description: errorMessage(err) }),
    });
  }

  const generateBtn = (
    <Button onClick={onGenerate} disabled={!reportOk || generate.isPending} data-testid="generate-roadmap-button">
      {generate.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
      {generate.isPending ? "Generating…" : hasRoadmapForReport ? "Generate a new roadmap" : "Generate My 4-Week Roadmap"}
    </Button>
  );

  const loadErr = profileQ.error ?? reportQ.error ?? roadmapsQ.error ?? roadmapQ.error;
  const loading = profileQ.isLoading || reportQ.isLoading || roadmapsQ.isLoading || (!!activeId && roadmapQ.isLoading);

  return (
    <div>
      <PageHeader eyebrow="Learning Roadmap" title="Your 4-week roadmap" description="Weekly objectives, daily tasks, practical exercises and project deliverables built from your skill gaps."
        action={<div className="flex flex-wrap items-center gap-2"><DemoBadge label="Rule-based plan · not AI" />{profile && reportOk && generateBtn}</div>} />
      <DemoNotice testId="roadmap-demo-notice">
        <strong>Rule-based roadmap.</strong> Built from predefined role-specific learning modules, ordered by your assessed skill gaps and scheduled to your daily study hours. Saved roadmaps are reused — a new one is only created when you click generate.
      </DemoNotice>

      {loadErr && <ErrorNotice message={errorMessage(loadErr)} onRetry={() => { void roadmapsQ.refetch(); void roadmapQ.refetch(); }} testId="roadmap-error" />}

      {list.length > 1 && (
        <div className="mb-4 flex items-center gap-3" data-testid="roadmap-history">
          <span className="text-sm text-slate-600">Saved roadmaps:</span>
          <Select value={activeId ?? ""} onValueChange={(v: string) => setSelected(v)}>
            <SelectTrigger className="w-80" data-testid="roadmap-history-select">
              <SelectValue>{(v) => { const r = list.find((x) => x.id === v); return r ? `${r.role_name} · ${new Date(r.created_at).toLocaleString()}` : ""; }}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {list.map((r, i) => (
                <SelectItem key={r.id} value={r.id} data-testid={`roadmap-history-option-${i}`}>{r.role_name} · {new Date(r.created_at).toLocaleString()} · {r.completed_tasks}/{r.total_tasks}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {roadmapQ.data && report && !hasRoadmapForReport && reportOk && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" data-testid="roadmap-outdated-notice">
          You have a newer skill assessment ({report.role_name}). Generate a new roadmap to match it — your saved roadmaps stay available.
        </div>
      )}

      {loading ? (
        <LoadingBlock className="h-64" testId="roadmap-loading" />
      ) : roadmapQ.data ? (
        <RoadmapView roadmap={roadmapQ.data} prioritySkills={prioritySkills} />
      ) : !profile ? (
        <EmptyState testId="roadmap-no-profile" icon={<UserRound className="size-5" />} title="Complete your profile first" description="Your roadmap is based on your career role, skill levels and daily study hours." actionLabel="Go to My Profile" actionTo="/profile" />
      ) : !reportOk ? (
        <EmptyState testId="roadmap-no-report" icon={<Radar className="size-5" />} title="Run your skill analysis first" description={`Your roadmap is built from your latest ${profile.target_role_name} assessment.`} actionLabel="Go to Skill Analyzer" actionTo="/skill-analyzer" />
      ) : (
        <Panel title="Ready to plan your next 4 weeks" testId="roadmap-generate-panel">
          <p className="mb-4 text-sm text-slate-600">We'll build a {profile.target_role_name} roadmap focused on your {report?.high_priority.length ?? 0} high-priority gaps, scheduled for {profile.daily_hours} h/day.</p>
          {generateBtn}
        </Panel>
      )}
    </div>
  );
}
