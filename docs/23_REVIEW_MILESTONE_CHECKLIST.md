# Review-ready milestone checklist

Started from `11feb84783e0cb07938d69dc112db63ed59d282b`, preserving newer work after requested `27c784a`. Draft PR #7 remains stacked on PR #6. This is a partial checkpoint, not release acceptance.

| Item | Acceptance criterion | Status | Evidence | Remaining limitation |
| --- | --- | --- | --- | --- |
| Map diagnosis | Real boundary create/edit/save/reload, or a diagnosed blocker with exact manual steps | passed | [Prior diagnostic](22_MAP_PRINT_DIAGNOSTIC.md); browser fetch of real style JSON returned HTTP 200, while prior real-style MapLibre did not become ready; controlled local style created and saved a polygon | Fixed empty MapLibre worker URL; real and controlled-local polygon creation, drag, save/reload and coordinate comparison passed. See doc 24. MapLibre internal error events were not instrumented; physical devices remain untested. |
| Print | Visually inspect all pages; retain long labels, legend and truthful unknown scale | passed | [All edge pages](review-package/edge-pages.jpg), [edge PDF](review-package/edge-plan.pdf); prior resized demo checks in doc 18 | Extreme distance makes drawing small; real physical printing requires human review. |
| Fresh beginner journey | On desktop and phone: context, planning route, combined filters, add/edit, matrix, reload and print | passed | Fresh sample: estimated area saved, Photo Planner route opened, botanical + stratum + succession filter, path placed, matrix length saved/reloaded and PDFs generated on 1440 × 1000 and emulated 390 × 844 | Follow-up separate fresh projects verified measured and unknown variants and edited path persistence. No map geometry claimed as part of the original combined journey. |
| Save failure recovery | Show truthful saving/saved/failed state and recover an interrupted save | passed | [Demo-copy checkpoint](25_DEMO_COPY_CHECKPOINT.md): forced failure, retry and reload on both demos in desktop and phone-emulated Chromium | Retry while the page remains open. Failed edits are not a durable offline draft and may be lost on leaving or reload. |
| Existing demos and compatibility | Preserve and reuse checks unless affected | passed | [Prior saved-project and demo evidence](19_PALETTE_MATRIX_CONTINUATION_2026-11-10.md); this checkpoint has no application changes | Physical-device use remains untested. |
| Review package | Provide delivered artifacts, run instructions and five-minute review | passed | [Review guide](review-package/README.md) and files alongside it | No live preview. Local backend uses sample data only. |
| Final review | Inspect diff, run targeted checks for fixes, relevant suites and production build, push and update PR | passed | This checkpoint only adds review documents/artifacts; no application fix was made | Worker fix: 97 frontend tests and production build passed. Physical-device and physical-print review remain manual. |

Next exact action: perform physical-device map, copy-journey and print review. Real and controlled-local vertex movement and saved helper-coordinate checks are documented in doc 27; do not change snapshot serialization without broader compatibility testing. Do not deploy or merge.

Update: See [map worker checkpoint](24_MAP_WORKER_CHECKPOINT.md) for the fixed production worker, real versus local geometry evidence, and remaining manual review.

Sprint continuation: see [implementation sprint checklist](29_IMPLEMENTATION_SPRINT_CHECKLIST.md) for the alternatives, project brief and conceptual strata work and remaining verification.
