# Design to implementation · audit and next bounded milestone

10 November 2026. Requested after the existing alternatives milestone; preserve that work and do not build a parallel alternatives system. The alternatives comparison is recorded as **Ready** in doc 12 and is not documented as completed. Therefore this checkpoint records the proposal only; implement the checklist after that milestone finishes, not concurrently.

## Existing functionality audited

- `Workspace.jsx` `MakeItRealDeck` and `DeckCard`: rule-backed project-specific Calm next steps, blocked safety warnings, done/postponed controls, editable notes and persisted `state.deck` keyed by action ID. Notes are debounced and saved on blur. `makeItRealDeck` in `data/quickStart.js` generates sections and safety prerequisites.
- `rules/engine.js` `computePriorities` and `ninetyDayPlan`: deterministic priorities and suggested phased work, not a user-authored implementation tracker.
- `Workspace.jsx` `Timeline` and succession controls: ecological growth visualization, not an implementation schedule.
- `Summary.jsx`: prints priorities, 90-day actions and Calm next steps, including recorded statuses/notes; the print components provide the plan and legend. Preserve these outputs and existing IDs.

These are source findings. Previous checkpoints document tests of related journeys; this audit does not claim a fresh persistence or physical-phone test.

## Smallest useful milestone, after alternatives

Extend the existing deck rather than building a second task system. Present a compact **Next steps** view grouped by existing suggested priority/phase with each card's prerequisite or blocked reason visible, its existing note and completion controls, and project-local persistence. Use existing `state.deck` and stable action IDs; no migration, global task database or expanded schema is required. If explicit user-set priority or new prerequisite storage cannot fit the existing model without ambiguity, defer that part rather than silently changing its meaning. Make it obvious when priorities are suggestions rather than promises.

For a homeowner, lead with one practical next action and plain prerequisites. For an emerging consultant, retain context, questions and notes suitable for a client conversation without suggesting a completed task is professional review. Task completion is independent of measurement provenance, design status, observations and review status. Never use it to unlock safety gates or certify survey/engineering. Unknowns remain unknown.

Acceptance: existing blocked water/fire controls still block; editing note, done and postponed states survive save/reload in the same project; changes in one project do not affect a second or its source demo; printable existing summaries still report the appropriate project actions; keyboard and 390 px phone-emulated controls work without page overflow; test save failure/retry and the current known non-durable offline limitation. Run focused tests, relevant existing suites and production build; physical-phone review is manual. No automatic mineral purchases, earthwork depths, gradients or volumes.

## Later learning and scope

Optional biodynamic and lunar content must clearly distinguish spiritual/worldview or practitioner claims from established research, cite reviewed sources, show uncertainty and never promise outcomes. Optional microbial lessons need traceable evidence, context and limitations; no inference about a site's biology without data. Wood-filled pathways remain a technique needing source documentation and site-specific assessment, not a water-design recommendation. Billing, full courses, durable offline recovery and expanded schemas are deferred.

Next action: finish the existing alternatives milestone first, then implement and test the bounded checklist above. No code was changed for this proposal and no deployment or merge occurred.
