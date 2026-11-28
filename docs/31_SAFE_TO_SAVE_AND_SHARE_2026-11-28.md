# Safe to save, safe to share · 28 November 2026

Branch `claude/safe-save-share-2026-11`, stacked on `codex/print-library-integration` (`f8fe422`, draft PR #7).
Scope: the trust foundation only. No plant-library, Flower Power or pilot features in this branch.

## What changed and why

| Area | Before (verified 28 Nov) | Now |
| --- | --- | --- |
| Project access | Anyone reaching the API could list, read, overwrite and delete every project, photos included | Each project has its own secret edit token. Read, save, delete, export and Mentor require it (401 without, 403 wrong). The public list returns 410 |
| Finding your projects | `/projects` listed everyone's projects | Lists only projects whose token this browser holds (`POST /api/projects/lookup`) |
| Sharing | None | "Copy private link" (`/open#p=…&t=…`); the token travels in the URL fragment, which browsers do not send to the server |
| Saving | Every page replaced the whole project; two tabs could silently erase each other's work | Pages send only the sections they changed (`PATCH /api/projects/{id}/state`) with the revision they loaded. Different sections merge; the same section changed elsewhere returns 409 |
| Failed or conflicting saves | Lost on reload | Kept as a draft on this device. A banner offers "Save them now / Keep my version" or "Discard / Use the saved version" |
| Size limits | None (a 12 MB save was accepted) | 6 MB per request and 12 MB per project, checked on the server, with a plain message about shrinking photos |
| Export / import | None | Export a portable JSON file (no token inside); import creates a new private project. Format and version are validated |
| Analytics | PostHog session recording plus an Emergent script on every page | Both removed from `public/index.html`. No third-party requests in the browser checks |
| Mentor | Unauthenticated; a stray API key alone switched on paid hosted AI with an unverified default model | Needs the project token, has a rate limit (30 per 10 minutes per project), and shows its real mode before and after answering. Hosted AI needs a key **and** `EDEN_MENTOR_HOSTED_ENABLED=true` **and** an explicit `OPENAI_MODEL`; otherwise local guidance |
| Map | Saving rebuilt the map (selection lost); vertex helpers counted as points | Map persists through saves; counts exclude helpers; larger grab radius for touch |
| Area provenance | Summary and print showed "0.05 ha" whether it was measured, estimated or unknown | "500 m² (0.05 ha) · estimated" in Summary, print and brief; print says an area alone does not set a scale; "unknown%" fixed |
| Build | No lockfile; CI ran 13 named test files | `yarn.lock` committed; CI runs every suite plus backend unit and live API tests |

## What a per-project secret is, and is not

- It works like a private link. **Anyone who has the link or token can open and edit the project.** Share it only with people you trust, and treat a forwarded link as forwarded edit access.
- It is **not a user account**. There is no login, password reset or list of who has access.
- **Recovery:** if a browser is cleared and no private link or export file was kept, the project cannot be opened from the app. The server owner can issue a new token with `backend/scripts/issue_project_token.py`, which writes it to an owner-only file. Issuing a new token makes old links stop working.
- **Revocation:** there is no "remove one person's access"; replacing the token removes everyone's.
- Projects saved before this change have no token and stay locked until the owner issues one with that script.
- This is enough for a small private pilot. It is not enough for paying clients or many collaborators; that needs accounts, per-person access and audit logs (backlog).

## Device storage

The browser keeps: the list of projects and their tokens, a cached copy of each opened project (used only when offline), and unsaved drafts. The Projects page explains this and offers "Remove from device" and "Clear Eden data from this browser". Clearing does not delete saved projects. A cached copy can include photos.

## Evidence (28 Nov)

Environment: production build of this branch; FastAPI on loopback with an in-memory database (sample data only, discarded); Playwright Chromium headless; desktop 1280×900 and Pixel 7 profile at 390×844 with touch. Map runs used a controlled blank style.

- Backend in-process tests: 17 passed (`backend/tests/test_trust.py`), covering authorization, scoped merge, conflicts, invalid section names, size limits, export/import, Mentor authorization, stray-key protection, AI-failure labelling, context privacy, rate limit and CORS.
- Backend live API tests against uvicorn: 13 passed (updated for tokens).
- Frontend Jest: 21 suites, 112 tests passed. Production build passed (only the known MapLibre dynamic-import warning).
- Browser trust journey: 14 of 14 PASS. See [`review-package/trust-2026-11-28/trust-results.json`](review-package/trust-2026-11-28/trust-results.json) and the [conflict banner](review-package/trust-2026-11-28/trust-conflict-banner.png), [offline draft after reload](review-package/trust-2026-11-28/trust-offline-draft.png), [phone map](review-package/trust-2026-11-28/trust-phone-map.png) and [estimated-area PDF](review-package/trust-2026-11-28/trust-summary-estimated.pdf).
- Regression smoke: Eden 500 demo, "Make this mine", 8 project pages and the project list loaded without errors.

## Not tested / limitations

- Real MongoDB behaviour under concurrent writes; tests used an in-memory stand-in (CI runs the live tests against MongoDB 7).
- Hosted AI: no key or model is configured anywhere I can see, so a hosted answer was not produced. Only fallback labelling is tested.
- Physical phone and printer; Firefox and Safari; real basemap tile rendering.
- localStorage quota: very large drafts (many photos) may not fit; the app then shows the failed save but cannot keep the draft.
- Other pages still show their own generic "could not save" messages; the draft banner is the shared recovery path.
