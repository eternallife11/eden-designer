from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import json
import os
import logging
import urllib.request
import urllib.error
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
    pathway: str = "guided"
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
    clarity_before: Optional[int] = None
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


class MentorRequest(BaseModel):
    project_id: str
    message: str = Field(min_length=1, max_length=4000)
    page: Optional[str] = None
    prefer_local: bool = False


class MentorResponse(BaseModel):
    answer: str
    mode: str
    model: Optional[str] = None
    truth_note: str


def compact_project_context(project: Dict[str, Any]) -> Dict[str, Any]:
    """Useful design facts only. Embedded photos/data URLs never leave this server through Mentor."""
    state = project.get("state") or {}
    quick = state.get("quick") or {}
    intake = state.get("intake") or {}
    syntropic = state.get("syntropicDesign") or {}
    syn_result = syntropic.get("result") or {}
    visual = state.get("visualPlan") or {}
    return {
        "project_name": project.get("name"),
        "project_type": quick.get("type"),
        "goals": quick.get("goals", []),
        "location": quick.get("location") or (intake.get("locate") or {}).get("region"),
        "vision": quick.get("vision"),
        "climate": intake.get("climate", {}),
        "soil": intake.get("soil", {}),
        "landform": intake.get("landform", {}),
        "water": intake.get("water", {}),
        "existing_life": intake.get("existing_life", {}),
        "plant_palette_ids": state.get("plantPaletteSelections", [])[:80],
        "syntropic_design": {
            "length_m": syn_result.get("lengthM"),
            "width_m": syn_result.get("widthM"),
            "row_count": syn_result.get("rowCount"),
            "row_spacing_m": syn_result.get("rowSpacingM"),
            "orientation": syn_result.get("orientation"),
            "warnings": syn_result.get("warnings", [])[:12],
        },
        "visual_plan": {
            "stroke_count": len(visual.get("strokes", [])),
            "element_count": len(visual.get("elements", [])),
            "concepts": visual.get("concepts", [])[:20],
            "has_underlay": bool(visual.get("underlay") or (state.get("canvas") or {}).get("underlay")),
        },
    }


def local_mentor_answer(message: str, context: Dict[str, Any]) -> str:
    text = message.lower()
    loc = context.get("location") or "your site"
    goals = ", ".join(context.get("goals") or []) or "your stated goals"
    prefix = f"For {loc}, I would keep the next move small, observable and reversible. Your current goals are {goals}."

    if any(k in text for k in ["photo", "map", "aerial", "drone", "google earth", "google maps"]):
        return prefix + " Use the image as a visual underlay, then sketch what you actually know: existing trees, access, slope clues, water observations and proposed zones. I cannot infer surveyed slope, boundaries or hydrology from an image alone. Calibrate measurements in the field before quantities or earthworks decisions."
    if any(k in text for k in ["contour", "swale", "water", "pond", "half moon", "earthwork"]):
        return prefix + " Keep water and earth-shaping ideas at concept level first. Mark observed runoff and wet/dry patterns, then field-check contour and safe overflow. A contour row does not need to be rotated to north-south merely for sunlight; manage light with strata, spacing, species choice and pruning where hydrology or access sets the geometry."
    if any(k in text for k in ["chicken", "duck", "tractor", "poultry"]):
        return prefix + " Mobile poultry can be a fertility and disturbance layer rather than a permanent fixture. Design shade, water, predator safety, plant protection, resting periods and easy movement first. In syntropic alleys, keep the tractor width and turning path compatible with the rows before adding density."
    if any(k in text for k in ["food forest", "syntropic", "row", "strata", "succession"]):
        return prefix + " Start with the measured planting line, then compose strata, succession and functions through time. Protect soil first, add support/biomass capacity, place long-lived productive anchors, then lower and temporary layers. Establish densely only when pruning, thinning and biomass cycling are realistic."
    if any(k in text for k in ["plant", "spacing", "species", "guild"]):
        return prefix + " Treat spacing as a planning range, not a universal number. Mature canopy, rootstock/cultivar, pruning intensity, irrigation, access and succession all change the answer. Use the Plant Palette for site-fit candidates, then verify final nursery quantities against measured geometry."
    if any(k in text for k in ["raised bed", "garden", "vegetable", "kitchen"]):
        return prefix + " Put high-care beds where daily access, water, compost and harvest are easy. Start with a compact bed block and good paths, then expand only after one season shows the labour and water rhythm."
    return prefix + " Tell me what you are deciding right now, and I will separate what is known, what is a design hypothesis, what should be observed in the field, and the smallest regenerative next action."


