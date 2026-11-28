from fastapi import FastAPI, APIRouter, HTTPException, Header, Request
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
import hashlib
import hmac
import json
import secrets
import time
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
    revision: int = 1
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class ProjectCreated(Project):
    # Returned once, at creation/import. Only a hash is stored; the token itself is never retrievable again.
    edit_token: str


class StatePatch(BaseModel):
    base_revision: int
    set: Dict[str, Any] = Field(default_factory=dict)
    unset: List[str] = Field(default_factory=list)
    name: Optional[str] = None


class LookupItem(BaseModel):
    id: str
    token: str


class LookupRequest(BaseModel):
    items: List[LookupItem] = Field(default_factory=list, max_length=200)


class ProjectImport(BaseModel):
    format: str
    version: int
    project: Dict[str, Any]


class ProjectCreate(BaseModel):
    name: Optional[str] = None
    pathway: Optional[str] = "guided"
    state: Optional[Dict[str, Any]] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    pathway: Optional[str] = None
    state: Optional[Dict[str, Any]] = None
    base_revision: Optional[int] = None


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
    mode_label: str
    model: Optional[str] = None
    truth_note: str
    context_used: List[str] = Field(default_factory=list)
    missing: List[str] = Field(default_factory=list)


def compact_project_context(project: Dict[str, Any]) -> Dict[str, Any]:
    """Useful design facts only. Embedded photos/data URLs never leave this server through Mentor."""
    state = project.get("state") or {}
    quick = state.get("quick") or {}
    intake = state.get("intake") or {}
    syntropic = state.get("syntropicDesign") or {}
    syn_result = syntropic.get("result") or {}
    visual = state.get("visualPlan") or {}
    row = state.get("contourRow") or {}
    answers = row.get("answers") or {}
    rp, rl, rg, rx = (answers.get(k) or {} for k in ("place", "line", "goals", "existing"))
    contour_row = None
    if row:
        layers: Dict[str, List[str]] = {}
        for m in (row.get("members") or [])[:60]:
            layers.setdefault(str(m.get("layer") or "other"), []).append(str(m.get("common") or m.get("plantId")))
        contour_row = {
            # Structured answers only; free-text notes about neighbours, access etc. are not sent.
            "sample_answers": bool(row.get("sampleFilled")),
            "priorities": rg.get("priorities") or [],
            "hours_per_week": rg.get("hours_per_week"),
            "climate_type": rp.get("climate_type"), "hemisphere": rp.get("hemisphere"),
            "frost": rp.get("frost"), "heat": rp.get("heat"),
            "establishment_water": rp.get("establishment_water"),
            "length_m": rl.get("length_m") or None, "length_source": rl.get("length_source"),
            "contour_checked": rl.get("contour_checked"), "bed_width_m": rl.get("bed_width_m") or None,
            "slope": rl.get("slope"), "aspect": rl.get("aspect"), "soil_depth": rl.get("soil_depth"),
            "drainage": rl.get("drainage"), "runoff": rl.get("runoff"),
            "browsing_pressure": rx.get("pressure"),
            "chosen_by_layer": layers,
        }
    return {
        "project_name": project.get("name"),
        "project_type": quick.get("type"),
        "goals": quick.get("goals", []),
        "location": quick.get("location") or (intake.get("locate") or {}).get("region") or ((row.get("answers") or {}).get("place") or {}).get("region"),
        "vision": quick.get("vision"),
        "climate": intake.get("climate", {}),
        "soil": intake.get("soil", {}),
        "landform": intake.get("landform", {}),
        "water": intake.get("water", {}),
        "existing_life": intake.get("existing_life", {}),
        "area": {
            "value": (intake.get("locate") or {}).get("area_m2") or (intake.get("locate") or {}).get("area_ha"),
            "unit": "m2" if (intake.get("locate") or {}).get("area_m2") else ("ha" if (intake.get("locate") or {}).get("area_ha") else None),
            "source": (intake.get("locate") or {}).get("area_source") or "unknown",
        },
        "plant_palette_ids": state.get("plantPaletteSelections", [])[:80],
        "syntropic_design": {
            "length_m": syn_result.get("lengthM"),
            "width_m": syn_result.get("widthM"),
            "row_count": syn_result.get("rowCount"),
            "row_spacing_m": syn_result.get("rowSpacingM"),
            "orientation": syn_result.get("orientation"),
            "warnings": syn_result.get("warnings", [])[:12],
        },
        "contour_row": contour_row,
        "visual_plan": {
            "stroke_count": len(visual.get("strokes", [])),
            "element_count": len(visual.get("elements", [])),
            "concepts": visual.get("concepts", [])[:20],
            "has_underlay": bool(visual.get("underlay") or (state.get("canvas") or {}).get("underlay")),
        },
    }


