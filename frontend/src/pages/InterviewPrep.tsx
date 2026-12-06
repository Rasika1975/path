import { Link, useSearchParams } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Building2, CheckCircle2, Circle, CircleDot, ExternalLink, Globe, ListChecks, MapPin, Sparkles, Target, Trophy, UserRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorNotice, LoadingBlock, PageHeader, Panel, ProgressBar, StatCard } from "@/components/proofpath/shared";
import { errorMessage, useRoles } from "@/lib/proofpath/queries";
import {
  DIFF_TONE, KIND_LABEL, SOURCE_LABEL, SOURCE_TONE, useCompanies, useInterviewStats, useQuestions, useRecommended,
  type Company, type QStatus, type QuestionSummary, type SourceType,
} from "@/lib/proofpath/interview";
import { cn } from "@/lib/utils";

const TABS = ["recommended", "companies", "questions", "progress"] as const;

function StatusIcon({ status }: { status: QStatus }) {
  if (status === "completed") return <CheckCircle2 className="size-4 text-teal-600" aria-label="Completed" />;
  if (status === "attempted") return <CircleDot className="size-4 text-amber-500" aria-label="Attempted" />;
  return <Circle className="size-4 text-slate-300" aria-label="Not started" />;
}

export function QuestionBadges({ q }: { q: Pick<QuestionSummary, "source_type" | "difficulty" | "topic" | "kind"> }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-semibold", SOURCE_TONE[q.source_type])}>{SOURCE_LABEL[q.source_type]}</span>
      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", DIFF_TONE[q.difficulty])}>{q.difficulty}</span>
      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{KIND_LABEL[q.kind]}</span>
      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">{q.topic}</span>
    </div>
  );
}

function QuestionRow({ q, companyNames, reasons }: { q: QuestionSummary; companyNames: Record<string, string>; reasons?: string[] }) {
  const companies = q.company_ids.map((c) => companyNames[c] ?? c);
  return (
    <li data-testid={`question-row-${q.id}`} className="rounded-xl border border-slate-200 bg-white p-4 transition-[box-shadow,border-color] duration-150 hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start gap-3">
        <span className="mt-0.5"><StatusIcon status={q.status} /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-slate-900">{q.title}</p>
          <div className="mt-1.5"><QuestionBadges q={q} /></div>
          {companies.length > 0 && (
            <p className="mt-1.5 text-xs text-slate-500">
              {q.source_type === "reported" ? "Reported at: " : "Guide target companies: "}
              <span className="text-slate-700">{companies.slice(0, 4).join(", ")}{companies.length > 4 ? ` +${companies.length - 4}` : ""}</span>
            </p>
          )}
          {reasons && reasons.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5" data-testid={`question-reasons-${q.id}`}>
              {reasons.map((r) => <li key={r} className="rounded-md bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-800">{r}</li>)}
            </ul>
          )}
        </div>
        <Link to={`/interview/q/${q.id}`} className={buttonVariants({ size: "sm", variant: q.status === "completed" ? "outline" : "default" })} data-testid={`question-open-${q.id}`}>
          {q.status === "completed" ? "Review" : q.status === "attempted" ? "Continue" : "Solve"}
        </Link>
      </div>
    </li>
  );
}

