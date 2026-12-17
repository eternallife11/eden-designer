# 47 · Watch It Grow: asset inventory and who builds what · 17 December 2026

Continues docs/46 (Living Maps & Terrain). Inventory first, so nothing is drawn twice.

**Coordination:** Claude, Codex and Benjy & Sofia coordinate in issue #27 (Team board). Read it before starting; comment when you start, at each checkpoint and when you stop.

## Asset inventory

| Asset | Where | Status | Reuse |
|---|---|---|---|
| Growth engine: 8 stages (now, 3 m, 6 m, 1 y, 3 y, 5 y, 10 y, mature), curves by lifecycle, chop-and-drop, support removal | `frontend/src/design/growth.js` | live | Watch YOUR Eden grow (now has play/pause) |
| Section View (side section of a row, layers, Abundant Edge cross-section) | `components/studio/SectionView.jsx`, `design/edges.js` | live | Growth, Light and Roots lenses |
| Strata / Layers view | `components/studio/StrataView.jsx` | live | Light lens |
| Soil View (mulch, compost, biomass, paths, fences) | `components/studio/SoilView.jsx`, `design/biomass.js`, `design/access.js` | live | Soil lens |
| Seasons view (per-row calendars) | `components/studio/SeasonsView.jsx` | live | Seasons lens |
| Botanical symbols: tree, shrub, herb, climber, groundcover, pond, contour, path, building, compost, tank | `components/Botanical.jsx`, `BotanicalPlantThumb.jsx` | live | 2D plant archetypes |
| Edge drawings (Abundant Edge both sides, hügel, logs on top, mulch, growth storyboard) | `frontend/public/knowledge/*.svg`, `knowledge/garden/images/` | live | Learn how nature grows, Soil lens |
| Painted art: Mediterranean food forest layers, Fiona's Oasis concept | `frontend/public/art/` | live | Learn how nature grows |
| Knowledge: tips, edges, soil checks, draft fruit row, biomass rule, library | `frontend/src/knowledge/`, `knowledge/garden/` | live (draft content) | every lens |
| "Watch the row grow" animation, draft 8 (3:28, 16:9 and 9:16, voice version) | Sofia's MacBook, Ai Studio (not in GitHub or Drive) | exists, not in the app | Learn how nature grows (video), once approved |
| 46 guide paintings (succession, syntropic layers, soil food web, biomass trench, rain, etc.) | Sofia's MacBook: `Desktop/Ai Studio/04 Awakening Eden/GUIDE-ART-LIBRARY_2026-12-15/` with INDEX.csv | exists; paid-guide boards stay private | public boards and free-guide chapters only |
| Root systems and soil food-web animation as separate files | not found | missing | build from the paintings or SVG, once approved |

Not reachable from this session: the MacBook folders (no device connection). The paths above come from the project notes of 15 and 16 December. Paid-guide paintings must not go into this public repository.

## Who builds what

**Codex** (long, well-specified code work in the repo):
- Milestone A: finish PR #25 (aerial imagery, provider registry).
- Milestone B: layer stack, PDF/GeoTIFF import, control-point alignment, schema migration and shared coordinates.
- Milestone F: DTM import, contours, hillshade, slope, aspect.

**Claude** (verification, research, design quality, teaching views):
- Checking official sources, licences and services (done for DGT ortos 2025 on 17 Dec).
- Watch It Grow: play/pause (this PR), then Living Lens views (Light, Roots, Soil, Water) built on Section, Strata and Soil views.
- Plant archetypes in the Awakening Eden painted botanical style; the small 3D row prototype.
- Reviewing Codex pull requests in a browser before Benjy and Sofia test.

## This checkpoint

- Design Studio timeline: "▶ Watch it grow" plays through the 8 stages of the user's own design (plan, section and layers follow), pauses on any stage button, stops at mature, slower with reduced motion. English, German, Spanish labels.
- Tests: 43 suites, 306 tests pass. Browser: desktop plays now → mature with no errors.
- Unverified: on phones the timeline only shows in the expanded studio (existing layout rule); not clicked there.
