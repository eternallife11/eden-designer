# Eden Designer — Next milestone and division of work
Date: 2026-11-09
Scope: review and plan only. No application code changed by this document.

## Decision
Preserve and reconcile the existing studio polish before asking Emergent to change the interface again. One implementation owner at a time. Use Codex/Terra for integration and code, this conversation for review and decisions, and Emergent for a bounded Preview review after the combined checkpoint is ready.

## Evidence checked
- GitHub integration/eden-designer-nov09 points to 2130262ef05bb68bbe2530ae88237f40b866761f.
- GitHub reports successful Eden Designer CI run 42618377765 for that commit. This is not evidence of physical-phone or complete browser acceptance. The handoff's older “untested” statements need updating with the exact CI coverage and remaining manual checks.
- GitHub cannot resolve de9e002 at review time. User supplied Codex's report that this studio-polish commit exists locally on codex/eden-designer-continuation and is not pushed. Its code, ancestry and tests were not independently inspected here.
- Reported polish: canvas earlier on page, painted mark, bounded short labels, selectable editable full-name legend, artwork/library opened on demand.
- Reported validation: build and 38 Jest tests passed, baseline API suite 11 tests passed, both demos exercised in desktop/phone-emulated Chromium. Label edits and moved positions persisted, PDFs produced, 500 m² width change to 60 m persisted.
- Reported limits: canvas readiness medians 4.89–5.55 seconds with desktop slower than baseline, interaction latency unmeasured, physical phone untested, printable summary lacks drawing and some ground-cover labels, Quinta has no plot-dimension control.

## Milestone 1 — Preserve and integrate (Codex/Terra)
1. In the environment containing de9e002, inspect AGENTS.md, git status, origin and full commit/parents. Preserve unrelated changes. Push that commit on a new uniquely named source branch without force, or export a git bundle/patch plus referenced assets if push is unavailable. Verify the remote SHA. Do not assert that a local commit is backed up.
2. Fetch latest GitHub state. Create codex/studio-polish-integration from the latest integration/eden-designer-nov09. Read EMERGENT_START_HERE.md and docs/13, 14, 11, 12 and this file.
3. Compare the actual de9e002 delta and its dependencies against integration. Port/cherry-pick only necessary polish changes. Do not merge the older continuation tree wholesale. Preserve advanced v2 features, both demos, saved-project compatibility and approved assets.
4. Inspect the painted mark against the approved source. Exact 12-fold Lotus only if geometry is used. Keep concept art distinct from observations and measured design.
5. Test the combined result, not just its source branches: declared frontend/backend suites and production build, both demos' edit/move/save/reload/print, supported resize, and focused advanced-flow smoke checks (Map, Photo Planner, scenarios, Water Journey, Palette, Syntropic Studio, Mentor fallback). No paid AI calls.
6. Document exact SHA, commands/results, screenshots, regressions and limitations. Correct stale handoff status without erasing historical provenance. Push feature branch and prepare a draft PR targeting integration, not main. Stop for review. No deployment.

If the local commit is unavailable, stop integration rather than recreate the polish from a prose report. Recover/export it from its original Codex workspace.

## Milestone 2 — Useful exported plan and measured responsiveness (Codex/Terra)
Separate bounded follow-up after milestone 1 acceptance.
- First reproduce the missing-print issue on the integrated build. Reuse the current drawing for print/export, include a readable full legend and ground-cover labels, avoid clipped pages. Verify exported content, not merely PDF creation.
- Treat Quinta's missing dimension control as a product decision, not automatically a defect. Confirm whether its larger-site model supports dimensions and what resize means. Preserve geometry and area semantics. Do not invent a rectangular boundary for a real property.
- Profile the slow initial canvas with matched baseline/current setup: same build mode, browser/device, network/cache state, backend and project. Record several runs and medians. Identify the bottleneck before changing imports/assets/rendering. Change one justified thing, measure again and retain only a demonstrated improvement without regression.
- Measure interaction separately (selection, dragging, save feedback). Physical Android review remains a separate acceptance step.
- Do not count the canvas appearing higher on the page as proof of faster loading.

## Emergent — preview the resulting exact checkpoint
Do not send the previous broad studio-redesign prompt unchanged.
After milestone 1, supply the actual pushed branch and full SHA, not de9e002 or 2130262 as if either already includes both code lines.
In the EXISTING app, preserve and compare unsynced work and data before syncing. Open Preview for that exact checkpoint. Review both demos and advanced paths. Report reproducible issues with screenshots, severity and exact steps. Apply no additional changes in the initial review pass. Return one Preview URL and verified source SHA, then stop.
No new project, paid API calls, generated images, new libraries, course build, deployment, production database change or main merge.
If Preview is unavailable under the account, use the existing Codex preview workflow and physical-phone access if available. No renewal or platform migration is required merely to perform code work.

## This conversation / Terra Work Mode
Review diffs, acceptance evidence, user journey, priorities, source accuracy and backlog here. Terra can implement when an authenticated runnable checkout is available. A GitHub connector alone does not prove shell clone/push, local-commit access or a running preview.
Keep scope to one milestone and one writer. Claude Code can consume the same repo handoff if later used. Do not assume automatic model switching, remaining credit visibility or transfer of this session to another environment.

## Later sequence
1. User reviews a working integrated studio on a real phone.
2. Fix verified print/readability/performance problems.
3. One small contextual learning enhancement using the existing learning system, authored source-backed material and “Dive deeper”; no parallel course platform build.
4. Demo review with Benjy and prospective collaborators. Partnerships remain proposed.
5. Before private-client onboarding, evaluate project ownership/access and data backup/recovery.
6. Evaluate hosting from actual runtime, storage, backup, preview and cost needs. Preserve portability now; defer migration until requirements are clear.

## Backlog discipline
Use docs/12 for Product ideas, Design enhancements, Courses and field learning. Capture idea, intended user benefit, source, effort, dependencies and status; idea capture is not authorization to implement.
Preserve separate implementation video course, animations, field notes and future optional on-land sessions with Benjamin and potentially Regen Waves. Membership pricing and partner commitments remain hypotheses.
