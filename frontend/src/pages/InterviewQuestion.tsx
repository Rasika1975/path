import { useState, type KeyboardEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Eye, Lightbulb, Loader2, Play, RotateCcw, Save, ShieldCheck, XCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ErrorNotice, LoadingBlock, Panel } from "@/components/proofpath/shared";
import { QuestionBadges } from "@/pages/InterviewPrep";
import { errorMessage } from "@/lib/proofpath/queries";
import { useCompanies, useQuestion, useSaveProgress, type QuestionDetail } from "@/lib/proofpath/interview";
import { runTests, type RunOutput } from "@/lib/proofpath/runTests";
import { cn } from "@/lib/utils";

function onTab(e: KeyboardEvent<HTMLTextAreaElement>, setValue: (v: string) => void) {
  if (e.key !== "Tab") return;
  e.preventDefault();
  const el = e.currentTarget;
  const { selectionStart: s, selectionEnd: end, value } = el;
  setValue(value.slice(0, s) + "  " + value.slice(end));
  requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 2; });
}

function Workspace({ q }: { q: QuestionDetail }) {
  const save = useSaveProgress(q.id);
  const [answer, setAnswer] = useState(q.progress?.answer ?? q.tests?.starter ?? "");
  const [choice, setChoice] = useState<number | null>(q.progress?.mcq_choice ?? null);
  const [submitted, setSubmitted] = useState(q.progress?.mcq_choice != null);
  const [run, setRun] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const done = q.progress?.status === "completed";
  const err = (e: unknown) => toast.error("Could not save progress", { description: errorMessage(e) });

  async function onRun() {
    if (!q.tests) return;
    setRunning(true);
    const out = await runTests(answer, q.tests.cases);
    setRun(out);
    setRunning(false);
    const passed = out.results.filter((r) => r.ok).length;
    save.mutate({ answer, last_result: { passed, total: out.results.length } }, { onError: err });
  }

  return (
    <div className="space-y-4">
      {q.kind === "mcq" && q.mcq ? (
        <Panel title="Choose one answer" testId="mcq-panel">
          <div className="space-y-2" role="radiogroup">
            {q.mcq.options.map((o, i) => {
              const correct = submitted && i === q.mcq!.answer_index;
              const wrong = submitted && i === choice && i !== q.mcq!.answer_index;
              return (
                <button key={o} type="button" role="radio" aria-checked={choice === i} disabled={submitted} onClick={() => setChoice(i)} data-testid={`mcq-option-${i}`}
                  className={cn("flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors duration-150",
                    correct ? "border-teal-500 bg-teal-50 text-teal-900" : wrong ? "border-rose-400 bg-rose-50 text-rose-900" : choice === i ? "border-blue-600 bg-blue-50 text-slate-900" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50")}>
                  <span className="font-mono text-xs text-slate-400">{String.fromCharCode(65 + i)}</span> <span className="whitespace-pre-wrap">{o}</span>
                </button>
              );
            })}
          </div>
          {submitted ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className={cn("text-sm font-semibold", choice === q.mcq.answer_index ? "text-teal-700" : "text-rose-700")} data-testid="mcq-result">{choice === q.mcq.answer_index ? "Correct!" : "Not quite — see the explanation."}</p>
              <Button size="sm" variant="outline" onClick={() => { setSubmitted(false); setChoice(null); }} data-testid="mcq-retry"><RotateCcw className="size-3.5" /> Try again</Button>
            </div>
          ) : (
            <Button className="mt-4" disabled={choice === null || save.isPending} data-testid="mcq-submit"
              onClick={() => { setSubmitted(true); save.mutate({ mcq_choice: choice! }, { onError: err }); }}>Submit answer</Button>
          )}
        </Panel>
      ) : (
        <Panel title={q.kind === "coding" ? "Code editor · JavaScript" : "Your answer / notes"} subtitle={q.kind === "coding" ? "Runs in your browser against ProofPath practice test cases" : "Draft your answer the way you'd explain it in the interview"} testId="answer-panel">
          <Textarea value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => onTab(e, setAnswer)} spellCheck={false} data-testid="answer-editor"
            className={cn("min-h-64 resize-y", q.kind === "coding" && "bg-[#0B192C] font-mono text-[13px] leading-relaxed text-slate-100 caret-sky-400")} placeholder={q.kind === "coding" ? "" : "Write your answer…"} />
          <div className="mt-3 flex flex-wrap gap-2">
            {q.tests && <Button onClick={() => void onRun()} disabled={running} data-testid="run-tests-button">{running ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />} Run tests</Button>}
            <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate({ answer }, { onSuccess: () => toast.success("Answer saved"), onError: err })} data-testid="save-answer-button"><Save className="size-4" /> Save answer</Button>
            {q.tests && <Button variant="ghost" onClick={() => setAnswer(q.tests!.starter)} data-testid="reset-code-button"><RotateCcw className="size-4" /> Reset code</Button>}
          </div>
          {q.progress?.last_result && !run && <p className="mt-2 text-xs text-slate-500" data-testid="last-run-result">Last run: {q.progress.last_result.passed}/{q.progress.last_result.total} tests passed</p>}
        </Panel>
      )}

      {run && (
        <Panel title={`Test results · ${run.results.filter((r) => r.ok).length}/${run.results.length} passed`} subtitle="Practice test cases written by ProofPath (not from the company)" testId="test-results">
          <ul className="space-y-2">
            {run.results.map((r, i) => (
              <li key={r.label} className={cn("rounded-lg border px-3 py-2 text-xs", r.ok ? "border-teal-200 bg-teal-50" : "border-rose-200 bg-rose-50")} data-testid={`test-result-${i}`}>
                <p className="flex items-center gap-1.5 font-semibold text-slate-800">{r.ok ? <CheckCircle2 className="size-3.5 text-teal-600" /> : <XCircle className="size-3.5 text-rose-600" />} {r.label}</p>
                {!r.ok && <p className="mt-1 font-mono text-slate-600">{r.error ? `Error: ${r.error}` : `Expected ${r.expected}, got ${r.actual}`}</p>}
              </li>
            ))}
          </ul>
          {run.logs.length > 0 && <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100" data-testid="console-output">{run.logs.join("\n")}</pre>}
        </Panel>
      )}

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        {done ? (
          <>
            <p className="flex items-center gap-2 text-sm font-semibold text-teal-700" data-testid="question-completed-label"><CheckCircle2 className="size-4" /> Marked as completed</p>
            <Button variant="outline" size="sm" disabled={save.isPending} onClick={() => save.mutate({ status: "attempted" }, { onError: err })} data-testid="mark-incomplete-button">Mark as not completed</Button>
          </>
        ) : (
          <Button disabled={save.isPending} onClick={() => save.mutate({ status: "completed", answer: q.kind === "mcq" ? undefined : answer }, { onSuccess: () => toast.success("Marked as completed"), onError: err })} data-testid="mark-complete-button">
            <CheckCircle2 className="size-4" /> Mark as completed
          </Button>
        )}
        {q.progress && <span className="text-xs text-slate-500">{q.progress.attempts} attempt{q.progress.attempts === 1 ? "" : "s"} saved</span>}
      </div>
    </div>
  );
}

