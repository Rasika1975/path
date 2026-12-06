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

## Startup Interview Prep (`/interview`, `/interview/q/:id`)
Source: two uploaded PDFs — A "Company-Specific Interview Insights" (candidate-reported) and B "Startup Internships Guide" (companies, requirements, role-level questions). Data lives in `backend/data/interview_companies.py` + `interview_questions.py`, re-synced into Mongo (`interview_companies`, `interview_questions`) on every startup.
- 24 companies (no salary/stipend fields). `website` = official homepage added by ProofPath (not in PDFs), verified by page title; `None` = unverified (Qurovo, Ayur AI, Crystal Claire, Flitzoom, KIT Intellect/PopPop) → UI shows "Homepage not verified" + LinkedIn/Wellfound search links. Solera has process only, no questions.
- 64 questions, `source_type`: **reported** (17, company-specific, PDF A wording), **guide** (24, PDF B role-level, linked to guide target companies, never shown as company-reported), **practice** (23, ProofPath-written MCQs/coding/assignments, no company link). `pdf_hint` = hint taken from PDF; all other hints/solutions/tests/sample I/O are ProofPath suggestions, labelled "Suggested solution — not an official answer". Guide/practice difficulty is ProofPath-estimated (`difficulty_source`).
- Coding questions (8) run in a browser Web Worker (`frontend/src/lib/proofpath/runTests.ts`, 4s timeout); every suggested solution passes all its tests, every starter passes none.
- Progress: `interview_progress` (user_id+question_id unique): status attempted|completed, answer, mcq_choice, last_result, attempts. Completing logs a Dashboard activity.
- API (auth required): GET /interview/companies · GET /interview/questions · GET /interview/questions/{id} · PUT /interview/questions/{id}/progress · GET /interview/stats · GET /interview/recommended
- Recommended For You (rule-based, read-only use of profile + latest report for current role): only questions for the profile role; +4 high-priority gap skill, +3 medium, +1 strength; difficulty fit (none/beginner→Easy, intermediate→Medium, advanced→Hard) +3; reported +1; excludes completed; 8 weak-first + up to 2 strength picks; fullstack alternates frontend/backend picks.
- UI tabs (URL `?tab=recommended|companies|questions|progress` + filters company/role/topic/difficulty/source).
