#!/usr/bin/env bash
# Start the review environment. Usage:  scripts/review-container.sh review|sample [up|stop|status]
# It NEVER opens a public tunnel. It prints the command and what it means; you decide.
set -euo pipefail
MODE="${1:-}"; ACTION="${2:-up}"
[[ "$MODE" == "review" || "$MODE" == "sample" || "$MODE" == "testers" ]] || { echo "usage: $0 review|sample|testers [up|stop|status]"; exit 2; }
cd "$(dirname "$0")/.."
export EDEN_COMMIT="$(git rev-parse --short HEAD)" EDEN_BUILT_AT="$(date -u +%Y-%m-%dT%H:%MZ)"
PORT="${EDEN_PORT:-8080}"; [[ "$MODE" == "testers" ]] && PORT="${EDEN_TESTERS_PORT:-8090}"
C=(docker compose -f docker-compose.review.yml --profile "$MODE")
case "$ACTION" in
  stop) "${C[@]}" stop; echo "Stopped. In review mode your projects stay in the volume eden_review_db. In sample mode they are gone.";;
  status) "${C[@]}" ps; curl -fsS "http://127.0.0.1:$PORT/api/version" || true; echo;;
  up)
    "${C[@]}" up -d --build
    for _ in $(seq 1 60); do curl -fsS "http://127.0.0.1:$PORT/api/version" >/dev/null 2>&1 && break; sleep 2; done
    echo "Running at http://127.0.0.1:$PORT  (this computer only)"; curl -fsS "http://127.0.0.1:$PORT/api/version"; echo
    if [[ "$MODE" == "testers" ]]; then
      echo "Mode TESTERS: a separate server for invited friends (volume 'eden_testers_db'). Never upload client maps here."
      echo "To let invited friends in through Cloudflare Access, run: scripts/review-friends.sh   (see docs/36_FRIEND_TESTING_ACCESS.md)"
    elif [[ "$MODE" == "review" ]]; then
      echo "Mode REVIEW: projects are kept in the Docker volume 'eden_review_db'. They survive stop and restart. Keep this server on this Mac; never connect it to a tunnel."
    else
      echo "Mode SAMPLE: everything is ERASED when the container stops. Every page shows a warning."
    fi
    ;;
esac
