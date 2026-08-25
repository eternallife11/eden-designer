from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Any, Dict
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Eden Designer API")
api = APIRouter(prefix="/api")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = "Untitled Land"
    pathway: str = "guided"  # guided | canvas | learn
    state: Dict[str, Any] = Field(default_factory=dict)
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class ProjectCreate(BaseModel):
    name: Optional[str] = None
    pathway: Optional[str] = "guided"
    state: Optional[Dict[str, Any]] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    pathway: Optional[str] = None
    state: Optional[Dict[str, Any]] = None


class Feedback(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: Optional[str] = None
    time_to_plan_minutes: Optional[float] = None
    clarity_before: Optional[int] = None  # 1-5
    clarity_after: Optional[int] = None
    understands_next_actions: Optional[bool] = None
    unanswered_questions: Optional[str] = None
    wants_expert_review: Optional[bool] = None
    summary_useful: Optional[bool] = None
    notes: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


class FeedbackCreate(BaseModel):
    project_id: Optional[str] = None
    time_to_plan_minutes: Optional[float] = None
    clarity_before: Optional[int] = None
    clarity_after: Optional[int] = None
    understands_next_actions: Optional[bool] = None
    unanswered_questions: Optional[str] = None
    wants_expert_review: Optional[bool] = None
    summary_useful: Optional[bool] = None
    notes: Optional[str] = None


class ExpertRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    message: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


class ExpertRequestCreate(BaseModel):
    project_id: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    message: Optional[str] = None


@api.get("/")
async def root():
    return {"service": "Eden Designer", "status": "alive", "time": now_iso()}


@api.post("/projects", response_model=Project)
async def create_project(payload: ProjectCreate):
    p = Project(
        name=payload.name or "Untitled Land",
        pathway=payload.pathway or "guided",
        state=payload.state or {},
    )
    await db.projects.insert_one(p.model_dump())
    return p


@api.get("/projects", response_model=List[Project])
async def list_projects():
    docs = await db.projects.find({}, {"_id": 0}).sort("updated_at", -1).to_list(200)
    return docs


@api.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Project not found")
    return doc


@api.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, payload: ProjectUpdate):
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Project not found")
    changes: Dict[str, Any] = {"updated_at": now_iso()}
    if payload.name is not None:
        changes["name"] = payload.name
    if payload.pathway is not None:
        changes["pathway"] = payload.pathway
    if payload.state is not None:
        changes["state"] = payload.state
    await db.projects.update_one({"id": project_id}, {"$set": changes})
    doc.update(changes)
    return doc


@api.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    r = await db.projects.delete_one({"id": project_id})
    return {"deleted": r.deleted_count}


@api.post("/feedback", response_model=Feedback)
async def create_feedback(payload: FeedbackCreate):
    f = Feedback(**payload.model_dump())
    await db.feedback.insert_one(f.model_dump())
    return f


@api.get("/feedback/summary")
async def feedback_summary():
    docs = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    total = len(docs)
    if total == 0:
        return {"awaiting_pilot_data": True, "count": 0}

    def avg(field):
        vals = [d[field] for d in docs if d.get(field) is not None]
        return round(sum(vals) / len(vals), 2) if vals else None

    return {
        "awaiting_pilot_data": False,
        "count": total,
        "avg_time_to_plan_minutes": avg("time_to_plan_minutes"),
        "avg_clarity_before": avg("clarity_before"),
        "avg_clarity_after": avg("clarity_after"),
        "understands_next_actions_pct": round(
            100 * sum(1 for d in docs if d.get("understands_next_actions")) / total, 1
        ),
        "wants_expert_review_pct": round(
            100 * sum(1 for d in docs if d.get("wants_expert_review")) / total, 1
        ),
        "summary_useful_pct": round(
            100 * sum(1 for d in docs if d.get("summary_useful")) / total, 1
        ),
    }


@api.post("/expert-requests", response_model=ExpertRequest)
async def create_expert_request(payload: ExpertRequestCreate):
    r = ExpertRequest(**payload.model_dump())
    await db.expert_requests.insert_one(r.model_dump())
    return r


@api.get("/expert-requests/count")
async def expert_requests_count():
    n = await db.expert_requests.count_documents({})
    return {"count": n}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
