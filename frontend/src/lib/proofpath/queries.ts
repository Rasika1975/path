// TanStack Query hooks over the ProofPath REST API. All reads/writes go through here.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiGet, apiPatch, apiPost, apiPut } from "@/lib/api";
import type {
  Activity, Profile, ProfileEnvelope, ProfileIn, Report, ReportEnvelope, Role, Roadmap,
  RoadmapSummary, TaskStatus, TaskStatusOut,
} from "./types";

export const qk = {
  roles: ["roles"] as const,
  profile: ["profile"] as const,
  report: ["report", "latest"] as const,
  roadmaps: ["roadmaps"] as const,
  roadmap: (id: string) => ["roadmap", id] as const,
  activity: ["activity"] as const,
};

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = (err.body as { detail?: unknown } | null)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return "Some fields are invalid. Please check the form.";
    if (err.status === 401) return "Your session has expired. Please sign in again.";
    if (err.status >= 500) return "The server is unavailable right now. Please try again shortly.";
    return `Request failed (${err.status}).`;
  }
  return "Network error — check your connection and try again.";
}

export const useRoles = () => useQuery({ queryKey: qk.roles, queryFn: () => apiGet<Role[]>("/roles"), staleTime: 5 * 60_000 });
export const useProfile = () => useQuery({ queryKey: qk.profile, queryFn: async () => (await apiGet<ProfileEnvelope>("/me/profile")).profile });
export const useLatestReport = () => useQuery({ queryKey: qk.report, queryFn: async () => (await apiGet<ReportEnvelope>("/me/reports/latest")).report });
export const useRoadmaps = () => useQuery({ queryKey: qk.roadmaps, queryFn: () => apiGet<RoadmapSummary[]>("/me/roadmaps") });
export const useRoadmap = (id: string | undefined) =>
  useQuery({ queryKey: qk.roadmap(id ?? ""), queryFn: () => apiGet<Roadmap>(`/me/roadmaps/${id}`), enabled: !!id });
export const useActivity = () => useQuery({ queryKey: qk.activity, queryFn: () => apiGet<Activity[]>("/me/activity") });

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileIn) => apiPut<Profile>("/me/profile", body),
    onSuccess: (profile) => {
      qc.setQueryData(qk.profile, profile);
      qc.invalidateQueries({ queryKey: qk.activity });
    },
  });
}

export function useRunAnalysis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiPost<Report>("/me/reports"),
    onSuccess: (report) => {
      qc.setQueryData(qk.report, report);
      qc.invalidateQueries({ queryKey: qk.activity });
    },
  });
}

export function useGenerateRoadmap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiPost<Roadmap>("/me/roadmaps"),
    onSuccess: (roadmap) => {
      qc.setQueryData(qk.roadmap(roadmap.id), roadmap);
      qc.invalidateQueries({ queryKey: qk.roadmaps });
      qc.invalidateQueries({ queryKey: qk.activity });
    },
  });
}

export function useSetTaskStatus(roadmapId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      apiPatch<TaskStatusOut>(`/me/roadmaps/${roadmapId}/tasks/${taskId}`, { status }),
    onMutate: async ({ taskId, status }) => {
      const key = qk.roadmap(roadmapId);
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<Roadmap>(key);
      if (prev) {
        const weeks = prev.weeks.map((w) => ({
          ...w,
          tasks: w.tasks.map((t) => (t.id === taskId ? { ...t, status, completed_at: status === "completed" ? new Date().toISOString() : null } : t)),
        }));
        const completed = weeks.reduce((s, w) => s + w.tasks.filter((t) => t.status === "completed").length, 0);
        qc.setQueryData<Roadmap>(key, { ...prev, weeks, completed_tasks: completed });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk.roadmap(roadmapId), ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: qk.roadmap(roadmapId) });
      qc.invalidateQueries({ queryKey: qk.roadmaps });
      qc.invalidateQueries({ queryKey: qk.activity });
    },
  });
}

export function useResetRoadmap(roadmapId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiPost<Roadmap>(`/me/roadmaps/${roadmapId}/reset`),
    onSuccess: (roadmap) => {
      qc.setQueryData(qk.roadmap(roadmapId), roadmap);
      qc.invalidateQueries({ queryKey: qk.roadmaps });
      qc.invalidateQueries({ queryKey: qk.activity });
    },
  });
}

/** True when the latest report matches the current profile (same role, no edits since). */
export function isReportCurrent(report: Report | null | undefined, profile: Profile | null | undefined): boolean {
  return !!report && !!profile && report.role_id === profile.target_role &&
    new Date(report.profile_updated_at).getTime() === new Date(profile.updated_at).getTime();
}
