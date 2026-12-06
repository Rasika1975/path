import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Lightbulb, Loader2, Radar as RadarIcon, Target, UserRound, XCircle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DemoBadge, DemoNotice, EmptyState, PageHeader, Panel, ProgressRing } from "@/components/proofpath/shared";
import { runAnalysis, saveProfile, useAppState } from "@/lib/proofpath/store";
import { PROFICIENCY_LABEL, SKILL_NAME, SKILLS } from "@/lib/proofpath/skills";
import { PROFICIENCY_LEVELS, type Proficiency, type SkillId, type StudentProfile } from "@/lib/proofpath/types";

function AnalyzerForm({ profile, busy, onAnalyze }: { profile: StudentProfile; busy: boolean; onAnalyze: (skills: Record<SkillId, Proficiency>) => void }) {
  const [skills, setSkills] = useState(profile.skills);
  return (
    <Panel title="Your skill levels" subtitle="Adjust if needed, then analyze" testId="analyzer-form-panel">
      <div className="space-y-3">
        {SKILLS.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-800">{s.name}</span>
            <Select value={skills[s.id]} onValueChange={(v: string) => setSkills((p) => ({ ...p, [s.id]: v as Proficiency }))}>
              <SelectTrigger size="sm" className="w-40" data-testid={`analyzer-skill-select-${s.id}`}>
                <SelectValue>{(v) => PROFICIENCY_LABEL[v as Proficiency]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <SelectItem key={lvl} value={lvl} data-testid={`analyzer-skill-option-${s.id}-${lvl}`}>{PROFICIENCY_LABEL[lvl]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
      <Button className="mt-5 h-11 w-full" size="lg" disabled={busy} onClick={() => onAnalyze(skills)} data-testid="analyze-skills-button">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <RadarIcon className="size-4" />} {busy ? "Analyzing…" : "Analyze My Skills"}
      </Button>
      <p className="mt-2 text-center text-[11px] text-slate-500">Changes here are saved to your profile.</p>
    </Panel>
  );
}

function Chip({ children, tone, testId }: { children: string; tone: "teal" | "rose"; testId: string }) {
  const cls = tone === "teal" ? "border-teal-200 bg-teal-50 text-teal-800" : "border-rose-200 bg-rose-50 text-rose-800";
  return <span data-testid={testId} className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${cls}`}>{children}</span>;
}

export default function SkillAnalyzer() {
  const { profile, analysis } = useAppState();
  const [busy, setBusy] = useState(false);

  function onAnalyze(skills: Record<SkillId, Proficiency>) {
    if (!profile) return;
    setBusy(true);
    window.setTimeout(() => {
      const changed = SKILLS.some((s) => skills[s.id] !== profile.skills[s.id]);
      if (changed) saveProfile({ name: profile.name, targetRole: profile.targetRole, dailyHours: profile.dailyHours, skills });
      const res = runAnalysis();
      setBusy(false);
      if (res) toast.success("Analysis complete", { description: `Demo readiness score: ${res.readiness}%` });
    }, 500);
  }

  if (!profile) {
    return (
      <div>
        <PageHeader eyebrow="Skill Analyzer" title="AI Skill Gap Analyzer" description="Compare your skills with what a Frontend Developer Intern role expects." />
        <EmptyState testId="analyzer-no-profile" icon={<UserRound className="size-5" />} title="Complete your profile first" description="The analyzer uses your skill levels from My Profile. Add them to run your first analysis." actionLabel="Go to My Profile" actionTo="/profile" />
      </div>
    );
  }

  const stale = analysis && analysis.profileUpdatedAt !== profile.updatedAt;
  const chartData = analysis?.results.map((r) => ({ skill: r.name, Current: r.current, Required: r.target, Gap: r.gap })) ?? [];

  return (
    <div>
      <PageHeader eyebrow="Skill Analyzer" title="AI Skill Gap Analyzer" description="Compare your skills with what a Frontend Developer Intern role expects." action={<DemoBadge label="Demo analysis · not real AI" />} />
      <DemoNotice testId="analyzer-demo-notice">
        <strong>Demo rule-based analysis.</strong> Results are calculated from your selected proficiency levels using predefined rules — real AI analysis will be connected in a later stage.
      </DemoNotice>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <AnalyzerForm key={profile.updatedAt} profile={profile} busy={busy} onAnalyze={onAnalyze} />
        </div>

        {!analysis ? (
          <EmptyState testId="analyzer-no-results" icon={<RadarIcon className="size-5" />} title="No analysis yet" description="Click “Analyze My Skills” to see your strengths, missing skills, priorities and recommendations." />
        ) : (
          <div className="space-y-6" data-testid="analyzer-results">
            {stale && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" data-testid="analyzer-stale-warning">
                <AlertTriangle className="size-4 shrink-0" /> Your profile changed since this analysis. Run it again for updated results.
              </div>
            )}
            <div className="grid gap-6 md:grid-cols-[220px_1fr]">
              <Panel title="Readiness" testId="analyzer-readiness-panel">
                <div className="flex flex-col items-center">
                  <ProgressRing value={analysis.readiness} label="role readiness" testId="analyzer-readiness-ring" />
                  <p className="mt-3 text-center text-xs text-slate-500">Analyzed {new Date(analysis.generatedAt).toLocaleString()}</p>
                </div>
              </Panel>
              <Panel title="Current vs required" subtitle="Score out of 100 for each skill" testId="analyzer-radar-panel">
                <div className="h-64" data-testid="analyzer-radar-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={chartData} outerRadius="72%">
                      <PolarGrid stroke="#E2E8F0" />
                      <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: "#475569" }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <Radar name="Required" dataKey="Required" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.08} strokeDasharray="4 3" />
                      <Radar name="Current" dataKey="Current" stroke="#2563EB" fill="#2563EB" fillOpacity={0.25} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </div>

            <Panel title="Skill comparison" subtitle="Current level against role requirement" testId="analyzer-bar-panel">
              <div className="h-72" data-testid="analyzer-bar-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ left: -20, right: 8 }}>
                    <CartesianGrid vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="skill" tick={{ fontSize: 11, fill: "#475569" }} interval={0} angle={-20} textAnchor="end" height={56} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                    <Tooltip cursor={{ fill: "#F8FAFC" }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Current" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Required" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="Skill strengths" subtitle="Intermediate level or above" testId="analyzer-strengths-panel">
                {analysis.strengths.length ? (
                  <div className="flex flex-wrap gap-2">{analysis.strengths.map((id) => <Chip key={id} tone="teal" testId={`strength-${id}`}>{SKILL_NAME[id]}</Chip>)}</div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-slate-500" data-testid="analyzer-strengths-empty"><CheckCircle2 className="size-4" /> No skills at Intermediate level yet — keep going.</p>
                )}
              </Panel>
              <Panel title="Missing skills" subtitle="Marked as No Experience" testId="analyzer-missing-panel">
                {analysis.missing.length ? (
                  <div className="flex flex-wrap gap-2">{analysis.missing.map((id) => <Chip key={id} tone="rose" testId={`missing-${id}`}>{SKILL_NAME[id]}</Chip>)}</div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-slate-500" data-testid="analyzer-missing-empty"><XCircle className="size-4" /> No missing skills — you have a start in every area.</p>
                )}
              </Panel>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="Priority improvement areas" subtitle="Largest gaps weighted by role importance" testId="analyzer-priorities-panel">
                {analysis.priorities.length ? (
                  <ol className="space-y-3">
                    {analysis.priorities.map((p, i) => (
                      <li key={p.skillId} className="flex gap-3" data-testid={`priority-${p.skillId}`}>
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-xs font-bold text-violet-700">{i + 1}</span>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{p.name} <span className="ml-1 text-xs font-medium text-rose-600">−{p.gap} pts</span></p>
                          <p className="text-xs text-slate-500">{p.reason}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-slate-500" data-testid="analyzer-priorities-empty"><Target className="size-4" /> You meet every role requirement.</p>
                )}
              </Panel>
              <Panel title="Recommendations" action={<DemoBadge label="Demo" />} testId="analyzer-recommendations-panel">
                {analysis.recommendations.length ? (
                  <ul className="space-y-3">
                    {analysis.recommendations.map((r) => (
                      <li key={r.skillId} className="flex gap-3" data-testid={`recommendation-${r.skillId}`}>
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{r.title}</p>
                          <p className="text-xs leading-relaxed text-slate-500">{r.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500" data-testid="analyzer-recommendations-empty">No recommendations — you're on target.</p>
                )}
                <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600" data-testid="analyzer-study-plan-note">{analysis.studyPlanNote}</p>
              </Panel>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
