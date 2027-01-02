"""Trust-foundation tests: project authorization, scoped saving, conflicts, limits, export/import and Mentor honesty.

Runs in-process against an in-memory MongoDB stand-in (mongomock-motor); no real database or network is used.
"""
import os
import sys
from pathlib import Path

import pytest

os.environ.setdefault("MONGO_URL", "mongodb://in-memory")
os.environ.setdefault("DB_NAME", "eden_trust_tests")
os.environ["CORS_ORIGINS"] = "http://localhost:3000"
os.environ["EDEN_MAX_REQUEST_BYTES"] = "200000"
os.environ["EDEN_MAX_PROJECT_STATE_BYTES"] = "150000"
os.environ["EDEN_MENTOR_MAX_PER_10_MIN"] = "5"
os.environ.pop("OPENAI_API_KEY", None)
os.environ.pop("EDEN_MENTOR_HOSTED_ENABLED", None)
os.environ.pop("OPENAI_MODEL", None)

import motor.motor_asyncio as motor_asyncio  # noqa: E402
from mongomock_motor import AsyncMongoMockClient  # noqa: E402

motor_asyncio.AsyncIOMotorClient = lambda *a, **k: AsyncMongoMockClient()
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import server  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

client = TestClient(server.app)
H = "X-Eden-Project-Token"


def create(state=None, name="QA sample"):
    r = client.post("/api/projects", json={"name": name, "state": state or {}})
    assert r.status_code == 200, r.text
    body = r.json()
    return body["id"], body["edit_token"], body


def auth(token):
    return {H: token}


@pytest.fixture(autouse=True)
def reset_rate_limits():
    server._mentor_calls.clear()
    yield


# ---------- authorization ----------

def test_create_returns_token_once_and_never_stores_it_in_responses():
    pid, token, body = create({"canvas": {"features": []}})
    assert token and len(token) >= 40
    assert "token_hash" not in body and "state_meta" not in body
    got = client.get(f"/api/projects/{pid}", headers=auth(token)).json()
    assert "edit_token" not in got and "token_hash" not in got and "state_meta" not in got


def test_read_update_delete_require_the_projects_own_token():
    pid, token, _ = create({"fieldNotes": [{"photo": "data:image/jpeg;base64,QUFB"}]})
    other_pid, other_token, _ = create()
    assert client.get(f"/api/projects/{pid}").status_code == 401
    assert client.get(f"/api/projects/{pid}", headers=auth("wrong")).status_code == 403
    assert client.get(f"/api/projects/{pid}", headers=auth(other_token)).status_code == 403
    assert client.put(f"/api/projects/{pid}", json={"name": "stranger"}).status_code == 401
    assert client.patch(f"/api/projects/{pid}/state", json={"base_revision": 1, "set": {"x": 1}}, headers=auth(other_token)).status_code == 403
    assert client.delete(f"/api/projects/{pid}", headers=auth(other_token)).status_code == 403
    assert client.get(f"/api/projects/{pid}/export").status_code == 401
    # owner still has full access, photo included
    assert "data:image" in client.get(f"/api/projects/{pid}", headers=auth(token)).text
    assert client.delete(f"/api/projects/{pid}", headers=auth(token)).json() == {"deleted": 1}


def test_public_listing_is_gone_and_lookup_only_returns_held_tokens():
    a, ta, _ = create(name="mine")
    b, tb, _ = create(name="someone else's")
    assert client.get("/api/projects").status_code == 410
    found = client.post("/api/projects/lookup", json={"items": [{"id": a, "token": ta}, {"id": b, "token": "guess"}]}).json()
    assert [p["id"] for p in found] == [a]
    assert "state" not in found[0]


def test_legacy_project_without_token_is_locked():
    import asyncio
    asyncio.new_event_loop().run_until_complete(server.db.projects.insert_one({"id": "legacy-1", "name": "old", "state": {}, "revision": 1}))
    assert client.get("/api/projects/legacy-1", headers=auth("anything")).status_code == 403


# ---------- scoped saving and conflicts ----------

