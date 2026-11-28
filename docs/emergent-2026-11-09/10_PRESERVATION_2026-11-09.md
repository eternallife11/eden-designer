# Preservation record — Emergent workspace (2026-11-09)

## What this snapshot is
This is the Emergent workspace version of Eden Designer, from local branch `codex/eden-designer-continuation`. It includes the Syntropic Eden 500 m² demo (see `09_HANDOFF_SYNTROPIC_EDEN_500_2026-06.md`). It is **not** the integrated studio (`codex/studio-polish-integration` @ 1c7d152). This workspace cannot fetch that branch: Emergent's GitHub link only pushes. To preview the studio, start a new Emergent job and import that branch.

Target GitHub branch: `emergent/preserve-workspace-2026-11-09`. Save it with Save to GitHub; do not use main.

## Unique work in this workspace, compared with older repo states
- `frontend/src/data/syntropicEdenDemo.js`
- `frontend/src/components/DemoVision.jsx`, `SiteFrame.jsx`, `SummaryDemoSite.jsx`
- Edits to `pages/Landing.jsx`, `pages/Workspace.jsx`, `pages/Summary.jsx`, `pages/Intake.jsx` and `data/starterPatterns.js`
- `frontend/public/art/*.webp`: the approved artwork, copied unchanged from Awakening-Eden-Library
- `frontend/yarn.lock` (was untracked), `backend/requirements.txt`
- `.env.example` files, plus docs 09 and 10

## Data inventory
| Store | Contents | Preserved how |
|---|---|---|
| MongoDB `projects` (11 docs) | All demo or test records: Quinta da Ansiã demos, two Syntropic Eden demos, one test record "t". No private client data. | Exported to `private_exports/projects-2026-11-09.json` (git-ignored, not on GitHub). Open it from the Code (VS Code) view to download it. |
| Browser localStorage (`eden:project:<id>`) | A per-device cache of opened projects | Not exportable from the server. It is only a cache; MongoDB is the source of truth. |
| Uploaded files | None. This workspace has no upload or photo feature. | n/a |
| Artwork | 2 webp files | In git under `frontend/public/art/` |

Restore the data with `mongoimport --db eden_designer --collection projects --jsonArray --file projects-2026-11-09.json`.

## Environment variables (no values are stored here)
- backend: `MONGO_URL`, `DB_NAME`, `CORS_ORIGINS`
- frontend: `REACT_APP_BACKEND_URL` (`WDS_SOCKET_PORT` and `ENABLE_HEALTH_CHECK` only matter in Emergent preview)
- No third-party API keys are used in this version. Nothing secret needs preserving. Outside Emergent you only need your own MongoDB.

## Emergent-specific pieces to replace
- Supervisor process manager. Locally, run uvicorn and `yarn start` by hand.
- Kubernetes ingress that routes `/api` to port 8001. Locally, point `REACT_APP_BACKEND_URL` at `http://localhost:8001`.

## Runtime and commands
- Python 3.11, Node 24 (18+ works), Yarn 1.22, MongoDB 6/7
- Backend: `pip install -r backend/requirements.txt` then `cd backend && uvicorn server:app --reload --port 8001`
- Frontend: `cd frontend && yarn install && yarn start`. Build with `yarn build`. Test with `CI=true yarn test --watchAll=false` (36 tests).
- Backend tests: `cd backend && pytest`
