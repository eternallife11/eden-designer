#!/usr/bin/env bash
# Local sample-data review only. Never reads project .env files.
set -euo pipefail
root_dir=$(cd "$(dirname "$0")/.." && pwd)
backend_python="$root_dir/backend/.venv/bin/python"
[[ -x "$backend_python" ]] || { printf '%s\n' 'Missing backend/.venv. Follow docs/review-package/README.md setup first.' >&2; exit 1; }
[[ -x "$root_dir/frontend/node_modules/.bin/craco" ]] || { printf '%s\n' 'Missing frontend dependencies. Follow the review setup first.' >&2; exit 1; }
# CRA loads .env files automatically. Refuse rather than inherit unknown settings.
for env_file in "$root_dir"/frontend/.env "$root_dir"/frontend/.env.* "$root_dir"/backend/.env; do
  [[ ! -f "$env_file" ]] || { printf '%s\n' 'Existing .env file detected. Use a separate clean checkout for isolated review.' >&2; exit 1; }
done
command -v corepack >/dev/null || { printf '%s\n' 'Corepack is required.' >&2; exit 1; }
"$backend_python" -c 'from pymongo import MongoClient; MongoClient("mongodb://127.0.0.1:27017", serverSelectionTimeoutMS=2000).admin.command("ping")' || { printf '%s\n' 'Start a local MongoDB at 127.0.0.1:27017 first.' >&2; exit 1; }
for port in 3000 8001; do
  "$backend_python" -c 'import socket,sys; s=socket.socket(); s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); s.bind(("127.0.0.1",int(sys.argv[1]))); s.close()' "$port" || { printf 'Port %s is already in use. Stop the other service first.\n' "$port" >&2; exit 1; }
done
# dotenv is explicitly disabled so existing local files cannot redirect the database.
export PYTHON_DOTENV_DISABLED=1
(cd "$root_dir/backend" && env -i PATH="$PATH" HOME="$HOME" PYTHON_DOTENV_DISABLED=1 MONGO_URL=mongodb://127.0.0.1:27017 DB_NAME=eden_review_local CORS_ORIGINS=http://localhost:3000 "$backend_python" -m uvicorn server:app --host 127.0.0.1 --port 8001) &
backend_pid=$!
trap 'kill "$backend_pid" 2>/dev/null || true' EXIT INT TERM
version="$(git -C "$root_dir" rev-parse --abbrev-ref HEAD 2>/dev/null || echo unknown)@$(git -C "$root_dir" rev-parse --short HEAD 2>/dev/null || echo unknown)"
dirty=""; [[ -z "$(git -C "$root_dir" status --porcelain 2>/dev/null)" ]] || dirty="+local-changes"
printf 'Sample-only review of %s%s: open http://localhost:3000 on this computer. Press Ctrl-C to stop.\n' "$version" "$dirty"
cd "$root_dir/frontend"
env -i PATH="$PATH" HOME="$HOME" HOST=127.0.0.1 PORT=3000 BROWSER=none REACT_APP_BACKEND_URL=http://localhost:8001 REACT_APP_EDEN_VERSION="$version$dirty" corepack yarn start
