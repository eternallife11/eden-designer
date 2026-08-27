# Eden Designer Branch Policy — CURRENT

Canonical date: 2026-08-26

## Canonical target

`main` is the single canonical branch for Eden Designer.

The existing Emergent application has already been safely imported and merged with the planning/knowledge files. `emergent-import` is currently synced to `main` and may be kept temporarily as the Emergent-connected branch if that is what the current Emergent project uses.

## Safety snapshots

Preserve:

- `safety/raw-emergent-import-2026-08-26` — untouched imported Emergent application
- `safety/pre-emergent-import-2026-08-26` — handoff/planning state before the app import

These exist so the merge can be reversed or inspected without losing either source history.

## Normal solo workflow

Preferred:

`sync latest main → scope one milestone → implement → test → save/checkpoint to main → next milestone`

If Emergent is still configured to push to `emergent-import`, keep that branch synchronized with `main`, make one tested change at a time, then merge/fast-forward to `main`. Do not maintain two divergent long-lived product branches.

## Risky experiments

Use a short-lived feature branch only when needed:

`main → feature branch → test → merge to main → sync main back into Emergent`

## Never do this

- Do not force-push over `main` just to clear a conflict.
- Do not delete the current live Emergent project.
- Do not create a second blank Eden Designer project.
- Do not let separate GPTs/agents independently evolve different long-lived branches without coordination.
- Do not treat old conceptual docs as more current than verified working code.

## Source-of-truth rule

For implementation conflicts, use this order:

1. current verified working code on `main`
2. `docs/07_CURRENT_STATE_AND_NEXT.md`
3. current Benjy/Sofia decisions
4. canonical Eden Designer/Awakening Eden docs and knowledge
5. older conceptual plans only where compatible

## Credit-safe loop

**Audit → one milestone → test → checkpoint → next milestone.**

If a change touches safety-critical water/earthworks logic, persistence, project state, routing or major data structures, checkpoint first and test before merging.
