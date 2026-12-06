// Mirrors backend/models/interview.py — keep both in sync by hand.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPut } from "@/lib/api";

export type QStatus = "new" | "attempted" | "completed";
export type SourceType = "reported" | "guide" | "practice";
export type QKind = "coding" | "technical" | "mcq" | "assignment";
export type Difficulty = "Easy" | "Medium" | "Hard";

export interface CompanyRole { role_id: string; title: string; skills: string[]; requirement: string }
export interface Company {
  id: string; name: string; website: string | null; location: string; description: string; source: string;
  process: string[]; evidence: string | null; roles: CompanyRole[]; question_count: number;
}
export interface SampleIO { input: string; output: string }
export interface TestCase { label: string; code: string; expected: unknown }
export interface CodeTests { fn_name: string; starter: string; cases: TestCase[] }
export interface MCQ { options: string[]; answer_index: number }
export interface RunResult { passed: number; total: number }
export interface Progress {
  status: QStatus; answer: string | null; mcq_choice: number | null; last_result: RunResult | null;
  attempts: number; updated_at: string; completed_at: string | null;
}
export interface QuestionSummary {
  id: string; source_type: SourceType; kind: QKind; title: string; difficulty: Difficulty;
  difficulty_source: "pdf" | "proofpath"; topic: string; company_ids: string[]; role_ids: string[];
  round: string; skill_ids: string[]; status: QStatus;
}
export interface QuestionDetail extends QuestionSummary {
  statement: string; pdf_hint: string | null; hints: string[]; solution: string; explanation: string;
  sample_io: SampleIO[]; tests: CodeTests | null; mcq: MCQ | null; evidence: string; progress: Progress | null;
}
export interface ProgressIn { answer?: string; mcq_choice?: number; last_result?: RunResult; status?: "attempted" | "completed" }
export interface Recommended { question: QuestionSummary; reasons: string[] }
export interface RecommendedOut { role_id: string | null; role_name: string | null; has_report: boolean; items: Recommended[] }
export interface BucketStat { key: string; total: number; attempted: number; completed: number }
export interface RecentPractice { question_id: string; title: string; status: QStatus; updated_at: string }
export interface InterviewStats {
  total: number; attempted: number; completed: number;
  by_difficulty: BucketStat[]; by_source: BucketStat[]; by_topic: BucketStat[]; recent: RecentPractice[];
}

export const SOURCE_LABEL: Record<SourceType, string> = {
  reported: "Company-reported",
  guide: "Startup guide · role-level",
  practice: "ProofPath practice",
};
export const SOURCE_TONE: Record<SourceType, string> = {
  reported: "border-teal-200 bg-teal-50 text-teal-800",
  guide: "border-blue-200 bg-blue-50 text-blue-800",
  practice: "border-violet-200 bg-violet-50 text-violet-800",
};
export const DIFF_TONE: Record<Difficulty, string> = {
  Easy: "bg-emerald-50 text-emerald-700",
  Medium: "bg-amber-50 text-amber-700",
  Hard: "bg-rose-50 text-rose-700",
};
export const KIND_LABEL: Record<QKind, string> = { coding: "Coding", technical: "Technical", mcq: "MCQ", assignment: "Practical assignment" };

const iq = {
  companies: ["interview", "companies"] as const,
  questions: ["interview", "questions"] as const,
  question: (id: string) => ["interview", "question", id] as const,
  stats: ["interview", "stats"] as const,
  recommended: ["interview", "recommended"] as const,
};

export const useCompanies = () => useQuery({ queryKey: iq.companies, queryFn: () => apiGet<Company[]>("/interview/companies"), staleTime: 5 * 60_000 });
export const useQuestions = () => useQuery({ queryKey: iq.questions, queryFn: () => apiGet<QuestionSummary[]>("/interview/questions") });
export const useQuestion = (id: string) => useQuery({ queryKey: iq.question(id), queryFn: () => apiGet<QuestionDetail>(`/interview/questions/${id}`) });
export const useInterviewStats = () => useQuery({ queryKey: iq.stats, queryFn: () => apiGet<InterviewStats>("/interview/stats") });
// Profile/report changes invalidate nothing here, so always refetch on mount to reflect the latest skills.
export const useRecommended = () => useQuery({ queryKey: iq.recommended, queryFn: () => apiGet<RecommendedOut>("/interview/recommended"), refetchOnMount: "always" });

export function useSaveProgress(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProgressIn) => apiPut<Progress>(`/interview/questions/${id}/progress`, body),
    onSuccess: (progress) => {
      qc.setQueryData<QuestionDetail>(iq.question(id), (prev) => (prev ? { ...prev, progress, status: progress.status } : prev));
      qc.invalidateQueries({ queryKey: iq.questions });
      qc.invalidateQueries({ queryKey: iq.stats });
      qc.invalidateQueries({ queryKey: iq.recommended });
      qc.invalidateQueries({ queryKey: ["activity"] });
    },
  });
}
