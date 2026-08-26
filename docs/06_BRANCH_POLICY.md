# Eden Designer Branch Policy — CURRENT

Canonical date: 2026-08-26

This file supersedes any older branch-specific wording in `README.md`, `docs/00_START_HERE.md`, `docs/02_EMERGENT_WORKFLOW.md`, and `docs/05_TOMORROW_ACTIVATION_CHECKLIST.md`.

## Canonical target

`main` is the single canonical branch for the Eden Designer application and handoff once the existing Emergent app has been safely imported.

## Current safety state

Before importing the existing Emergent app, the current handoff-only state of `main` was snapshotted to:

`safety/pre-emergent-import-2026-08-26`

The older `emergent/continuation` branch currently points to the same handoff state and is not the canonical target.

## Safe first import from the existing Emergent project

1. Continue the EXISTING Emergent project. Do not create a new blank app.
2. Connect GitHub account/repository `eternallife11/eden-designer`.
3. Desired final destination is `main`.
4. If Emergent can push cleanly to `main`, use `main`.
5. If Emergent reports a push conflict, DO NOT force-overwrite `main`.
6. In Emergent, create a NEW temporary branch such as `emergent-import` and push the current live app there. This follows Emergent's official troubleshooting guidance for GitHub push conflicts.
7. Review/merge `emergent-import` into `main` in GitHub, preserving the handoff docs/knowledge files.
8. After the merge, pull `main` back into Emergent before continuing development.
9. From then on, solo development may continue directly on `main` with frequent checkpoints. Use feature branches only for risky experiments or parallel work.

## Never do this

- Do not force-push over `main` merely to clear a conflict.
- Do not delete the current live Emergent project.
- Do not start from the handoff-only repo and accidentally replace the existing Emergent app.
- Do not let two GPTs/agents write different branches at the same time without coordination.

## Credit-safe loop after import

`pull latest main → one milestone → test → Save to GitHub/main → checkpoint → next milestone`

If a risky experiment is needed:

`main → feature branch → test → merge to main → pull main in Emergent`
