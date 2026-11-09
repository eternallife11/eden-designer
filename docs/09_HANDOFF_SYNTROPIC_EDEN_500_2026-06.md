# Handoff — Syntropic Eden 500 m² demo milestone (June 2026)

## Branches
- Working branch: `codex/eden-designer-continuation` (this milestone)
- Local pre-edit backup: `backup-2026-06-eden-pre-demo-polish` (commit 599c36b). Only counts as an external backup once it has been saved to GitHub.
- `main` was not touched.

## What changed
- New illustrative demo: **Syntropic Eden — 500 m² Mediterranean Food Forest**. It is separate from Fiona's real property; Fiona's Oasis is credited only as the artwork/design-style reference.
- `frontend/src/data/syntropicEdenDemo.js`: the seed laid out in metres on a 25 m × 20 m plot (24 px/m). It has a saltbush green edge, two layered fruit rows, living-cover strips, a herb bed, a shade terrace, compost and a tank concept, its own syntropic row, editable artwork captions and layers.
- `frontend/public/art/`: the two supplied artworks, downloaded unchanged from the Awakening-Eden-Library repo.
- `components/DemoVision.jsx`: artwork, editable labels, and editable width/depth (5–60 m, saved on blur). Collapsed on mobile.
- `components/SiteFrame.jsx`: plot boundary, dimensions, N arrow and 5 m scale bar on the canvas. Features rescale so they keep their metre positions.
- `components/SummaryDemoSite.jsx`: a printable plan section with the plot, artwork, layers and counts of plan symbols (not purchase quantities).
- Landing has a new "Explore a demonstration" section with both demos. Intake has an optional area (m²) field. On mobile, the canvas now sits above the design library.
- The olive-grove starter is limited to the Quinta da Ansiã demo (`demoId` absent).

## Tests
- Testing-agent iterations 1 and 2 (`/app/test_reports/`): intake → design → save/reload → printable plan, mobile at 390 px, Quinta regression. All passed after the fixes.
- Jest: 36/36 passed (`cd frontend && CI=true yarn test --watchAll=false`).

## Remaining issues
- Canvas labels are small on phones, because the SVG scales to the screen width.
- At very large plot sizes, zone labels can be wider than their boxes.
- The exact 12-fold Lotus asset is still missing. The Living Library / Work with Benjy links are still placeholders (`data/links.js`).

## Future development (not built)
- Adaptable 500 / 750 / 1,000 m² systems
- Machinery access planning
- Sourced species guidance
- Quantity-based estimating
- ChatGPT "explain my design in plain words", always grounded in the deterministic rules
- Expanded Plant Palette, Guilds, Expert Directory, courses

## Run locally (Codex / Claude Code)
1. `git clone` the repo and check out the branch.
2. Backend: `cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt`. Create `backend/.env` with `MONGO_URL=mongodb://localhost:27017`, `DB_NAME=eden_designer` and `CORS_ORIGINS=http://localhost:3000`. Then run `uvicorn server:app --reload --port 8001`.
3. Frontend: `cd frontend && yarn install`. Create `frontend/.env` with `REACT_APP_BACKEND_URL=http://localhost:8001`. Then run `yarn start`.
4. You need a local MongoDB (`docker run -p 27017:27017 mongo:7`).
5. `.env` files and database records are git-ignored and are not in GitHub. Never commit credentials.
