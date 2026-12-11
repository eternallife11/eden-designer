#!/usr/bin/env bash
# Let INVITED friends reach the "testers" server through Cloudflare Access (email one-time code).
#   First time:  scripts/review-friends.sh setup review.awakeningeden.org      (opens a browser login to Cloudflare once)
#   Each time:   scripts/review-friends.sh run                                  (keep this terminal open while friends test)
# It only connects the testers server (port 8090). Client projects on the "review" server are never exposed.
# Before anyone can enter, create the Access application in Cloudflare (docs/36_FRIEND_TESTING_ACCESS.md, step 3).
set -euo pipefail
ACTION="${1:-}"; HOST="${2:-}"
TUNNEL=eden-testers
CONF="$HOME/.cloudflared/$TUNNEL.yml"
PORT="${EDEN_TESTERS_PORT:-8090}"
command -v cloudflared >/dev/null || { echo "Install cloudflared first:  brew install cloudflared"; exit 1; }
case "$ACTION" in
  setup)
    [[ -n "$HOST" ]] || { echo "usage: $0 setup <hostname, e.g. review.awakeningeden.org>"; exit 2; }
    [[ -f "$HOME/.cloudflared/cert.pem" ]] || cloudflared tunnel login
    cloudflared tunnel info "$TUNNEL" >/dev/null 2>&1 || cloudflared tunnel create "$TUNNEL"
    CRED="$(ls "$HOME"/.cloudflared/*.json | head -1)"
    ID="$(cloudflared tunnel info "$TUNNEL" 2>/dev/null | awk '/^ID:/{print $2}')"
    [[ -n "$ID" ]] && CRED="$HOME/.cloudflared/$ID.json"
    cat > "$CONF" <<YML
tunnel: $TUNNEL
credentials-file: $CRED
ingress:
  - hostname: $HOST
    service: http://127.0.0.1:$PORT
  - service: http_status:404
YML
    cloudflared tunnel route dns "$TUNNEL" "$HOST"
    echo; echo "Tunnel '$TUNNEL' now points $HOST at the testers server on this Mac."
    echo "IMPORTANT: before sharing the address, add the Access application and the friends' emails (docs/36, step 3)."
    echo "Without that Access application, anyone who finds the address could open the testers server.";;
  run)
    [[ -f "$CONF" ]] || { echo "Run '$0 setup <hostname>' first."; exit 1; }
    curl -fsS "http://127.0.0.1:$PORT/api/version" >/dev/null || { echo "The testers server is not running. Start it: scripts/review-container.sh testers"; exit 1; }
    echo "Friends can now sign in at the address you set up. Close this terminal (Ctrl-C) to stop access at once."
    exec cloudflared tunnel --config "$CONF" run "$TUNNEL";;
  *) echo "usage: $0 setup <hostname> | run"; exit 2;;
esac
