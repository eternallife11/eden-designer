#!/usr/bin/env bash
# Verify that page, API and version belong together. Usage: scripts/review-smoke.sh [base-url] [expected-commit]
set -euo pipefail
BASE="${1:-http://127.0.0.1:8080}"; WANT="${2:-}"
ok(){ echo "PASS  $1"; }; bad(){ echo "FAIL  $1"; exit 1; }
curl -fsS "$BASE/" | grep -qi "<div id=\"root\"" && ok "GET / serves the app" || bad "GET / is not the app"
curl -fsS "$BASE/open" | grep -qi "<div id=\"root\"" && ok "client route /open falls back to the app" || bad "SPA fallback"
curl -fsS "$BASE/api/" >/dev/null && ok "GET /api/" || bad "GET /api/"
V="$(curl -fsS "$BASE/api/version")"; echo "      $V"
[[ -z "$WANT" || "$V" == *"\"commit\":\"$WANT\""* ]] && ok "version matches expected commit ${WANT:-(none given)}" || bad "commit mismatch (want $WANT)"
python3 - "$BASE" <<'PY'
import json, sys, urllib.request, urllib.error
base = sys.argv[1]
def call(method, path, body=None, token=None):
    req = urllib.request.Request(base + path, method=method, data=None if body is None else json.dumps(body).encode(), headers={"content-type": "application/json", **({"X-Eden-Project-Token": token} if token else {})})
    try:
        with urllib.request.urlopen(req) as r: return r.status, json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e: return e.code, None
ok = lambda c, m: print(("PASS  " if c else "FAIL  ") + m) or (c or sys.exit(1))
def sample(n):
    s, p = call("POST", "/api/projects", {"name": "smoke", "pathway": "contour-row", "state": {"contourRow": {"version": 2, "answers": {"place": {"country": "Portugal (mainland)"}}, "members": []}}})
    return p
a, b = sample(1), sample(2)
ok(a["id"] != b["id"] and a["edit_token"] != b["edit_token"], "two samples are independent projects with their own tokens")
ok(call("GET", f"/api/projects/{a['id']}")[0] == 401, "a stranger without a token gets 401")
ok(call("GET", f"/api/projects/{a['id']}", token=b["edit_token"])[0] == 403, "another project's token gets 403")
ok(call("GET", f"/api/projects/{a['id']}", token=a["edit_token"])[0] == 200, "the owner token opens it")
s, m = call("POST", "/api/mentor/chat", {"project_id": a["id"], "message": "O que devo observar antes de plantar aqui?", "lang": "pt-PT", "intent": "observe"}, a["edit_token"])
ok(s == 200 and "curva de nível" in m["answer"] and "sem IA" in m["mode_label"], "Mentor answers in Portuguese, labelled as local guidance without AI")
s, e = call("GET", f"/api/projects/{a['id']}/export", token=a["edit_token"])
ok(s == 200 and e.get("format"), "export works")
PY
echo "All smoke checks passed."