def mentor_missing_facts(context: Dict[str, Any]) -> List[str]:
    """Plain-language list of the facts that would most change the advice, so Mentor asks instead of guessing."""
    missing = []
    area = context.get("area") or {}
    if not context.get("location"):
        missing.append("where the land is (region, and hemisphere if outside Portugal)")
    row = context.get("contour_row") or {}
    if not context.get("goals") and not row.get("priorities"):
        missing.append("what you most want from this land")
    if not (context.get("water") or {}).get("summer_water") and not (context.get("contour_row") or {}).get("establishment_water"):
        missing.append("how much water is available for young plants in summer")
    if not row and (not area.get("value") or area.get("source") in (None, "", "unknown")):
        missing.append("the size of the area, and whether it was measured or estimated")
    if row:
        if not row.get("length_m"):
            missing.append("the planting-line length")
        if not str(row.get("contour_checked") or "").startswith("yes"):
            missing.append("whether the contour was checked on the ground")
    return missing


def _known(v: Any) -> bool:
    return v not in (None, "", "unknown", [])


def contour_row_answer(text: str, row: Dict[str, Any]) -> Optional[str]:
    """Local guidance for the contour-row pilot, built only from recorded answers."""
    water = row.get("establishment_water")
    layers = row.get("chosen_by_layer") or {}
    sample = " (These are sample answers, not your land: replace them before relying on this.)" if row.get("sample_answers") else ""
    unknowns = [label for key, label in (
        ("length_m", "the line length"), ("contour_checked", "whether the contour was checked on the ground"),
        ("establishment_water", "summer water for young plants"), ("frost", "winter frost"),
        ("soil_depth", "soil depth"), ("drainage", "drainage")) if not _known(row.get(key))]
    if any(k in text for k in ["observe", "look at", "before planting"]):
        steps = ["walk the line after heavy rain and note where water runs, pools or soaks in",
                 "check the contour with an A-frame or water level" if not str(row.get("contour_checked") or "").startswith("yes") else "re-check the staked contour where it bends",
                 "dig a small test hole to see soil depth and how fast water drains",
                 "note which plants stay green in late summer"]
        return "Before planting, I would observe: " + "; ".join(steps) + "." + (f" Still unknown: {', '.join(unknowns)}." if unknowns else "") + sample
    if any(k in text for k in ["diversity", "biomass"]):
        missing = [name for layer, name in (("support", "support/biomass plants"), ("ground", "living ground cover"), ("herb", "flowering herbs"), ("shrub", "shrubs")) if not layers.get(layer)]
        have = ", ".join(f"{k}: {', '.join(v[:4])}" for k, v in layers.items()) or "nothing yet"
        return (f"Chosen so far: {have}. " + (f"Missing layers: {', '.join(missing)}. " if missing else "All main layers have something. ")
                + "Biomass comes mainly from support plants you cut back and lay on the bed (chop and drop); diversity comes from mixing heights, flowering times and lifespans. "
                  "These are design suggestions for you to choose; the row's suggestion panel can add one with an undo." + sample)
    if any(k in text for k in ["irrigation", "summer water", "little water", "no water", "dry"]):
        base = {"none": "With no summer water, choose drought-adapted plants, plant at the start of the rains, mulch thickly and expect to replant some gaps.",
                "a little (hand-watering)": "With a little hand-watering, water deeply and rarely, prioritise the long-lived anchors, and keep mulch thick."}.get(str(water),
                "Water for the first two summers decides which plants survive; record what you will have before buying plants.")
        return base + " Less water usually means fewer, tougher anchors and more ground cover, rather than a denser row." + sample
    if any(k in text for k in ["winter", "establish", "plant now", "this season"]):
        if str(row.get("climate_type") or "").startswith("mediterranean") and row.get("hemisphere") == "north":
            return ("In a northern Mediterranean climate, late autumn to winter is the usual time for bare-root trees, shrubs and cover crops, "
                    "but only when the soil is moist and no hard frost is forecast. Frost-tender plants wait until spring." + sample)
        return "Tell me your climate pattern and hemisphere first; I won't apply a Mediterranean calendar without them." + sample
    if "assumption" in text:
        items = []
        if row.get("length_source") and not str(row.get("length_source")).startswith("measured"):
            items.append(f"the line length is {row.get('length_source')}, so quantities may change")
        if not str(row.get("contour_checked") or "").startswith("yes"):
            items.append("the contour has not been checked on the ground")
        items += [f"{u} is unknown" for u in unknowns if u not in ("the line length", "whether the contour was checked on the ground")]
        items.append("plant spacing uses planning ranges, not your chosen cultivars")
        return "Assumptions that could change this design: " + "; ".join(items) + "." + sample
    if any(k in text for k in ["smallest", "next step", "start"]):
        first = unknowns[0] if unknowns else None
        return ((f"Smallest useful next step: find out {first}. " if first else "Smallest useful next step: stake the checked line and mulch the first few metres. ")
                + "One clear observation now is worth more than a bigger plan." + sample)
    return None


