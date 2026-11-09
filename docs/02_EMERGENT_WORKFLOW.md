# Emergent Workflow — Credit-Safe Continuation

Canonical date: 2026-08-26

## Objective

Continue the existing Eden Designer prototype efficiently and safely. Preserve what works, spend credits on high-impact changes, and keep GitHub `main` as the permanent source of truth.

Live prototype:
`https://pre-build-verify.preview.emergentagent.com/`

Repository:
`eternallife11/eden-designer`

Canonical branch:
`main`

The original Emergent import has already been safely merged with the planning/knowledge files. `emergent-import` is synced to `main`; safety snapshots are preserved.

## Before using more Emergent credits

- Open the current EXISTING Emergent project.
- Confirm the live prototype still loads.
- Confirm GitHub repo `eternallife11/eden-designer` is connected.
- Sync/pull latest `main` before editing.
- Confirm application code, `docs/` and `knowledge/` are all visible.
- Do not create a new blank project.
- Do not upload copyrighted books or unknown-licence datasets into the app knowledge base.

## First prompt — AUDIT ONLY

> Continue the existing Eden Designer application. Do not rebuild or redesign yet. First inspect the current code and read `docs/07_CURRENT_STATE_AND_NEXT.md`, `docs/01_PRODUCT_MASTER_PLAN.md`, `knowledge/RESEARCH_AND_AI_RULES.md`, and `knowledge/DATA_SOURCE_REGISTRY.md`. Return a concise KEEP / IMPROVE / BUILD NEXT / LATER audit covering existing working features, reusable components, current stack/data model, UX, mobile behavior, deterministic rules/AI behavior, technical risks, missing pieces, and any duplicated or dead code. Preserve the current deterministic truth and safety layer. Propose the smallest high-impact implementation sequence. Do not modify code until I approve the audit.

## Approval rule

After the audit, approve one milestone only.

Use this loop:

**1. Scope one milestone → 2. Implement → 3. Test → 4. Fix regressions → 5. Show result → 6. Save/checkpoint to GitHub → 7. Continue.**

Do not combine unrelated features in one prompt.

## Recommended next build sequence

### Milestone 1 — Primary journey polish
- first-screen clarity
- visual hierarchy
- onboarding flow
- mobile responsiveness
- preserve all working routes/data

### Milestone 2 — Living Land Profile
- clearer synthesis of knowns/unknowns
- goals/opportunities/constraints/conflicts
- no invented site facts

### Milestone 3 — Mediterranean templates
Priority starting patterns:
1. Olive Orchard Regeneration
2. Mediterranean Food Forest
3. 10 m Syntropic Row
4. 30 m Syntropic Row
5. Abundant Edge
6. Dryland Biomass Belt

### Milestone 4 — Living Canvas improvement
- improve existing SVG canvas rather than replacing it
- background map/image workflow if feasible
- easier select/place/edit
- water/biomass/path/system elements
- inspector
- save

No full GIS yet.

### Milestone 5 — Eden intelligence around the deterministic core
- Explain / Design / Observe / Act
- source/confidence labels
- plant alternatives
- `Regenerate My Design`
- `Unlock My Existing Abundance`
- low-cost mode

Do not let an LLM silently replace deterministic context/safety/priorities.

### Milestone 6 — Time + action
- strengthen Planting / Year 1 / Year 3 / Year 5 / Mature states
- phased Regeneration Plan
- tasks, seasons, dependencies and approximate quantities
- export/share summary

### Milestone 7 — WOW + QA
No major new modules.
- polish hierarchy/spacing/mobile
- improve empty/loading/error states
- verify persistence
- test deterministic/rules failure paths
- test future AI failure paths where present
- accessibility
- responsive behavior
- links/actions
- final GitHub checkpoint
- capture demo screenshots/video

## Credit-saving prompt style

Good:
> Implement only the Living Land Profile milestone described below. Reuse existing components and styles. Preserve the deterministic rules engine and all unrelated working screens. Before coding, list the files you expect to touch. After coding, run relevant tests and report exactly what changed.

Bad:
> Make the app amazing and build everything.

## Rules for every Emergent implementation prompt

Include:
- exact milestone
- what must remain unchanged
- acceptance criteria
- files/features explicitly out of scope
- test requirement
- brief post-change report

## Git workflow

Normal solo flow:

`sync latest main → one milestone → test → Save to GitHub/main → checkpoint → next milestone`

For risky experiments:

`main → temporary feature branch → test → merge to main → sync main in Emergent`

Never force-overwrite `main` to clear a conflict.

## When to stop spending credits

Stop and inspect if:
- the same bug has been attempted twice without progress
- the agent unexpectedly proposes a full rewrite
- unrelated working screens regress
- it invents APIs/data licences
- it claims tests passed without showing what ran
- it introduces complex GIS/native-app architecture into the MVP

## Final MVP demo

A stranger should be able to complete:

**Begin with my land → Living Land Profile → choose orchard/food forest/syntropic pathway → generate/edit a starter pattern → understand why → add water/biomass → Regenerate My Design → move through simple time stages → Create My Regeneration Plan → save/share → Living Library or expert review.**

If this works beautifully, stop adding features and present it well.
