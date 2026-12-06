// Mirrors backend/models/proofpath.py — keep both in sync by hand.

export const PROFICIENCY_LEVELS = ["none", "beginner", "intermediate", "advanced"] as const;
export type Proficiency = (typeof PROFICIENCY_LEVELS)[number];
export type SkillStatus = "strength" | "developing" | "missing";
export type TaskStatus = "completed" | "pending";

export interface RoleSkill { id: string; name: string; required_level: Proficiency; weight: number; why: string }
export interface Role { id: string; name: string; description: string; skills: RoleSkill[] }

export interface ProfileIn { name: string; target_role: string; skills: Record<string, Proficiency>; daily_hours: number }
export interface Profile {
  name: string;
  email: string | null;
  target_role: string;
  target_role_name: string;
  skills: Record<string, Proficiency>;
  daily_hours: number;
  created_at: string;
  updated_at: string;
}
export interface ProfileEnvelope { profile: Profile | null }

export interface Resource { title: string; url: string }

export interface SkillResult {
  skill_id: string; name: string; level: Proficiency; required_level: Proficiency;
  current: number; target: number; gap: number; weight: number; status: SkillStatus;
}
export interface GapItem { skill_id: string; name: string; gap: number; level: Proficiency; required_level: Proficiency; reason: string; why: string }
export interface Recommendation { skill_id: string; title: string; detail: string; resource: Resource | null }

export interface Report {
  id: string; engine: string; role_id: string; role_name: string;
  created_at: string; profile_updated_at: string;
  readiness: number; readiness_band: string; summary: string;
  results: SkillResult[]; strengths: string[]; missing: string[];
  high_priority: GapItem[]; medium_priority: GapItem[];
  recommendations: Recommendation[]; next_steps: string[]; study_plan_note: string;
}
export interface ReportEnvelope { report: Report | null }

export interface RoadmapTask {
  id: string; week: number; day: number; topic: string; description: string;
  skill_id: string; skill_name: string; minutes: number; objective: string; exercise: string;
  deliverable: string; is_project: boolean; status: TaskStatus; completed_at: string | null;
}
export interface RoadmapWeek { week: number; title: string; objective: string; skills: string[]; deliverable: string; resources: Resource[]; tasks: RoadmapTask[] }
export interface Roadmap {
  id: string; engine: string; role_id: string; role_name: string; report_id: string;
  daily_hours: number; tasks_per_day: number; created_at: string;
  total_tasks: number; completed_tasks: number; weeks: RoadmapWeek[];
}
export interface RoadmapSummary {
  id: string; role_id: string; role_name: string; report_id: string; daily_hours: number;
  created_at: string; total_tasks: number; completed_tasks: number;
}
export interface TaskStatusOut { task_id: string; status: TaskStatus; completed_at: string | null; completed_tasks: number; total_tasks: number }

export type ActivityType = "profile" | "analysis" | "roadmap" | "task" | "reset";
export interface Activity { id: string; type: ActivityType; message: string; at: string }
