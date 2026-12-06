from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, Field

QStatus = Literal["new", "attempted", "completed"]


class CompanyRole(BaseModel):
    role_id: str
    title: str
    skills: list[str]
    requirement: str


class Company(BaseModel):
    id: str
    name: str
    website: Optional[str] = None
    location: str
    description: str
    source: str
    process: list[str] = []
    evidence: Optional[str] = None
    roles: list[CompanyRole]
    question_count: int = 0


class SampleIO(BaseModel):
    input: str
    output: str


class TestCase(BaseModel):
    label: str
    code: str
    expected: Any = None


class CodeTests(BaseModel):
    fn_name: str
    starter: str
    cases: list[TestCase]


class MCQ(BaseModel):
    options: list[str]
    answer_index: int


class RunResult(BaseModel):
    passed: int = Field(ge=0)
    total: int = Field(ge=0)


class Progress(BaseModel):
    status: QStatus
    answer: Optional[str] = None
    mcq_choice: Optional[int] = None
    last_result: Optional[RunResult] = None
    attempts: int = 0
    updated_at: datetime
    completed_at: Optional[datetime] = None


class QuestionSummary(BaseModel):
    id: str
    source_type: Literal["reported", "guide", "practice"]
    kind: Literal["coding", "technical", "mcq", "assignment"]
    title: str
    difficulty: Literal["Easy", "Medium", "Hard"]
    difficulty_source: Literal["pdf", "proofpath"]
    topic: str
    company_ids: list[str]
    role_ids: list[str]
    round: str
    skill_ids: list[str]
    status: QStatus = "new"


class QuestionDetail(QuestionSummary):
    statement: str
    pdf_hint: Optional[str] = None
    hints: list[str]
    solution: str
    explanation: str
    sample_io: list[SampleIO]
    tests: Optional[CodeTests] = None
    mcq: Optional[MCQ] = None
    evidence: str
    progress: Optional[Progress] = None


class ProgressIn(BaseModel):
    answer: Optional[str] = Field(default=None, max_length=20000)
    mcq_choice: Optional[int] = Field(default=None, ge=0, le=10)
    last_result: Optional[RunResult] = None
    status: Optional[Literal["attempted", "completed"]] = None


class Recommended(BaseModel):
    question: QuestionSummary
    reasons: list[str]


class RecommendedOut(BaseModel):
    role_id: Optional[str]
    role_name: Optional[str]
    has_report: bool
    items: list[Recommended]


class BucketStat(BaseModel):
    key: str
    total: int
    attempted: int
    completed: int


class RecentPractice(BaseModel):
    question_id: str
    title: str
    status: QStatus
    updated_at: datetime


class InterviewStats(BaseModel):
    total: int
    attempted: int
    completed: int
    by_difficulty: list[BucketStat]
    by_source: list[BucketStat]
    by_topic: list[BucketStat]
    recent: list[RecentPractice]
