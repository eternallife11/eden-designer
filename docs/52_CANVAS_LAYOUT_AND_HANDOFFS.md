# 52 · A big, calm canvas, plus the handoffs for Codex and Claude Code

19 December 2026 · Benjy: *"people can have a lot of space to see everything, and the buttons are all expandable and not in the way, but also easy to see and find the main important functions."*

## What the best tools do (checked 19 Dec 2026)

- **Figma (UI3, 2024):** moved its toolbar to the bottom to free vertical space. Panels are resizable and collapsible, and **Minimize UI** (Shift + \\) folds the side panels away while the toolbar stays. Many laptop users asked for **docked** panels instead of floating ones, because floating panels cover the work; Figma brought docked panels back.
- **Vectorworks Landmark** (top-ranked professional landscape software): its users value seeing the **2D plan and 3D together** without switching programs.
- **QGIS:** permaculture designers use it for contour mapping, sector analysis and watershed modelling. It has one **Layers** list where every map can be switched on or off and reordered.
- **Concepts / Procreate (sketching):** a single slim tool strip, everything else in pop-outs; the drawing fills the screen.

## The Eden Designer canvas (target)

```
┌──────────────────────────────────────────────────────────────┐
│ ☰  Adam & Sandra · Saved        ⬆ Import   ? Start   Share ▸ │  ← one slim bar
├───────────┬──────────────────────────────────────┬───────────┤
│ Plan ▾    │                                      │  ▸ panel  │
│ (views)   │            THE CANVAS                │ selected  │
│           │      (fills the rest of the screen)  │ item,     │
│ Layers ▾  │                                      │ quick     │
│ map·aerial│                                      │ start,    │
│ contours  │                                      │ tips      │
│ fire·sun  │                                      │ (docked,  │
│           │   ── Now · 1 yr · 3 yr · 10 yr ──    │ collapse) │
│           │  [Select][Row][Sketch][+ Add][↶][↷]  │           │
└───────────┴──────────────────────────────────────┴───────────┘
```

1. **One slim top bar:** menu, project name and save status, ⬆ Import, ? Start, Share & print. The 18-item top navigation moves into ☰.
2. **The canvas fills the rest** of the screen: about 85% of a laptop screen, and the full screen on a phone.
3. **One tool dock at the bottom** (thumb reach on phones): Select · Tree row · ✏️ Sketch · ➕ Add (beds, paths, fences, water, zones, garden layouts, measured rows) · Undo · Redo. Big icons with short labels.
4. **Views** (Plan, Side section, Layers, Seasons, Plant list, Soil, Compare) in **one dropdown** at the top left of the canvas.
5. **Layers** pop-out, as in QGIS: base map / aerial / contours / fire zones / sun & wind sectors / plants / labels, each with on/off and a fade slider.
6. **Watch it grow** as a thin time slider just above the dock.
7. **Right panel, docked and collapsible:** the selected element's details and tips, and the quick start. On a phone it becomes a bottom sheet that slides up.
8. **⛶ Focus (Minimize UI):** one button and the shortcut Shift + \\ fold everything except the dock and the canvas.
9. Later: a **2D + side/3D split view** (Vectorworks-style), building on the side section and the 3D row prototype.

Done when, on a 13-inch laptop and a phone: the canvas takes at least 80% of the screen height, every main function is one tap from the dock or the top bar, no panel covers the canvas unless it was opened, and all existing tests still pass.

## QGIS integration for permaculture designers (Benjy, 19 Dec: "contour mapping, sector analysis, watershed model, everything… easily copy layers")

QGIS is free and open, and it is what serious permaculture designers already use for contours, sectors and watersheds. Eden Designer should **speak QGIS fluently** rather than copy it:

