# Eden Designer v2 — Codex Acceptance Pass

Target branch: `codex/eden-designer-v2`

## Mission

Do not redesign or rewrite the app. Verify the current v2 core, fix only real defects, and produce a deployable preview while preserving the Builder's Fest release snapshot.

## Source-control gate

1. Fetch `eternallife11/eden-designer`.
2. Checkout `codex/eden-designer-v2`.
3. Record `git rev-parse HEAD` before changes.
4. Do not modify `release/builders-fest-v1`.
5. Keep changes on `codex/eden-designer-v2` or a short-lived child test/fix branch.

## What v2 intentionally adds

- context-aware Plant Palette with unknowns kept explicit
- botanical plant cards / visual polish
- companion roles + editable guild creation
- evidence / practice / tradition / emerging labels
- phone-first Field Mode with compressed photo notes
- expanded field-observation vocabulary
- regenerative expert network + project review requests
- improved landing/navigation flow
- research compass and safer Design Key copy

## Acceptance sequence

### 1. Frontend build/lint

From `frontend/`:

- install dependencies using the project's supported package manager
- run production build
- run the existing test suite in non-watch mode
- run ESLint if a project command/config is available

Do not claim success without showing actual command results.

### 2. Backend regression

From `backend/`:

- install requirements in an isolated environment if needed
- run existing pytest suite
- do not require a production MongoDB for unit checks if current tests mock/use configured test infrastructure

### 3. Route smoke test

Verify these routes load without console/runtime errors:

- `/`
- `/quick`
- `/projects`
- `/project/:id/intake`
- `/project/:id/workspace`
- `/project/:id/field`
- `/project/:id/palette`
- `/project/:id/experts`
- `/project/:id/summary`
- `/impact`

### 4. Core journey smoke test

Create a new Quick Project and verify:

1. project name
2. location/region
3. goals
4. five-year vision
5. blank/guided/image-underlay start
6. project persistence/reload
7. Field Mode observation + optional compressed photo
8. Plant Palette location/vision-aware labels
9. unknown soil/water/exposure remain unknown
10. Add plant to design
11. companions shown with evidence/practice labels
12. Add Guild to Design
13. Living Canvas can still move/edit/select/delete elements
14. water/fire safety gates still work
15. Regenerate My Design still works
16. succession slider still works
17. How Do I Build This? still works
18. Summary / Regeneration Plan still works
19. Find Regenerative Help loads and can submit a review request
20. Living Library / Work with Benjy links resolve to the intended production destinations

### 5. Mobile checks

At narrow phone width verify:

- no horizontal overflow
- nav remains usable
- Field Mode buttons are tap-friendly
- camera/file input works where browser allows
- plant cards remain readable
- modal/dialog content is scrollable
- design canvas remains reviewable even if precision editing is better on tablet/desktop

### 6. Truth/safety audit

Search UI copy for claims that conflict with the project protocol:

- no invented site observations
- no assumed soil type when unknown
- no universal tropical/Mediterranean recipes
- no unsupported companion-plant certainty
- no plant described as fire-proof or guaranteed firebreak
- water/earthworks remain concept-level until checked/surveyed/reviewed where appropriate
- “Verified Eden Network” is not presented as a regulatory licence
- science, practitioner experience, traditional practice, emerging hypothesis and worldview are not silently conflated

Pay special attention to legacy copy inside the large `Workspace.jsx` Learning Drawer and any fire-related text inherited from v1.

### 7. Data-size check

Field photos are currently compressed and embedded into project state. Confirm the app remains stable with several field photos. If document-size growth becomes risky, add a conservative photo-count/total-size guard for v2 and record object storage as the scalable follow-up. Do not build a large media backend in this acceptance pass.

### 8. Visual QA

Confirm the current Awakening Eden design language:

- parchment breathing space
- forest/moss structure
- teal water
- terracotta/honey actions
- small rose/lavender accents
- Cormorant Garamond headings
- Source Sans 3 body
- botanical field-guide cards
- no generic SaaS-blue / neon / AI-orb aesthetic
- exact 12-fold Lotus only if the approved asset is present; no approximations

### 9. Fix policy

Fix compile errors, dead imports, broken routes, regression bugs, accessibility blockers and obvious copy/safety mistakes.

Do NOT:

- rewrite the architecture
- replace the SVG canvas
- add full GIS
- build a marketplace
- add a giant plant database
- scrape experts or copyrighted datasets
- modify the stable release branch

## Finish report

Return:

1. starting SHA
2. final SHA
3. commands run + results
4. bugs fixed
5. route/core-flow status
6. mobile status
7. truth/safety findings
8. preview/deployment URL if created
9. real unresolved blockers
10. `READY FOR V2 PREVIEW: YES / NO`
