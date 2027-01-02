# 53 · Mobile-ready release candidate: handoff (28 Dec 2026)

This is for Benjy and Sofia, Codex and Emergent. It continues docs/51 and docs/52 and the Notion page "Eden Designer · Water-first orchard and garden planning (28 Dec)".

**Tested commit:** `f758c59` on `claude/pwa-offline`, the top of the stack below.
**Not merged, not tagged, not deployed.** Each step needs Benjy and Sofia's explicit yes (AGENTS.md).

## The stack (draft PRs, each based on the one before)

| PR | Branch | What it adds |
|---|---|---|
| #41 | `claude/clear-studio-mobile` | Finishes Codex's #40: phone toolbar fits 390 px, aerial map panel translated (en/pt/pt-BR), studio heading translated, garden-preview e2e stable |
| #42 | `claude/device-storage` | Projects in IndexedDB (no 5 MB limit), one-time safe migration that keeps the old copy, honest "device full" errors with rollback |
| #43 | `claude/locks` | A scaled base map locks itself; opacity slider; lock/unlock for elements and rows; locks carried by reload and backups |
| #44 | `claude/two-paths` | Front door: **Design my land** and **Create a garden or food forest**, into the same studio and projects |
| #45 | `claude/pwa-offline` | Installable web app (manifest, brand-mark icons), offline shell, two-finger pinch zoom and pan |

Base: `claude/living-design` @ `be53209` (21 Dec bundle, push CI green). The live site is still `beta-release-20261219-1`. The tag `beta-release-20261221-1` was approved but never created: the session proxy refuses tag pushes. It must be made in the GitHub UI under Releases: tag `beta-release-20261221-1`, target `claude/living-design`.

## Release order (each step needs a yes)

1. Merge #41 → #45 into `claude/living-design` in order. Push CI runs every e2e suite, including the new device-storage, locks and pwa ones.
2. Create a release tag `beta-release-2026MMDD-1` on the merged commit in the GitHub UI. `deploy-beta.yml` then publishes to designer.awakeningeden.org.
3. Verify: open the live site and fetch `/manifest.webmanifest` and `/sw.js`. Both exist only in the new version.

## What was tested (local, beta build, Chromium)

| Suite | Result |
|---|---|
| Jest | 377/377 PASS |
| `scripts/build-beta.sh` | PASS |
| beta.js | 34 PASS |
| quick-start.js | 27 PASS |
| water-beds.js | 10 PASS |
| garden-preview.js | 6/6 PASS |
| living-maps.js | exit 0 |
| device-storage.js | 8 PASS, three runs |
| locks.js | 26 PASS, desktop and phone: auto-lock after scale, unlock prompt, opacity leaves the scale at 0.1 m/px, a locked bed doesn't move when dragged, survives reload, **export → import keeps map, scale, lock, opacity and locked bed** |
| pwa.js | 13 PASS: manifest and icons, worker installed, 22 files cached, **offline reload shows the saved work, a bed placed offline saves, both remain after reconnecting**, pinch 100 m → 33 m view without moving anything, landscape 844×390 without sideways scroll |

Synthetic images and projects only. No client maps or photos.

**NOT TESTED**
- real iPhone or Android (install, Safari storage eviction, pinch feel)
- Firefox and WebKit
- "cross-device editing": there is no sync yet (see Priority 2)

## Screenshots (docs/53-screens)

| | |
|---|---|
| Front door, phone EN / PT | `fd-phone-en.webp`, `fd-phone-pt.webp` |
| Front door, desktop | `fd-desktop-en.webp` |
| Locks, phone / desktop | `locks-phone.webp`, `locks-desktop.webp` |
| Saved while offline | `pwa-offline-phone.webp` |
| Landscape phone | `pwa-landscape-phone.webp` |

## Open issues, mobile first

1. **Landscape phone:** the menu and toolbar fill a 390 px-tall screen, so the plan starts about 540 px down. This needs a compact studio header (collapse the nav into one menu button, sticky mini toolbar) on short screens.
2. **Photo notes:** attach a phone photo to a point on the plan, stored in the project, with size limits like base maps. Not built.
3. **Device file sharing:** "Share" with the Web Share API (`navigator.share({ files })`) for the project file and PDF on phones. Small; not built.
4. **In-studio guide:** the quick start still has five steps; make "Design my land" follow the six front-door steps (Context → Map and scale → Water → Sun and wind → Access and layout → Planting).
5. **Group lock:** lock all existing features in one tap (house, roads, boundary).
6. **Real-device pass:** iPhone Safari and Android Chrome, installed and in the browser, EN and PT.

## Priority 2 needs founder decisions before building

- **My Eden accounts and sync.** The public beta is a static site with no server. The FastAPI/MongoDB backend (projects, revisions, 409 conflicts) exists in the server build but is not hosted. Options:
  - (a) host that backend (needs hosting and a database, possibly paid)
  - (b) Cloudflare Workers with D1/KV (free tier) behind a managed sign-in
  Guest mode stays either way.
- **Google Drive backup:** OAuth with the `drive.file` scope, so the app sees only files it creates. It needs a Google Cloud OAuth client, which is free and set up by the founders' Google account. The project file format is ready.
- **Proton:** later, and never by collecting Proton passwords.

## For Emergent: the mobile app

Use **the same project file format** (`eden-designer-project`, v1), **the same device store** (IndexedDB `eden-designer`, store `projects`) and the same studio. The PWA in #45 is the first mobile app. A store app can wrap the same build, for example with Capacitor, rather than being a separate design engine. Sync, when it is chosen, should use the existing revision and 409-conflict model so laptop and phone edits never silently overwrite each other.
