# 40 · Row drawing and Planting day

**Status:** built (rules, drawing, page, tests). English and Portuguese.

## What it does

- **Row drawing** (`components/RowDrawing.jsx`), shown on the Contour Row plan step and on Planting day.
  - It is drawn to scale in metres and needs no library: plain SVG that prints and scales.
  - **Top view:** the bed, the centre line, a metre ruler, the start peg, canopy rings (half the chosen spacing), a spacing dimension, and a lettered mark for every plant.
  - **Side view:** indicative mature heights. Herbs and ground covers are drawn as mounds and capped at 1.2 m and 0.4 m.
  - Rows longer than 24 m are shown in 20 m stretches.
  - A row with no usable length gets an illustrative 20 m example, clearly marked, and never gets pegs.
- **Layout rules** (`rules/rowLayout.js`, pure and tested).
  - Counts are exactly `quantityFor` from `contourRow.js`, spread evenly along the row. The spacing on the ground is never wider than the one chosen.
  - Each layer has its own lane across the bed:
    - trees and climbers on the centre line;
    - support plants on side A;
    - shrubs and herbs on side B.
  - Marks in one lane keep 40 cm between planting holes: they shift a little, or give way. Both are reported.
  - Area-sown plants (cover crops, ground covers) are a band, not pegs.
- **Planting day** (`pages/PlantingDay.jsx`, route `/project/:id/planting-day`).
  - The drawing.
  - When to plant, taken from `establishmentPlan`.
  - A **peg list**: distances from one start peg along the string, plus the side offsets.
  - What to take.
  - The order of work as tick boxes. Ticks are saved in `state.plantingDay.done` with stable step ids.
  - A print button.

## Truth notes

- The steps are widely shared planting practice: find the contour with an A-frame or water level; root collar at ground level; water in; mulch kept a hand's width off stems; guards on day one.
- Spacings are starting points from the plant library; the page says so.
- Lanes A and B are a drawing convention, not a claim about which side is better. The page invites swapping them to suit the slope or the path.

## Tests

- Unit tests: `rules/rowLayout.test.js`.
- CI e2e: `e2e/critical-smoke.js` "planting day" opens the page, checks the drawing and the fig pegs, ticks a step, and checks it reached the server.

## Next ideas

- Show several parallel rows with alley widths, offset along the contour (turf.js `lineOffset`).
- Draw the row on the real map line.
- Add a succession timeline (years 1, 3, 7, 15) to the side view.
- Export the peg list as CSV or GPX.
