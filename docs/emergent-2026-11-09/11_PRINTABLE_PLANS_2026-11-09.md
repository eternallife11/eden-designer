# Printable plans (2026-11-09) — for Codex integration

Target branch: `emergent/printable-plans`. Push it with Save to GitHub. Do not push to main or any codex/* branch.

## What the printout now contains (Summary page → Print / PDF, A4 portrait)
1. **Plan drawing & legend.** The drawing is the *current saved* canvas, including moved, added and deleted elements. Plants carry number badges; zones and ground covers carry letters; water concepts W1…; structures S1…; observations O1….
2. **Legend.**
   - Every label in full, with latin name and stratum where the plant library matches.
   - Plant quantities: symbols on the plan, not purchase quantities.
   - Zone and ground-cover sizes in metres, only when the project has site dimensions (500 m² demo).
   - Path length, water-concept state with a "needs review" notice, and fire and underlay notices.
3. **Scale note.**
   - 500 m² demo: shows the plot dimensions, north arrow and 5 m bar.
   - Quinta: says "Not to scale — no measured dimensions recorded", so no measurements are invented.
4. **Concept artwork & inspiration.** A separate final page (500 m² demo only) labelled "Illustrative reference—not a measured site plan." It keeps the images' proportions and the existing credits.

## Files
- New: `frontend/src/components/print/PrintPlan.jsx`, `PlanDrawing.jsx`, `planLegend.js`, `ArtworkPage.jsx`
- Changed:
  - `pages/Summary.jsx`: new sections.
  - `components/SummaryDemoSite.jsx`: artwork and counts moved out into the new sections.
  - `components/Nav.jsx`: hidden when printing.
  - `index.css`: `@media print` block at the end of the file.
- Workspace editing code is untouched.

## Tests
- Testing agent runs `test_reports/iteration_3.json` and `iteration_4.json` passed. They covered moving a plant then reloading, then printing, for both demos, and inspected every PDF page.
- Jest: 36/36 passed.
- Samples: `docs/print-samples/sample-plan-eden500.pdf` (6 pages) and `sample-plan-quinta.pdf` (5 pages), plus page PNGs. Regenerate them with `make_sample_pdfs.py`, which needs headless chromium and pymupdf.

## Known, deferred to Codex
- In the 500 m² PDF the legend continues onto page 2, so it is split from the drawing.
- The last page of the Quinta PDF holds only a short tail of the Safety section.
- The parchment background does not fill the A4 margins.
- The 500 m² PDF is about 7.8 MB because of the artwork. Consider compressed print copies of the images.
- Chestnut is not in the plant library, so it prints without a latin name.
