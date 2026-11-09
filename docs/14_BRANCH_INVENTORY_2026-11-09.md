# Eden Designer · Branch Provenance and Consolidation · 9 November 2026

**Working integration candidate:** `integration/eden-designer-nov09`. This branch incorporates important recoverable code/ideas into an advanced v2 base; it is NOT proof of a green combined Preview or production deployment. Original branches untouched.

| Branch | Inspected head / relation to release v2 | Treatment |
|---|---|---|
| `release/builders-fest-v2` | `ddc4488` | Advanced application base: preserve all code/features |
| `codex/eden-designer-v2` | `ddc4488`, identical to release v2 | No duplicate merge |
| `codex/eden-designer-continuation` | `a60f9c7`, diverged (7 unique recent commits vs September base) | Port November 500 m² demo, its artwork and docs; preserve source history |
| `main` | `5e4c0e7` | Import November `docs/08`; keep main untouched |
| `codex/emergent-builders-fest-v2` | 7 commits ahead of release v2, docs only | Import six additional planning/handoff files; update `EMERGENT_START_HERE.md` to point to new branch |
| `codex/map-mode-quick-advice-v1` | Ancestor of v2 (1 commit behind) | Already included |
| `codex/visual-planner-eden-mentor-v1` | Ancestor of v2 (30 behind) | Already included |
| `codex/syntropic-sizing-v1*` family | Inspected branches all ancestors of v2 (43 or 59 behind) | Already included; do not cherry-pick again |
| `release/builders-fest-v1` | Ancestor of v2 (161 behind) | Keep immutable rollback snapshot |
| `emergent-import` | `49d59c0` historical imported MVP | Preserve as history |
| `safety/*` branches | Historical safety/rollback references | Do not modify |

## What is preserved in integration
Advanced Builder's Fest v2 product code, September advanced Map/Water/Quick Advice/plant/learning/AI additions, November Syntropic Eden 500 m² modules and two approved illustrative artwork files, newly wired landing/intake/canvas/summary, and November decisions. All are kept next to the prior documentation, which should be read using the precedence in `docs/13_INTEGRATION_HANDOFF_2026-11-09.md`.

## What was NOT verified
The true current Emergent project workspace and credit balance; any uncommitted task files; unretrieved uploaded images or private MongoDB data; deployed URL and Builder's Fest submission identity; latest human review; browser screenshot testing and the combined build/test run. No deployment, vendor purchase or main-branch merge happened.

## Future change discipline
Use one feature branch for small isolated changes and a draft PR to run CI. Check worktree origin and exact SHA before edits. Protect secrets, original source assets, database backups, access control and human approval. Test before merging. Never ask Emergent to rebuild the whole app from the many documents.
