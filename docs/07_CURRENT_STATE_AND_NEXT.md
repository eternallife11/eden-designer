# Eden Designer — Current State & Canonical Next

Latest owner direction: **9 November 2026** — read [Modular systems, visual direction and credit priorities](08_MODULAR_DESIGN_DIRECTION_2026-11-09.md) first. It records the verified Fiona/food-forest assets in the separate website repository, adaptable system sizes/access, source-led knowledge and the P0/P1 credit-limited plan. This new brief supersedes the older next-step order below; application implementation has not changed.

Historical implementation snapshot date: 2026-08-26. Branch-sync and runtime statements below describe that snapshot, not a new verification of the current Emergent workspace.

## Status

The existing Emergent application and the canonical Eden Designer planning/knowledge files are now united in one Git history.

- Canonical repository: `eternallife11/eden-designer`
- Canonical branch: `main`
- Emergent working/import branch: `emergent-import`
- Current shared commit after merge: `727ed5518a886ee9d1ba35abf19ca3856dcac677`
- Raw Emergent snapshot preserved at: `safety/raw-emergent-import-2026-08-26`
- Pre-import planning snapshot preserved at: `safety/pre-emergent-import-2026-08-26`
- Live preview: `https://pre-build-verify.preview.emergentagent.com/`

`main` and `emergent-import` were verified identical immediately after the merge.

## What the imported app already contains

Verified from the code imported from Emergent:

- React frontend with routes for Landing, Projects, Intake, Workspace, Summary and Impact.
- FastAPI backend.
- MongoDB persistence for projects.
- Local cached mirror/fallback in the frontend.
- 10-step resumable intake covering intent, location, landform, climate, water, soil, existing life, built/access, goals and capacity.
- Workspace with an editable SVG concept canvas.
- Plant data and a default syntropic row.
- Water/earthworks concept safety acknowledgement.
- Fire-awareness acknowledgement and observation prompts.
- Deterministic rules engine for context, conflicts, priorities and the 90-day plan.
- Feedback capture and expert-review request endpoints.

## Important truth lock

The current core recommendation engine is deterministic and must remain truthful:

- no invented site observations
- no pretending an AI has walked the land
- unknowns remain explicit
- concept water/earthworks remain concept only until field checked/surveyed/reviewed
- current context/priorities/action plan are rules-based, not unsupported LLM claims

Future Eden AI may explain, compare options, retrieve cited knowledge, help interpret user-provided evidence and generate clearly-labelled concept visualisations, but it must not silently replace the deterministic safety/truth layer.

## Comparison with the parallel cloud/Lenovo handoff

The latest parallel project handoff described the MVP as working end-to-end with:

- landing
- Central Portugal demo/new project
- resumable 10-step intake
- Context, Canvas, Plants, Syntropic row, Timeline, Priorities and 90-day plan
- printable summary
- pilot feedback
- expert request
- MongoDB persistence plus local mirror
- deterministic rules engine with no invented LLM claims

The imported code materially matches that description. Therefore the imported Emergent app is the correct implementation base. Do not restart from the older conceptual master plan.

## Canonical product direction

Keep the existing working MVP and evolve it toward the larger Eden Designer vision:

**Tell Eden about your land → Read the land → Living Land Profile → choose a regenerative pathway/template → visual design → plants/water/soil/biomass/habitat → Regenerate My Design → succession → phased Regeneration Plan → save/share → Living Library → optional expert review.**

## KEEP

- existing app architecture and routing
- 10-step intake and explicit unknowns
- deterministic context/conflict/priority/90-day engine
- MongoDB + local resilience
- concept-level canvas
- water/earthworks safety gate
- fire-awareness prompts
- curated plant/syntropic data foundation
- summary, feedback and expert-review pathways

## IMPROVE

- first-screen clarity and emotional impact
- mobile/field usability
- onboarding language and goal cards
- Living Land Profile presentation
- canvas usability, drag/drop, editing and background-map workflow
- plant inspector and ecological relationship explanations
- templates for orchard, food forest, syntropic row, abundant edge and biomass systems
- action-plan clarity and seasonal phasing
- visual polish using current Awakening Eden Design/Illustration Bibles
- connection back to the Awakening Eden Living Library

## BUILD NEXT

1. Audit current UI/UX and tests without changing code.
2. Polish the primary 10-minute demo journey.
3. Add the first high-quality Mediterranean template set.
4. Improve the Living Canvas rather than replacing it.
5. Add source-aware explanatory Eden AI around the deterministic core.
6. Add `Regenerate My Design` as an explainable recommendation layer.
7. Strengthen succession/timeline and phased action planning.
8. Improve export/share and expert-review handoff.
9. Add mobile Field Mode after the core flow is stable.

## LATER

- full GIS/DEM hydrology
- automatic contour engineering
- native iOS/Android apps
- huge global plant database
- marketplace
- built-in social network
- carbon-credit/certification claims
- complex financial modelling

## Tomorrow — safest continuation

1. Open the existing Emergent project.
2. Confirm it is still linked to `eternallife11/eden-designer`.
3. Preserve the current Emergent workspace to a dated backup branch and compare with main before editing. Current Emergent documentation says imports occur at new-job creation and there is no in-platform pull/merge mid-project; do not assume automatic two-way sync. Reconcile externally or import the reconciled repository into a new job while retaining the old workspace.
4. Confirm `main` contains the application plus `docs/` and `knowledge/`.
5. Run an AUDIT ONLY prompt first.
6. Implement one milestone at a time.
7. Test each milestone.
8. Save/checkpoint to GitHub.

## Credit-saving rule

**Audit → one milestone → test → checkpoint → next milestone.**

Do not ask Emergent to rebuild the whole application.

## Source-of-truth order for implementation

1. Current verified working code on `main`.
2. This file for current state and next action.
3. `docs/00_START_HERE.md`.
4. `docs/01_PRODUCT_MASTER_PLAN.md` for future direction, only where compatible with working code.
5. `knowledge/RESEARCH_AND_AI_RULES.md` and `knowledge/DATA_SOURCE_REGISTRY.md` for truth/licensing.
6. Awakening Eden canonical guidance in Google Drive for wider brand, research and Living Library context.

## Finish line for the next public prototype

A new user should be able to understand the promise immediately, create a truthful land profile, explore a regenerative starter design, understand why key elements are suggested, see priorities and action phases, save/share the result, and reach the Living Library or a human expert without feeling overwhelmed.
