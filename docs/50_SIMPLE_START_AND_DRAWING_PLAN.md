# 50 · Simple start, quick start and drawing tools: what is done and what comes next

19 December 2026 · Claude, from Benjy's request: *"make the Eden Designer very intuitive, very easy, like the best… I could not find easy how to upload my maps… tips, onboarding quick tips… straight lines, curved lines, curves that can be expanded… check the best, most important features and the best ease of use."*

## 1. What we found on the live beta (phone, first visit)

- The map import was four hidden steps: Open the designer → scroll under 13 buttons → small "Add maps" link → a separate "Step 2" page → back to the studio → choose it in a "Base map" menu.
- There was no "lock" or scale guidance in the studio; the two-point scale lived only on the maps page.
- The home page offered Food forest / Water / General guidance tracks, but no front door for "my land".
- Drawing: rows and paths were tap-point lines only; there were no curves, no hand drawing and no contour or keyline marks.
- The top navigation has 18 pills on desktop; the studio shows 7 views, 4 tools, 2 drawers and a scenario bar before the canvas.

## 2. What PR "Simple start" adds (done, tested)

| Need | Now |
|---|---|
| Front door | **Permaculture & Food Forest Design Studio** with three cards: ➕ Start a new design (Permaculture & food forest · Water first), ⬆ Import my land, 🌱 Try a demo (a ready-made orchard in the studio). |
| Upload a map fast | **Import my land** on the home page and **⬆ Import map or photo** in the studio. Image to canvas: 0.1 s in the automated test; under 60 s for a person. |
| Lock the map | The scale tool opens straight after import: tap two known points, type the distance. The map then stays fixed under the design and every length is measured from it. |
| Quick tips | **Quick start · 5 small steps** (bring in your land · set the scale · choose how to begin · draw · watch it grow). Each step ticks itself from the plan. Compact on phones (only the next step), in the side panel on wide screens. "Don't show this again" is remembered; **? Quick start** brings it back. |
| Read the land first | "Water first" puts **〰 Mark a contour line** first. New line types: contour line and keyline (both observed). They are observations, never earthworks: no water gate, no levels inferred, with a note to check them on the land (A-frame, water level). |
| Hand drawing, straight and curved lines | **✏️ Sketch** tool: draw by hand (the stroke becomes a few editable points) or tap points. **Smooth curve**, **Make straight**, **Add a bend point**, and drag the white points of any line (paths, fences, sketch lines). |

## 3. Benchmark: what the best tools do, and what we take

- **Syntroply** (see docs/48): a 3-step guided start, fruit trees with helpers added automatically, a Forest Book export. → We keep our own three doors plus species tips; the Forest Book stays next.
- **Concepts (sketch app):** every stroke is an editable vector (Nudge, Slice, Select); precision tools (grid, snap, shape guides); set a scale for real-world measurements; drop images onto the canvas to trace. → Done: editable points, scale, tracing over an image. Next: snap to grid and to existing points.
- **Procreate QuickShape:** draw a line, hold, and it snaps to a perfect line or arc, then Edit Shape. → Done in a simpler form: *Make straight* and *Smooth curve* after drawing. Next: *hold to straighten* while drawing.
- **Illustrator Quick Pen:** straight lines and continuous arcs in one tool, with the end handles dragged to lengthen. → Next: drag a line's end to extend it, and an "arc" mode.

## 4. Next steps, in order (smallest useful first)

1. **Aerial base map for Portugal in one tap** (Codex PR #25, DGT 2025 orthophoto). Add it as a third choice in step 1, "Get an aerial image of my land", once #25 is merged. *Codex lane.*
2. **Contour map from open data** (DGT LiDAR MDT) shown under the design, so people can trace contour lines and keylines on real levels. Label it as derived data, never a survey. *Codex lane, after #25.*
3. **Snap and precision:** snap to grid and to points of other lines; hold-to-straighten while drawing; show the angle and length while drawing. *Claude lane.*
4. **Fewer things before the canvas:** group Layers, Seasons, Plant list, Soil & seed and Compare under one **More views** menu, and move Garden layouts and Measured rows into **➕ Add**. Keep 4 visible steps: My land · Design · Watch it grow · Share & print (brief of 19 Dec). *Claude lane.*
5. **Top navigation:** reduce the 18 desktop pills to Home · My designs · Guides · Help, and put the rest under More. *Claude lane.*
6. **Element tips:** tap any element or plant for a short tip, including the Abundant Edge and Hügel layers with their drawings (docs/48 §4). *Claude lane, with the approved paintings.*
7. **PDF plans:** import the first page of a PDF directly (PDF.js, free, in the browser). *Either.*
8. **iPhone photos:** test HEIC photos from the iPhone picker on a real phone; convert them if needed.

## 5. Not tested yet

- A real iPhone with Safari, and HEIC photos (automated checks use Chromium).
- Very large drone images over 2000 px are shrunk to 2000 px. That is enough for planning, but say so if detail is lost.
- Screen-reader walk-through with VoiceOver or TalkBack (labels are in place; not yet tried by a person).
