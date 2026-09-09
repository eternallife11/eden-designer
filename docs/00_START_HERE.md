# START HERE — Eden Designer Cloud Continuation

Canonical date: 2026-08-26

## Current state

The existing Emergent application and the canonical Eden Designer handoff files are now united in one Git history.

- Live prototype: `https://pre-build-verify.preview.emergentagent.com/`
- Canonical repository: `eternallife11/eden-designer`
- Canonical branch: `main`
- `emergent-import` is currently synced to `main`
- Raw imported Emergent snapshot: `safety/raw-emergent-import-2026-08-26`
- Pre-import handoff snapshot: `safety/pre-emergent-import-2026-08-26`

Do not create a new Eden Designer app. Continue the existing Emergent project.

## Read in this order

1. `docs/07_CURRENT_STATE_AND_NEXT.md`
2. `docs/06_BRANCH_POLICY.md`
3. `docs/02_EMERGENT_WORKFLOW.md`
4. `docs/01_PRODUCT_MASTER_PLAN.md`
5. `knowledge/RESEARCH_AND_AI_RULES.md`
6. `knowledge/DATA_SOURCE_REGISTRY.md`

## Source-of-truth split

### GitHub = canonical operational source
Keep here:
- application code
- database/schema changes
- product master plan
- prompts/workflow
- machine-readable plant/template data
- source/licence registry
- tests
- release notes

### Google Drive = human source library
Keep there:
- Awakening Eden canonical guidance
- Design + Illustration Bibles
- workshop/course materials
- source/reference PDFs
- images/photos/videos
- larger research notes and human-readable working files

Do not silently duplicate copyrighted books or unknown-licence datasets into the repository or model training data.

## First action tomorrow

1. Open the EXISTING Emergent project.
2. Confirm GitHub connection to `eternallife11/eden-designer`.
3. Sync/pull the latest `main` before editing.
4. Confirm the app code plus `docs/` and `knowledge/` are present.
5. Run an AUDIT ONLY prompt before making changes.

Use:

> Continue the existing Eden Designer application. Do not rebuild or redesign yet. First inspect the current code and read `docs/07_CURRENT_STATE_AND_NEXT.md`, `docs/01_PRODUCT_MASTER_PLAN.md`, `knowledge/RESEARCH_AND_AI_RULES.md`, and `knowledge/DATA_SOURCE_REGISTRY.md`. Return a concise KEEP / IMPROVE / BUILD NEXT / LATER audit covering existing working features, reusable components, data model, UX, mobile behavior, rules/AI behavior, technical risks, missing pieces and dead/duplicated code. Preserve the deterministic truth/safety layer. Propose the smallest high-impact implementation sequence. Do not modify code until approved.

## Credit-saving rule

**Audit → one milestone → test → checkpoint → next milestone.**

Never ask Emergent to rebuild the whole ecosystem in one run.

## Product north star

A person should be able to go from:

**“I have land and I don’t know where to start.”**

to:

**“I understand the main patterns, I have a regenerative first design, I know why the elements are there, and I know what to do first.”**

## Core demo journey

1. Begin with my land.
2. Tell Eden about the place.
3. Receive a Living Land Profile.
4. Choose a pathway/template.
5. Edit visually.
6. Ask why / see alternatives.
7. Add water, biomass, soil and habitat elements.
8. Run **Regenerate My Design**.
9. View simple succession stages.
10. Generate a phased Regeneration Plan.
11. Save/share/export.
12. Enter the Living Library or ask an expert.

If these steps work beautifully, the next prototype is ready to present.
