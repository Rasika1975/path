import type { Proficiency, SkillDef, SkillId } from "./types";

export const TARGET_ROLE = "Frontend Developer Intern";

export const SKILLS: SkillDef[] = [
  { id: "html", name: "HTML", target: "advanced", weight: 85 },
  { id: "css", name: "CSS", target: "advanced", weight: 85 },
  { id: "javascript", name: "JavaScript", target: "advanced", weight: 90 },
  { id: "react", name: "React", target: "intermediate", weight: 80 },
  { id: "responsive", name: "Responsive Design", target: "intermediate", weight: 80 },
  { id: "rest-apis", name: "REST APIs", target: "intermediate", weight: 75 },
  { id: "git", name: "Git/GitHub", target: "intermediate", weight: 75 },
];

export const SKILL_NAME: Record<SkillId, string> = Object.fromEntries(
  SKILLS.map((s) => [s.id, s.name]),
) as Record<SkillId, string>;

export const PROFICIENCY_LABEL: Record<Proficiency, string> = {
  none: "No Experience",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const PROFICIENCY_SCORE: Record<Proficiency, number> = {
  none: 0,
  beginner: 35,
  intermediate: 70,
  advanced: 100,
};

export function emptySkills(): Record<SkillId, Proficiency> {
  return Object.fromEntries(SKILLS.map((s) => [s.id, "none"])) as Record<SkillId, Proficiency>;
}
