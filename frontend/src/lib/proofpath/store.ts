// Client-side store backed by localStorage.
// Every write goes through the action functions below — these are the seams
// to swap for Node/Express + MongoDB API calls later.
import { useSyncExternalStore } from "react";
import { analyzeSkills } from "./analysis-engine";
import { ALL_TASKS } from "./roadmap";
import type { Activity, ActivityType, SkillAnalysis, StudentProfile } from "./types";

const KEYS = {
  profile: "proofpath.profile.v1",
  analysis: "proofpath.analysis.v1",
  completed: "proofpath.completed.v1",
  activities: "proofpath.activities.v1",
} as const;

export interface AppState {
  profile: StudentProfile | null;
  analysis: SkillAnalysis | null;
  completed: Record<string, string>; // taskId -> ISO completion time
  activities: Activity[];
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable — keep in memory */
  }
}

function load(): AppState {
  return {
    profile: read<StudentProfile | null>(KEYS.profile, null),
    analysis: read<SkillAnalysis | null>(KEYS.analysis, null),
    completed: read<Record<string, string>>(KEYS.completed, {}),
    activities: read<Activity[]>(KEYS.activities, []),
  };
}

let state: AppState = load();
const listeners = new Set<() => void>();

function setState(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  (Object.keys(patch) as (keyof AppState)[]).forEach((k) => write(KEYS[k], state[k]));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key && Object.values(KEYS).includes(e.key as (typeof KEYS)[keyof typeof KEYS])) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

function newActivity(type: ActivityType, message: string): Activity {
  return { id: crypto.randomUUID(), type, message, at: new Date().toISOString() };
}

function withActivity(type: ActivityType, message: string): Activity[] {
  return [newActivity(type, message), ...state.activities].slice(0, 30);
}

// ---- Actions ----

export function saveProfile(input: Omit<StudentProfile, "updatedAt">): StudentProfile {
  const isNew = state.profile === null;
  const profile: StudentProfile = { ...input, updatedAt: new Date().toISOString() };
  setState({
    profile,
    activities: withActivity("profile", isNew ? "Created your student profile" : "Updated your student profile"),
  });
  return profile;
}

export function runAnalysis(): SkillAnalysis | null {
  if (!state.profile) return null;
  const analysis = analyzeSkills(state.profile);
  setState({
    analysis,
    activities: withActivity("analysis", `Ran demo skill analysis — readiness ${analysis.readiness}%`),
  });
  return analysis;
}

export function setTaskDone(taskId: string, done: boolean) {
  const task = ALL_TASKS.find((t) => t.id === taskId);
  if (!task) return;
  const completed = { ...state.completed };
  if (done) {
    completed[taskId] = new Date().toISOString();
    setState({ completed, activities: withActivity("task", `Completed “${task.title}”`) });
  } else {
    delete completed[taskId];
    setState({ completed });
  }
}

export function resetProgress() {
  setState({ completed: {}, activities: withActivity("reset", "Reset roadmap progress") });
}