def test_saves_to_different_sections_from_two_tabs_both_survive():
    pid, token, body = create({"canvas": {"v": 0}, "mapPlan": {"v": 0}})
    base = body["revision"]
    r1 = client.patch(f"/api/projects/{pid}/state", json={"base_revision": base, "set": {"mapPlan": {"v": "map-tab"}}}, headers=auth(token))
    r2 = client.patch(f"/api/projects/{pid}/state", json={"base_revision": base, "set": {"canvas": {"v": "canvas-tab"}}}, headers=auth(token))
    assert r1.status_code == 200 and r2.status_code == 200, (r1.text, r2.text)
    state = client.get(f"/api/projects/{pid}", headers=auth(token)).json()["state"]
    assert state == {"canvas": {"v": "canvas-tab"}, "mapPlan": {"v": "map-tab"}}


def test_stale_save_to_the_same_section_is_a_conflict_not_an_overwrite():
    pid, token, body = create({"canvas": {"v": 0}})
    base = body["revision"]
    assert client.patch(f"/api/projects/{pid}/state", json={"base_revision": base, "set": {"canvas": {"v": "first"}}}, headers=auth(token)).status_code == 200
    r = client.patch(f"/api/projects/{pid}/state", json={"base_revision": base, "set": {"canvas": {"v": "stale"}}}, headers=auth(token))
    assert r.status_code == 409
    assert r.json()["detail"]["conflicting_sections"] == ["canvas"]
    assert client.get(f"/api/projects/{pid}", headers=auth(token)).json()["state"]["canvas"] == {"v": "first"}


def test_unset_and_invalid_section_names():
    pid, token, body = create({"a": 1, "b": 2})
    r = client.patch(f"/api/projects/{pid}/state", json={"base_revision": body["revision"], "unset": ["a"]}, headers=auth(token))
    assert r.status_code == 200 and r.json()["state"] == {"b": 2}
    bad = client.patch(f"/api/projects/{pid}/state", json={"base_revision": r.json()["revision"], "set": {"$where": 1}}, headers=auth(token))
    assert bad.status_code == 422
    dotted = client.patch(f"/api/projects/{pid}/state", json={"base_revision": r.json()["revision"], "set": {"a.b": 1}}, headers=auth(token))
    assert dotted.status_code == 422


def test_whole_state_put_with_stale_revision_is_rejected():
    pid, token, body = create({"a": 1})
    client.put(f"/api/projects/{pid}", json={"state": {"a": 2}, "base_revision": body["revision"]}, headers=auth(token))
    stale = client.put(f"/api/projects/{pid}", json={"state": {"a": 3}, "base_revision": body["revision"]}, headers=auth(token))
    assert stale.status_code == 409


# ---------- limits ----------

def test_request_and_project_size_limits():
    pid, token, body = create()
    big = "A" * 210_000
    r = client.patch(f"/api/projects/{pid}/state", json={"base_revision": body["revision"], "set": {"photo": big}}, headers=auth(token))
    assert r.status_code == 413
    # Under the request limit but the merged project would exceed the project limit
    first = client.patch(f"/api/projects/{pid}/state", json={"base_revision": body["revision"], "set": {"p1": "B" * 100_000}}, headers=auth(token))
    assert first.status_code == 200
    second = client.patch(f"/api/projects/{pid}/state", json={"base_revision": first.json()["revision"], "set": {"p2": "C" * 100_000}}, headers=auth(token))
    assert second.status_code == 413
    assert "photo" in second.json()["detail"].lower()


# ---------- export / import ----------

def test_export_import_round_trip_preserves_state_and_provenance():
    state = {"intake": {"locate": {"area_m2": 500, "area_source": "estimated"}}, "canvas": {"features": [{"id": "f1", "type": "path"}]}}
    pid, token, _ = create(state, name="Contour row sample")
    exported = client.get(f"/api/projects/{pid}/export", headers=auth(token)).json()
    assert exported["format"] == "eden-designer-project" and exported["version"] == 1
    assert token not in str(exported) and "token_hash" not in str(exported)
    imported = client.post("/api/projects/import", json=exported).json()
    assert imported["id"] != pid and imported["edit_token"] != token
    again = client.get(f"/api/projects/{imported['id']}", headers=auth(imported["edit_token"])).json()
    assert again["state"] == state
    assert again["state"]["intake"]["locate"]["area_source"] == "estimated"
    assert client.get(f"/api/projects/{imported['id']}", headers=auth(token)).status_code == 403


