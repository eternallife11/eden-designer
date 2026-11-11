# Next Codex sprint — bilingual welcome and complete journey verification
Date: 2026-11-11
Recommended work mode: Terra Medium. Use one worker and existing components; no parallel feature branches or paid services are required.

## Start from current source
Repository: eternallife11/eden-designer
Working branch: codex/print-library-integration; fetch and inspect its latest HEAD, preserving local work. The owner's learning copy commit 3eaf36b11f5ebef2df482596c62e23ef05fb3034 is present in the history inspected for this plan. Never reset to an older handoff SHA.
Read AGENTS if present, the latest review package/checklist, EDEN_GUIDED_LEARNING_PATH.md, the product blueprint, categorized backlog and BENJY_WHY_AND_BILINGUAL_LEARNING_PLAN_2026-11-11.md.
Preserve PR #7's existing base/stack unless current remote state establishes a change.

## Milestone 1: Reconcile and implement a small bilingual welcome
1. Audit existing locale implementation and inventory user-visible strings. Reuse the established solution; add no library without a demonstrated need.
2. Map seven proposed teaching foundations to all eight existing Foundations steps. Keep stable IDs, existing saved progress and observe/adapt. Explain the grouping in the handoff before changing presentation; do not delete a step to force the count.
3. Implement a brief, skippable Why regeneration welcome using the reviewed draft. Offer Start with a demo / Design my land / Continue my project through existing routes. Three guiding questions and one field observation are enough.
4. Implement EN and pt-PT coverage for this welcome and its controls, with an accessible language selector, persistence and English fallback. Do not claim whole-app translation if only this slice is complete. Do not translate user notes or change IDs, dimensions, plant taxonomy or saved data on language change.
5. Make the welcome available later from existing Learn/help navigation. Returning users must reach their work without repeating onboarding.
6. Link the existing free Awakening Regeneration and Living Library. Keep full founder story optional; website manifesto remains the public story destination.
7. Record pt-PT copy as editorially reviewed by an agent, pending native Portuguese and subject-matter review. Do not falsely label it certified/native-reviewed.
8. Stop adding features after this slice; complete verification below.

## Milestone 2: Test the journey as a beginner and consultant
Use isolated sample data; record exact application commit, browser, viewport, steps, expected outcome, actual outcome and evidence.
Check two demos plus a fresh project at desktop and 390px phone emulation:
- arrive → understand purpose → skip/read welcome → open demo or fresh intake;
- Make this mine creates an independent copy; inherited assumptions remain flagged; original unchanged;
- measured/estimated/unknown intake survives reload without promoting unknown data;
- map boundary creation, vertex edit, save/reload, helper restoration and real dependency/error monitoring;
- photo upload, reference length calibration, save/reload; record exactly which planner was tested;
- Palette combined filters, search, clear filters and empty state;
- canvas add/move/edit/duplicate/delete; save status; force failed save and retry; acknowledge current lack of durable offline recovery;
- matrix spacing/length edits persist; mobile summaries accessible; desktop table preserved;
- scenario A and B distinct; choose/edit A, reload, B and calibration unchanged;
- shared time/strata selection; conceptual nature clear;
- copy brief success and fallback, selected scenario only;
- next actions and field notes isolated between projects;
- printable drawing and full legend, ground covers, water-review notices, resized scale, missing dimensions, long labels and outlying items;
- learning links, back navigation, refresh and resuming work;
- language switching in supported screens without losing work, keyboard navigation and no page-level horizontal overflow.

Mark PASS, FAIL, BLOCKED or NOT TESTED honestly. Fix reproducible product defects within this scope and add regression coverage for data loss or logic; do not add tests merely to mirror text. Run relevant tests and production build once after final fixes.

## Human checks
Benjy: open the actual exact-version review URL on his phone, make a demo copy, edit/save/reload, use map touch/vertex controls, copy a brief and open print preview. A real printer check remains separate.
Native pt-PT reader with regenerative subject knowledge: terminology, warmth, clarity and instructions.
Automation does not replace either review. A screenshot is not a working preview.

## Preview and release
Verify the running version before calling an Emergent URL current. The prior job imports a snapshot and may remain on 2deec9c. Do not assume later GitHub pushes automatically update it.
Report exact supported sync/import action if needed; preserve sample-only database and published app. Do not start more jobs, spend credits or publish as part of this sprint.
No production deployment or merging PRs. Push a coherent checkpoint, update existing PR description and review package, include screenshots and one concise remaining-gap list.

## Follow-on work, after the reviewed slice
Complete app-wide EN / pt-PT string extraction, plant common names, validation/errors, accessible labels, local guidance, briefs and PDFs. Audit missing translation keys and long Portuguese strings. Preserve scientific names and user-authored text.
Then pilot seven micro-lessons mapped to the eight actual steps; develop the deeper implementation companion from user feedback. No LMS, billing, memberships or speculative AI generation in this sprint.

