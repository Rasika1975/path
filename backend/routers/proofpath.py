"""ProofPath REST API. Every /me route is scoped to the signed-in Clerk user."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pymongo import ReturnDocument

from clerk_auth import require_user
from data.rubrics import DEFAULT_RUBRICS
from engine.assessment import analyze, generate_roadmap
from lib.db import db
from models.proofpath import (
    Activity, Profile, ProfileEnvelope, ProfileIn, Report, ReportEnvelope, Role,
    Roadmap, RoadmapSummary, TaskStatusIn, TaskStatusOut,
)

router = APIRouter()
NO_ID = {"_id": 0}


def now() -> datetime:
    return datetime.now(timezone.utc)


def aware(dt: datetime | None) -> datetime | None:
    return dt.replace(tzinfo=timezone.utc) if dt and dt.tzinfo is None else dt


async def seed_rubrics() -> None:
    """Insert default rubrics only when missing, so edits in MongoDB are kept."""
    for r in DEFAULT_RUBRICS:
        await db.skill_requirements.update_one(
            {"id": r["id"]}, {"$setOnInsert": {**r, "updated_at": now()}}, upsert=True
        )


async def get_rubric(role_id: str) -> dict:
    doc = await db.skill_requirements.find_one({"id": role_id}, NO_ID)
    if not doc:
        raise HTTPException(status_code=404, detail="Unknown career role")
    return doc


async def log(user_id: str, type_: str, message: str) -> None:
    await db.activities.insert_one(
        {"id": str(uuid.uuid4()), "user_id": user_id, "type": type_, "message": message, "at": now()}
    )


def uid(user: dict) -> str:
    return user["user_id"]


# ---------- Roles (rubrics) ----------

@router.get("/roles", response_model=list[Role])
async def list_roles():
    order = [r["id"] for r in DEFAULT_RUBRICS]
    docs = await db.skill_requirements.find({}, NO_ID).to_list(50)
    return sorted(docs, key=lambda d: order.index(d["id"]) if d["id"] in order else 99)


# ---------- Profile ----------

async def load_profile(user_id: str) -> dict | None:
    return await db.students.find_one({"user_id": user_id}, NO_ID)


@router.get("/me/profile", response_model=ProfileEnvelope)
async def get_profile(user: dict = Depends(require_user)):
    return {"profile": await load_profile(uid(user))}


@router.put("/me/profile", response_model=Profile)
async def save_profile(body: ProfileIn, user: dict = Depends(require_user)):
    rubric = await get_rubric(body.target_role)
    role_ids = {s["id"] for s in rubric["skills"]}
    missing = role_ids - set(body.skills)
    if missing:
        raise HTTPException(status_code=422, detail=f"Missing proficiency for: {', '.join(sorted(missing))}")
    skills = {k: v for k, v in body.skills.items() if k in role_ids}
    existing = await load_profile(uid(user))
    ts = now()
    doc = await db.students.find_one_and_update(
        {"user_id": uid(user)},
        {
            "$set": {"name": body.name.strip(), "target_role": rubric["id"], "target_role_name": rubric["name"],
                     "skills": skills, "daily_hours": body.daily_hours, "updated_at": ts},
            "$setOnInsert": {"user_id": uid(user), "created_at": ts},
        },
        upsert=True, projection=NO_ID, return_document=ReturnDocument.AFTER,
    )
    if existing and existing.get("target_role") != rubric["id"]:
        await log(uid(user), "profile", f"Changed career goal to {rubric['name']}")
    else:
        await log(uid(user), "profile", "Updated your student profile" if existing else "Created your student profile")
    return doc


# ---------- Skill analysis reports ----------

@router.post("/me/reports", response_model=Report)
async def create_report(user: dict = Depends(require_user)):
    profile = await load_profile(uid(user))
    if not profile:
        raise HTTPException(status_code=409, detail="Complete your profile before running an analysis.")
    rubric = await get_rubric(profile["target_role"])
    result = analyze(profile, rubric)
    report = {**result, "id": str(uuid.uuid4()), "user_id": uid(user), "created_at": now(),
              "profile_updated_at": aware(profile["updated_at"]), "profile_snapshot": profile}
    await db.skill_reports.insert_one(dict(report))
    await log(uid(user), "analysis", f"Ran skill assessment for {rubric['name']} — readiness {result['readiness']}%")
    return report


@router.get("/me/reports/latest", response_model=ReportEnvelope)
async def latest_report(user: dict = Depends(require_user)):
    doc = await db.skill_reports.find_one({"user_id": uid(user)}, NO_ID, sort=[("created_at", -1)])
    return {"report": doc}


# ---------- Roadmaps ----------

async def progress_map(user_id: str, roadmap_id: str) -> dict[str, dict]:
    rows = await db.task_progress.find({"user_id": user_id, "roadmap_id": roadmap_id}, NO_ID).to_list(500)
    return {r["task_id"]: r for r in rows}


async def hydrate(doc: dict, user_id: str) -> dict:
    prog = await progress_map(user_id, doc["id"])
    done = 0
    for w in doc["weeks"]:
        for t in w["tasks"]:
            p = prog.get(t["id"])
            t["status"] = p["status"] if p else "pending"
            t["completed_at"] = aware(p.get("completed_at")) if p else None
            done += t["status"] == "completed"
    doc["completed_tasks"] = done
    return doc


@router.post("/me/roadmaps", response_model=Roadmap)
async def create_roadmap(user: dict = Depends(require_user)):
    profile = await load_profile(uid(user))
    if not profile:
        raise HTTPException(status_code=409, detail="Complete your profile first.")
    report = await db.skill_reports.find_one({"user_id": uid(user)}, NO_ID, sort=[("created_at", -1)])
    if not report or report["role_id"] != profile["target_role"]:
        raise HTTPException(status_code=409, detail="Run a skill analysis for your current career role first.")
    if aware(report["profile_updated_at"]) != aware(profile["updated_at"]):
        raise HTTPException(status_code=409, detail="Your profile changed since the last analysis. Re-run the analysis first.")
    rubric = await get_rubric(profile["target_role"])
    plan = generate_roadmap(profile, report, rubric)
    doc = {**plan, "id": str(uuid.uuid4()), "user_id": uid(user), "report_id": report["id"], "created_at": now()}
    await db.roadmaps.insert_one(dict(doc))
    await log(uid(user), "roadmap", f"Generated a 4-week roadmap for {rubric['name']}")
    doc.pop("user_id", None)
    return await hydrate(doc, uid(user))


@router.get("/me/roadmaps", response_model=list[RoadmapSummary])
async def list_roadmaps(user: dict = Depends(require_user)):
    docs = await db.roadmaps.find({"user_id": uid(user)}, {"_id": 0, "weeks": 0}).sort("created_at", -1).to_list(50)
    for d in docs:
        d["completed_tasks"] = await db.task_progress.count_documents(
            {"user_id": uid(user), "roadmap_id": d["id"], "status": "completed"})
    return docs


async def owned_roadmap(user_id: str, roadmap_id: str) -> dict:
    doc = await db.roadmaps.find_one({"id": roadmap_id, "user_id": user_id}, {"_id": 0, "user_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return doc


@router.get("/me/roadmaps/{roadmap_id}", response_model=Roadmap)
async def get_roadmap(roadmap_id: str, user: dict = Depends(require_user)):
    return await hydrate(await owned_roadmap(uid(user), roadmap_id), uid(user))


@router.patch("/me/roadmaps/{roadmap_id}/tasks/{task_id}", response_model=TaskStatusOut)
async def set_task_status(roadmap_id: str, task_id: str, body: TaskStatusIn, user: dict = Depends(require_user)):
    doc = await owned_roadmap(uid(user), roadmap_id)
    task = next((t for w in doc["weeks"] for t in w["tasks"] if t["id"] == task_id), None)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    ts = now()
    completed_at = ts if body.status == "completed" else None
    await db.task_progress.update_one(
        {"user_id": uid(user), "roadmap_id": roadmap_id, "task_id": task_id},
        {"$set": {"status": body.status, "completed_at": completed_at, "updated_at": ts, "skill_id": task["skill_id"]}},
        upsert=True,
    )
    if body.status == "completed":
        await log(uid(user), "task", f"Completed “{task['topic']}”")
    done = await db.task_progress.count_documents({"user_id": uid(user), "roadmap_id": roadmap_id, "status": "completed"})
    return {"task_id": task_id, "status": body.status, "completed_at": completed_at,
            "completed_tasks": done, "total_tasks": doc["total_tasks"]}


@router.post("/me/roadmaps/{roadmap_id}/reset", response_model=Roadmap)
async def reset_roadmap(roadmap_id: str, user: dict = Depends(require_user)):
    doc = await owned_roadmap(uid(user), roadmap_id)
    await db.task_progress.update_many(
        {"user_id": uid(user), "roadmap_id": roadmap_id},
        {"$set": {"status": "pending", "completed_at": None, "updated_at": now()}},
    )
    await log(uid(user), "reset", "Reset roadmap progress")
    return await hydrate(doc, uid(user))


# ---------- Activity ----------

@router.get("/me/activity", response_model=list[Activity])
async def activity(user: dict = Depends(require_user)):
    return await db.activities.find({"user_id": uid(user)}, {"_id": 0, "user_id": 0}).sort("at", -1).to_list(15)
