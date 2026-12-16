# 41 — Public beta, the Eden Designer Companion and field guides

## The public beta

A browser-only build anyone can open without an account:

```
REACT_APP_DEMO=1 REACT_APP_BETA=1 PUBLIC_URL=. REACT_APP_BACKEND_URL="" \
REACT_APP_EDEN_VERSION=beta-1 GENERATE_SOURCEMAP=false INLINE_RUNTIME_CHUNK=false \
BUILD_PATH=build-beta npx craco build
```

- `REACT_APP_DEMO=1` uses the in-browser store (`lib/demoBackend.js`, localStorage
  `eden.demo.db.v1`) and a hash router, so it can be served as plain static files.
- `REACT_APP_BETA=1` sets the version mode to `beta`: a green banner says projects stay on
  the device and links to **Help & about → feedback** (`/about#feedback`), which offers email
  (regenerativeeden@gmail.com) and WhatsApp (+351 920 067 347) with the feedback prefilled.
- Nothing is sent to Awakening Eden. The only outside calls are Open-Meteo place search and
  climate (attributed, CC BY 4.0). Open-Meteo's free API is for non-commercial use; a paid
  plan is needed if the Designer becomes part of a paid or ad-supported offer.
- Hosted as a Cloudflare Worker with static assets at `designer.awakeningeden.org`.

## The Eden Designer Companion (renamed from Eden Mentor)

`lib/companion.js` is the browser port of the server's rule-based answers
(`local_mentor_answer`). It is **not AI**: it answers from the project's own structured facts
and the field guides, says so in every reply, and lists what is still missing.
`backend/scripts/export_companion_rules.py` regenerates `i18n/areas/companionRules.js` from
`backend/mentor_i18n.py`, so both stay in step. The browser Companion also knows three guide
intents (`winterGuide`, `rain`, `roads`) that the server does not yet.

## Field guides (`/guides`, `/guides/:id`)

`data/fieldGuides.js` + `i18n/areas/guides.js` (en, pt-PT, pt-BR). Each guide always has four
parts — **Design: where and why · What to do · How to implement · Safety and permissions** —
with an evidence label per part (established evidence, practitioner practice, check locally)
and primary sources.

- **Winter** — living roots and cover, no work on wet soil, planting window, pruning, frost.
- **Heavy rain** — slow, spread, sink; observe flow in the storm; never cross moving water;
  spillways sized and armoured; IPMA warnings.
- **Road dips, rolling dips and soft ramps** — Keller & Sherar (2003) Table 7.1 spacing by grade
  and soil, outlets to vegetated ground, not harvesting runoff from busy roads (Green Roads for
  Water, World Bank 2021), and permissions (APA, câmara municipal).

The Companion opens the matching guide when someone asks about winter, heavy rain or
road water, in words or with a starter button.

## Also in this change

- Peg list download as CSV on the planting day.
- Succession stages in the row side view (year 1, 3, 7, 15, mature), indicative only.
- **Several rows with alleys** on the planting day (`components/RowSet.jsx`, `rowSet()` in
  `rules/rowLayout.js`): 1–12 parallel rows, alley 0.5–30 m; a plan to scale, the width and area of
  the set, the drop between rows on the recorded slope, and plant totals. Alley guidance is labelled
  practitioner practice; the page says real contour rows converge and spread, so the figures are a
  straight-row estimate to check on site. Not saved with the project yet.
- CI: axe accessibility checks, `storage.js`, `pilot-pt.js` and the public beta checks
  (`e2e/beta.js`) run in the browser smoke job.

## Build and deploy

```
scripts/build-beta.sh                                  # frontend/build-beta + _headers
npx wrangler deploy --config wrangler.beta.jsonc       # Worker with static assets, or:
node scripts/make-beta-worker.js && cd beta-worker && npx wrangler deploy
```

The live beta (first deployed 2026-12-16) uses the second route: `make-beta-worker.js` wraps the
build into one Worker that serves the files itself and applies `_headers` (about 2.7 MB
compressed, under the 3 MB Worker limit). It exists because the asset-upload API was not
reachable from the cloud session that deployed it. If the build grows past 3 MB, deploy with
static assets instead (`wrangler.beta.jsonc`).

The domain's Cloudflare visit beacon is blocked by the beta's policy on purpose, so the banner's
promise that nothing is sent to Awakening Eden stays true.

`_headers` carries a strict Content-Security-Policy (scripts only from the site itself, the one
inline template script allowed by its hash), and limits outside connections to Google Fonts,
Open-Meteo and OpenFreeMap tiles. `X-Robots-Tag: noindex` keeps the beta out of search results;
it is shared by link from the website. `e2e/serve-static.js` applies the same headers locally and
in CI, and `e2e/beta.js` fails if anything is blocked by the policy.
