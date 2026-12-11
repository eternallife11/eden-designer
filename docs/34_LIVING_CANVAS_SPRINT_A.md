# Living Canvas Sprint A

- **Branch** `codex/living-canvas-sprint-a`
- **Tested application source** `a1fad83de7f043f0d504bf285c6e99fe72fdfb27`
- **Draft review** [PR #11](https://github.com/eternallife11/eden-designer/pull/11)
- **Baseline and rollback** `6945cc13f00cda2ddc256620b094959b5e269ae1` on `claude/pilot-pt-review` (PR #10), also saved locally as `rollback/sprint-a-pr10`.

PR #10’s remote head matched the supplied commit. PRs #7–#9 are ancestors. The remote inventory showed no later integration PR at the start of work. All four jobs in the supplied [baseline CI run](https://github.com/eternallife11/eden-designer/actions/runs/46199193791) succeeded. Subsequent Sprint A commits contain browser test adjustments and review evidence.

## What to try

1. Start a sample project and open **Canvas**. Choose **Syntropic Food Forest**, **Permaculture & Water Retention** or **General Eden Designer**. Each choice changes the order of the full library and links to the relevant existing tools.
2. On a wide desktop, search for **tractor** in the sidebar and drag the result onto the plan. On a phone, open **Add elements**, select an item in the bottom drawer and tap the plan.
3. Use the same library with the keyboard. Choose an item, fill **Plan X** and **Plan Y** and activate **Place at position**. Select an item from **Labels & details** to move it with the same coordinate fields. X and Y are illustrative canvas units.
4. Add a well, borehole, fixed coop, mobile tractor or raised coop. Select one to review the siting or animal care guidance. Switch mode, reload, check the print legend and export a sample copy.
5. Open **Photo plan** to see the same new marker choices. Photo sketches continue to use their saved sketch geometry and scenarios.

## Architecture and changed files

| Files | Change |
| --- | --- |
| `frontend/src/pages/Workspace.jsx`, `frontend/src/data/designModes.js` | Mode controls, palette order and shortcuts, responsive palette, search, pointer and coordinate interaction. The existing feature model, SVG plan, safety gates and undo/redo remain in use. `state.canvas.designMode` is optional. Old projects default to General. |
| `frontend/src/lib/api.js`, `frontend/src/lib/api.test.js` | A queued workspace editor can pin the loaded revision through the existing scoped save path. The workspace merges newer unrelated sections returned by the server and keeps pending local changes. Conflict drafts still use the existing review flow. |
| `frontend/src/data/landElements.js`, `frontend/src/data/library.js`, `frontend/src/data/visualPlanning.js`, `frontend/src/data/landElements.test.js` | Shared registry and adapters for the items supported by both palettes. Existing IDs stay readable. New Living Canvas markers use `type: "landmark"`, an `elementId` and the existing point coordinates. |
| `frontend/src/components/LandmarkSymbol.jsx`, `frontend/src/pages/VisualPlanner.jsx`, `frontend/src/components/print/PlanDrawing.jsx`, `frontend/src/components/print/planLegend.js` | Reusable vector markers with hens in all three poultry variants. Existing Photo Plan labels, including a legacy saved coop label, survive. The print plan uses the same marker and legend label. |
| `e2e/living-canvas.js`, `.github/workflows/ci.yml` | CI browser regression with keyboard, pointer and touch paths, scoped saves, same-canvas conflict, print and portable project tests. The frontend lockfile is unchanged. |

## Verification

| Check | Result |
| --- | --- |
| Frontend Jest | 183 passed in 26 suites |
| Same-origin production build | Passed with the existing Webpack dynamic dependency warning |
| Backend trust suite | 30 passed using the in-memory database stand-in |
| Live API suite | 13 passed against FastAPI and MongoDB 7 |
| Review smoke | Passed for SPA routing, exact application commit, project isolation, token enforcement, local Portuguese Mentor and export |
| Critical browser smoke | 10 passed, including EN, pt-BR and pt-PT, pilot save/reload and token-free export |
| Living Canvas browser regression | 5 groups passed on 1280×900 desktop and 5 on a 390×844 emulated touch phone in Chromium. Both covered a recoverable same-canvas conflict after reading the newer server copy. |
| Local review-container shell suite | Attempted. The Cloud Docker build exhausted disk in a layer copy and logged a proxy certificate failure while downloading Python dependencies. GitHub runs container persistence in its own CI job. |

Evidence from sample projects only: [desktop canvas](review-package/living-canvas-sprint-a/living-canvas-desktop.png), [phone mode cards](review-package/living-canvas-sprint-a/living-canvas-phone.png), [phone library](review-package/living-canvas-sprint-a/living-canvas-phone-drawer.png), [Living Canvas results](review-package/living-canvas-sprint-a/living-canvas-results.json), [critical smoke results](review-package/living-canvas-sprint-a/critical-smoke-results.json).

## Save queue follow-up

A two-tab browser regression reproduces a canvas overwrite when an unrelated save response arrives after a local canvas edit has queued. The workspace now keeps the queued canvas as a recoverable draft when that response reveals a newer canvas. The test verifies the saved canvas and unrelated edit, checks that retry preserves the conflict, and confirms that explicitly restoring the draft applies the intended canvas edit. The earlier desktop and phone checks also pass.

## Review decisions

- **Terra** can review the first-time journey, mobile drawer, mode wording, tap targets, and the well and poultry marker silhouettes. Review how readily a beginner discovers keyboard coordinates and what the unit label communicates.
- **Sol** is suited to scoped-save and conflict behavior, editor geometry, geographic import and the later DGT processing prototype.
- **Claude Code** can independently review English text, Portuguese terminology, regenerative and welfare guidance, and the mode-to-library journey. The new Living Canvas text is English, consistent with the advanced screens in the Portuguese pilot. Native-language review, physical devices, printers and live terrain verification are pending.
- The new markers use concept positions and decorative geometry. Editable footprints, dimensions, rotation, status, layer controls, contextual tips, Flower Power and premium artwork belong to later milestones. The shared registry covers overlap between the two current palettes. Visual-plan scenarios remain separate from the Living Canvas feature list.
- Approve Sprint A before proceeding. For the next visual sprint, confirm approved illustration references and the placement of Flower Power in the library.

## Review and rollback

Check out `codex/living-canvas-sprint-a`. Use the repo's [review setup](review-package/README.md) and disposable sample mode. Verify `/api/version` against the checked-out head. Point `APP` and `API` at that same origin and run `node living-canvas.js` from `e2e` with Playwright Chromium installed.

To compare with PR #10, run the baseline in a separate checkout at `6945cc13f00cda2ddc256620b094959b5e269ae1` with its own sample database. Keep an export from Sprint A if you need its new annotations for later review.

For Emergent, use the exact reviewed draft PR head as the candidate after approval. No Emergent job was imported. No branch was merged or deployed.