def local_mentor_answer(message: str, context: Dict[str, Any]) -> str:
    text = message.lower()
    row = context.get("contour_row")
    if row:
        answer = contour_row_answer(text, row)
        if answer:
            return answer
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
    model = os.environ.get("OPENAI_MODEL")
    if not model:
        raise RuntimeError("OPENAI_MODEL not configured")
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


TOKEN_HEADER = "X-Eden-Project-Token"
MAX_REQUEST_BYTES = int(os.environ.get("EDEN_MAX_REQUEST_BYTES", str(6 * 1024 * 1024)))
MAX_PROJECT_STATE_BYTES = int(os.environ.get("EDEN_MAX_PROJECT_STATE_BYTES", str(12 * 1024 * 1024)))
# An import carries a whole project plus a little metadata, so its request limit must not be lower than the project cap
# (otherwise a project that can be saved and exported could not be imported back).
MAX_IMPORT_REQUEST_BYTES = MAX_PROJECT_STATE_BYTES + 1024 * 1024
EXPORT_FORMAT = "eden-designer-project"
EXPORT_VERSION = 1
MENTOR_WINDOW_SECONDS = 600
MENTOR_MAX_PER_WINDOW = int(os.environ.get("EDEN_MENTOR_MAX_PER_10_MIN", "30"))
_mentor_calls: Dict[str, List[float]] = {}


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def new_token() -> str:
    return secrets.token_urlsafe(32)


