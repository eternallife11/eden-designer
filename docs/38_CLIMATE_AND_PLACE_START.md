# 38 · Start from place: climate, zone and location (spec, December 2026)

Status: **specification + data layer built; screens not built yet.** Branch `claude/affectionate-rubin-ehhiai`.

## What Benjy asked for

When someone opens Eden Designer, the first thing they do is say **where their land is and what climate it has**.
People who want tips and guidance type exactly where they live. The designer then fills in everything it can:
climate, rain, dry months, sowing calendar, seed mixes, plant filters, water strategy.

## What already exists (checked 15 Dec 2026 on `claude/living-design`)

| Piece | Where | State |
|---|---|---|
| Climate questions (broad Mediterranean profile, coldest/hottest temperature, frost pattern, rainfall, dry months, wind) | `frontend/src/pages/Intake.jsx` (climate step) | Built, typed by hand, Mediterranean-only options |
| Row pilot place step: country (Portugal/other), region (free text), climate type (Mediterranean/other), hemisphere, frost, heat, establishment water | `frontend/src/rules/contourRow.js` | Built, typed by hand |
| Plant climate bands `COLD_MED`, `COOL_MED`, `MILD_MED`, `WARM_MED` | `frontend/src/data/plantPacks/*` | Built, Mediterranean only |
| Legal registry for Portugal | `frontend/src/data/legalRegistry.pt.js` | Built |
| Location → climate lookup | — | **Missing** |
| Climates outside the Mediterranean | — | **Missing** (now added as data: `climateProfiles.js`) |

## New data layer (this branch)

- `frontend/src/data/climateProfiles.js`
  - `classifyKoppen(t[12], p[12], hemisphere)`: Köppen–Geiger code from monthly normals (Peel 2007 / Beck 2018–2023 rules).
  - `CLIMATE_FAMILIES`: mediterranean, semi-arid (winter rain / summer rain), oceanic, humid subtropical, continental, tropical, polar. Each has the growing season, cover-crop season, water strategy, cautions and default seed mixes.
  - `summariseClimate()`: returns values for the existing intake fields (`rainfall_mm`, `dry_season_months`, `climate_profile`) plus Köppen code and family.
  - Tests for Lisbon (Csa), Porto (Csb), London (Cfb), Almería (B), Moscow (Dfb), Singapore (Af) and the southern hemisphere.
- `frontend/src/data/seedMixes.js`: eight purpose/soil mixes, soil amendments, field checks and `recommendSeedMixes()`. The mixes already appear on the Foundations page through `BIOMASS_MIXES`.

## The start screen to build next

1. **"Where is your land?"** Three doors:
   - **Type the place** (village, parish, town, or paste coordinates / drop a pin on the existing map).
   - **Choose the climate myself**: pick a climate family, then the zone (for the Mediterranean: cold inland / cool / mild / warm coast).
   - **Skip for now**: general guidance only, clearly labelled.
2. **Look it up** (only with the person's go-ahead, see Privacy):
   - Geocode the typed place → latitude, longitude, elevation, country.
   - Fetch 30-year monthly normals for that point (temperature, precipitation).
   - `summariseClimate()` → show: "Your land looks like **Csa · Mediterranean, hot dry summer**: about 700 mm of rain, 4 dry months, coldest month about 9 °C. Is this right?"
3. **Confirm or correct**. Then ask the questions normals cannot answer: the coldest night you have seen (frost), wind, slope and aspect, water on site.
4. **Prefill**: `intake.climate`, `contourRow.answers.place` (country, region, climate type, hemisphere), and the plant climate band.
5. **Guide**: choose seed mixes with `recommendSeedMixes({ climateFamily, ph, texture, compaction, purpose })`, set the sowing calendar from `CLIMATE_FAMILIES[family]`, filter plants by band and frost.
6. **Outside the Mediterranean**: say so honestly. "Our plant library is written for Mediterranean land. For your climate we can give principles, water strategy and seed-mix types, not a plant list yet."

## Data sources for the lookup (to confirm before building)

| Need | Candidate | Terms to check |
|---|---|---|
| Place name → coordinates | Open-Meteo Geocoding API (no key) | Free for non-commercial use; commercial use needs their paid plan |
| Monthly normals | Open-Meteo Climate API or 30-year averages from its ERA5 archive (from 1940) | Same as above |
| Köppen map check | Beck et al. 2023, 1-km Köppen–Geiger maps, gloh2o.org/koppen | Cite the paper; check licence before bundling a raster |
| Portugal normals and frost | IPMA climate normals | Official; check reuse terms |

**Decision needed from Benjy:** Eden Designer may become a paid product. If so, either take Open-Meteo's commercial plan or
ship a small offline table (Köppen class and monthly normals per Portuguese municipality, from IPMA or Beck et al.) so no
third-party call is needed for Portugal.

## Privacy

- Typing a place and pressing "look up" sends that text to the geocoding service. Say so on the screen, in one line.
- Round coordinates to 0.1° (about 10 km) before asking for climate normals. Store exact coordinates only on the device.
- Never put the exact location into a share link or the test URL. Client land stays off the public test link (see 36).

## Network in the test build

The browser-only test build (Claude artifact) may not be allowed to call outside hosts. Build the manual "choose the climate
myself" door first so the start works offline; add the lookup where the network allows it.

## Acceptance checks

- Typing "Lousã, Portugal" proposes Csa or Csb (Mediterranean), prefills rainfall and dry months, and lists the winter mix first.
- Choosing "continental" hides Mediterranean sowing dates and shows the honest out-of-scope message.
- Skipping still lets the person design, with every climate-dependent tip marked "depends on your climate".
- Nothing is sent anywhere until the person presses "look up".

## Built (15 Dec 2026)

- Route `/place` (`frontend/src/pages/PlaceStart.jsx`), Portuguese and English (`i18n/areas/place.js`).
- After the first-visit welcome, the designer opens `/place` unless a place is already kept on this device. The landing
  page has a "Where is your land?" card that shows the kept place and lets the person change it.
- Doors: type the place (Open-Meteo geocoding, or "lat, lon" typed directly), choose the climate yourself (family,
  Mediterranean zone, hemisphere), or skip.
- Lookup: 2006–2020 daily ERA5 values from Open-Meteo's archive at the point rounded to 0.1°, reduced to monthly
  normals (`lib/climateLookup.js`) and classified (`data/climateProfiles.js`). Errors (daily limit, network, bad data)
  are explained and point to the manual door.
- Frost is asked, never guessed. The page shows climate family guidance, the family's starting seed mixes, and seed
  suppliers nearest first (`data/seedSuppliers.js`).
- The place is stored per device (`lib/place.js`, key `eden.place.v1`). New empty projects (landing, welcome and this
  page) get it pre-filled into empty Intake climate answers and Contour Row place answers. Samples and demos are
  untouched; a site minimum temperature is never invented. Madeira and the Azores are not treated as mainland Portugal.
- Tests: `lib/climateLookup.test.js`, `lib/place.test.js`, `data/seedSuppliers.test.js`; browser check with mocked
  Open-Meteo in English and Portuguese (Portugal). `e2e/onboarding-journey.js` now expects the place step.
- Still open: Open-Meteo's free tier is for non-commercial use. A paid plan or an offline Portugal table is needed
  before any paid release.
