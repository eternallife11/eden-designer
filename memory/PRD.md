# Eden Designer — PRD & Progress Log

## Original problem statement (verbatim)
Builder Fest challenge MVP for **Awakening Eden — Eden Designer**. Long-term source of truth is the attached Master Build Brief v1.4; this prompt is the authoritative scope for the MVP. One coherent working app, safe assumptions recorded, no invented facts, water/earthworks concept-only with safety gate.

## Recorded safe assumptions (v1)
- **Persistence:** MongoDB via existing template + localStorage mirror. No auth: projects are addressed by URL id (shareable within the pilot cohort).
- **Map:** No MapLibre — an accessible SVG 2D plan is used instead (no broken map exposed).
- **AI:** No LLM. All context / conflicts / priorities / 90-day plan come from a deterministic rules engine so nothing is fabricated.
- **Plants:** 16 curated Central-Portugal-appropriate demonstration records with evidence category and protection flags.
- **Learning:** 5 Design Keys shipped (observation, water_before_planting, syntropic_strata, fire_aware, visible_felt).
- **12-fold Lotus:** exact asset not present in this run — per brief we do NOT substitute; a small Tree+Heart nav mark is used instead.
- **Deployment:** preview URL only (per user instructions: don't consume credits retrying).

## Architecture
- **Backend** `/app/backend/server.py` (single-file FastAPI, `/api` prefix)
  - `POST /projects`, `GET /projects`, `GET/PUT/DELETE /projects/{id}` (state is arbitrary JSON)
  - `POST /feedback`, `GET /feedback/summary` (Awaiting-pilot-data if empty)
  - `POST /expert-requests`, `GET /expert-requests/count`
- **Frontend** React + shadcn UI + Tailwind (craco `@/` alias)
  - `pages/Landing.jsx` — problem framing + three pathways + Central Portugal demo entry
  - `pages/Intake.jsx` — 10-step resumable intake, "I don't know" accepted everywhere
  - `pages/Workspace.jsx` — tabs: Context · Canvas · Plants · Syntropic row · Timeline · Priorities · 90-day plan
  - `pages/Summary.jsx` — printable review summary + pilot feedback + expert request
  - `pages/Impact.jsx` — founder impact view; "Awaiting pilot data" until real data lands
  - `pages/Projects.jsx` — list all projects
- **Rules engine** `src/rules/engine.js` — pure deterministic functions
- **Data** `src/data/{plants,designKeys,whispers,portugalDemo}.js`

## User personas
1. **Beginner land-project founder** (Central Portugal). Wants a first plan and to know next 3 actions.
2. **Awakening Eden practitioner** — uses same flow to prep a consultation.

## Implemented (2026-02)
- Landing page with real problem framing and three pathways (guided/canvas/learn).
- Central Portugal demonstration seeds a full project (intake + canvas + trees + concept basin).
- Resumable intake (10 sections), persists after every step to Mongo + localStorage.
- Living 2D canvas (SVG): select / add tree / add zone / add water concept — water concept gated behind safety acknowledgement.
- Water & earthworks safety gate dialog with 3 explicit acknowledgements before enabling water elements.
- **Mediterranean Fire-resilient edge check gate** — mandatory before adding fire-sensitive canvas elements (trees, zones). 3 acknowledgements + 3 non-prescriptive observation prompts + optional notes, timestamped. Amber "Fire check completed" badges on affected items. Included fire-retardant / firebreak / fuel-risk plant guidance drawn from regenerative/syntropic/permaculture Mediterranean practice — labelled clearly as *not a substitute for local assessment*. Two new plant records (Atriplex halimus, Opuntia ficus-indica) and `fire_role` field added to all existing plants. New Design Key `fire_break_plants`. No invented regulations, distances, or risk scores.
- Curated 18-plant set with stratum × life-cycle metadata, evidence category, protection flag, fire_role.
- Editable syntropic row + strata × life-cycle matrix view.
- Conceptual succession timeline: Years 0 / 1 / 3 / 5 / 10.
- Deterministic Context (opportunities / constraints / conflicts) + Important unknowns.
- Exactly three priorities, each with rationale + next action + Design Key link.
- 90-day plan in 3 phases of 30 days.
- Learning Drawer with 6 Design Keys (opens over plan, returns unchanged).
- Consultation-ready summary now records fire check status + observations, browser-printable.
- Private pilot feedback capture + Founder impact view showing only real data.
- Expert-review request captured to Mongo.
- Eden Whispers ticker (4 voices).

## Tested acceptance path (verified)
1. `/` → "Open Central Portugal demo" → Workspace loads with 12 intake fields seeded, Context tab shows 4 opportunities + 4 constraints + 1 conflict, 9 important unknowns listed.
2. Canvas tab → safety chip is "not yet acknowledged" → Open safety gate → 3 checkboxes gate the confirm button → confirm records ack.
3. Priorities tab → three deterministic priorities with rationale and next-action.
4. Summary tab → renders full review, print works.
5. Backend curl: create project → update state → list → feedback summary transitions from `awaiting_pilot_data:true` to computed averages after one POST.

## Simplifications from brief
- No MapLibre / GIS import / photorealistic image gen / expert marketplace / RAG / CAD export / auth.
- Plant DB is 16 records not 40–60 (clearly labelled as demonstration).
- Learning cards are 5 (representative families).
- Fire, toxicology, permitting safety gates only for water/earthworks (highest safety risk); others surfaced as text warnings.

## Genuine blockers
- The exact `lotus-of-life-12-exact.svg` asset was not delivered in this run; per brief we do NOT generate a substitute. A Tree+Heart glyph is used as nav mark. Adding the exact SVG is a drop-in file replacement.

## Prioritized backlog (P0/P1/P2)
- **P0** Drop in exact 12-fold Lotus SVG asset when available. Add a fire safety gate parallel to water.
- **P1** Photograph observation slots (upload) tied to intake unknowns. Real map layer (MapLibre) as opt-in tile with graceful offline fallback.
- **P1** Expand plant DB to 40–60 with `Established / Practitioner Observation / Emerging Hypothesis` evidence throughout.
- **P2** Multi-user auth + shared expert reviewer role. Import of GPX / GeoJSON boundaries. PDF export server-side. LLM-assisted (but grounded) summary polishing with citations.

## 2026-06 — Syntropic Eden 500 m² demo milestone (tested)
- Added separate illustrative demo "Syntropic Eden — 500 m² Mediterranean Food Forest" (25 m × 20 m, metre-based layout, editable dims/labels, supplied painted artwork in /frontend/public/art, credited as style reference only). Quinta da Ansiã 3.2 ha demo preserved.
- Canvas SiteFrame (boundary, N arrow, 5 m scale), printable Site layout section, intake area m² field, mobile canvas-first order.
- Testing: iteration_1 + iteration_2 passed (frontend). Jest 36/36.
- Local backup branch: backup-2026-06-eden-pre-demo-polish (user to Save to GitHub). Handoff: docs/09_HANDOFF_SYNTROPIC_EDEN_500_2026-06.md
- Deferred (user instruction): ChatGPT explain-my-design, Plant Palette/Guilds UI, Expert Directory, courses, 500/750/1,000 m² adaptable systems, machinery access, sourced species guidance, quantity-based estimating.

## 2026-11-09 — Preservation pass
- No GitHub remote/pull in Emergent; studio branch codex/studio-polish-integration not importable into this job (needs new job import).
- Added .env.example (backend/frontend), un-ignored them; private_exports/ git-ignored with Mongo export (11 demo/test projects).
- docs/10_PRESERVATION_2026-11-09.md: inventory, restore, runtime, commands.
- Awaiting user Save to GitHub -> emergent/preserve-workspace-2026-11-09.

## 2026-11-09 — Printable plans (tested, iterations 3–4)
- Print = current saved drawing (components/print/*), numbered/lettered full legend, plan-derived dims only when site dims exist, quantities, notices; artwork on final page "Concept artwork & inspiration".
- Samples in docs/print-samples. Doc: docs/11_PRINTABLE_PLANS_2026-11-09.md. Target branch emergent/printable-plans (user Save to GitHub).
