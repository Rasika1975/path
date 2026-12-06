import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, ExternalLink, Footprints, Lightbulb, Loader2, Radar as RadarIcon, Target, UserRound, XCircle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DemoBadge, DemoNotice, EmptyState, ErrorNotice, LoadingBlock, PageHeader, Panel, ProgressRing } from "@/components/proofpath/shared";
import { errorMessage, isReportCurrent, useLatestReport, useProfile, useRoles, useRunAnalysis, useSaveProfile } from "@/lib/proofpath/queries";
import { PROFICIENCY_LABEL } from "@/lib/proofpath/skills";
import { PROFICIENCY_LEVELS, type GapItem, type Profile, type Proficiency, type Role } from "@/lib/proofpath/types";
import { cn } from "@/lib/utils";

function AnalyzerForm({ profile, role, busy, onAnalyze }: { profile: Profile; role: Role; busy: boolean; onAnalyze: (skills: Record<string, Proficiency>) => void }) {
  const [skills, setSkills] = useState<Record<string, Proficiency>>(profile.skills);
  return (
    <Panel title="Your skill levels" subtitle={`${role.name} · adjust if needed, then analyze`} testId="analyzer-form-panel">
      <div className="space-y-3">
        {role.skills.map((s) => (
          <div key={s.id} className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-800">{s.name}</span>
            <Select value={skills[s.id] ?? "none"} onValueChange={(v: string) => setSkills((p) => ({ ...p, [s.id]: v as Proficiency }))}>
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

function GapList({ items, tone, testPrefix, empty }: { items: GapItem[]; tone: "rose" | "amber"; testPrefix: string; empty: string }) {
  if (!items.length) return <p className="flex items-center gap-2 text-sm text-slate-500" data-testid={`${testPrefix}-empty`}><Target className="size-4" /> {empty}</p>;
  return (
    <ol className="space-y-4">
      {items.map((p, i) => (
        <li key={p.skill_id} className="flex gap-3" data-testid={`${testPrefix}-${p.skill_id}`}>
          <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold", tone === "rose" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700")}>{i + 1}</span>
          <div>
            <p className="text-sm font-semibold text-slate-900">{p.name} <span className={cn("ml-1 text-xs font-medium", tone === "rose" ? "text-rose-600" : "text-amber-600")}>−{p.gap} pts</span></p>
            <p className="text-xs text-slate-500">{p.reason}</p>
            <p className="mt-1 text-xs text-slate-600"><span className="font-semibold text-slate-700">Why it matters:</span> {p.why}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function SkillAnalyzer() {
  const profileQ = useProfile();
  const rolesQ = useRoles();
  const reportQ = useLatestReport();
  const saveProfile = useSaveProfile();
  const runAnalysis = useRunAnalysis();
  const busy = saveProfile.isPending || runAnalysis.isPending;
  const profile = profileQ.data ?? null;
  const role = rolesQ.data?.find((r) => r.id === profile?.target_role);
  const report = reportQ.data ?? null;
  const header = <PageHeader eyebrow="Skill Analyzer" title="Skill Gap Analyzer" description="Compare your skills with the requirements of your target career role." action={<DemoBadge label="Rule-based assessment · not AI" />} />;

  async function onAnalyze(skills: Record<string, Proficiency>) {
    if (!profile || !role) return;
    try {
      const changed = role.skills.some((s) => skills[s.id] !== profile.skills[s.id]);
      if (changed) await saveProfile.mutateAsync({ name: profile.name, target_role: profile.target_role, daily_hours: profile.daily_hours, skills });
      const res = await runAnalysis.mutateAsync();
      toast.success("Assessment complete", { description: `Readiness indicator: ${res.readiness}% (${res.readiness_band})` });
    } catch (err) {
      toast.error("Analysis failed", { description: errorMessage(err) });
    }
  }

  const loadErr = profileQ.error ?? rolesQ.error ?? reportQ.error;
  if (loadErr) return <div>{header}<ErrorNotice message={errorMessage(loadErr)} onRetry={() => { void profileQ.refetch(); void rolesQ.refetch(); void reportQ.refetch(); }} testId="analyzer-error" /></div>;
  if (profileQ.isLoading || rolesQ.isLoading || reportQ.isLoading) return <div>{header}<div className="grid gap-6 lg:grid-cols-[340px_1fr]"><LoadingBlock className="h-96" /><LoadingBlock className="h-96" /></div></div>;
  if (!profile || !role) {
    return (
      <div>
        {header}
        <EmptyState testId="analyzer-no-profile" icon={<UserRound className="size-5" />} title="Complete your profile first" description="The analyzer uses your career role and skill levels from My Profile. Add them to run your first assessment." actionLabel="Go to My Profile" actionTo="/profile" />
      </div>
    );
  }

  const shown = report && report.role_id === profile.target_role ? report : null;
  const stale = shown && !isReportCurrent(shown, profile);
  const chartData = shown?.results.map((r) => ({ skill: r.name, Current: r.current, Required: r.target })) ?? [];
  const nameOf = (id: string) => shown?.results.find((r) => r.skill_id === id)?.name ?? id;

  return (
    <div>
      {header}
      <DemoNotice testId="analyzer-demo-notice">
        <strong>Rule-based assessment.</strong> Results are calculated on our server by comparing your selected proficiency levels with the {role.name} skill rubric using fixed, transparent rules — no AI is used. The readiness indicator reflects this assessment only and is not a job placement probability.
      </DemoNotice>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <AnalyzerForm key={`${profile.updated_at}-${role.id}`} profile={profile} role={role} busy={busy} onAnalyze={(s) => void onAnalyze(s)} />
        </div>

        {!shown ? (
          <EmptyState testId="analyzer-no-results" icon={<RadarIcon className="size-5" />} title={report ? `No assessment for ${role.name} yet` : "No assessment yet"} description="Click “Analyze My Skills” to see your strengths, missing skills, priority gaps and recommendations." />
        ) : (
          <div className="space-y-6" data-testid="analyzer-results">
            {stale && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" data-testid="analyzer-stale-warning">
                <AlertTriangle className="size-4 shrink-0" /> Your profile changed since this assessment. Run it again for updated results.
              </div>
            )}
            <div className="grid gap-6 md:grid-cols-[220px_1fr]">
              <Panel title="Readiness indicator" testId="analyzer-readiness-panel">
                <div className="flex flex-col items-center">
                  <ProgressRing value={shown.readiness} label="assessed readiness" testId="analyzer-readiness-ring" />
                  <p className="mt-3 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700" data-testid="analyzer-readiness-band">{shown.readiness_band}</p>
                  <p className="mt-2 text-center text-[11px] text-slate-500">Assessed {new Date(shown.created_at).toLocaleString()}</p>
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

            <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700" data-testid="analyzer-summary">{shown.summary}</p>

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
              <Panel title="Current strengths" subtitle="At the requirement or Intermediate and above" testId="analyzer-strengths-panel">
                {shown.strengths.length ? (
                  <div className="flex flex-wrap gap-2">{shown.strengths.map((id) => <Chip key={id} tone="teal" testId={`strength-${id}`}>{nameOf(id)}</Chip>)}</div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-slate-500" data-testid="analyzer-strengths-empty"><CheckCircle2 className="size-4" /> No skills at Intermediate level yet — keep going.</p>
                )}
              </Panel>
              <Panel title="Missing skills" subtitle="Marked as No Experience" testId="analyzer-missing-panel">
                {shown.missing.length ? (
                  <div className="flex flex-wrap gap-2">{shown.missing.map((id) => <Chip key={id} tone="rose" testId={`missing-${id}`}>{nameOf(id)}</Chip>)}</div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-slate-500" data-testid="analyzer-missing-empty"><XCircle className="size-4" /> No missing skills — you have a start in every area.</p>
                )}
              </Panel>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="High-priority gaps" subtitle="Two or more levels below the requirement" testId="analyzer-high-priority-panel">
                <GapList items={shown.high_priority} tone="rose" testPrefix="high-priority" empty="No high-priority gaps." />
              </Panel>
              <Panel title="Medium-priority gaps" subtitle="One level below the requirement" testId="analyzer-medium-priority-panel">
                <GapList items={shown.medium_priority} tone="amber" testPrefix="medium-priority" empty="No medium-priority gaps." />
              </Panel>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="Personalized recommendations" action={<DemoBadge label="Rule-based" />} testId="analyzer-recommendations-panel">
                {shown.recommendations.length ? (
                  <ul className="space-y-4">
                    {shown.recommendations.map((r) => (
                      <li key={r.skill_id} className="flex gap-3" data-testid={`recommendation-${r.skill_id}`}>
                        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{r.title}</p>
                          <p className="text-xs leading-relaxed text-slate-500">{r.detail}</p>
                          {r.resource && (
                            <a href={r.resource.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline" data-testid={`recommendation-resource-${r.skill_id}`}>
                              {r.resource.title} <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500" data-testid="analyzer-recommendations-empty">No recommendations — you meet every requirement.</p>
                )}
              </Panel>
              <Panel title="Suggested next steps" testId="analyzer-next-steps-panel">
                <ol className="space-y-3">
                  {shown.next_steps.map((s, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-700" data-testid={`next-step-${i}`}>
                      <Footprints className="mt-0.5 size-4 shrink-0 text-teal-600" /> {s}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600" data-testid="analyzer-study-plan-note">{shown.study_plan_note}</p>
                {!stale && <Link to="/roadmap" className={cn(buttonVariants({ size: "sm" }), "mt-4")} data-testid="analyzer-go-roadmap">Go to Learning Roadmap</Link>}
              </Panel>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
