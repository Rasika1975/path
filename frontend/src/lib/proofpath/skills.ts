import type { Proficiency } from "./types";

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

export function formatMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}
