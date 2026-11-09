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
def created_ids():
    return []


@pytest.fixture(scope="module", autouse=True)
def cleanup(api, created_ids):
    yield
    for pid in created_ids:
        api.delete(f"{BASE_URL}/api/projects/{pid}", timeout=30)


# --- Health ---
def test_root_health(api):
    r = api.get(f"{BASE_URL}/api/", timeout=30)
    assert r.status_code == 200
    d = r.json()
    assert d["service"] == "Eden Designer"
    assert d["status"] == "alive"


# --- Projects CRUD + persistence ---
def test_create_quick_project_and_persist(api, created_ids):
    payload = {
        "name": "TEST_quick_food_forest",
        "pathway": "quick",
        "state": {"quick": {"type": "food_forest", "goals": ["food", "water"]}, "canvas": {"features": []}},
    }
    r = api.post(f"{BASE_URL}/api/projects", json=payload, timeout=30)
    assert r.status_code == 200, r.text
    d = r.json()
    assert isinstance(d["id"], str) and d["id"]
    created_ids.append(d["id"])
    assert d["name"] == payload["name"]
    assert d["pathway"] == "quick"
    assert d["state"]["quick"]["type"] == "food_forest"
    assert "_id" not in d

    g = api.get(f"{BASE_URL}/api/projects/{d['id']}", timeout=30)
    assert g.status_code == 200
    gd = g.json()
    assert gd["state"]["quick"]["goals"] == ["food", "water"]
    assert "_id" not in gd


def test_update_project_state_persists(api, created_ids):
    r = api.post(f"{BASE_URL}/api/projects", json={"name": "TEST_update", "pathway": "quick", "state": {}}, timeout=30)
    pid = r.json()["id"]
    created_ids.append(pid)
    u = api.put(
        f"{BASE_URL}/api/projects/{pid}",
        json={"name": "TEST_update_renamed", "state": {"quick": {"type": "syntropic_row", "goals": ["food"]}}},
        timeout=30,
    )
    assert u.status_code == 200, u.text
    assert u.json()["name"] == "TEST_update_renamed"
    g = api.get(f"{BASE_URL}/api/projects/{pid}", timeout=30).json()
    assert g["name"] == "TEST_update_renamed"
    assert g["state"]["quick"]["type"] == "syntropic_row"
    assert g["pathway"] == "quick"


def test_list_projects_excludes_object_id(api):
    r = api.get(f"{BASE_URL}/api/projects", timeout=30)
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    for it in items[:20]:
        assert "_id" not in it
        assert "id" in it


def test_delete_project_then_404(api):
    pid = api.post(f"{BASE_URL}/api/projects", json={"name": "TEST_delete", "state": {}}, timeout=30).json()["id"]
    d = api.delete(f"{BASE_URL}/api/projects/{pid}", timeout=30)
    assert d.status_code == 200
    assert d.json()["deleted"] == 1
    assert api.get(f"{BASE_URL}/api/projects/{pid}", timeout=30).status_code == 404


def test_get_unknown_project_404(api):
    assert api.get(f"{BASE_URL}/api/projects/does-not-exist-xyz", timeout=30).status_code == 404


def test_update_unknown_project_404(api):
    r = api.put(f"{BASE_URL}/api/projects/does-not-exist-xyz", json={"name": "x"}, timeout=30)
    assert r.status_code == 404


def test_create_project_defaults(api, created_ids):
    r = api.post(f"{BASE_URL}/api/projects", json={}, timeout=30)
    assert r.status_code == 200, r.text
    d = r.json()
    created_ids.append(d["id"])
    assert d["name"] == "Untitled Land"
    assert d["pathway"] == "guided"


# --- Feedback ---
def test_feedback_create_and_summary(api, created_ids):
    pid = api.post(f"{BASE_URL}/api/projects", json={"name": "TEST_fb", "state": {}}, timeout=30).json()["id"]
    created_ids.append(pid)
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
