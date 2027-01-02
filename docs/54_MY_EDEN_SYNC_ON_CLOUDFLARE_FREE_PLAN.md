# 54 · My Eden accounts and sync on Cloudflare's free plan (exploration, 28 Dec 2026)

**Founders' direction (28 Dec):** explore Cloudflare's free tier first. Pay for no new hosting, and don't replace working code without need. Google Drive backup comes after reliable saving and sync.

Status: **exploration and plan.** Nothing is deployed and nothing is created on the Cloudflare account.

## What we already have, and keep

- **The project and revision API.** The FastAPI/MongoDB server (`backend/server.py`) and the browser-only beta (`frontend/src/lib/demoBackend.js`) speak the same small API:
  - `POST /projects`
  - `GET /projects/{id}`
  - `PUT /projects/{id}`
  - `PATCH /projects/{id}/state` (section-level save with `base_revision`; 409 only when another device changed *the same* section)
  - `DELETE`, export and import
- **Conflict handling in the studio.** `frontend/src/lib/api.js` already handles 409s: it keeps a draft and shows the conflict banner with "keep mine / keep theirs".
- **Offline-first device store.** Since #42, every project is saved first to the device (IndexedDB), whether or not anyone signs in.

**So sync adds a server that speaks the same API, plus a sign-in. The studio, the save logic and guest mode stay as they are.**

## What Cloudflare's free plan allows (checked against the Cloudflare docs, 28 Dec 2026)

| Product | Free plan | Fit |
|---|---|---|
| Workers | 100,000 requests a day | ✅ The designer already runs as a Worker (`wrangler.beta.jsonc`); it can answer `/api/*` from the same origin. No CORS and no CSP change (`connect-src 'self'`). |
| D1 (SQLite) | 5 GB total, 100,000 row writes and 5 million row reads a day; **2 MB per row**; 10 databases | ✅ Projects, sections, revision history, users and sessions |
| KV | 1,000 writes a day | ❌ Too few for autosave |
| R2 | 10 GB free, but **needs a paid subscription with a payment method on file** | ❌ Not without approval: the founders asked for nothing paid |
| Durable Objects (SQLite) | 8 MB rows | Later, only if live co-editing is ever wanted |

Since 1 Sep 2026, D1 refuses queries for the rest of the day once a free daily limit is reached. Saved data is not affected. Because the device store stays primary, the effect is "sync waits until midnight UTC", never "work is lost".

## Design

### Storage (one D1 database, `eden_designer`)

- `users(id, google_sub, email, name, created_at)`
- `sessions(token_hash, user_id, expires_at)`: random token in an `HttpOnly; Secure; SameSite=Lax` cookie; only its hash is stored.
- `projects(id, owner_id, name, revision, name_revision, updated_at, deleted_at)`
- `sections(project_id, key, rev, json)`: one row per state section (`design`, `notes`, …), the same sections the PATCH API already uses. A section over 1.9 MB is split into `section_chunks`.
- `blobs(hash, chunk, data)`: base-map images and photos, stored **once by SHA-256** in chunks under 1.9 MB. Sections refer to `blob:<hash>`. A design edit therefore never rewrites a map, and the same map in A/B/C scenarios is stored once.
- `section_history(project_id, key, rev, json, saved_at)`: the last 30 versions of each section (maps are not copied, only referenced). This gives **version history** and a "restore this version" button.

### Sizing on the free plan

- **Storage:** a typical project with one 5 MB map and its history takes about 6 MB, so 5 GB holds roughly 800 such projects.
- **Writes:** while signed in, sync batches device saves at most every 15 s, plus on leaving the page and on reconnecting. One sync writes about 2–4 rows (changed sections, history, project row).
  - An intense hour of designing is about 1,000 rows.
  - 100,000 writes a day is enough for about 50–100 active designers a day.
  - Above that, sync waits until the next day. If usage ever outgrows this, Workers Paid is $5/month, which would need founders' approval first.

### Sign-in ("My Eden")

- **Sign in with Google.** The Worker checks Google's ID token against Google's public keys. It is free, stores no passwords, and the same Google OAuth client later serves **Drive backup** (`drive.file` scope).
- **Passkeys (WebAuthn)** next: free, no third party, works on Mac and Android.
- **Not now:**
  - Email magic links need an email-sending service, and Cloudflare's free email routing cannot send to arbitrary addresses.
  - Apple sign-in needs a paid Apple developer account.
  - Proton has no public sign-in for third-party apps; we will never ask for Proton passwords.

### Sync, offline and conflicts

1. **Guest mode** is unchanged: projects stay on the device, as today.
2. **After sign-in:** "Keep these projects in My Eden?" The person chooses projects from the device list, and they are uploaded with their existing ids.
3. **Each device keeps a queue** of pending section changes in IndexedDB, saved offline exactly as now. When online, it sends `PATCH /state` with `base_revision`.
4. **409 (same section changed on another device):** the existing conflict banner appears. New third option: "Save mine as a copy", so nothing is ever silently overwritten.
5. **Pull** on opening a project, when the tab becomes visible and when coming back online. Sections changed elsewhere are merged in, because they don't overlap.
6. **Status line** in the studio: "Saved on this device · Synced 2 min ago", or "Waiting to sync (offline)".

### Security

- Every API call checks that the signed-in user owns the project.
- No access tokens appear in URLs.
- The CSP keeps `script-src 'self'`; Google's sign-in script would need one `script-src`/`frame-src` entry for `accounts.google.com`.
- Same limits as today: 13 MB per import and 5 base maps per project. Per-user rate limits use the free rate-limiting binding.
- No analytics and no client data in logs.

## Build order (small checkpoints, each tested before the next)

1. **API Worker + D1, signed-out test mode:** the same routes as `demoBackend.js`, on the same origin. Run the existing Jest contract tests and the e2e suites against `wrangler dev --local` (free; no account needed).
2. **Sign in with Google**, the My Eden page and "keep these projects in My Eden".
3. **Device sync queue**, pull and merge, status line, and an e2e test with two browser profiles (laptop and phone), including offline edits and a same-section conflict.
4. **Version history** with restore.
5. Then **Google Drive backup** (`drive.file`) and **phone file sharing** (Web Share).

## What the founders will need to do (later, when the build is ready)

- **Google OAuth client:** create one in Google Cloud Console (free) under your own Google account, with authorised origin `https://designer.awakeningeden.org`, and share only the *client ID* (it is not secret).
- **Cloudflare:** approve creating one free D1 database and adding `/api/*` to the existing `eden-designer-beta` Worker. It stays on the free Workers plan, with no payment method needed.
