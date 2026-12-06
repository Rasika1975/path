"""Rule-based assessment and roadmap engine (engine id: rule-based-v1).

Pure functions over plain dicts: profile + rubric in, report / roadmap out. No external
AI calls. A future AI provider can replace or enrich the text fields while keeping the
deterministic scores computed here.
"""

from __future__ import annotations

import math

from data.modules import MODULES, RESOURCES, ROLE_PROJECTS, STAGES
from data.rubrics import LEVEL_LABEL, LEVEL_SCORE, LEVELS

ENGINE = "rule-based-v1"
HIGH_GAP = 65  # two or more levels below the requirement


def readiness_band(score: int) -> str:
    if score >= 90:
        return "Internship-ready"
    if score >= 70:
        return "Nearly ready"
    if score >= 40:
        return "Developing"
    return "Getting started"


def _resource(skill_id: str) -> dict | None:
    items = RESOURCES.get(skill_id) or []
    return {"title": items[0][0], "url": items[0][1]} if items else None


def analyze(profile: dict, rubric: dict) -> dict:
    results = []
    for s in rubric["skills"]:
        level = profile["skills"].get(s["id"], "none")
        current, target = LEVEL_SCORE[level], LEVEL_SCORE[s["required_level"]]
        gap = max(0, target - current)
        status = "strength" if current >= target else ("missing" if current == 0 else "developing")
        results.append({
            "skill_id": s["id"], "name": s["name"], "level": level, "required_level": s["required_level"],
            "current": current, "target": target, "gap": gap, "weight": s["weight"], "status": status,
        })

    achieved = sum(min(r["current"], r["target"]) * r["weight"] for r in results)
    required = sum(r["target"] * r["weight"] for r in results) or 1
    readiness = round(achieved / required * 100)

    by_id = {s["id"]: s for s in rubric["skills"]}
    strengths = [r["skill_id"] for r in results if r["current"] >= min(r["target"], LEVEL_SCORE["intermediate"])]
    missing = [r["skill_id"] for r in results if r["status"] == "missing"]

    gaps = sorted((r for r in results if r["gap"] > 0), key=lambda r: (-(r["gap"] * r["weight"]), r["name"]))

    def gap_item(r: dict) -> dict:
        return {
            "skill_id": r["skill_id"], "name": r["name"], "gap": r["gap"], "level": r["level"],
            "required_level": r["required_level"],
            "reason": f"You are at {LEVEL_LABEL[r['level']]}; {rubric['name']} roles expect {LEVEL_LABEL[r['required_level']]}.",
            "why": by_id[r["skill_id"]]["why"],
        }

    high = [gap_item(r) for r in gaps if r["gap"] >= HIGH_GAP]
    medium = [gap_item(r) for r in gaps if r["gap"] < HIGH_GAP]

    recommendations = []
    for r in gaps[:5]:
        stage = LEVELS.index(r["level"])
        topic, objective, exercise, _deliv, _m = MODULES[r["skill_id"]][min(stage, 3)]
        recommendations.append({
            "skill_id": r["skill_id"],
            "title": f"{STAGES[min(stage, 3)]} {r['name']}: {topic}",
            "detail": f"{objective} Practise by doing this: {exercise}",
            "resource": _resource(r["skill_id"]),
        })

    next_steps = []
    for r in gaps[:3]:
        stage = min(LEVELS.index(r["level"]), 3)
        next_steps.append(f"{r['name']}: {MODULES[r['skill_id']][stage][2]}")
    if gaps:
        next_steps.append("Generate your personalised 4-week roadmap to schedule these steps around your study time.")
    else:
        next_steps.append(f"Build the {ROLE_PROJECTS[rubric['id']]['capstone']} project to prove your skills.")

    met = sum(1 for r in results if r["status"] == "strength")
    hours = profile["daily_hours"]
    return {
        "engine": ENGINE,
        "role_id": rubric["id"], "role_name": rubric["name"],
        "readiness": readiness, "readiness_band": readiness_band(readiness),
        "summary": f"You meet {met} of {len(results)} skill requirements for {rubric['name']}. "
                   f"{len(high)} high-priority and {len(medium)} medium-priority gaps identified.",
        "results": results, "strengths": strengths, "missing": missing,
        "high_priority": high, "medium_priority": medium,
        "recommendations": recommendations, "next_steps": next_steps,
        "study_plan_note": f"With {hours} h/day ({hours * 5} h per 5-day study week), your roadmap is scheduled to fit your available time.",
    }


def _tasks_per_day(hours: int) -> int:
    return 1 if hours <= 2 else (2 if hours <= 4 else 3)


