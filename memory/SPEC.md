# ProofPath – SPEC (v1, frontend-only stage)

Student-facing career readiness app for the **Frontend Developer Intern** role. Tagline: "From Learning Skills to Proving Skills."
No backend, no auth, no real AI in this stage. All data lives in the browser's localStorage.

## Routes
- `/` Landing (hero, problem/solution, features, how it works, Get Started → /dashboard)
- `/dashboard` welcome banner, selected role, 4 status cards, skill overview, recent activity
- `/profile` form: name (required, ≥2 chars), target role (single option), 7 skills × 4 levels, daily hours 1–8
- `/skill-analyzer` requires a profile; form of skill selects + "Analyze My Skills"; results (readiness ring, radar + bar charts, strengths, missing, priorities, recommendations) — labelled DEMO rule-based, not AI
- `/roadmap` 4 weeks × 5 daily tasks (demo content); checkboxes toggle completion
- `/progress` completed/pending/completion%/time stats from real task state; charts + skill overview; empty state when 0 completed; reset dialog
- Unknown paths redirect to `/`

## Data (localStorage keys)
- `proofpath.profile.v1` StudentProfile {name, targetRole, skills{html,css,javascript,react,responsive,rest-apis,git: none|beginner|intermediate|advanced}, dailyHours, updatedAt}
- `proofpath.analysis.v1` SkillAnalysis (engine demo-rules-v1, profileUpdatedAt → stale warning if profile changed)
- `proofpath.completed.v1` {taskId: ISO}
- `proofpath.activities.v1` Activity[] (max 30)

## Analysis rules (frontend/src/lib/proofpath/analysis-engine.ts)
Scores none 0 / beginner 35 / intermediate 70 / advanced 100. Targets: HTML, CSS, JS advanced; React, Responsive, REST APIs, Git intermediate.
Readiness = Σ min(cur,target)·weight / Σ target·weight. Strengths = intermediate+. Missing = none. Priorities = top 3 weighted gaps.

## Architecture
`src/lib/proofpath/store.ts` action functions (saveProfile, runAnalysis, setTaskDone, resetProgress) are the seams to swap for Node/Express + MongoDB APIs later. No seed data — fresh browser starts empty.