export default function InterviewQuestion() {
  const { id = "" } = useParams();
  const qQ = useQuestion(id);
  const companiesQ = useCompanies();
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const q = qQ.data;
  const companyNames = Object.fromEntries((companiesQ.data ?? []).map((c) => [c.id, c.name]));
  const back = <Link to="/interview?tab=questions" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900" data-testid="back-to-questions"><ArrowLeft className="size-4" /> All questions</Link>;

  if (qQ.error) return <div>{back}<ErrorNotice message={errorMessage(qQ.error)} onRetry={() => void qQ.refetch()} testId="question-error" /></div>;
  if (!q) return <div>{back}<div className="grid gap-6 lg:grid-cols-2"><LoadingBlock className="h-96" /><LoadingBlock className="h-96" /></div></div>;

  return (
    <div>
      {back}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" data-testid="question-statement-panel">
            <QuestionBadges q={q} />
            <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl" data-testid="question-title">{q.title}</h1>
            {q.company_ids.length > 0 && (
              <p className="mt-1 text-sm text-slate-600" data-testid="question-companies">
                {q.source_type === "reported" ? "Reported at " : "Guide target companies: "}<span className="font-semibold">{q.company_ids.map((c) => companyNames[c] ?? c).join(", ")}</span>{q.round && ` · ${q.round}`}
              </p>
            )}
            <div className={cn("mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs", q.source_type === "practice" ? "border-violet-200 bg-violet-50 text-violet-900" : "border-slate-200 bg-slate-50 text-slate-700")} data-testid="question-evidence">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" /> <span>{q.evidence}{q.difficulty_source === "proofpath" && " Difficulty estimated by ProofPath."}</span>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800" data-testid="question-statement">{q.statement}</p>
            {q.tests && <p className="mt-3 text-sm text-slate-600">Implement <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px]">{q.tests.fn_name}</code> in the editor. Practice spec and tests are added by ProofPath.</p>}
            {q.sample_io.length > 0 && (
              <div className="mt-4 space-y-2" data-testid="sample-io">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Sample (ProofPath)</p>
                {q.sample_io.map((s) => (
                  <div key={s.input} className="rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700"><p><span className="text-slate-400">Input:</span> {s.input}</p><p><span className="text-slate-400">Output:</span> {s.output}</p></div>
                ))}
              </div>
            )}
            {q.tests && (
              <div className="mt-4" data-testid="test-case-list">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Test cases ({q.tests.cases.length})</p>
                <ul className="mt-1 list-disc pl-5 text-xs text-slate-600">{q.tests.cases.map((c) => <li key={c.label}>{c.label}</li>)}</ul>
              </div>
            )}
          </section>

          <Panel title="Hints" testId="hints-panel">
            {q.pdf_hint && <p className="mb-3 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-900" data-testid="pdf-hint"><span className="font-semibold">Hint from the source PDF:</span> {q.pdf_hint}</p>}
            <ol className="space-y-2">{q.hints.slice(0, hintsShown).map((h, i) => <li key={h} className="flex gap-2 text-sm text-slate-700" data-testid={`hint-${i}`}><Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" /> {h}</li>)}</ol>
            {hintsShown < q.hints.length && <Button variant="outline" size="sm" className="mt-2" onClick={() => setHintsShown((n) => n + 1)} data-testid="show-hint-button"><Lightbulb className="size-3.5" /> Show hint {hintsShown + 1} of {q.hints.length}</Button>}
          </Panel>

          <Panel title="Solution & explanation" testId="solution-panel">
            {showSolution ? (
              <div data-testid="solution-content">
                <p className="mb-2 rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">Suggested solution by ProofPath — not an official answer from the company or the PDF.</p>
                <pre className="overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-800">{q.solution}</pre>
                {q.explanation && <p className="mt-3 text-sm text-slate-700"><span className="font-semibold">Explanation:</span> {q.explanation}</p>}
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowSolution(true)} data-testid="show-solution-button"><Eye className="size-3.5" /> Reveal suggested solution</Button>
            )}
          </Panel>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Workspace key={q.id} q={q} />
          <Link to="/interview" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mt-3")} data-testid="back-to-recommended">Back to Recommended For You</Link>
        </div>
      </div>
    </div>
  );
}