## Website coordination
Website manifesto changes are separate in eternallife11/Awakening-Eden-Library on codex/manifesto-personal-why-2026-11-11. Do not edit that site simultaneously or imply it is deployed.

## Teaching map before presentation changes

The seven editorial foundations map across all eight existing steps without changing IDs or stored progress: **observe place** → `observe`; **cover soil** → `soil`, `biomass`; **maintain living roots** → `soil`, `biomass`, `systems`; **build functional diversity** → `biomass`, `systems`; **minimize unnecessary disturbance** → `soil`, `access`; **cycle biomass and nutrients** → `biomass`, `resources`, `systems`; **care for water and adapt** → `water`, `access`, `adapt`. The step `resources` also supports practical care and `adapt` remains its own persisted step. These are overlapping teaching lenses, not replacement steps or claims that a task is complete.

## Checkpoint · 11 November — verification incomplete

Implementation: optional `/welcome`, linked from landing and Learn; English/pt-PT welcome controls and browser-local preference with English fallback. Project data and existing foundation IDs are unchanged. Portuguese received an agent editorial pass, pending native and subject review. The rest of the app remains English.

| Status | Check and evidence / limitation |
| --- | --- |
| PASS | Chromium desktop 1440×1000 and 390×844 emulation: welcome, language selection and reload persistence, keyboard selection, no page overflow, and Continue my project navigation. See `review-package/welcome-desktop.png` and `welcome-phone.png`. |
| PASS | Frontend Jest: 19 suites, 101 tests. Production build completed with existing MapLibre critical-dependency warning. |
| BLOCKED | New full journey runs for demos and fresh project: isolated MongoDB failed with `NonExistentPath: /data/db/diagnostic.data ... No space left on device` and API connection refused; a subsequent browser launch also reported ENOSPC. Consequently project creation and downstream checks could not complete. This is environment evidence, not proof of an app defect. |
| NOT TESTED | Demo copy independence, intake variants, map and photo persistence, palette, canvas and failure/retry, matrix, scenarios, strata, brief clipboard/fallback, field notes, print edge cases, and learning back-navigation in this checkpoint. Earlier evidence remains in the review package, but was not reverified here. |
| NOT TESTED | Physical phone and printer; native Portuguese and subject review. |

Exact next action: rerun the journey checklist above in an environment with sufficient isolated MongoDB storage; start with confirming project creation and the three welcome actions, then run both demos and a fresh project at both viewports. Capture map dependency errors and compare persisted polygon vertices. Verify the exact preview version separately; no deployment or merge occurred. Workspace failed edits are not durable offline drafts.

## Follow-up verification · 11 November, tested application e92e9f5735bfb6f00adbdc96244a989b9538e29e

Environment: Chromium 156.0.8078.79 on Linux, 1440×1000 desktop and 390×844 phone emulation unless otherwise stated; isolated MongoDB 7 on loopback with an ephemeral, memory-backed sample database. No production data. Before startup: overlay 1.9 GB free of 7.9 GB; inode usage 39%; Docker had one pre-existing stopped `eden-mongo` container and two linked volumes (326.5 MB), preserved. Prior MongoDB fatal log identified `NonExistentPath ... diagnostic.data ... No space left on device`. The temporary memory-backed container with diagnostic collection disabled passed Mongo ping and API `/api/projects` returned HTTP 200. Running Docker reduced free overlay space to about 175 MB; no blanket pruning or volume deletion was performed.