| Need | In Eden Designer | Two-way with QGIS |
|---|---|---|
| **Copy a layer** | Each layer in the Layers pop-out gets **📋 Copy for QGIS**: GeoJSON in the clipboard, in real coordinates | In QGIS: *Edit → Paste Features as → Temporary Scratch Layer*. The reverse works too: select features in QGIS, copy, and **📋 Paste from QGIS** in Eden Designer |
| **Contour mapping** | Contours from the DGT LiDAR 2 m model at 0.5, 1 or 2 m (docs/51 §2.1) | Export the contours and the clipped terrain (GeoTIFF). Import contours made in QGIS (*Raster → Extraction → Contour*) |
| **Sector analysis** | Sun, wind and fire sectors are already in the studio (#30, fire layer) | Export the sectors as polygons with their names and angles |
| **Watershed model** | Flow lines and catchments from the same terrain (docs/51 §2.2), labelled derived | Export the terrain for QGIS's GRASS tool *r.watershed*, and import its streams and basins back as reference layers |
| **Whole project** | **Open in QGIS** button: a GeoPackage (one file with every layer: boundary, zones, rows, plants, paths, fences, water, contours, sectors) plus a `.qgs` project with the DGT aerial already added and Eden's colours as layer styles | Import a GeoPackage, GeoJSON, KML or KMZ (boundaries, surveys, existing features) |
| **Coordinates** | Everything stored in ETRS89 / PT-TM06 (EPSG:3763), shown in WGS84 when needed | The same in QGIS, so layers line up with no reprojection fuss |

Clipboard note: QGIS pastes GeoJSON from the clipboard and copies features as GeoJSON (set *Settings → Options → Data Sources → Copy features as: GeoJSON*), but it handles mixed geometry types badly, so copy **one geometry type per layer** (lines, polygons or points).

Rules: open formats only (GeoPackage, GeoJSON, GeoTIFF, KML). No paid plugins. Derived terrain is never labelled as a survey. A QGIS plugin is optional and later: the files above make one unnecessary for most people.

---

## Paste-ready message for **Codex**

You are working in eternallife11/eden-designer (public). Read AGENTS.md, docs/51_MAPS_TERRAIN_ALIGNMENT_QGIS_PLAN.md and team board issue #27 first. Work on new branches with draft PRs; never merge or deploy; never commit client files.

Your lane, in order:
1. **#25 Living Maps: finish and validate.** *Get the aerial image of my land* (search a place or draw a box) → the DGT 2025 orthophoto becomes a base map with real coordinates, automatic scale and north. Turn on the *Official aerial image* scale choice ("Best") that #37 shows as "coming" (`sc.m.aerial`, `SCALE_METHODS` in `components/studio/ScaleMethods.jsx`). DGT credit on screen and in exports. Done when a new user in Portugal reaches their aerial image on the canvas with a measured scale in under 60 s on a phone.
2. **Contours from the DGT LiDAR MDT 2 m** for the site box (CDD portal; if CORS blocks it, offer *import a GeoTIFF*). Contours computed in the browser at 0.5, 1 or 2 m, labelled "derived from DGT LiDAR, not a survey". Then slope shading and main flow lines.
3. **QGIS integration** (see the QGIS table above): 📋 Copy for QGIS / Paste from QGIS per layer (GeoJSON in the clipboard, EPSG:3763), **Open in QGIS** (one GeoPackage with every layer plus a `.qgs` project with the DGT aerial and Eden's layer styles), import GeoPackage / GeoJSON / KML / KMZ, export contours, sectors and the clipped terrain (GeoTIFF), and import QGIS results (contours, r.watershed streams and basins) as reference layers.
4. **Watershed:** flow lines and catchments from the LiDAR model, labelled derived.
Free and open data only. Test each step (Jest + e2e), CI green, then post a checkpoint on #27 and stop.

## Paste-ready message for **Claude Code**

You are working in eternallife11/eden-designer (public). Read AGENTS.md, docs/50, docs/51 and this docs/52, and team board issue #27. Base branch `claude/living-design`. Draft PRs only; no merge or deploy without Benjy and Sofia's yes; never commit client files.

Your lane, in order:
1. **The big, calm canvas** in docs/52 (slim top bar, bottom tool dock, Views dropdown, Layers pop-out, time slider, docked collapsible right panel / phone bottom sheet, ⛶ Focus with Shift + \\). Reuse the existing studio components and test ids, so the e2e checks keep working. Measure the canvas height on a phone and a 13-inch laptop before and after.
2. **Align two maps** (docs/51 §1.3): tap the same 2 points on the plan and the aerial for a similarity transform; with 3+ points, an affine fit and the leftover error in metres. Fade slider, lock, undo. Elements already drawn on the plan move with it.
3. **Trace a contour** from a tapped point once Codex's contours land, with keylines that snap to them (docs/51 §2.3).
4. **Drawing precision:** snap to grid and points, hold to straighten, live length and angle, drag a line's end to extend it.
5. **Tips on every element**, with the Abundant Edge and Hügel layer drawings (approved paintings, "Vision · illustrative").
Test everything locally and in CI, post a checkpoint on #27, then stop.
