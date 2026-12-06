from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

Level = Literal["none", "beginner", "intermediate", "advanced"]
SkillStatus = Literal["strength", "developing", "missing"]
TaskStatus = Literal["completed", "pending"]


class RoleSkill(BaseModel):
    id: str
    name: str
    required_level: Level
    weight: int
    why: str


class Role(BaseModel):
    id: str
    name: str
    description: str
    skills: list[RoleSkill]


class ProfileIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    target_role: str
    skills: dict[str, Level]
    daily_hours: int = Field(ge=1, le=8)


class Profile(BaseModel):
    name: str
    email: Optional[str] = None
    target_role: str
    target_role_name: str
    skills: dict[str, Level]
    daily_hours: int
    created_at: datetime
    updated_at: datetime


class ProfileEnvelope(BaseModel):
    profile: Optional[Profile]


class Resource(BaseModel):
    title: str
    url: str


class SkillResult(BaseModel):
    skill_id: str
    name: str
    level: Level
    required_level: Level
    current: int
    target: int
    gap: int
    weight: int
    status: SkillStatus


class GapItem(BaseModel):
    skill_id: str
    name: str
    gap: int
    level: Level
    required_level: Level
    reason: str
    why: str


class Recommendation(BaseModel):
    skill_id: str
    title: str
    detail: str
    resource: Optional[Resource] = None


class Report(BaseModel):
    id: str
    engine: str
    role_id: str
    role_name: str
    created_at: datetime
    profile_updated_at: datetime
    readiness: int
    readiness_band: str
    summary: str
    results: list[SkillResult]
    strengths: list[str]
    missing: list[str]
    high_priority: list[GapItem]
    medium_priority: list[GapItem]
    recommendations: list[Recommendation]
    next_steps: list[str]
    study_plan_note: str


class ReportEnvelope(BaseModel):
    report: Optional[Report]


class RoadmapTask(BaseModel):
    id: str
    week: int
    day: int
    topic: str
    description: str
    skill_id: str
    skill_name: str
    minutes: int
    objective: str
    exercise: str
    deliverable: str
    is_project: bool
    status: TaskStatus = "pending"
    completed_at: Optional[datetime] = None


class RoadmapWeek(BaseModel):
    week: int
    title: str
    objective: str
    skills: list[str]
    deliverable: str
    resources: list[Resource]
    tasks: list[RoadmapTask]


class Roadmap(BaseModel):
    id: str
    engine: str
    role_id: str
    role_name: str
    report_id: str
    daily_hours: int
    tasks_per_day: int
    created_at: datetime
    total_tasks: int
    completed_tasks: int
    weeks: list[RoadmapWeek]


class RoadmapSummary(BaseModel):
    id: str
    role_id: str
    role_name: str
    report_id: str
    daily_hours: int
    created_at: datetime
    total_tasks: int
    completed_tasks: int


class TaskStatusIn(BaseModel):
    status: TaskStatus


class TaskStatusOut(BaseModel):
    task_id: str
    status: TaskStatus
    completed_at: Optional[datetime] = None
    completed_tasks: int
    total_tasks: int


class Activity(BaseModel):
    id: str
    type: Literal["profile", "analysis", "roadmap", "task", "reset"]
    message: str
    at: datetime
