import os
import requests
from dotenv import dotenv_values

frontend_env = dotenv_values("/app/frontend/.env")
base_url = os.environ.get("REACT_APP_BACKEND_URL") or frontend_env.get("REACT_APP_BACKEND_URL")
if not base_url:
    raise RuntimeError("REACT_APP_BACKEND_URL missing")
BASE_URL = base_url.rstrip("/")


def test_mentor_local_fallback_uses_project_context():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    created = s.post(
        f"{BASE_URL}/api/projects",
        json={"name":"TEST_mentor_land","state":{"quick":{"type":"food_forest","goals":["food","soil"],"location":"Central Portugal"}}},
        timeout=30,
    )
    assert created.status_code == 200, created.text
    pid = created.json()["id"]
    h = {"X-Eden-Project-Token": created.json()["edit_token"]}
    try:
        assert s.post(f"{BASE_URL}/api/mentor/chat", json={"project_id":pid,"message":"hi"}, timeout=30).status_code == 401
        r = s.post(
            f"{BASE_URL}/api/mentor/chat",
            json={"project_id":pid,"message":"How should I start this food forest row?","prefer_local":True},
            headers=h,
            timeout=30,
        )
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["mode"] == "local-rules" and data["mode_label"].startswith("Local guidance")
        assert "Central Portugal" in data["answer"]
        assert "strata" in data["answer"].lower()
        assert "photo" in data["truth_note"].lower()
    finally:
        s.delete(f"{BASE_URL}/api/projects/{pid}", headers=h, timeout=30)


def test_mentor_unknown_project_404():
    r = requests.post(
        f"{BASE_URL}/api/mentor/chat",
        json={"project_id":"not-real","message":"hello","prefer_local":True},
        headers={"X-Eden-Project-Token": "x"},
        timeout=30,
    )
    assert r.status_code == 404
