// DEMO RULE-BASED ANALYSIS — not real AI.
// Replace analyzeSkills() with a call to the AI service later; the SkillAnalysis shape stays the same.
import { PROFICIENCY_LABEL, PROFICIENCY_SCORE, SKILLS } from "./skills";
import { TOTAL_MINUTES } from "./roadmap";
import type { PriorityArea, Proficiency, Recommendation, SkillAnalysis, SkillId, SkillResult, StudentProfile } from "./types";

type GapLevel = Exclude<Proficiency, "advanced">;

const RECOMMENDATIONS: Record<SkillId, Record<GapLevel, string>> = {
  html: {
    none: "Start with semantic tags (header, main, section, footer) and build one simple page from scratch.",
    beginner: "Practise accessible forms, heading order and landmarks by rebuilding a real website's layout.",
    intermediate: "Audit your pages for accessibility and SEO; learn ARIA only where native HTML falls short.",
  },
  css: {
    none: "Learn the box model, colours and typography, then style the page you built in HTML.",
    beginner: "Master Flexbox and Grid by recreating two common layouts: a navbar and a card gallery.",
    intermediate: "Organise styles with variables and reusable patterns; practise transitions and design systems.",
  },
  javascript: {
    none: "Learn variables, functions and conditions with small console exercises every day.",
    beginner: "Focus on arrays, objects and DOM events — build a to-do list without any library.",
    intermediate: "Go deeper into async/await, modules and error handling to reach internship level.",
  },
  react: {
    none: "Begin with components, JSX and props after you are comfortable with JavaScript basics.",
    beginner: "Practise useState, lists and conditional rendering by building a small filterable list app.",
    intermediate: "Strengthen custom hooks and data-fetching patterns.",
  },
  responsive: {
    none: "Learn mobile-first thinking and the viewport meta tag; test every page on a phone size.",
    beginner: "Use media queries and fluid units (%, rem) to adapt one layout across three breakpoints.",
    intermediate: "Refine responsive images and container-based layouts.",
  },
  "rest-apis": {
    none: "Understand what an API is, read JSON, and try fetch() against a free public API.",
    beginner: "Handle loading, error and empty states when fetching data in your projects.",
    intermediate: "Learn query parameters, pagination and authentication headers.",
  },
  git: {
    none: "Install Git, make your first commits and push a project to GitHub.",
    beginner: "Use branches and pull requests for every new feature, with clear commit messages.",
    intermediate: "Practise resolving merge conflicts and writing strong README files.",
  },
};

export function analyzeSkills(profile: StudentProfile): SkillAnalysis {
  const results: SkillResult[] = SKILLS.map((s) => {
    const level = profile.skills[s.id];
    const current = PROFICIENCY_SCORE[level];
    const target = PROFICIENCY_SCORE[s.target];
    const gap = Math.max(0, target - current);
    const status = current >= target ? "strength" : current === 0 ? "missing" : "developing";
    return { skillId: s.id, name: s.name, level, current, target, gap, status };
  });

  const weightOf = (id: SkillId) => SKILLS.find((s) => s.id === id)?.weight ?? 50;
  const achieved = results.reduce((sum, r) => sum + Math.min(r.current, r.target) * weightOf(r.skillId), 0);
  const required = results.reduce((sum, r) => sum + r.target * weightOf(r.skillId), 0);
  const readiness = Math.round((achieved / required) * 100);

  // Rule: Intermediate or above counts as a strength.
  const strengths = results.filter((r) => r.current >= PROFICIENCY_SCORE.intermediate).map((r) => r.skillId);
  // Rule: No Experience counts as a missing skill.
  const missing = results.filter((r) => r.status === "missing").map((r) => r.skillId);

  // Rule: biggest weighted gap first, top 3.
  const priorities: PriorityArea[] = results
    .filter((r) => r.gap > 0)
    .sort((a, b) => b.gap * weightOf(b.skillId) - a.gap * weightOf(a.skillId))
    .slice(0, 3)
    .map((r) => {
      const targetLevel = SKILLS.find((s) => s.id === r.skillId)!.target;
      return {
        skillId: r.skillId,
        name: r.name,
        gap: r.gap,
        reason: `You are at ${PROFICIENCY_LABEL[r.level]}; the role expects ${PROFICIENCY_LABEL[targetLevel]}.`,
      };
    });

  const recIds = [...priorities.map((p) => p.skillId), ...missing].filter((id, i, arr) => arr.indexOf(id) === i).slice(0, 5);
  const recommendations: Recommendation[] = recIds.map((id) => {
    const r = results.find((x) => x.skillId === id)!;
    const lvl = (r.level === "advanced" ? "intermediate" : r.level) as GapLevel;
    return { skillId: id, title: `Improve ${r.name}`, detail: RECOMMENDATIONS[id][lvl] };
  });

  const days = Math.ceil(TOTAL_MINUTES / (profile.dailyHours * 60));
  const studyPlanNote = `At ${profile.dailyHours} h/day, the 4-week roadmap (${Math.round(TOTAL_MINUTES / 60)} h of tasks) takes about ${days} study day${days === 1 ? "" : "s"}.`;

  return {
    engine: "demo-rules-v1",
    generatedAt: new Date().toISOString(),
    profileUpdatedAt: profile.updatedAt,
    readiness,
    results,
    strengths,
    missing,
    priorities,
    recommendations,
    studyPlanNote,
  };
}
