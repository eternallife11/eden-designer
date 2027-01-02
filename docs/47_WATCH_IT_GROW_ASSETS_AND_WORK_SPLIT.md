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
| Forest story paintings 1–7 (planting day → forest 10–15 years, with roots and soil life), row with roots, root and mycelium close-up, little-animals sheet | MacBook: `Ai Studio/04 Awakening Eden/graphics-library/forest-story-2026-12-16/`; web copies (WebP 1600 px, 140–400 KB) in `Ai Studio/04 Awakening Eden/EDEN-DESIGNER/assets/learn-how-nature-grows/` | draft, AI paintings ("Vision · illustrative") | Learn how nature grows, Roots and Soil lenses, once approved |
| "Watch a food forest grow" film draft 9 (MASTER + WEB) and 1-minute Short, with film recipe code | MacBook: `Ai Studio/01 In Progress/2026-12-16 watch-a-food-forest-grow/` | draft, voices to re-record | Learn how nature grows (video), once approved |
| 46 guide paintings (succession, syntropic layers, soil food web, biomass trench, rain, etc.) | Sofia's MacBook: `Desktop/Ai Studio/04 Awakening Eden/GUIDE-ART-LIBRARY_2026-12-15/` with INDEX.csv | exists; paid-guide boards stay private | public boards and free-guide chapters only |
| Root systems and soil food-web animation as separate files | not found | missing | animate the root and mycelium paintings with the film recipe, or SVG, once approved |

Checked on the MacBook on 17 Dec. The full inventory lives in `Ai Studio/04 Awakening Eden/EDEN-DESIGNER/INVENTORY.md`, next to private project folders (not in this repo). Paid-guide paintings and client files must not go into this public repository.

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
