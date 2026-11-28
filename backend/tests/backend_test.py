"""Eden Designer backend API regression tests (projects, feedback, expert requests)."""
import os

import pytest
import requests
from dotenv import dotenv_values

frontend_env = dotenv_values("/app/frontend/.env")
base_url = os.environ.get("REACT_APP_BACKEND_URL") or frontend_env.get("REACT_APP_BACKEND_URL")
if not base_url:
    raise RuntimeError("REACT_APP_BACKEND_URL missing")
BASE_URL = base_url.rstrip("/")


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def created():
    return []


def make(api, created, payload):
    r = api.post(f"{BASE_URL}/api/projects", json=payload, timeout=30)
    assert r.status_code == 200, r.text
    d = r.json()
    created.append((d["id"], d["edit_token"]))
    return d, {"X-Eden-Project-Token": d["edit_token"]}


@pytest.fixture(scope="module", autouse=True)
def cleanup(api, created):
    yield
    for pid, token in created:
        api.delete(f"{BASE_URL}/api/projects/{pid}", headers={"X-Eden-Project-Token": token}, timeout=30)


# --- Health ---
def test_root_health(api):
    r = api.get(f"{BASE_URL}/api/", timeout=30)
    assert r.status_code == 200
    d = r.json()
    assert d["service"] == "Eden Designer"
    assert d["status"] == "alive"


# --- Projects: private by token ---
def test_create_quick_project_and_persist(api, created):
    payload = {
        "name": "TEST_quick_food_forest",
        "pathway": "quick",
        "state": {"quick": {"type": "food_forest", "goals": ["food", "water"]}, "canvas": {"features": []}},
    }
    d, h = make(api, created, payload)
    assert d["name"] == payload["name"] and d["pathway"] == "quick"
    assert d["state"]["quick"]["type"] == "food_forest"
    assert "_id" not in d and "token_hash" not in d
    gd = api.get(f"{BASE_URL}/api/projects/{d['id']}", headers=h, timeout=30).json()
    assert gd["state"]["quick"]["goals"] == ["food", "water"]
    assert "_id" not in gd and "edit_token" not in gd


def test_project_is_private_without_token(api, created):
    d, _ = make(api, created, {"name": "TEST_private", "state": {}})
    assert api.get(f"{BASE_URL}/api/projects/{d['id']}", timeout=30).status_code == 401
    assert api.get(f"{BASE_URL}/api/projects/{d['id']}", headers={"X-Eden-Project-Token": "wrong"}, timeout=30).status_code == 403
    assert api.get(f"{BASE_URL}/api/projects", timeout=30).status_code == 410


def test_scoped_state_save_persists(api, created):
    d, h = make(api, created, {"name": "TEST_update", "pathway": "quick", "state": {"canvas": {"v": 1}}})
    u = api.patch(f"{BASE_URL}/api/projects/{d['id']}/state", headers=h, timeout=30,
                  json={"base_revision": d["revision"], "set": {"quick": {"type": "syntropic_row"}}, "name": "TEST_update_renamed"})
    assert u.status_code == 200, u.text
    g = api.get(f"{BASE_URL}/api/projects/{d['id']}", headers=h, timeout=30).json()
    assert g["name"] == "TEST_update_renamed"
    assert g["state"] == {"canvas": {"v": 1}, "quick": {"type": "syntropic_row"}}


def test_lookup_returns_only_held_projects(api, created):
    d, _ = make(api, created, {"name": "TEST_lookup", "state": {}})
    found = api.post(f"{BASE_URL}/api/projects/lookup", json={"items": [{"id": d["id"], "token": d["edit_token"]}]}, timeout=30).json()
    assert [x["id"] for x in found] == [d["id"]]
    assert all("_id" not in x and "state" not in x for x in found)


def test_delete_project_then_404(api):
    r = api.post(f"{BASE_URL}/api/projects", json={"name": "TEST_delete", "state": {}}, timeout=30).json()
    h = {"X-Eden-Project-Token": r["edit_token"]}
    d = api.delete(f"{BASE_URL}/api/projects/{r['id']}", headers=h, timeout=30)
    assert d.status_code == 200 and d.json()["deleted"] == 1
    assert api.get(f"{BASE_URL}/api/projects/{r['id']}", headers=h, timeout=30).status_code == 404


def test_get_unknown_project_404(api):
    assert api.get(f"{BASE_URL}/api/projects/does-not-exist-xyz", headers={"X-Eden-Project-Token": "x"}, timeout=30).status_code == 404


def test_create_project_defaults(api, created):
    d, _ = make(api, created, {})
    assert d["name"] == "Untitled Land"
    assert d["pathway"] == "guided"


# --- Feedback ---
def test_feedback_create_and_summary(api, created):
    pid = make(api, created, {"name": "TEST_fb", "state": {}})[0]["id"]
    r = api.post(
        f"{BASE_URL}/api/feedback",
        json={
            "project_id": pid,
            "time_to_plan_minutes": 12,
            "clarity_before": 2,
            "clarity_after": 5,
            "understands_next_actions": True,
            "summary_useful": True,
            "wants_expert_review": False,
            "notes": "TEST_note",
        },
        timeout=30,
    )
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["project_id"] == pid
    assert d["clarity_after"] == 5
    s = api.get(f"{BASE_URL}/api/feedback/summary", timeout=30)
    assert s.status_code == 200
    sd = s.json()
    assert sd["count"] >= 1
    assert sd["awaiting_pilot_data"] is False


def test_feedback_invalid_payload_type(api):
    r = api.post(f"{BASE_URL}/api/feedback", json={"clarity_before": "not-a-number"}, timeout=30)
    assert r.status_code == 422


# --- Expert requests ---
def test_expert_request_create_and_count(api):
    before = api.get(f"{BASE_URL}/api/expert-requests/count", timeout=30).json()["count"]
    r = api.post(
        f"{BASE_URL}/api/expert-requests",
        json={"name": "TEST_qa", "email": "qa@example.test", "message": "TEST review"},
        timeout=30,
    )
    assert r.status_code == 200, r.text
    assert r.json()["name"] == "TEST_qa"
    after = api.get(f"{BASE_URL}/api/expert-requests/count", timeout=30).json()["count"]
    assert after == before + 1
