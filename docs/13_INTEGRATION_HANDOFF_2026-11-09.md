# Eden Designer · Integrated Emergent Handoff · 9 November 2026

**CURRENT INTEGRATION CANDIDATE:** `integration/eden-designer-nov09` (NOT main, NOT deployed).
**Existing Emergent app only.** Confirm and preserve the actual Emergent workspace before pulling/importing anything.

## Verification update · 9 November 2026

The integration head `2130262ef05bb68bbe2530ae88237f40b866761f` had successful CI run 42618377765; that CI did not establish physical-phone or complete browser acceptance. A later integration checkpoint and its specific checks are recorded in `docs/16_STUDIO_INTEGRATION_CHECKPOINT_2026-11-09.md`. Historical statements below describe the evidence available when this handoff was written.

## Why this branch exists
The working Builder's Fest v2 application and the newer November Syntropic Eden 500 m² demo developed on different Git histories. This branch starts from the tested September v2 **source checkpoint**, adds the November demo components, data, assets and UI wiring, and brings in the latest November decisions plus the older missing Emergent learning/consolidation documents. The *combined* result needs fresh CI, browser and phone QA. The earlier green results apply only to their source branches.

## Provenance
- Advanced base: `release/builders-fest-v2` = `codex/eden-designer-v2` at `ddc4488cf56d4dd741b9113e8fbaed53a9292968`.
- November demo and plans: `codex/eden-designer-continuation` at `a60f9c74c5ae634c33fac9c45deaf09393743881`.
- November modular design decisions: `main` document `docs/08_MODULAR_DESIGN_DIRECTION_2026-11-09.md`.
- September unmerged Emergent planning: `codex/emergent-builders-fest-v2` (planning files only, incorporated here; older branch instructions superseded by this document).
- Full branch inventory: `docs/14_BRANCH_INVENTORY_2026-11-09.md`.

## Application capabilities preserved from v2
Quick Project and ten-step intake; Field Mode and Seen/Needs-checking observations; Foundations for water/access/soil/biomass; seasonal Quick Advice; photo-based Visual Planner; MapLibre + Terra Draw geographic map; measured image calibration; A/B/C Scenario Studio; Water Journey; Food Forest templates and Design Pathways; Mediterranean Abundance Plant Palette; plant inspection, spacing and functional companion guidance; measured syntropic designer; Succession and Regenerate My Design; Eden Mentor's deterministic fallback and optional server-side AI mode; Planting/Propagation list; summary, Living Library and human help.

## November features added to that advanced base
- Syntropic Eden 500 m² illustrative 25 m × 20 m demo, distinct from the existing Quinta da Ansiã 3.2 ha demo.
- Landing cards that launch either demo into a new project.
- Editable demo dimensions and captions, measured illustrative frame, mobile canvas-first layout, printable design summary, and garden area in m².
- Supplied Fiona's Oasis painted concept and Mediterranean layers image in versioned `frontend/public/art/`. Fiona's painting is only a visual style reference, not a claim that this garden is her site.
- November product/education/course ideas and source/portability guidance (`docs/08` through `docs/12`).

## Documents and precedence
Read **this file first**, then:
1. `docs/08_MODULAR_DESIGN_DIRECTION_2026-11-09.md` (current approved product priorities).
2. `docs/09_HANDOFF_SYNTROPIC_EDEN_500_2026-06.md` (saved demo design and reported tests).
3. `docs/11_EDEN_DESIGNER_PRODUCT_AND_LEARNING_BLUEPRINT.md` and `docs/12_IDEAS_DESIGN_AND_COURSE_BACKLOG.md`.
4. `docs/EMERGENT_NEXT_SYNC_MAP_QUICK_ADVICE.md` (advanced v2 smoke test).
5. `docs/EDEN_GUIDED_LEARNING_PATH.md`, `docs/EDEN_EXPERIENCE_NAMING_AND_JOURNEY.md`, `docs/EMERGENT_CONSOLIDATION_PLAYBOOK.md` (historical proposals; current branch and priorities override their old branch names).
6. `knowledge/RESEARCH_AND_AI_RULES.md` and source records for ecological truth/licensing.

**Latest Benjy/Sofia decisions win.** Keep courses and on-land premium field sessions as backlog, not required current UI. Do not implement all concept documents at once.

## First credit-efficient Emergent task
**Before pulling:** check account credits, existing Emergent project association, active git branch, modified files, uploaded artwork, environment variables and live database; create or confirm recoverable backups as applicable. GitHub is not a backup of MongoDB records or uncommitted workspace work. Do not overwrite local-only data or an active Builder's Fest submission/deployment.

1. Fetch and inspect `integration/eden-designer-nov09` in the **existing** project/workspace. Compare against local work; report conflicting files/unique features before modifying. Do not create a duplicate project or silently reset to a branch.
2. Install existing declared dependencies, preserve reproducible lockfile; run all frontend truth/unit tests, backend regressions, production build. Report exact failures. The new code has **not** yet passed a combined-run CI or human Preview gate.
3. In Preview, test the 500 m² and Quinta demo flows end-to-end: open, change width/depth, place/edit/move objects, inspect plants, save/reload, print. Test 390 px phone/touch, including label readability and large-width overflow.
4. Check advanced flows remain intact: Quick Advice (hard frost and unknowns), Field/Foundations, Photo/Canvas with 5 m calibration, A/B/C save/reload, geographic Map and provider attribution, Water Journey (level swale vs graded conveyance), Plant Palette, Syntropic Studio, Eden Mentor and learning links.
5. Fix **only actual** integration bugs, touch/canvas usability, missing or unreadable labels, safe loading, broken links/attribution and small visual problems. Make the central design table spacious, professional and fast; use existing approved painted art and accessible live controls. Record before/after load on same device.
6. Run tests again; report one concise acceptance table, screenshots, Preview URL, changed files, warnings and exact commit. Stop for Benjy/Sofia review. **Do not merge to main, deploy, spend on new features, or change a contest submission.**

## Current known risks/gates
- Branch integration/wiring is a new **untested** candidate. Previous tests (including September full v2 and November 36 Jest tests) do not prove this specific combined commit.
- November demo notes: SVG labels small on mobile and some overflow at huge dimensions. Confirm and address in Preview.
- The small navigation `LotusMark.jsx` is a legacy simple Tree+Heart drawing, NOT the approved painted identity; correct it using an approved painted crop when available, without adding a fake Lotus. The only approved sacred geometry is the exact 12-fold Lotus SVG. Do not substitute similar designs.
- A painted garden reference is NOT GIS, validated mature plant spacing, hydrology, a survey or a constructed result. Show "illustrative / concept / needs field check" where appropriate.
- Existing API data access/ownership needs security review; do not onboard real private landowners or claim production readiness without authenticated project isolation and data backups.
- Do not infer from image pixels, quote unknown costs as facts, promise frost-proof species, or specify engineering grades/overflow without field work and review.
- No automatic deep ripping/amendments; water and fire concepts remain clearly conditional; distinguish evidence from practitioner insight and worldview.
- Do not import unlicensed aerial imagery, reuse private photos outside consent, or invent local rules.

## Definition of done for this pass
The two demos and advanced v2 pathways run without obvious regression, key desktop/mobile journeys are usable, save/reload and print work, tests/build pass, artwork and evidence are clearly identified, and a human can review one Preview. Then stop. Courses, community, membership, 750/1000 m² templates, expensive 3D/GIS, new AI modes and revenue features stay in backlog.