def test_import_rejects_wrong_format_and_bad_state():
    assert client.post("/api/projects/import", json={"format": "other", "version": 1, "project": {"state": {}}}).status_code == 422
    assert client.post("/api/projects/import", json={"format": "eden-designer-project", "version": 9, "project": {"state": {}}}).status_code == 422
    assert client.post("/api/projects/import", json={"format": "eden-designer-project", "version": 1, "project": {"state": "x"}}).status_code == 422


# ---------- Mentor ----------

def test_mentor_requires_token_and_reports_local_mode_honestly():
    pid, token, _ = create({"quick": {"location": "Central Portugal", "goals": ["food"]}})
    assert client.post("/api/mentor/chat", json={"project_id": pid, "message": "hi"}).status_code == 401
    r = client.post("/api/mentor/chat", json={"project_id": pid, "message": "How do I start this food forest row?"}, headers=auth(token))
    assert r.status_code == 200
    d = r.json()
    assert d["mode"] == "local-rules" and "no AI" in d["mode_label"]
    assert d["model"] is None
    assert "Central Portugal" in d["answer"]
    assert any("water" in m for m in d["missing"])
    assert "photo" in d["truth_note"].lower()


def test_stray_api_key_does_not_start_paid_usage(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-not-real")
    monkeypatch.setenv("OPENAI_MODEL", "some-model")

    def must_not_call(*a, **k):
        raise AssertionError("hosted model called without owner opt-in")

    monkeypatch.setattr(server, "_call_openai", must_not_call)
    pid, token, _ = create()
    d = client.post("/api/mentor/chat", json={"project_id": pid, "message": "hi"}, headers=auth(token)).json()
    assert d["mode"] == "local-rules"
    status = client.get("/api/mentor/status").json()
    assert status["hosted_key_present"] is True and status["hosted_enabled"] is False
    assert "sk-test" not in str(status)


def test_hosted_failure_falls_back_and_says_so(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-not-real")
    monkeypatch.setenv("OPENAI_MODEL", "some-model")
    monkeypatch.setenv("EDEN_MENTOR_HOSTED_ENABLED", "true")

    def fail(*a, **k):
        raise RuntimeError("model unavailable")

    monkeypatch.setattr(server, "_call_openai", fail)
    pid, token, _ = create()
    d = client.post("/api/mentor/chat", json={"project_id": pid, "message": "hi"}, headers=auth(token)).json()
    assert d["mode"] == "local-rules-fallback" and "no AI answered" in d["mode_label"]


def test_mentor_context_excludes_photos_and_private_notes():
    state = {"fieldNotes": [{"note": "private neighbour dispute", "photo": "data:image/jpeg;base64,QUFB"}],
             "intake": {"locate": {"area_m2": 500, "area_source": "measured", "region": "Central Portugal"}}}
    ctx = server.compact_project_context({"name": "x", "state": state})
    text = str(ctx)
    assert "data:image" not in text and "neighbour" not in text
    assert ctx["area"] == {"value": 500, "unit": "m2", "source": "measured"}


def test_mentor_rate_limit():
    pid, token, _ = create()
    codes = [client.post("/api/mentor/chat", json={"project_id": pid, "message": "hi"}, headers=auth(token)).status_code for _ in range(6)]
    assert codes[:5] == [200] * 5 and codes[5] == 429


# ---------- CORS ----------

def test_cors_wildcard_is_not_honoured():
    r = client.options("/api/projects/lookup", headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"})
    assert r.headers.get("access-control-allow-origin") != "*"
    ok = client.options("/api/projects/lookup", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "POST"})
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:3000"


# ---------- Contour-row pilot: Mentor context and local guidance ----------

ROW = {"sampleFilled": False, "answers": {
    "goals": {"priorities": ["fruit"], "hours_per_week": "1–3"},
    "place": {"region": "Central Portugal (sample)", "climate_type": "mediterranean (dry summer, wet winter)", "hemisphere": "north",
              "frost": "light (to about −3 °C)", "establishment_water": "none"},
    "line": {"length_m": 36, "length_source": "estimated (paced or guessed)", "contour_checked": "no, it is a guess"},
    "existing": {"trees": "neighbour's private olive grove story", "pressure": "rabbits"}},
    "members": [{"plantId": "p02", "common": "Fig", "layer": "anchor"}]}


def test_mentor_context_has_structured_row_facts_but_no_free_text_notes():
    ctx = server.compact_project_context({"name": "x", "state": {"contourRow": ROW}})
    row = ctx["contour_row"]
    assert row["length_m"] == 36 and row["contour_checked"].startswith("no")
    assert row["chosen_by_layer"] == {"anchor": ["Fig"]}
    assert "neighbour" not in str(ctx)
    assert ctx["location"] == "Central Portugal (sample)"
    assert "whether the contour was checked on the ground" in server.mentor_missing_facts(ctx)


def test_local_mentor_answers_the_pilot_questions_from_recorded_answers():
    pid, token, _ = create({"contourRow": ROW})
    def ask(q):
        server._mentor_calls.clear()  # this test asks more questions than the test rate limit allows
        return client.post("/api/mentor/chat", json={"project_id": pid, "message": q}, headers=auth(token)).json()["answer"]
    assert "A-frame" in ask("What should I observe before planting here?")
    assert "Missing layers" in ask("How can I improve this row's diversity and biomass?")
    assert "drought-adapted" in ask("What changes if I have little summer irrigation?")
    assert "moist" in ask("What can I establish this winter?")
    assumptions = ask("Which assumptions could change this design?")
    assert "estimated" in assumptions and "contour has not been checked" in assumptions
    assert "next step" in ask("What is the smallest useful next step?").lower()


def test_mentor_does_not_apply_mediterranean_calendar_without_climate():
    row = {"answers": {"place": {"climate_type": "other", "hemisphere": "south"}}, "members": []}
    pid, token, _ = create({"contourRow": row})
    answer = client.post("/api/mentor/chat", json={"project_id": pid, "message": "What can I establish this winter?"}, headers=auth(token)).json()["answer"]
    assert "won't apply a Mediterranean calendar" in answer


# ---------- Checkpoint 1: import limits, section validation, round trip, version ----------

SAMPLE_STATE = {
    "contourRow": {"version": 1, "sampleFilled": True, "answers": {"line": {"length_m": 36, "length_source": "map estimate", "contour_checked": "no, it is a guess"},
                                                                   "place": {"frost": "light (to about −3 °C)", "hemisphere": "north"}},
                   "members": [{"plantId": "p02", "common": "Fig", "layer": "anchor", "spacingM": 5}], "history": [], "dismissed": []},
    "mapPlan": {"features": [{"id": "row-1", "type": "Feature", "geometry": {"type": "LineString", "coordinates": [[-8, 39.5], [-7.99, 39.5]]},
                              "properties": {"edenStatus": "proposed", "mode": "linestring"}}], "center": [-8, 39.5], "zoom": 15},
    "plantPaletteSelections": ["p02", "a07"],
    "intake": {"locate": {"area_m2": 500, "area_ha": 0.05, "area_source": "estimated", "region": "Central Portugal (sample)"}},
    "canvas": {"features": []},
}


def test_round_trip_keeps_sample_provenance_and_selections():
    pid, token, _ = create(SAMPLE_STATE, name="Sample row")
    exported = client.get(f"/api/projects/{pid}/export", headers=auth(token)).json()
    imported = client.post("/api/projects/import", json=exported).json()
    again = client.get(f"/api/projects/{imported['id']}", headers=auth(imported["edit_token"])).json()["state"]
    assert again == SAMPLE_STATE
    assert again["contourRow"]["answers"]["line"]["length_source"] == "map estimate"
    assert again["mapPlan"]["features"][0]["properties"]["edenStatus"] == "proposed"
    assert again["plantPaletteSelections"] == ["p02", "a07"]
    assert again["intake"]["locate"]["area_source"] == "estimated"


def test_import_accepts_a_project_that_the_general_request_limit_would_refuse():
    # General requests are capped at 200 KB in these tests; an import may carry a project up to the 150 KB state cap plus metadata.
    state = {"p1": "A" * 70_000, "p2": "B" * 70_000}
    padded = {"format": "eden-designer-project", "version": 1, "project": {"name": "big", "state": state}, "padding": "x" * 100_000}
    assert len(str(padded)) > 200_000
    assert client.post("/api/projects/import", json=padded).status_code == 200
    # ...but a payload over the import allowance is still refused with a clear 413
    huge = {"format": "eden-designer-project", "version": 1, "project": {"name": "huge", "state": {}}, "padding": "x" * 1_300_000}
    assert client.post("/api/projects/import", json=huge).status_code == 413


def test_import_rejects_malformed_known_sections():
    base = {"format": "eden-designer-project", "version": 1}
    for state in ({"contourRow": "oops"}, {"contourRow": {"answers": []}}, {"contourRow": {"members": {}}}, {"mapPlan": {"features": "x"}},
                  {"canvas": {"features": 3}}, {"plantPaletteSelections": {"a": 1}}, {"intake": []}):
        r = client.post("/api/projects/import", json={**base, "project": {"name": "bad", "state": state}})
        assert r.status_code == 422, state
        assert "not valid" in r.json()["detail"]
    ok = client.post("/api/projects/import", json={**base, "project": {"name": "ok", "state": {"someFutureSection": {"x": 1}}}})
    assert ok.status_code == 200  # unknown sections are allowed


def test_version_endpoint_is_public_and_has_no_secrets(monkeypatch):
    monkeypatch.setenv("EDEN_COMMIT", "abc1234")
    monkeypatch.setenv("EDEN_VERSION", "branch@abc1234")
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-not-real")
    d = client.get("/api/version").json()
    assert d["commit"] == "abc1234" and d["version"] == "branch@abc1234" and d["hosted_ai"] is False
    assert "sk-test" not in str(d)


# ---------- Checkpoint 2: Portuguese Mentor ----------

def _ask(pid, token, message, lang=None, intent=None):
    server._mentor_calls.clear()
    body = {"project_id": pid, "message": message}
    if lang: body["lang"] = lang
    if intent: body["intent"] = intent
    r = client.post("/api/mentor/chat", json=body, headers=auth(token))
    assert r.status_code == 200, r.text
    return r.json()


def test_mentor_answers_in_portuguese_with_translated_labels_and_ids():
    pid, token, _ = create({"contourRow": ROW})
    for lang in ("pt-BR", "pt-PT"):
        out = _ask(pid, token, "x", lang=lang, intent="observe")
        assert "curva de nível" in out["answer"] and "A-frame" not in out["answer"]
        assert "sem IA" in out["mode_label"] and out["mode"] == "local-rules"
        assert out["truth_note_id"] == "truth" and "Eden Mentor" in out["truth_note"] and "separates" not in out["truth_note"]
        assert "country" in out["missing_ids"] and "arrangement" in out["missing_ids"]
        assert all("whether" not in m for m in out["missing"])
    # regional wording differs where Portuguese does
    little = {"contourRow": {**ROW, "answers": {**ROW["answers"], "place": {**ROW["answers"]["place"], "establishment_water": "a little (hand-watering)"}}}}
    pid2, token2, _ = create(little)
    br = _ask(pid2, token2, "x", lang="pt-BR", intent="water")["answer"]
    pt = _ask(pid2, token2, "x", lang="pt-PT", intent="water")["answer"]
    assert "irrigação manual" in br and "rega à mão" in pt and br != pt


def test_mentor_free_text_matches_portuguese_keywords_and_ignores_accents():
    pid, token, _ = create({"contourRow": ROW})
    assert "curva de nível" in _ask(pid, token, "O que devo observar antes de plantar aqui?", lang="pt-PT")["answer"]
    assert "Camadas em falta" in _ask(pid, token, "Como melhorar a diversidade e a biomassa?", lang="pt-PT")["answer"]
    assert "adaptadas à seca" in _ask(pid, token, "E se tiver pouca agua no verao? irrigacao", lang="pt-BR")["answer"]
    assert "Pressupostos" in _ask(pid, token, "Que pressupostos mudam isto?", lang="pt-PT")["answer"]


def test_language_never_changes_the_advice_only_the_words():
    state = {"contourRow": {**ROW, "answers": {**ROW["answers"], "place": {**ROW["answers"]["place"], "country": "another country"}}}}
    pid, token, _ = create(state)
    ids = {}
    for lang in ("en", "pt-BR", "pt-PT"):
        out = _ask(pid, token, "x", lang=lang, intent="assumptions")
        ids[lang] = (out["missing_ids"], out["mode"])
    assert ids["en"] == ids["pt-BR"] == ids["pt-PT"]
    # a country other than Portugal is never treated as "no restrictions"
    assert "legal" in _ask(pid, token, "x", lang="en", intent="assumptions")["answer"]
    assert "restrições legais" in _ask(pid, token, "x", lang="pt-PT", intent="assumptions")["answer"]


def test_mentor_defaults_to_english_and_rejects_nothing_unknown():
    pid, token, _ = create({"contourRow": ROW})
    out = _ask(pid, token, "What should I observe before planting here?")
    assert "A-frame" in out["answer"] and out["mode_label"].startswith("Local guidance")
    # unknown language falls back to English; unknown intent falls back to keywords
    assert "A-frame" in _ask(pid, token, "observe before planting", lang="fr", intent="nonsense")["answer"]


def test_generic_mentor_answer_is_translated_too():
    pid, token, _ = create({})
    assert "Para" in _ask(pid, token, "Como ponho galinhas aqui?", lang="pt-PT")["answer"]
    assert "aves móveis" in _ask(pid, token, "Como ponho galinhas aqui?", lang="pt-PT")["answer"]
    assert "Mobile poultry" in _ask(pid, token, "chickens", lang="en")["answer"]


# ---------- Checkpoint 3: single-origin serving ----------

def test_static_serving_is_off_unless_configured_and_never_swallows_api_paths(tmp_path, monkeypatch):
    import importlib
    (tmp_path / "index.html").write_text("<html>eden-app</html>")
    (tmp_path / "app.js").write_text("console.log(1)")
    (tmp_path / "secret.txt").write_text("nope")
    monkeypatch.setenv("EDEN_SERVE_STATIC", str(tmp_path))
    mod = importlib.reload(server)
    try:
        c = TestClient(mod.app)
        assert "eden-app" in c.get("/open").text           # SPA fallback for client routes
        assert c.get("/app.js").text.startswith("console")
        assert c.get("/api/version").json()["app"] == "eden-designer"
        assert c.get("/api/does-not-exist").status_code == 404 and "eden-app" not in c.get("/api/does-not-exist").text
        assert "nope" not in c.get("/%2e%2e/secret.txt").text and "nope" not in c.get("/..%2fsecret.txt").text
        assert "nope" in c.get("/secret.txt").text  # files inside the build directory are served; nothing outside it
    finally:
        monkeypatch.delenv("EDEN_SERVE_STATIC")
        importlib.reload(server)


# ---------- Living Design: design section ----------

def test_design_section_round_trips_and_bad_shapes_are_refused():
    design = {"version": 1, "units": "m", "basemaps": [{"id": "m1", "name": "plan", "dataUrl": "data:image/jpeg;base64,AAAA", "w": 10, "h": 10, "scale": {"mPerPx": 0.5}}],
              "species": {"p02": {"key": "p02", "plantId": "p02", "origin": "client", "requestedQty": 3, "clientText": ["Figueira · 3"]}},
              "scenarios": {"A": {"id": "A", "zones": [], "elements": [], "rows": [], "plants": [], "seedAreas": []}}, "activeScenario": "A"}
    pid, token, _ = create({"design": design, "journey": {"marks": {"s8": "done"}}})
    got = client.get(f"/api/projects/{pid}", headers=auth(token)).json()["state"]
    assert got["design"] == design and got["journey"]["marks"]["s8"] == "done"
    bad = client.post("/api/projects", json={"name": "x", "state": {"design": {"basemaps": {}}}})
    assert bad.status_code == 422 and "basemaps" in bad.text
    bad2 = client.post("/api/projects", json={"name": "x", "state": {"design": {"scenarios": {"A": {"rows": "nope"}}}}})
    assert bad2.status_code == 422
