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

---

## Paste-ready message for **Codex**

You are working in eternallife11/eden-designer (public). Read AGENTS.md, docs/51_MAPS_TERRAIN_ALIGNMENT_QGIS_PLAN.md and team board issue #27 first. Work on new branches with draft PRs; never merge or deploy; never commit client files.

Your lane, in order:
1. **#25 Living Maps: finish and validate.** *Get the aerial image of my land* (search a place or draw a box) → the DGT 2025 orthophoto becomes a base map with real coordinates, automatic scale and north. Turn on the *Official aerial image* scale choice ("Best") that #37 shows as "coming" (`sc.m.aerial`, `SCALE_METHODS` in `components/studio/ScaleMethods.jsx`). DGT credit on screen and in exports. Done when a new user in Portugal reaches their aerial image on the canvas with a measured scale in under 60 s on a phone.
2. **Contours from the DGT LiDAR MDT 2 m** for the site box (CDD portal; if CORS blocks it, offer *import a GeoTIFF*). Contours computed in the browser at 0.5, 1 or 2 m, labelled "derived from DGT LiDAR, not a survey". Then slope shading and main flow lines.
3. **QGIS exchange:** export GeoJSON in EPSG:3763 and WGS84, plus a georeferenced PNG with a world file, optionally a `.qgs` project; import GeoJSON / KML / KMZ as reference layers.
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
