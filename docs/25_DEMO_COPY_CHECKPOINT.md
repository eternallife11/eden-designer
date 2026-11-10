# Demo to personal project checkpoint

The preceding closeout is documented in `24_MAP_WORKER_CHECKPOINT.md`: real and local-style polygon create/drag/save/reload passed in headless Chromium; physical-device and printer review, vertex editing and internal MapLibre event instrumentation remain open. PR #7 remains stacked on PR #6.

The requested Claude review was not present in the conversation's accessible attachments at implementation time. Do not represent this as a complete reconciliation of that document. The user's stated themes were checked against current source:

| Theme supplied in request | Current state | Component | Smallest next change |
| --- | --- | --- | --- |
| Obvious demo entry | Already implemented | `Landing.jsx` | Preserve both existing demo entry cards and button. |
| Independent demo copy | Implemented in this checkpoint | `Workspace.jsx`, `api.js` | Review inherited site assumptions in the linked intake. |
| Honest save feedback | Previously incomplete; improved here | `Workspace.jsx` | Retry a failed save before leaving; unsaved edits are not guaranteed after closing/reloading. |
| Alternatives | Partially implemented | `ScenarioStudio.jsx` | Assess three saved scenarios before designing another comparison system. |
| Templates / concept mixing | Templates already implemented; mixing remains future | `FoodForestTemplates.jsx`, `DesignPathways.jsx` | Evaluate safe combination without altering source designs. |
| Measurement and design status | Partially implemented, distinct concepts | `Intake.jsx`, `MapMode.jsx`, `VisualPlanner.jsx` | Keep measured/estimated/unknown separate from existing/proposed; no checklist creates measured evidence. |

A reader showing “Loading…” is not browser-failure evidence; the actual browser checks are documented separately. Do not remove existing capabilities based on an inaccessible text rendering. Reconcile the actual attached review once it is available.

Make this mine creates a new server project from the current saved demonstration state, without writing to the source project. It preserves the illustrative demo dimensions, intake and artwork as assumptions, marks them for review, and resets water and fire acknowledgements. The copied state retains its demo ID so existing 500 m² display/resize semantics remain available. The banner links to intake for the next contextual action. Saved-project schema stays additive.

Workspace saves are queued to avoid stale writes; it reports saving, saved or failed. On failure the current browser view is retained and offers retry; users should retry before leaving. This is not a durable offline draft or a claim of cross-device synchronization. Both demo copies were exercised on desktop and emulated phone: forced PUT failure, retry, edit, reload, independent IDs and source state unchanged. Frontend suite 97 passed and production build passed. Physical devices and fully offline recovery remain unverified. No deployment or merge.

Review update: Claude's supplied proposal was subsequently read. See `26_CLAUDE_REVIEW_RECONCILIATION.md` for the implemented, partial, next and deferred disposition, and `23_REVIEW_MILESTONE_CHECKLIST.md` for the save-failure limitation and manual closeout. The current review package and pinned local run commands are in `review-package/README.md`.