| Status | Browser check and evidence / limits |
| --- | --- |
| PASS | All three welcome actions at desktop and phone widths: demo opens, new project reaches intake, existing projects opens; switching to pt-PT preserved the demo project's full saved API response. |
| PASS | Both demo copies: source retained, copy independent, forced save failure and retry, reload at both sizes. Failed edits remain non-durable offline drafts. |
| PASS | Fresh project: estimated area, photo route, combined palette filter, canvas path addition, matrix length save/reload, PDF generation, desktop and phone. Separate desktop fresh-project measured and unknown variants retained provenance and printed without a misleading scale. |
| PASS | Both demos: palette/matrix interaction, canvas label edit/duplicate/delete and save/reload, mouse drag (including phone-sized viewport), print drawing identifiers against legend, PDF generation at both sizes; supported width resize was exercised for Eden 500. |
| PASS | Both demos and a fresh project: shared time/strata selection and deletion at both sizes. Expandable matrix and no horizontal overflow at desktop/phone sizes. |
| PASS | Desktop Scenario Studio: two scenarios, choose/edit A through Visual Planner, save/reload, B unchanged and current brief accurate. Real Chromium clipboard write/read passed with permissions; mocked denied clipboard displayed selectable fallback at both sizes. |
| PASS | Desktop photo workflow: upload non-private sample image in Visual Planner, set 5 m reference in Scenario Studio, save/reload image and calibration. |
| PASS | Desktop real-style and separately controlled local-style map: create polygon, drag vertex, save/reload and compare coordinates. Runtime trace: map worker loaded, WebGL2 available, map rendered and was usable; style, sprite and font resources appeared in browser resource list. One OpenFreeMap style request reported `net::ERR_ABORTED`, another loaded; three style-filter warnings reported null values. This does not establish an outage or guarantee external-service availability. |
| PASS | Edge PDF: five A4 pages visually inspected. Long label appears in legend, outlying zone is included, missing dimensions say not to scale, and safety notices remain visible. See `review-package/edge-current.pdf` and `edge-current-pages.jpg`. |
| PASS | Project-specific next-step note persistence and isolation at both sizes. |
| NOT TESTED | Full checklist for every combination of all three projects and both viewports: map/photo calibration on phone and on each project, field-note isolation, matrix spacing edits, palette empty state/clear, every learning/back-navigation path, helper-feature restoration, water notice and scale verification for every generated PDF. Phone-sized mouse dragging is not touch testing. |
| NOT TESTED | Physical phone, physical printer, native pt-PT and subject review. |

MapLibre build warning from the prior build was `Critical dependency: the request of a dependency is an expression`, reported by webpack in `maplibre-gl/dist/maplibre-gl.mjs`. Runtime uses the explicit `/maplibre/maplibre-gl-worker.mjs`; the instrumented real-style browser run loaded that worker and rendered the map without a worker exception. This shows the exercised path works, not that the warning is resolved or all browsers are unaffected. See `review-package/map-runtime-evidence.txt`. No application code changed in this follow-up; the previous 101-test and production-build results apply to the tested application commit.

Next: use the checklist's remaining untested combinations, particularly helper restoration, phone map/photo touch and physical-device review. Keep print and other safety checks open where not explicitly exercised. Screenshots are not an interactive preview; verify any Emergent snapshot's commit before sharing it.

## Focused acceptance checkpoint · 11 November

Tested application tree at `35736e2fbd8e3634a157d7f6e817971240188391` (documentation-only changes since application commit `e92e9f5735bfb6f00adbdc96244a989b9538e29e`). Chromium 156, 390 × 844, touchscreen enabled. Existing evidence above remains applicable.

| Status | Acceptance and evidence |
| --- | --- |
| PASS | Touchscreen taps create a polygon, save, reload and compare coordinates using a controlled local map style. This is not an external-basemap or touch-drag test. Desktop real-style vertex editing and coordinate persistence were previously checked. |
| PASS | Touchscreen taps calibrate the uploaded non-private photo with a known 5 m reference in Scenario Studio; image and calibration persist after reload. Screenshot: `review-package/photo-touch-phone.png`. The first attempt tapped an off-screen canvas; after scrolling it into view the test passed. |
| PASS | Field note saved and reloaded in one sample project and was absent in a second project. Palette impossible search returned zero results; Clear filters removed the query. Row-to-row spacing 3.2 m persisted after reload. Learn reached welcome and then existing projects. |
| PASS | Existing print evidence: estimated fresh project generated a PDF; measured and unknown area provenance survived reload and did not imply a scale from area alone; edge PDF shows not-to-scale, full legend and safety notices. This is representative evidence, not a complete provenance-by-notice matrix. |
| NOT TESTED | Helper-feature restoration after selecting the polygon, phone map touch-drag/vertex editing, explicit measured/estimated/unknown print notice comparisons, physical phone and printer, native pt-PT/subject review. These remain open; no technical blocker was established. |

MapLibre 6.9.0's distributed `maplibre-gl.mjs` constructs a worker URL dynamically (`new URL(\`./${t}\`, e)`), the likely source of webpack's `Critical dependency: the request of a dependency is an expression` warning. The application explicitly supplies `/maplibre/maplibre-gl-worker.mjs`; the earlier instrumented browser run showed this worker load and the real basemap render. The warning is not proven harmless in every bundler/browser; no dependency change was made solely to silence it.

For phone review, use the documented [local review setup](review-package/README.md) on Benjy's laptop, then the optional authenticated same-Wi-Fi forwarding described there. It is not a public URL and has not been physically tested. Existing Emergent preview version is unverified; do not assume it contains this commit. Review sample data only. Check touch map/vertex editing, photo calibration, save/reload, clipboard, and physical print; retain the known failed-save offline-draft limitation.