function FilterSelect({ id, value, onChange, options, placeholder }: { id: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder: string }) {
  const label = (v: string) => (v === "all" ? placeholder : options.find((o) => o.value === v)?.label ?? v);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full" data-testid={`filter-${id}`}><SelectValue>{(v) => label(v as string)}</SelectValue></SelectTrigger>
      <SelectContent>
        <SelectItem value="all" data-testid={`filter-${id}-all`}>{placeholder}</SelectItem>
        {options.map((o) => <SelectItem key={o.value} value={o.value} data-testid={`filter-${id}-${o.value}`}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function CompanyCard({ c, roleNames, onPractice }: { c: Company; roleNames: Record<string, string>; onPractice: (company: string, role: string) => void }) {
  const q = encodeURIComponent(c.name);
  return (
    <article data-testid={`company-card-${c.id}`} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold tracking-tight text-slate-900">{c.name}</h3>
          <p className="mt-0.5 text-[13px] text-slate-500">{c.description}</p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{c.question_count} Qs</span>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><MapPin className="size-3.5" /> {c.location}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        {c.website ? (
          <a href={c.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline" data-testid={`company-website-${c.id}`}>
            <Globe className="size-3.5" /> {c.website.replace(/^https?:\/\/(www\.)?/, "")}
          </a>
        ) : (
          <span className="text-slate-500" data-testid={`company-website-unverified-${c.id}`}>Homepage not verified</span>
        )}
        <a href={`https://www.linkedin.com/search/results/companies/?keywords=${q}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 hover:underline">LinkedIn <ExternalLink className="size-3" /></a>
        <a href={`https://wellfound.com/search?query=${q}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 hover:underline">Wellfound <ExternalLink className="size-3" /></a>
      </div>
      {c.website && <p className="mt-1 text-[10px] text-slate-400">Homepage added by ProofPath (not listed in the source PDF).</p>}

      <ul className="mt-4 flex-1 space-y-3">
        {c.roles.map((r) => (
          <li key={r.role_id + r.title} className="rounded-xl bg-slate-50 p-3" data-testid={`company-role-${c.id}-${r.role_id}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">{r.title}</p>
                <p className="text-[11px] font-medium text-slate-500">{roleNames[r.role_id] ?? r.role_id}</p>
              </div>
              <button type="button" onClick={() => onPractice(c.id, r.role_id)} className="shrink-0 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-700" data-testid={`company-practice-${c.id}-${r.role_id}`}>
                Practice
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">{r.skills.map((s) => <span key={s} className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700">{s}</span>)}</div>
            <p className="mt-2 text-xs text-slate-600"><span className="font-semibold text-slate-700">Required:</span> {r.requirement}</p>
          </li>
        ))}
      </ul>
      {c.process.length > 0 && (
        <details className="mt-3 text-xs text-slate-600" data-testid={`company-process-${c.id}`}>
          <summary className="cursor-pointer font-semibold text-slate-700">Reported interview process</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4">{c.process.map((p) => <li key={p}>{p}</li>)}</ol>
          {c.evidence && <p className="mt-2 text-[11px] text-slate-500">{c.evidence}</p>}
        </details>
      )}
    </article>
  );
}

export default function InterviewPrep() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS as readonly string[]).includes(params.get("tab") ?? "") ? params.get("tab")! : "recommended";
  const f = { company: params.get("company") ?? "all", role: params.get("role") ?? "all", topic: params.get("topic") ?? "all", difficulty: params.get("difficulty") ?? "all", source: params.get("source") ?? "all" };
  const companiesQ = useCompanies();
  const questionsQ = useQuestions();
  const statsQ = useInterviewStats();
  const recQ = useRecommended();
  const rolesQ = useRoles();

  // Functional update: always builds on the latest URL, so quick successive changes never clobber each other.
  const set = (patch: Record<string, string>) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => (v === "all" ? next.delete(k) : next.set(k, v)));
      return next;
    }, { replace: true });
  };
  const roleNames = Object.fromEntries((rolesQ.data ?? []).map((r) => [r.id, r.name]));
  const companyNames = Object.fromEntries((companiesQ.data ?? []).map((c) => [c.id, c.name]));
  const all = questionsQ.data ?? [];
  const topics = [...new Set(all.map((q) => q.topic))].sort();
  const filtered = all.filter((q) =>
    (f.company === "all" || q.company_ids.includes(f.company)) && (f.role === "all" || q.role_ids.includes(f.role)) &&
    (f.topic === "all" || q.topic === f.topic) && (f.difficulty === "all" || q.difficulty === f.difficulty) && (f.source === "all" || q.source_type === f.source));
  const roleFilterCompanies = (companiesQ.data ?? []).filter((c) => f.role === "all" || c.roles.some((r) => r.role_id === f.role));
  const stats = statsQ.data;
  const pct = stats && stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const loadErr = companiesQ.error ?? questionsQ.error;

  return (
    <div>
      <PageHeader eyebrow="Interview Prep" title="Startup Interview Prep" description="Startup companies, their internship requirements and role-specific interview questions — from your uploaded research, plus clearly labelled ProofPath practice." />
      {loadErr && <ErrorNotice message={errorMessage(loadErr)} onRetry={() => { void companiesQ.refetch(); void questionsQ.refetch(); }} testId="interview-error" />}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard testId="interview-stat-attempted" icon={<Target className="size-4" />} label="Questions attempted" tone="amber" value={stats?.attempted ?? 0} hint="saved to your account" />
        <StatCard testId="interview-stat-completed" icon={<CheckCircle2 className="size-4" />} label="Questions completed" tone="teal" value={stats?.completed ?? 0} hint={`of ${stats?.total ?? all.length} questions`} />
        <StatCard testId="interview-stat-completion" icon={<Trophy className="size-4" />} label="Completion" tone="blue" value={`${pct}%`} hint={<ProgressBar value={pct} className="mt-1.5" />} />
        <StatCard testId="interview-stat-companies" icon={<Building2 className="size-4" />} label="Companies" tone="purple" value={companiesQ.data?.length ?? 0} hint="from the uploaded PDFs" />
      </div>

      <Tabs value={tab} onValueChange={(v) => { if (String(v) !== tab) set({ tab: String(v) }); }}>
        <TabsList className="mb-5 h-auto w-full flex-wrap justify-start gap-1 bg-slate-100 p-1 sm:w-auto">
          <TabsTrigger value="recommended" className="h-9 px-3" data-testid="interview-tab-recommended"><Sparkles className="size-4" /> Recommended For You</TabsTrigger>
          <TabsTrigger value="companies" className="h-9 px-3" data-testid="interview-tab-companies"><Building2 className="size-4" /> Companies</TabsTrigger>
          <TabsTrigger value="questions" className="h-9 px-3" data-testid="interview-tab-questions"><ListChecks className="size-4" /> Practice Questions</TabsTrigger>
          <TabsTrigger value="progress" className="h-9 px-3" data-testid="interview-tab-progress"><Trophy className="size-4" /> My Practice</TabsTrigger>
        </TabsList>

        <TabsContent value="recommended">
          {recQ.isLoading ? <LoadingBlock className="h-48" /> : recQ.error ? <ErrorNotice message={errorMessage(recQ.error)} onRetry={() => void recQ.refetch()} testId="recommended-error" />
            : !recQ.data?.role_id ? (
              <EmptyState testId="recommended-no-profile" icon={<UserRound className="size-5" />} title="Complete your profile for recommendations" description="Recommendations use your career role, skill levels and Skill Analyzer gaps." actionLabel="Go to My Profile" actionTo="/profile" />
            ) : (
              <div>
                <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900" data-testid="recommended-basis">
                  Personalised for <strong>{recQ.data.role_name}</strong> using your profile levels{recQ.data.has_report ? " and latest Skill Analyzer gaps" : ""}. Rule-based — weak skills first, difficulty matched to your level, plus a few questions on your strengths.
                  {!recQ.data.has_report && <> <Link to="/skill-analyzer" className="font-semibold underline">Run the Skill Analyzer</Link> for gap-based picks.</>}
                </div>
                {recQ.data.items.length ? (
                  <ul className="space-y-3" data-testid="recommended-list">{recQ.data.items.map((r) => <QuestionRow key={r.question.id} q={r.question} companyNames={companyNames} reasons={r.reasons} />)}</ul>
                ) : (
                  <EmptyState testId="recommended-empty" icon={<CheckCircle2 className="size-5" />} title="You've completed every recommended question" description="Browse all practice questions or pick a company to keep going." />
                )}
              </div>
            )}
        </TabsContent>

        <TabsContent value="companies">
          <div className="mb-4 flex flex-wrap gap-2" data-testid="company-role-chips">
            {[{ id: "all", name: "All roles" }, ...(rolesQ.data ?? [])].map((r) => (
              <button key={r.id} type="button" onClick={() => set({ role: r.id })} data-testid={`company-role-chip-${r.id}`}
                className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-150", f.role === r.id ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")}>
                {r.name.replace(" Intern", "")}
              </button>
            ))}
          </div>
          {companiesQ.isLoading ? <LoadingBlock className="h-64" /> : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" data-testid="company-grid">
              {roleFilterCompanies.map((c) => <CompanyCard key={c.id} c={c} roleNames={roleNames} onPractice={(company, role) => set({ tab: "questions", company, role })} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="questions">
          <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5" data-testid="question-filters">
            <FilterSelect id="company" value={f.company} onChange={(v) => set({ company: v })} placeholder="All companies" options={(companiesQ.data ?? []).map((c) => ({ value: c.id, label: c.name }))} />
            <FilterSelect id="role" value={f.role} onChange={(v) => set({ role: v })} placeholder="All roles" options={(rolesQ.data ?? []).map((r) => ({ value: r.id, label: r.name }))} />
            <FilterSelect id="topic" value={f.topic} onChange={(v) => set({ topic: v })} placeholder="All topics" options={topics.map((t) => ({ value: t, label: t }))} />
            <FilterSelect id="difficulty" value={f.difficulty} onChange={(v) => set({ difficulty: v })} placeholder="All difficulties" options={["Easy", "Medium", "Hard"].map((d) => ({ value: d, label: d }))} />
            <FilterSelect id="source" value={f.source} onChange={(v) => set({ source: v })} placeholder="All sources" options={(["reported", "guide", "practice"] as SourceType[]).map((s) => ({ value: s, label: SOURCE_LABEL[s] }))} />
          </div>
          {f.company !== "all" && (
            <p className="mb-3 text-xs text-slate-500" data-testid="company-filter-note">Showing questions linked to {companyNames[f.company]} in the PDFs. ProofPath practice questions are not tied to any company — clear the company filter to see them.</p>
          )}
          <p className="mb-3 text-sm text-slate-600" data-testid="question-count">{filtered.length} question{filtered.length === 1 ? "" : "s"}</p>
          {questionsQ.isLoading ? <LoadingBlock className="h-64" /> : filtered.length ? (
            <ul className="space-y-3" data-testid="question-list">{filtered.map((q) => <QuestionRow key={q.id} q={q} companyNames={companyNames} />)}</ul>
          ) : (
            <EmptyState testId="questions-empty" icon={<ListChecks className="size-5" />} title="No questions match these filters" description="The PDFs don't report questions for every company and role. Try another role or clear a filter." />
          )}
        </TabsContent>

        <TabsContent value="progress">
          {!stats ? <LoadingBlock className="h-48" /> : stats.attempted === 0 ? (
            <EmptyState testId="practice-empty" icon={<Target className="size-5" />} title="No practice yet" description="Open any question and run tests, answer an MCQ or save notes — your progress is saved to your account." />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2" data-testid="practice-dashboard">
              {[{ t: "By difficulty", rows: stats.by_difficulty, label: (k: string) => k }, { t: "By source", rows: stats.by_source, label: (k: string) => SOURCE_LABEL[k as SourceType] ?? k }].map((b) => (
                <Panel key={b.t} title={b.t} testId={`practice-${b.t.replace(/\s+/g, "-").toLowerCase()}`}>
                  <ul className="space-y-3">{b.rows.map((r) => (
                    <li key={r.key}>
                      <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-slate-700">{b.label(r.key)}</span><span className="text-slate-500">{r.completed} done · {r.attempted} attempted / {r.total}</span></div>
                      <ProgressBar value={r.total ? Math.round((r.completed / r.total) * 100) : 0} barClassName="bg-teal-600" />
                    </li>))}</ul>
                </Panel>
              ))}
              <Panel title="Top topics" testId="practice-topics">
                <ul className="space-y-3">{stats.by_topic.slice(0, 8).map((r) => (
                  <li key={r.key}><div className="mb-1 flex justify-between text-xs"><span className="font-medium text-slate-700">{r.key}</span><span className="text-slate-500">{r.completed}/{r.total}</span></div><ProgressBar value={r.total ? Math.round((r.completed / r.total) * 100) : 0} barClassName="bg-violet-600" /></li>))}</ul>
              </Panel>
              <Panel title="Recent practice" testId="practice-recent">
                <ul className="space-y-3">{stats.recent.map((r) => (
                  <li key={r.question_id} className="flex items-center gap-3">
                    <StatusIcon status={r.status} />
                    <Link to={`/interview/q/${r.question_id}`} className="min-w-0 flex-1 truncate text-sm text-slate-800 hover:underline">{r.title}</Link>
                    <span className="shrink-0 text-xs text-slate-400">{formatDistanceToNow(new Date(r.updated_at), { addSuffix: true })}</span>
                  </li>))}</ul>
              </Panel>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