def _call_openai(instructions: str, message: str) -> tuple[str, str]:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY not configured")
    model = os.environ.get("OPENAI_MODEL", "gpt-5.6-luna")
    body = json.dumps({
        "model": model,
        "instructions": instructions,
        "input": message,
        "max_output_tokens": 900,
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://api.openai.com/v1/responses",
        data=body,
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as response:
        payload = json.loads(response.read().decode("utf-8"))
    chunks = []
    for item in payload.get("output", []):
        for content in item.get("content", []):
            if content.get("type") == "output_text" and content.get("text"):
                chunks.append(content["text"])
    if not chunks:
        raise RuntimeError("No model text returned")
    return "\n".join(chunks).strip(), model


@api.get("/")
async def root():
    return {"service": "Eden Designer", "status": "alive", "time": now_iso()}


@api.post("/projects", response_model=Project)
async def create_project(payload: ProjectCreate):
    p = Project(name=payload.name or "Untitled Land", pathway=payload.pathway or "guided", state=payload.state or {})
    await db.projects.insert_one(p.model_dump())
    return p


@api.get("/projects", response_model=List[Project])
async def list_projects():
    return await db.projects.find({}, {"_id": 0}).sort("updated_at", -1).to_list(200)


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
    result = await db.projects.delete_one({"id": project_id})
    return {"deleted": result.deleted_count}


@api.post("/feedback", response_model=Feedback)
async def create_feedback(payload: FeedbackCreate):
    feedback = Feedback(**payload.model_dump())
    await db.feedback.insert_one(feedback.model_dump())
    return feedback


@api.get("/feedback/summary")
async def feedback_summary():
    docs = await db.feedback.find({}, {"_id": 0}).to_list(1000)
    total = len(docs)
    if total == 0:
        return {"awaiting_pilot_data": True, "count": 0}

    def avg(field):
        vals = [doc[field] for doc in docs if doc.get(field) is not None]
        return round(sum(vals) / len(vals), 2) if vals else None

    return {
        "awaiting_pilot_data": False,
        "count": total,
        "avg_time_to_plan_minutes": avg("time_to_plan_minutes"),
        "avg_clarity_before": avg("clarity_before"),
        "avg_clarity_after": avg("clarity_after"),
        "understands_next_actions_pct": round(100 * sum(1 for doc in docs if doc.get("understands_next_actions")) / total, 1),
        "wants_expert_review_pct": round(100 * sum(1 for doc in docs if doc.get("wants_expert_review")) / total, 1),
        "summary_useful_pct": round(100 * sum(1 for doc in docs if doc.get("summary_useful")) / total, 1),
    }


@api.post("/expert-requests", response_model=ExpertRequest)
async def create_expert_request(payload: ExpertRequestCreate):
    request = ExpertRequest(**payload.model_dump())
    await db.expert_requests.insert_one(request.model_dump())
    return request


@api.get("/expert-requests/count")
async def expert_requests_count():
    return {"count": await db.expert_requests.count_documents({})}


@api.post("/mentor/chat", response_model=MentorResponse)
async def mentor_chat(payload: MentorRequest):
    project = await db.projects.find_one({"id": payload.project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    context = compact_project_context(project)
    local = local_mentor_answer(payload.message, context)
    truth_note = "Eden Mentor distinguishes project facts from design hypotheses and never treats a photo, sketch or aerial image as a survey."
    if payload.prefer_local or not os.environ.get("OPENAI_API_KEY"):
        return MentorResponse(answer=local, mode="local-rules", truth_note=truth_note)

    instructions = (
        "You are Eden Mentor inside Awakening Eden's regenerative land-design application. "
        "Be warm, concise, practical and ecological. Use only the supplied project context as user-specific fact. "
        "Never claim to see a photo, map or land unless visual data was explicitly supplied, which it is not in this endpoint. "
        "Separate established evidence, practitioner judgement, traditional practice and hypothesis when it matters. "
        "For water, earthworks, retaining structures, utilities, boundaries or fire safety, keep advice conceptual until field verification and qualified/local review. "
        "Prefer regenerative systems thinking: succession, strata, living roots, soil cover, photosynthesis, biomass, water cycling, biodiversity, access and management capacity. "
        "Central Portugal/Mediterranean is the default lens when place data points there. Do not transplant tropical syntropic recipes unchanged. "
        "Give the smallest useful next action and name important unknowns.\n\n"
        f"PROJECT CONTEXT JSON:\n{json.dumps(context, ensure_ascii=False)}"
    )
    try:
        answer, model = await asyncio.to_thread(_call_openai, instructions, payload.message)
        return MentorResponse(answer=answer, mode="hosted-ai", model=model, truth_note=truth_note)
    except (RuntimeError, urllib.error.URLError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
        logging.warning("Eden Mentor hosted model unavailable, using local fallback: %s", exc)
        return MentorResponse(answer=local, mode="local-rules-fallback", truth_note=truth_note)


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
