# Palette, matrix and land-entry checkpoint · 10 November 2026

Branch `codex/print-library-integration` continues from `49914f1866b941849f0f8ef4c781b36e04375335`, stacked PR #7 on studio PR #6. Fetch on 10 November found no newer source branch commits and both PRs remained draft and open. Existing print work was retained.

Palette adds combinable search, system, function, light-stratum and succession filters, result count, active labels, clear and empty state. Collections are collapsible on phone; the sticky navigation no longer consumes the phone viewport while scrolling. Matching uses existing canonical records, `SYNTROPIC` and `COMMUNITY_GARDEN` collections, and actual species in existing food-forest starter patterns. Missing tags mean unknown, not unsuitable. Fruit/nut uses the recorded category; N-fixation uses its explicit function tag, not generic fertility. Optional `commonNames.ptPT` and `aliases.ptPT` are searchable if future reviewed data provides them. No translations were invented. Simple picks retain their existing site-context filtering; full library exposes candidates outside those filters.

The syntropic matrix displays its existing spacing basis, count calculation and available management notes, and explains that managed light strata differ from physical layers. Existing model and calculations are unchanged; setbacks, gates and existing trees remain disclosed limitations.

Locate & bound now offers Map and Photo Planner links after a successful save, and optional measured / estimated / unknown provenance for manual area. Existing maps and photo tools are reused. Area provenance is project data, not a survey verification. Existing intake supports area, not general width/depth for every project; only the 500 m² demo has the existing editable rectangular dimensions. These are optional paths; an uncalibrated photo cannot provide reliable dimensions.

## Checks

- `CI=true corepack yarn test --watchAll=false --runInBand`: 16 suites, 96 tests passed. Added combined-filter, unknown-tag, N-fixation and food-forest pattern tests.
- Production `REACT_APP_BACKEND_URL=http://localhost:8001 corepack yarn build`: passed with the existing webpack dynamic-dependency warning.
- Backend `REACT_APP_BACKEND_URL=http://localhost:8001 pytest backend/tests -q`: 13 passed; local Mentor fallback only.
- Local production build, FastAPI and MongoDB, Chromium 1440 × 1000 and emulated 390 × 844: both demos opened, labels edited and saved, duplicate/delete and reload, and printed PDFs generated. 500 m² resize to 60 × 20 persisted. Both original stored integrated demo projects were copied from the local test database, reopened and printed in the current app.
- Palette on each demo/viewport: botanical search + stratum + succession returned one result, incompatible function returned empty state, clear reset, food-forest pattern filter returned fig. Syntropic row length 25 m saved and reloaded on both viewport sizes. Scenario save/reload and advanced routes were smoke checked. Manual estimated area saved before opening both Map and Photo Planner at both viewport sizes.
- Local screenshots: `/workspace/palette-eden500-phone.png`, `/workspace/palette-eden500-desktop.png`, `/workspace/matrix-phone.png`, `/workspace/matrix-desktop.png`, `/workspace/land-entry-phone.png`, `/workspace/land-entry-desktop.png`; PDF samples `/workspace/print-eden500-phone.pdf` and `/workspace/print-portugal-phone.pdf`.

## Remaining

No public preview URL or shared-desktop controls were exposed in this session: environment `ccarenv_b64_Y2NhcmVudl9lYTk1YzhkOTc3ZDQ4MTkxYjZmOGZkMzRiYWJkODc0ZA` reports remote desktop enabled with state unknown, but no desktop JavaScript or open-in-Codex tool was available. Screenshots are local artifacts, not a live preview. Physical-phone use, map basemap availability/drawing, photo upload/calibration and print-dialog review remain unverified. The matrix is horizontally scrollable on phones; a card view could improve it. A general measured boundary/dimensions schema and return-to-intake step restoration require a separate scoped decision. Do not infer survey, contour or earthworks from a photo or slope guess. Continue with physical visual review, then source verification and further mobile refinements; retain backlog and avoid deployment or merge.
