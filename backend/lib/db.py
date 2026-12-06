"""Shared Mongo handle — import `client`/`db` from here (server.py, routers, seed.py)."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

load_dotenv(Path(__file__).parent.parent / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url, tz_aware=True)  # datetimes come back as aware UTC
db = client[os.environ["DB_NAME"]]

logger = logging.getLogger(__name__)

# One entry per collection: every field a route filters, sorts, or dedupes on. Applied by ensure_indexes() at startup.
INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [IndexModel([("timestamp", DESCENDING)], name="timestamp_desc")],
    "students": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
    "skill_requirements": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "skill_reports": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("user_id", ASCENDING), ("created_at", DESCENDING)], name="user_created"),
    ],
    "roadmaps": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("user_id", ASCENDING), ("created_at", DESCENDING)], name="user_created"),
    ],
    "task_progress": [
        IndexModel([("user_id", ASCENDING), ("roadmap_id", ASCENDING), ("task_id", ASCENDING)], name="user_roadmap_task", unique=True),
    ],
    "interview_companies": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "interview_questions": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("role_ids", ASCENDING)], name="role_ids")],
    "interview_progress": [IndexModel([("user_id", ASCENDING), ("question_id", ASCENDING)], name="user_question", unique=True)],
    "activities": [IndexModel([("user_id", ASCENDING), ("at", DESCENDING)], name="user_at")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)