def public_project(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Never return the stored token hash or internal save metadata."""
    return {k: v for k, v in doc.items() if k not in ("_id", "token_hash", "state_meta")}


def state_size(state: Dict[str, Any]) -> int:
    return len(json.dumps(state, ensure_ascii=False, default=str).encode("utf-8"))


def ensure_state_size(state: Dict[str, Any]) -> None:
    size = state_size(state)
    if size > MAX_PROJECT_STATE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Project is too large to save ({size // 1024 // 1024} MB). Remove or shrink photos, then try again.",
        )


def valid_state_key(key: str) -> bool:
    return bool(key) and len(key) <= 80 and "." not in key and not key.startswith("$")


async def load_authorized(project_id: str, token: Optional[str]) -> Dict[str, Any]:
    """Per-project bearer secret. Not a user account: anyone holding the token can open and edit the project."""
    if not token:
        raise HTTPException(status_code=401, detail="This project needs its private link or edit token.")
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Project not found")
    stored = doc.get("token_hash")
    if not stored or not hmac.compare_digest(stored, hash_token(token)):
        raise HTTPException(status_code=403, detail="This edit token does not open this project.")
    return doc


async def insert_new_project(name: str, pathway: str, state: Dict[str, Any]) -> Dict[str, Any]:
    ensure_state_size(state)
    token = new_token()
    p = Project(name=name, pathway=pathway, state=state)
    doc = p.model_dump()
    doc["token_hash"] = hash_token(token)
    doc["state_meta"] = {k: 1 for k in state.keys()}
    await db.projects.insert_one(doc)
    return {**public_project(doc), "edit_token": token}


class RequestSizeLimit:
    """Reject request bodies above MAX_REQUEST_BYTES, whether or not Content-Length is sent."""

    def __init__(self, app, max_bytes: int, overrides: Optional[Dict[str, int]] = None):
        self.app, self.max_bytes, self.overrides = app, max_bytes, overrides or {}

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        limit = self.overrides.get(scope.get("path", ""), self.max_bytes)
        for name, value in scope.get("headers", []):
            if name == b"content-length" and value.isdigit() and int(value) > limit:
                return await self._reject(send)
        received = 0
        too_large = False

        async def limited_receive():
            nonlocal received, too_large
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > limit:
                    too_large = True
                    raise _BodyTooLarge()
            return message

        try:
            await self.app(scope, limited_receive, send)
        except _BodyTooLarge:
            await self._reject(send)

    async def _reject(self, send):
        body = json.dumps({"detail": "Request too large. Shrink photos or split the upload."}).encode()
        await send({"type": "http.response.start", "status": 413,
                    "headers": [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())]})
        await send({"type": "http.response.body", "body": body})


class _BodyTooLarge(Exception):
    pass


@api.get("/")
async def root():
    return {"service": "Eden Designer", "status": "alive", "time": now_iso()}


@api.post("/projects", response_model=ProjectCreated)
async def create_project(payload: ProjectCreate):
    return await insert_new_project(payload.name or "Untitled Land", payload.pathway or "guided", payload.state or {})


@api.get("/projects")
async def list_projects_removed():
    raise HTTPException(
        status_code=410,
        detail="Listing every project is disabled for privacy. Use POST /api/projects/lookup with the ids and tokens this device holds.",
    )


@api.post("/projects/lookup")
async def lookup_projects(payload: LookupRequest):
    """Summaries only for projects whose token the caller already holds."""
    found = []
    for item in payload.items:
        doc = await db.projects.find_one({"id": item.id}, {"_id": 0, "state": 0})
        if doc and doc.get("token_hash") and hmac.compare_digest(doc["token_hash"], hash_token(item.token)):
            found.append({k: doc.get(k) for k in ("id", "name", "pathway", "updated_at", "revision")})
    found.sort(key=lambda d: d.get("updated_at") or "", reverse=True)
    return found


@api.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str, x_eden_project_token: Optional[str] = Header(default=None)):
    return public_project(await load_authorized(project_id, x_eden_project_token))


@api.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, payload: ProjectUpdate, x_eden_project_token: Optional[str] = Header(default=None)):
    """Whole-state replacement, kept for older clients. New clients use PATCH /state."""
    doc = await load_authorized(project_id, x_eden_project_token)
    revision = int(doc.get("revision") or 1)
    if payload.base_revision is not None and payload.base_revision != revision:
        raise HTTPException(status_code=409, detail={"message": "This project changed elsewhere.", "current_revision": revision})
    changes: Dict[str, Any] = {"updated_at": now_iso(), "revision": revision + 1}
    if payload.name is not None:
        changes["name"] = payload.name
    if payload.pathway is not None:
        changes["pathway"] = payload.pathway
    if payload.state is not None:
        ensure_state_size(payload.state)
        changes["state"] = payload.state
        changes["state_meta"] = {k: revision + 1 for k in payload.state.keys()}
    result = await db.projects.update_one({"id": project_id, "revision": doc.get("revision")}, {"$set": changes})
    if result.matched_count == 0:
        raise HTTPException(status_code=409, detail={"message": "This project changed while saving.", "current_revision": None})
    doc.update(changes)
    return public_project(doc)


@api.patch("/projects/{project_id}/state", response_model=Project)
async def patch_project_state(project_id: str, payload: StatePatch, x_eden_project_token: Optional[str] = Header(default=None)):
    """Scoped save: only the named top-level sections change. Edits to other sections made elsewhere are kept.
    A 409 is returned only when another save changed one of the same sections after base_revision."""
    touched = set(payload.set.keys()) | set(payload.unset)
    bad = [k for k in touched if not valid_state_key(k)]
    if bad:
        raise HTTPException(status_code=422, detail=f"Invalid state section name: {bad[0]}")
    for _attempt in range(4):
        doc = await load_authorized(project_id, x_eden_project_token)
        revision = int(doc.get("revision") or 1)
        meta = doc.get("state_meta") or {}
        if payload.base_revision > revision:
            raise HTTPException(status_code=409, detail={"message": "Unknown base revision.", "current_revision": revision, "conflicting_sections": sorted(touched)})
        if payload.base_revision < revision:
            # Legacy documents have no per-section metadata: treat every section as possibly changed.
            changed = {k for k, v in meta.items() if v > payload.base_revision} if meta else set((doc.get("state") or {}).keys()) | touched
            if payload.name is not None and doc.get("name_revision", 0) > payload.base_revision:
                changed.add("__name__")
            overlap = sorted(changed & (touched | ({"__name__"} if payload.name is not None else set())))
            if overlap:
                raise HTTPException(status_code=409, detail={
                    "message": "Another tab or device changed the same part of this project.",
                    "current_revision": revision,
                    "conflicting_sections": overlap,
                })
        new_state = {**(doc.get("state") or {}), **payload.set}
        for k in payload.unset:
            new_state.pop(k, None)
        ensure_state_size(new_state)
        new_rev = revision + 1
        update: Dict[str, Any] = {"$set": {"updated_at": now_iso(), "revision": new_rev}}
        for k, v in payload.set.items():
            update["$set"][f"state.{k}"] = v
            update["$set"][f"state_meta.{k}"] = new_rev
        if payload.name is not None:
            update["$set"]["name"] = payload.name
            update["$set"]["name_revision"] = new_rev
        if payload.unset:
            update["$unset"] = {f"state.{k}": "" for k in payload.unset}
            for k in payload.unset:
                update["$set"][f"state_meta.{k}"] = new_rev
        result = await db.projects.update_one({"id": project_id, "revision": doc.get("revision")}, update)
        if result.matched_count == 1:
            saved = await db.projects.find_one({"id": project_id}, {"_id": 0})
            return public_project(saved)
    raise HTTPException(status_code=409, detail={"message": "This project is busy; please retry.", "current_revision": None, "conflicting_sections": []})


@api.delete("/projects/{project_id}")
async def delete_project(project_id: str, x_eden_project_token: Optional[str] = Header(default=None)):
    await load_authorized(project_id, x_eden_project_token)
    result = await db.projects.delete_one({"id": project_id})
    return {"deleted": result.deleted_count}


@api.get("/projects/{project_id}/export")
async def export_project(project_id: str, x_eden_project_token: Optional[str] = Header(default=None)):
    doc = await load_authorized(project_id, x_eden_project_token)
    return {
        "format": EXPORT_FORMAT,
        "version": EXPORT_VERSION,
        "exported_at": now_iso(),
        "note": "Portable Eden Designer project. It contains your own drawings, notes and any photos you added; keep it private. "
                "It contains no access token. Measurements keep their recorded provenance (measured / estimated / unknown).",
        "project": {k: doc.get(k) for k in ("id", "name", "pathway", "state", "revision", "created_at", "updated_at")},
    }


def validate_known_sections(state: Dict[str, Any]) -> None:
    """Light shape checks for the sections pages read directly, so a malformed import cannot crash them.
    Unknown sections are allowed (older and newer versions keep their own)."""
    def need(cond: bool, name: str, what: str) -> None:
        if not cond:
            raise HTTPException(status_code=422, detail=f"Section '{name}' is not valid: {what}.")
    cr = state.get("contourRow")
    if cr is not None:
        need(isinstance(cr, dict), "contourRow", "expected an object")
        need(isinstance(cr.get("answers", {}), dict), "contourRow", "answers must be an object")
        need(isinstance(cr.get("members", []), list), "contourRow", "members must be a list")
    mp = state.get("mapPlan")
    if mp is not None:
        need(isinstance(mp, dict) and isinstance(mp.get("features", []), list), "mapPlan", "features must be a list")
    cv = state.get("canvas")
    if cv is not None:
        need(isinstance(cv, dict) and isinstance(cv.get("features", []), list), "canvas", "features must be a list")
    sel = state.get("plantPaletteSelections")
    if sel is not None:
        need(isinstance(sel, list), "plantPaletteSelections", "expected a list")
    intake = state.get("intake")
    if intake is not None:
        need(isinstance(intake, dict), "intake", "expected an object")


@api.get("/version")
async def version():
    """Exact build identity for the review footer and smoke tests. Contains no secrets."""
    return {
        "app": "eden-designer",
        "version": os.environ.get("EDEN_VERSION", "unlabelled"),
        "commit": os.environ.get("EDEN_COMMIT", "unknown"),
        "built_at": os.environ.get("EDEN_BUILT_AT", "unknown"),
        "mode": os.environ.get("EDEN_MODE", "dev"),
        "hosted_ai": hosted_mentor_status()["hosted_enabled"],
    }


@api.post("/projects/import", response_model=ProjectCreated)
async def import_project(payload: ProjectImport):
    if payload.format != EXPORT_FORMAT:
        raise HTTPException(status_code=422, detail="This file is not an Eden Designer project export.")
    if payload.version != EXPORT_VERSION:
        raise HTTPException(status_code=422, detail=f"Unsupported export version {payload.version}.")
    project = payload.project
    state = project.get("state")
    if not isinstance(state, dict):
        raise HTTPException(status_code=422, detail="The export has no project state.")
    bad = [k for k in state.keys() if not valid_state_key(k)]
    if bad:
        raise HTTPException(status_code=422, detail=f"Invalid state section name: {bad[0]}")
    validate_known_sections(state)
    name = str(project.get("name") or "Imported land")[:200]
    pathway = str(project.get("pathway") or "guided")[:40]
    created = await insert_new_project(name, pathway, state)
    return created


@api.post("/feedback", response_model=Feedback)
async def create_feedback(payload: FeedbackCreate):
    feedback = Feedback(**payload.model_dump())
    await db.feedback.insert_one(feedback.model_dump())
    return feedback


@api.get("/feedback/summary")
async def feedback_summary():
    # Anonymous aggregates only; no project content or free text is returned.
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


def hosted_mentor_status() -> Dict[str, Any]:
    """Hosted AI needs BOTH a server-side key and an explicit owner opt-in, so a stray key never starts paid usage."""
    has_key = bool(os.environ.get("OPENAI_API_KEY"))
    enabled = os.environ.get("EDEN_MENTOR_HOSTED_ENABLED", "").lower() in ("1", "true", "yes") and bool(os.environ.get("OPENAI_MODEL"))
    return {
        "hosted_key_present": has_key,
        "hosted_enabled": has_key and enabled,
        "model": os.environ.get("OPENAI_MODEL") if (has_key and enabled) else None,
        "default_mode": "hosted-ai" if (has_key and enabled) else "local-rules",
    }


MODE_LABELS = {
    "local-rules": "Local guidance (rules written by Awakening Eden, no AI)",
    "local-rules-fallback": "Local guidance (AI was unavailable, so no AI answered)",
    "hosted-ai": "AI-assisted answer",
}


def mentor_rate_limited(key: str) -> bool:
    now = time.monotonic()
    calls = [t for t in _mentor_calls.get(key, []) if now - t < MENTOR_WINDOW_SECONDS]
    if len(calls) >= MENTOR_MAX_PER_WINDOW:
        _mentor_calls[key] = calls
        return True
    calls.append(now)
    _mentor_calls[key] = calls
    return False


@api.get("/mentor/status")
async def mentor_status():
    return hosted_mentor_status()


@api.post("/mentor/chat", response_model=MentorResponse)
async def mentor_chat(payload: MentorRequest, request: Request, x_eden_project_token: Optional[str] = Header(default=None)):
    project = await load_authorized(payload.project_id, x_eden_project_token)
    if mentor_rate_limited(payload.project_id):
        raise HTTPException(status_code=429, detail="Eden Mentor needs a short pause for this project. Try again in a few minutes.")
    context = compact_project_context(project)
    missing = mentor_missing_facts(context)
    used = sorted(k for k, v in context.items() if v not in (None, "", [], {}) and k != "project_name")
    local = local_mentor_answer(payload.message, context)
    truth_note = ("Eden Mentor separates project facts from suggestions. It cannot see your photos or interpret map geometry, "
                  "and it never treats a sketch or aerial image as a survey.")
    status = hosted_mentor_status()
    if payload.prefer_local or not status["hosted_enabled"]:
        return MentorResponse(answer=local, mode="local-rules", mode_label=MODE_LABELS["local-rules"], truth_note=truth_note,
                              context_used=used, missing=missing)

    instructions = (
        "You are Eden Mentor inside Awakening Eden's regenerative land-design application. "
        "Be warm, concise, practical and ecological. Use only the supplied project context as user-specific fact. "
        "Never claim to see a photo, map or land unless visual data was explicitly supplied, which it is not in this endpoint. "
        "Separate established evidence, practitioner judgement, traditional practice and hypothesis when it matters. "
        "For water, earthworks, retaining structures, utilities, boundaries or fire safety, keep advice conceptual until field verification and qualified/local review. "
        "Prefer regenerative systems thinking: succession, strata, living roots, soil cover, photosynthesis, biomass, water cycling, biodiversity, access and management capacity. "
        "Central Portugal/Mediterranean is the default lens when place data points there. Do not transplant tropical syntropic recipes unchanged. "
        "Never propose changing the user's drawing, measurements or species choices directly; describe options for them to decide. "
        "Give the smallest useful next action and name important unknowns.\n\n"
        f"PROJECT CONTEXT JSON:\n{json.dumps(context, ensure_ascii=False)}\n\nMISSING FACTS: {json.dumps(missing)}"
    )
    try:
        answer, model = await asyncio.to_thread(_call_openai, instructions, payload.message)
        return MentorResponse(answer=answer, mode="hosted-ai", mode_label=MODE_LABELS["hosted-ai"], model=model,
                              truth_note=truth_note, context_used=used, missing=missing)
    except (RuntimeError, urllib.error.URLError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
        logging.warning("Eden Mentor hosted model unavailable, using local fallback: %s", type(exc).__name__)
        return MentorResponse(answer=local, mode="local-rules-fallback", mode_label=MODE_LABELS["local-rules-fallback"],
                              truth_note=truth_note, context_used=used, missing=missing)


app.include_router(api)

_cors_origins = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip() and o.strip() != "*"]
app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=_cors_origins,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", TOKEN_HEADER],
)
app.add_middleware(RequestSizeLimit, max_bytes=MAX_REQUEST_BYTES, overrides={"/api/projects/import": MAX_IMPORT_REQUEST_BYTES})

logging.basicConfig(level=logging.INFO)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
