// Domain types for ProofPath. These mirror the shapes the future Node/Mongo API will return.

export const PROFICIENCY_LEVELS = ["none", "beginner", "intermediate", "advanced"] as const;
export type Proficiency = (typeof PROFICIENCY_LEVELS)[number];

export type SkillId = "html" | "css" | "javascript" | "react" | "responsive" | "rest-apis" | "git";

export interface SkillDef {
  id: SkillId;
  name: string;
  target: Proficiency; // level expected for the target role
  weight: number; // relative importance for the role (0-100)
}

export interface StudentProfile {
  name: string;
  targetRole: string;
  skills: Record<SkillId, Proficiency>;
  dailyHours: number;
  updatedAt: string; // ISO
}

export type SkillStatus = "strength" | "developing" | "missing";

export interface SkillResult {
  skillId: SkillId;
  name: string;
  level: Proficiency;
  current: number;
  target: number;
  gap: number;
  status: SkillStatus;
}

export interface PriorityArea {
  skillId: SkillId;
  name: string;
  gap: number;
  reason: string;
}

export interface Recommendation {
  skillId: SkillId;
  title: string;
  detail: string;
}

export interface SkillAnalysis {
  engine: "demo-rules-v1";
  generatedAt: string;
  profileUpdatedAt: string;
  readiness: number; // 0-100
  results: SkillResult[];
  strengths: SkillId[];
  missing: SkillId[];
  priorities: PriorityArea[];
  recommendations: Recommendation[];
  studyPlanNote: string;
}

export interface RoadmapTask {
  id: string;
  day: number;
  title: string;
  skillId: SkillId;
  minutes: number;
  objective: string;
  exercise: string;
}

export interface RoadmapWeek {
  week: number;
  title: string;
  goal: string;
  tasks: RoadmapTask[];
}

export type ActivityType = "profile" | "analysis" | "task" | "reset";

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  at: string; // ISO
}
