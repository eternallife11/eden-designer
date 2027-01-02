#!/usr/bin/env bash
# Prove the two review modes behave as documented. Needs Docker. Usage: scripts/review-persistence-test.sh
#  review: a project survives container stop/start (named volume).   sample: a project is gone after the container is removed.
set -euo pipefail
cd "$(dirname "$0")/.."
export EDEN_COMMIT="$(git rev-parse --short HEAD)" EDEN_BUILT_AT="$(date -u +%Y-%m-%dT%H:%MZ)" EDEN_PORT="${EDEN_PORT:-8080}"
BASE="http://127.0.0.1:$EDEN_PORT"
mk(){ curl -fsS -X POST "$BASE/api/projects" -H 'content-type: application/json' -d '{"name":"persistence","pathway":"contour-row","state":{"contourRow":{"version":2,"answers":{},"members":[]}}}'; }
wait_up(){ for _ in $(seq 1 60); do curl -fsS "$BASE/api/version" >/dev/null 2>&1 && return 0; sleep 2; done; echo "server did not start"; exit 1; }
field(){ python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
code(){ curl -s -o /dev/null -w '%{http_code}' -H "X-Eden-Project-Token: $2" "$BASE/api/projects/$1"; }

C=(docker compose -f docker-compose.review.yml --profile review)
"${C[@]}" up -d --build; wait_up
[[ "$(curl -fsS $BASE/api/version | field mode)" == review ]] && echo "PASS  review mode reported"
P="$(mk)"; ID="$(echo "$P" | field id)"; TK="$(echo "$P" | field edit_token)"
"${C[@]}" stop; "${C[@]}" start; wait_up
[[ "$(code "$ID" "$TK")" == 200 ]] && echo "PASS  review: project survives stop/start (named volume)" || { echo "FAIL  review: project lost"; exit 1; }
"${C[@]}" down   # containers removed, volume kept
"${C[@]}" up -d; wait_up
[[ "$(code "$ID" "$TK")" == 200 ]] && echo "PASS  review: project survives container removal" || { echo "FAIL  review: project lost after down"; exit 1; }
"${C[@]}" down

# testers: its own kept volume on its own port, and it never sees review projects
T=(docker compose -f docker-compose.review.yml --profile testers)
TBASE="http://127.0.0.1:${EDEN_TESTERS_PORT:-8090}"
"${T[@]}" up -d --build
for _ in $(seq 1 60); do curl -fsS "$TBASE/api/version" >/dev/null 2>&1 && break; sleep 2; done
[[ "$(curl -fsS $TBASE/api/version | field mode)" == testers ]] && echo "PASS  testers mode reported"
[[ "$(curl -s -o /dev/null -w '%{http_code}' -H "X-Eden-Project-Token: $TK" "$TBASE/api/projects/$ID")" == 404 ]] && echo "PASS  testers server cannot see review projects" || { echo "FAIL  testers server sees a review project"; exit 1; }
TP="$(curl -fsS -X POST "$TBASE/api/projects" -H 'content-type: application/json' -d '{"name":"tester","state":{}}')"; TID="$(echo "$TP" | field id)"; TTK="$(echo "$TP" | field edit_token)"
"${T[@]}" stop; "${T[@]}" start
for _ in $(seq 1 60); do curl -fsS "$TBASE/api/version" >/dev/null 2>&1 && break; sleep 2; done
[[ "$(curl -s -o /dev/null -w '%{http_code}' -H "X-Eden-Project-Token: $TTK" "$TBASE/api/projects/$TID")" == 200 ]] && echo "PASS  testers: project survives stop/start" || { echo "FAIL  testers: project lost"; exit 1; }
"${T[@]}" down

S=(docker compose -f docker-compose.review.yml --profile sample)
"${S[@]}" up -d --build; wait_up
[[ "$(curl -fsS $BASE/api/version | field mode)" == sample ]] && echo "PASS  sample mode reported"
P="$(mk)"; ID="$(echo "$P" | field id)"; TK="$(echo "$P" | field edit_token)"
"${S[@]}" down; "${S[@]}" up -d; wait_up
[[ "$(code "$ID" "$TK")" == 404 ]] && echo "PASS  sample: project is gone after the container is removed (disposable, as labelled)" || { echo "FAIL  sample: data persisted"; exit 1; }
"${S[@]}" down
