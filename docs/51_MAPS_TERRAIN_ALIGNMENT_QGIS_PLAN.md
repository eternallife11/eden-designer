# 51 · Maps, terrain, alignment and QGIS: the plan for Codex and Claude

19 December 2026 · Benjy: *"That is very important now for the process of designing. And then I will design Adam and Sandra's land."*
Goal: a designer can bring in the land with real measurements, align any plan to it, see the terrain, read the water, design, and take the result to QGIS and back.

## Where we are (verified 17–19 Dec)

| Source | Free? | Status in Eden Designer |
|---|---|---|
| **DGT 2025 orthophotos** (aerial images, 0.25 m, real coordinates). WMS `geo.dgterritorio.gov.pt/wms/ortos2025`, CC BY 4.0, credit "Fonte: Direção-Geral do Território (DGT)" | Yes | Built by Codex in **draft PR #25**. Not merged, not live. CORS works in Chromium. |
| **DGT LiDAR terrain model (MDT)**, 2 m and 0.5 m bare earth, from the 2024 national LiDAR survey. Downloaded from the DGT CDD portal | Yes | Not built |
| **DGT 1:50 000 altimetry** (contour lines, spot heights) as WMS | Yes | Not built. Coarse, for orientation only |
| Architect or topographic plans, drone images, Google Earth/Maps screenshots, hand drawings | (user's own) | **Import + two-point scale built** (PR #37) |
| Layer alignment (plan onto aerial) | n/a | Not built |
| QGIS exchange | n/a | GeoJSON export is in #25 (draft). No import yet |

## Phase 1 · Ready to design real land (this week)

| # | Who | What | Done when |
|---|---|---|---|
| 1.1 | Benjy | Yes to merge **#35/#36** (security) and **#37** (simple start, scale choices) | merged |
| 1.2 | **Codex** | Finish and validate **#25**: *Get the aerial image of my land* (search a place or draw a box) → the DGT orthophoto becomes a base map **with real coordinates, automatic scale and north**. Turn on the *Official aerial image* scale choice ("Best"). Credit line on screen and in exports. | A new user in Portugal reaches their land's aerial image on the canvas with a measured scale in under 60 s, on a phone |
| 1.3 | **Claude** | **Align two maps**: open the plan and the aerial side by side and tap the same 2 things on each (house corners, a well, a gate post). The plan turns, scales and moves onto the aerial (similarity transform). With 3+ points: affine, plus the leftover error in metres ("points match within 0.6 m"). Opacity slider, lock, undo. The aligned plan takes the aerial's scale and north. | Architect plan over the aerial, error shown, survives reload and export; anything already drawn on the plan moves with it |
| 1.4 | **Claude** | Quick start step 1 gets a third choice, *Get an aerial image of my land* (after 1.2). Step 2 offers *Align a plan* when two images exist. | — |

## Phase 2 · Terrain and water (next)

| # | Who | What | Done when |
|---|---|---|---|
| 2.1 | **Codex** | **Contours from the LiDAR MDT 2 m**: fetch the tiles for the site box from the DGT CDD portal. If the browser cannot fetch them (CORS), offer *download the tile and import the GeoTIFF* instead. Compute contour lines in the browser (geotiff.js + marching squares) at a chosen interval (0.5, 1 or 2 m). Labelled **"derived from DGT LiDAR, not a survey"**. | Contours appear under the design on a real site; interval can be changed |
| 2.2 | **Codex** | **Slope and flow**: slope shading and the main water-flow lines from the same MDT. Labelled as derived. | — |
| 2.3 | **Claude** | **Trace a contour**: tap a point and the contour line follows that level. Keylines start from a marked keypoint. Contour lines and keylines snap to the derived contours, and stay observations to check on the land with an A-frame or water level. | — |
| 2.4 | Either | Coarse 1:50 000 contours (WMS) as a quick, always-available layer, labelled "orientation only". | — |

## Phase 3 · QGIS and precision

| # | Who | What |
|---|---|---|
| 3.1 | **Codex** | **To QGIS**: export the design as GeoJSON in ETRS89/PT-TM06 (EPSG:3763) and WGS84, plus the base map as a georeferenced PNG with a world file. Optionally a ready QGIS project (`.qgs`) with the DGT aerial and the design layers already added. |
| 3.2 | **Codex** | **From QGIS / Google Earth**: import GeoJSON, KML or KMZ (property boundary, existing paths, survey points) as reference layers. |
| 3.3 | **Claude** | Drawing precision: snap to grid and points, hold to straighten while drawing, live length and angle, drag a line's end to extend it. |
| 3.4 | **Claude** | Fewer things before the canvas (More views, ➕ Add, 4 steps), a shorter top menu, tips on every element with the Abundant Edge and Hügel drawings. |

QGIS stays the professional tool for surveys and analysis. Eden Designer stays simple, and the two meet through these open files, with no plugin needed.

## Rules for all of this

- Free and open data only. No paid map APIs or keys. Credit DGT on screen and in exports.
- Derived terrain is never shown as a survey. No earthwork depths or levels are prescribed.
- **Client files (Adam and Sandra's plans and photos) never go into this public repository.** They stay on Benjy's laptop in `EDEN-DESIGNER/projects/adam-sandra/`, and are imported into the browser only.
- Every feature: phone first, tested (Jest and e2e), CI green, draft PR, no merge or deploy without Benjy and Sofia's yes.

## Designing Adam and Sandra's land today (before Phase 1 lands)

1. Open Eden Designer → **Import my land** → the architect's or topographic plan.
2. **Set the scale** → *Architect's or topographic plan* → tap both ends of the scale bar or the longest dimension.
3. Water first → mark the contour lines and keylines you know from the land; then tree rows, beds, paths and fences.
4. When #25 and *Align two maps* land, add the aerial image and align the plan onto it. The design drawn on the plan moves with it and gets real coordinates (a requirement of 1.3).
