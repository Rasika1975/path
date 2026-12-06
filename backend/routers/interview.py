"""Startup Interview Prep API. Content comes from the uploaded PDFs (data/interview_*.py),
seeded into MongoDB; practice progress is stored per signed-in student."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from clerk_auth import require_user
from data.interview_companies import COMPANIES
from data.interview_questions import QUESTIONS
from lib.db import db
from routers.proofpath import log
from models.interview import Company, InterviewStats, ProgressIn, Progress, QuestionDetail, QuestionSummary, RecommendedOut

router = APIRouter(prefix="/interview")
NO_ID = {"_id": 0}
FE_SKILLS = {"html", "css", "javascript", "react", "responsive"}
BE_SKILLS = {"nodejs", "express", "mongodb", "authentication", "database-management", "sql", "python"}
LEVEL_DIFF = {"none": "Easy", "beginner": "Easy", "intermediate": "Medium", "advanced": "Hard"}
DIFF_RANK = {"Easy": 0, "Medium": 1, "Hard": 2}
SUMMARY_FIELDS = set(QuestionSummary.model_fields)


async def seed_interview() -> None:
    """Content is owned by the PDF-derived data files; re-sync on every start."""
    for c in COMPANIES:
        await db.interview_companies.replace_one({"id": c["id"]}, c, upsert=True)
    for q in QUESTIONS:
        await db.interview_questions.replace_one({"id": q["id"]}, q, upsert=True)


async def progress_by_q(user_id: str) -> dict[str, dict]:
    rows = await db.interview_progress.find({"user_id": user_id}, {"_id": 0, "user_id": 0}).to_list(2000)
    return {r["question_id"]: r for r in rows}


def summary(q: dict, prog: dict | None) -> dict:
    out = {k: q[k] for k in SUMMARY_FIELDS if k in q}
    out["status"] = prog["status"] if prog else "new"
    return out


@router.get("/companies", response_model=list[Company])
async def companies(user: dict = Depends(require_user)):
    docs = await db.interview_companies.find({}, NO_ID).to_list(200)
    qs = await db.interview_questions.find({}, {"_id": 0, "company_ids": 1}).to_list(2000)
    for d in docs:
        d["question_count"] = sum(1 for q in qs if d["id"] in q["company_ids"])
    return sorted(docs, key=lambda d: d["name"].lower())


@router.get("/questions", response_model=list[QuestionSummary])
async def questions(user: dict = Depends(require_user)):
    prog = await progress_by_q(user["user_id"])
    docs = await db.interview_questions.find({}, NO_ID).to_list(2000)
    order = {"reported": 0, "guide": 1, "practice": 2}
    docs.sort(key=lambda q: (order[q["source_type"]], DIFF_RANK[q["difficulty"]]))
    return [summary(q, prog.get(q["id"])) for q in docs]


@router.get("/questions/{qid}", response_model=QuestionDetail)
async def question(qid: str, user: dict = Depends(require_user)):
    q = await db.interview_questions.find_one({"id": qid}, NO_ID)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    p = await db.interview_progress.find_one({"user_id": user["user_id"], "question_id": qid}, {"_id": 0, "user_id": 0})
    return {**q, "status": p["status"] if p else "new", "progress": p}


@router.put("/questions/{qid}/progress", response_model=Progress)
async def save_progress(qid: str, body: ProgressIn, user: dict = Depends(require_user)):
    if not await db.interview_questions.find_one({"id": qid}, {"_id": 1}):
        raise HTTPException(status_code=404, detail="Question not found")
    key = {"user_id": user["user_id"], "question_id": qid}
    existing = await db.interview_progress.find_one(key) or {}
    now = datetime.now(timezone.utc)
    status = body.status or existing.get("status") or "attempted"
    if body.status is None and existing.get("status") == "completed":
        status = "completed"
    doc = {"status": status, "updated_at": now}
    for f in ("answer", "mcq_choice"):
        if getattr(body, f) is not None:
            doc[f] = getattr(body, f)
    if body.last_result is not None:
        doc["last_result"] = body.last_result.model_dump()
    doc["completed_at"] = (existing.get("completed_at") or now) if status == "completed" else None
    inc = {"attempts": 1} if (body.last_result is not None or body.mcq_choice is not None or (body.answer and not body.status)) else {}
    update: dict = {"$set": doc}
    if inc:
        update["$inc"] = inc
    else:
        update["$setOnInsert"] = {"attempts": 0}
    await db.interview_progress.update_one(key, update, upsert=True)
    if status == "completed" and existing.get("status") != "completed":
        q = await db.interview_questions.find_one({"id": qid}, {"title": 1})
        await log(user["user_id"], "task", f"Completed interview question “{q['title']}”")
    return await db.interview_progress.find_one(key, {"_id": 0, "user_id": 0, "question_id": 0})


def _bucket(docs: list[dict], prog: dict, field: str) -> list[dict]:
    keys = list(dict.fromkeys(q[field] for q in docs))
    out = []
    for k in keys:
        qs = [q for q in docs if q[field] == k]
        st = [prog.get(q["id"], {}).get("status") for q in qs]
        out.append({"key": k, "total": len(qs), "attempted": sum(s in ("attempted", "completed") for s in st), "completed": st.count("completed")})
    return out


@router.get("/stats", response_model=InterviewStats)
async def stats(user: dict = Depends(require_user)):
    prog = await progress_by_q(user["user_id"])
    docs = await db.interview_questions.find({}, {"_id": 0, "id": 1, "title": 1, "difficulty": 1, "source_type": 1, "topic": 1}).to_list(2000)
    titles = {q["id"]: q["title"] for q in docs}
    recent = sorted((p for p in prog.values() if p["question_id"] in titles), key=lambda p: p["updated_at"], reverse=True)[:6]
    return {
        "total": len(docs),
        "attempted": sum(1 for p in prog.values() if p["status"] in ("attempted", "completed")),
        "completed": sum(1 for p in prog.values() if p["status"] == "completed"),
        "by_difficulty": sorted(_bucket(docs, prog, "difficulty"), key=lambda b: DIFF_RANK[b["key"]]),
        "by_source": _bucket(docs, prog, "source_type"),
        "by_topic": sorted(_bucket(docs, prog, "topic"), key=lambda b: -b["total"]),
        "recent": [{"question_id": p["question_id"], "title": titles[p["question_id"]], "status": p["status"], "updated_at": p["updated_at"]} for p in recent],
    }


@router.get("/recommended", response_model=RecommendedOut)
async def recommended(user: dict = Depends(require_user)):
    """Rule-based personalisation from the student's profile + latest Skill Analyzer report (read-only)."""
    uid = user["user_id"]
    profile = await db.students.find_one({"user_id": uid}, NO_ID)
    if not profile:
        return {"role_id": None, "role_name": None, "has_report": False, "items": []}
    role = profile["target_role"]
    report = await db.skill_reports.find_one({"user_id": uid, "role_id": role}, NO_ID, sort=[("created_at", -1)])
    high = {g["skill_id"] for g in (report or {}).get("high_priority", [])}
    medium = {g["skill_id"] for g in (report or {}).get("medium_priority", [])}
    strong = set((report or {}).get("strengths", []))
    names = {r["skill_id"]: r["name"] for r in (report or {}).get("results", [])}
    levels = profile["skills"]
    comp_names = {c["id"]: c["name"] for c in COMPANIES}
    prog = await progress_by_q(uid)
    docs = await db.interview_questions.find({"role_ids": role}, NO_ID).to_list(2000)

    scored = []
    for q in docs:
        p = prog.get(q["id"])
        if p and p["status"] == "completed":
            continue
        score, reasons = 4, []
        qs = [s for s in q["skill_ids"] if s in levels]
        hit_high = [s for s in qs if s in high]
        hit_med = [s for s in qs if s in medium]
        hit_strong = [s for s in qs if s in strong]
        if hit_high:
            score += 4; reasons.append(f"Targets your high-priority gap: {', '.join(names.get(s, s) for s in hit_high)}")
        elif hit_med:
            score += 3; reasons.append(f"Targets your medium-priority gap: {', '.join(names.get(s, s) for s in hit_med)}")
        elif hit_strong:
            score += 1; reasons.append(f"Reinforces your strength: {', '.join(names.get(s, s) for s in hit_strong)}")
        if qs:
            lvl = min((levels[s] for s in qs), key=lambda l: ["none", "beginner", "intermediate", "advanced"].index(l))
            target = LEVEL_DIFF[lvl]
            dist = abs(DIFF_RANK[target] - DIFF_RANK[q["difficulty"]])
            if dist == 0:
                score += 3; reasons.append(f"{q['difficulty']} fits your {lvl.replace('none', 'No Experience').title()} level")
            elif dist == 1:
                score += 1
            else:
                score -= 2
        if q["source_type"] == "reported":
            score += 1; reasons.append(f"Reported by candidates at {', '.join(comp_names[c] for c in q['company_ids'])}")
        if p:
            score += 1; reasons.append("Continue where you left off")
        if not reasons:
            reasons.append(f"Relevant to {profile['target_role_name']}")
        side = "fe" if set(q["skill_ids"]) & FE_SKILLS else ("be" if set(q["skill_ids"]) & BE_SKILLS else "other")
        scored.append((score, q, reasons, bool(hit_strong) and not hit_high and not hit_med, side))
    scored.sort(key=lambda x: (-x[0], DIFF_RANK[x[1]["difficulty"]]))

    if role == "fullstack":  # balanced mix: alternate frontend and backend picks
        fe = [s for s in scored if s[4] == "fe"]; be = [s for s in scored if s[4] != "fe"]
        mixed = []
        while fe or be:
            if fe: mixed.append(fe.pop(0))
            if be: mixed.append(be.pop(0))
        scored = mixed
    weak_first = [s for s in scored if not s[3]][:8]
    strength = [s for s in scored if s[3]][:2]
    picks = weak_first + strength
    return {
        "role_id": role, "role_name": profile["target_role_name"], "has_report": bool(report),
        "items": [{"question": summary(q, prog.get(q["id"])), "reasons": r} for _, q, r, _, _ in picks],
    }
