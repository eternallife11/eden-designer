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
      echo "Mode REVIEW: projects are kept in the Docker volume 'eden_review_db'. They survive stop and restart. Nothing is reset automatically."
    else
      echo "Mode SAMPLE: everything is ERASED when the container stops. Every page shows a warning."
    fi
    cat <<MSG

To let ONE remote reviewer try it (this is NOT started for you):
    cloudflared tunnel --url http://127.0.0.1:$PORT
That prints a temporary https://<random>.trycloudflare.com address. What that means:
  - Anyone who has that address can open the app and create projects; share it only with the reviewer.
  - It works only while this computer is on, awake and online and this container and the tunnel command keep running.
    Close the terminal and the address stops working. It is not a permanent hosted app.
  - The address changes every time you start the tunnel.
  - Data persistence follows the mode above, not the tunnel.
  - Each person who clicks "Try a sample project" gets an independent project. A private link gives edit access to its holder.
MSG
    ;;
esac