def generate_roadmap(profile: dict, report: dict, rubric: dict) -> dict:
    role_id = rubric["id"]
    project = ROLE_PROJECTS[role_id]
    hours = profile["daily_hours"]
    tpd = _tasks_per_day(hours)
    budget = hours * 60
    weight = {s["id"]: s["weight"] for s in rubric["skills"]}
    names = {s["id"]: s["name"] for s in rubric["skills"]}

    # Core pool: from each gap skill's current stage up to its required stage,
    # interleaved by step so the highest-priority gaps are tackled first.
    gaps = sorted((r for r in report["results"] if r["gap"] > 0), key=lambda r: -(r["gap"] * r["weight"]))
    core: list[tuple[str, int]] = []
    used: set[tuple[str, int]] = set()
    max_steps = 4
    for step in range(max_steps):
        for r in gaps:
            start = LEVELS.index(r["level"])
            end = LEVELS.index(r["required_level"])  # stage index matching the requirement
            idx = start + step
            if idx <= min(end, 3):
                core.append((r["skill_id"], idx))
                used.add((r["skill_id"], idx))
    # Stretch pool: remaining advanced-stage modules, most important skills first.
    stretch = [
        (sid, idx)
        for idx in (3, 2, 1, 0)
        for sid in sorted(weight, key=lambda k: -weight[k])
        if (sid, idx) not in used
    ]
    pool = core + stretch

    def make_task(week: int, day: int, n: int, sid: str, idx: int) -> dict:
        topic, objective, exercise, deliverable, minutes = MODULES[sid][idx]
        return {
            "id": f"w{week}d{day}t{n}", "week": week, "day": day, "topic": topic,
            "description": f"{STAGES[idx]} {names[sid]} — {objective}",
            "skill_id": sid, "skill_name": names[sid], "minutes": minutes,
            "objective": objective, "exercise": exercise, "deliverable": deliverable, "is_project": False,
        }

    def fit_day(tasks: list[dict]) -> list[dict]:
        total = sum(t["minutes"] for t in tasks) or 1
        for t in tasks:
            t["minutes"] = max(20, int(round(t["minutes"] * budget / total / 5.0)) * 5)
        return tasks

    weeks = []
    cursor = 0
    week_meta = [
        ("Close your top gaps", "Build foundations in your highest-priority skills"),
        ("Strengthen core skills", "Deepen the skills you started and add the next priorities"),
        ("Apply skills in practice", "Use your skills together in realistic exercises"),
    ]
    for w in range(1, 4):
        tasks = []
        for d in range(1, 6):
            day_tasks = []
            for n in range(1, tpd + 1):
                if cursor < len(pool):
                    sid, idx = pool[cursor]
                    cursor += 1
                    day_tasks.append(make_task(w, d, n, sid, idx))
            tasks.extend(fit_day(day_tasks))
        skill_ids = list(dict.fromkeys(t["skill_id"] for t in tasks))
        title_skills = ", ".join(names[s] for s in skill_ids[:3])
        weeks.append({
            "week": w, "title": f"{week_meta[w - 1][0]}: {title_skills}",
            "objective": f"{week_meta[w - 1][1]} — {', '.join(names[s] for s in skill_ids)}.",
            "skills": [names[s] for s in skill_ids], "deliverable": project["weekly"][w - 1],
            "resources": _week_resources(skill_ids), "tasks": tasks,
        })

    # Week 4: role capstone (1 project task per day) plus remaining pool tasks if time allows.
    tasks = []
    for d, (topic, objective, exercise, deliverable, minutes, sid) in enumerate(project["capstone_tasks"], start=1):
        day_tasks = [{
            "id": f"w4d{d}t1", "week": 4, "day": d, "topic": topic,
            "description": f"Capstone project — {objective}", "skill_id": sid,
            "skill_name": names.get(sid, sid), "minutes": minutes, "objective": objective,
            "exercise": exercise, "deliverable": deliverable, "is_project": True,
        }]
        for n in range(2, tpd + 1):
            if cursor < len(pool):
                psid, idx = pool[cursor]
                cursor += 1
                day_tasks.append(make_task(4, d, n, psid, idx))
        tasks.extend(fit_day(day_tasks))
    skill_ids = list(dict.fromkeys(t["skill_id"] for t in tasks if t["skill_id"] in names))
    weeks.append({
        "week": 4, "title": f"Proof project: {project['capstone']}",
        "objective": f"Combine your skills to ship {project['capstone']} as portfolio proof.",
        "skills": [names[s] for s in skill_ids], "deliverable": project["capstone"],
        "resources": _week_resources(skill_ids), "tasks": tasks,
    })

    total = sum(len(w["tasks"]) for w in weeks)
    return {
        "engine": ENGINE, "role_id": role_id, "role_name": rubric["name"],
        "daily_hours": hours, "tasks_per_day": tpd, "total_tasks": total, "weeks": weeks,
    }


def _week_resources(skill_ids: list[str]) -> list[dict]:
    out, seen = [], set()
    for sid in skill_ids:
        for title, url in RESOURCES.get(sid, [])[:1]:
            if url not in seen:
                seen.add(url)
                out.append({"title": title, "url": url})
    return out[:5]


def ceil_div(a: int, b: int) -> int:
    return math.ceil(a / b)
