# Emergent Workflow — Credit-Safe Continuation

## Objective

Continue the existing Emergent prototype efficiently and safely. Preserve what works, spend credits on high-impact changes, and keep GitHub as the permanent source of truth.

Live prototype:
`https://eden-intake.preview.emergentagent.com/`

Repo:
`eternallife11/eden-designer`

Working branch:
`emergent/continuation`

## Before activating the 7-day offer

- Confirm you can open the current Emergent project.
- Confirm the live prototype still loads.
- Connect this GitHub repo from within Emergent if supported by the current project.
- Ensure Emergent works on `emergent/continuation`, not directly on `main` if branch selection is available.
- Keep `main` as the stable checkpoint.
- Do not upload copyrighted books or unknown-licence datasets into the app knowledge base.
- Gather 3–6 authentic Awakening Eden land photos and the exact approved Lotus SVG if visual assets are needed.

## First Emergent prompt — AUDIT ONLY

> You are continuing an existing Eden Designer prototype. Do not rebuild or redesign yet. First inspect the current application and this repository. Read `docs/00_START_HERE.md`, `docs/01_PRODUCT_MASTER_PLAN.md`, `knowledge/RESEARCH_AND_AI_RULES.md`, and `knowledge/DATA_SOURCE_REGISTRY.md`. Return a concise KEEP / IMPROVE / BUILD NEXT / LATER audit covering existing working features, reusable components, current stack/data model, UX, mobile behavior, AI features, technical risks, missing pieces, and any duplicated or dead code. Propose the smallest high-impact implementation sequence. Do not modify code until I approve the audit.

## Approval rule

After the audit, approve **one milestone only**.

Use this loop:

**1. Scope one milestone → 2. Implement → 3. Test → 4. Fix regressions → 5. Show result → 6. Checkpoint → 7. Continue.**

Do not combine unrelated features in one prompt.

## Suggested seven-day order

### Day 1 — Foundation + visual coherence
- audit current prototype
- connect/check GitHub
- clean obvious duplicated/dead code only if identified
- stabilize navigation/dashboard
- apply Awakening Eden UI system
- confirm mobile shell
- preserve existing working features

### Day 2 — Tell Eden About Your Land
- onboarding wizard
- relationship-to-land question
- goals/context
- upload map/photo if already feasible
- Living Land Profile
- uncertainty/missing-observations handling

### Day 3 — Living Systems + templates
- starter Mediterranean plant/schema data
- plant cards
- first six high-value templates
- context-sensitive template chooser
- editable recommendations

Priority templates:
1. Olive Orchard Regeneration
2. Mediterranean Food Forest
3. 10 m Syntropic Row
4. 30 m Syntropic Row
5. Abundant Edge
6. Dryland Biomass Belt

### Day 4 — Living Canvas
- base image/background
- simple scale calibration
- drag/drop plants/system elements
- water/biomass/path elements
- inspector
- zoom/pan/undo/save

No full GIS.

### Day 5 — Eden AI
- Explain / Design / Observe / Act
- project-context awareness
- source/confidence labels
- plant alternatives
- Regenerate My Design
- Unlock My Existing Abundance
- Low-cost mode

### Day 6 — Time + action
- Planting / Year 1 / Year 3 / Year 5 / Mature states
- phased Regeneration Plan
- tasks, seasons, dependencies and approximate quantities
- export/share summary

### Day 7 — WOW + QA
No major new modules.
- polish hierarchy, spacing and mobile
- improve empty/loading/error states
- verify save/persistence
- test AI failure paths
- test accessibility
- test responsive behavior
- test links/actions
- final GitHub checkpoint
- capture demo screenshots/video

## Credit-saving prompt style

Good:
> Implement only the Living Land Profile milestone described below. Reuse existing components and styles. Do not change unrelated pages. Before coding, list the files you expect to touch. After coding, run relevant tests and report exactly what changed.

Bad:
> Make the app amazing and build everything.

## Rules for every Emergent implementation prompt

Include:
- exact milestone
- what must remain unchanged
- acceptance criteria
- files/features explicitly out of scope
- test requirement
- request for a brief post-change report

## Checkpoint strategy

After each successful milestone:
- commit changes on `emergent/continuation`
- use a descriptive commit message
- do not merge to `main` until the milestone is tested

Recommended commit labels:
- `feat: living land profile`
- `feat: mediterranean templates`
- `feat: living canvas`
- `feat: eden ai regenerate design`
- `feat: succession and action plan`
- `fix: mobile and accessibility qa`

## When to stop spending credits

Stop and inspect manually if:
- the same bug has been attempted twice without progress
- the agent proposes a full rewrite unexpectedly
- unrelated working screens regress
- it starts inventing APIs/data licences
- it claims tests passed without showing what was run
- it introduces complicated GIS/native-app architecture into the MVP

At that point, checkpoint and use GitHub/another coding assistant for diagnosis before continuing.

## Final MVP demo

A stranger should be able to complete this flow:

**Begin with my land → Living Land Profile → choose orchard/food forest/syntropic pathway → generate starter pattern → edit visually → ask why → add water/biomass → Regenerate My Design → move through simple time stages → Create My Regeneration Plan → save/share → Living Library or expert review.**

If this works beautifully, stop adding features and prepare the demo.
