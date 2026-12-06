# ProofPath – SPEC (v1, full-stack, rule-based)

Career readiness app for students. Tagline: "From Learning Skills to Proving Skills."
Stack: FastAPI + MongoDB backend (Express not supported on platform — user approved FastAPI), Vite/React/TS frontend.
NO AI / LLM calls at runtime (user decision): all analysis and roadmaps come from a deterministic Python rule engine, labelled "Rule-based · not AI" in the UI.

## Auth
Emergent-managed Clerk, **Google sign-in only**. `/sign-in`, `/sign-up` pages. All app routes (`/dashboard`, `/profile`, `/skill-analyzer`, `/roadmap`, `/progress`) require sign-in (RequireAuth → /sign-in). Landing `/` is public. Frontend sends `Authorization: Bearer <clerk token>` via `setAuthTokenGetter` in `lib/api.ts`. Every `/api/me/*` route uses `require_user`; data keyed by Clerk `user_id`. No roles/admin.

## Career roles (backend/data/rubrics.py → seeded into `skill_requirements`)
frontend, backend, fullstack, data-analyst, uiux — each with skills {id, name, required_level, weight, why}. Seeded with $setOnInsert at startup, so edits in MongoDB persist (edit the collection to change a rubric).

## Engine (backend/engine/assessment.py, engine id rule-based-v1)
- Scores: none 0 / beginner 35 / intermediate 70 / advanced 100.
- Readiness = Σ min(cur,target)·weight / Σ target·weight; bands: <40 Getting started, <70 Developing, <90 Nearly ready, ≥90 Internship-ready. Not a placement probability.
- Strengths: current ≥ min(target, 70). Missing: No Experience. High priority: gap ≥ 65; medium: 0<gap<65; sorted by gap·weight.
- Recommendations/next steps come from module templates (backend/data/modules.py: 26 skills × 4 stages, verified resource URLs, role weekly projects + 5-day capstone).
- Roadmap: tasks/day = 1 (≤2h), 2 (3–4h), 3 (≥5h); 5 days/week; weeks 1–3 from gap-priority pool, week 4 = role capstone; task minutes scaled to daily hours. Roadmap generation requires a report that matches the current profile (409 otherwise).

## Collections
students(user_id unique), skill_requirements(id), skill_reports(id, user_id+created_at), roadmaps(id, user_id+created_at; tasks stored without status), task_progress(user_id+roadmap_id+task_id unique; status, completed_at), activities(user_id+at).

## API (all under /api)
GET /roles · GET/PUT /me/profile · POST /me/reports · GET /me/reports/latest · POST/GET /me/roadmaps · GET /me/roadmaps/{id} · PATCH /me/roadmaps/{id}/tasks/{task_id} {status: completed|pending} · POST /me/roadmaps/{id}/reset (soft: sets pending) · GET /me/activity · GET /clerk/config

## Frontend
`lib/proofpath/queries.ts` = TanStack Query hooks; `types.ts` mirrors `backend/models/proofpath.py`. Progress & Dashboard use the latest roadmap; Roadmap page can reopen older saved roadmaps.
