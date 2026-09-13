# Eden Designer — Water + Visual Planning + Eden Mentor handoff

Updated: 13 Sep 2026

Read this **after** `docs/EMERGENT_BUILDERS_FEST_V2_HANDOFF.md`.

## New living routes

- `/project/:id/visual-plan` — finger/mouse sketching over a private image underlay
- `/project/:id/scenarios` — approximate scale calibration + A/B/C scenario comparison
- `/project/:id/water` — Water Journey with graphic pattern examples
- `/project/:id/mentor` — Eden Mentor design copilot

## Visual Planner

Users can upload a field photo, drone image, aerial/map screenshot they are allowed to use, topographic/survey image or hand drawing and sketch directly over it.

Drawing layers now include:
- food-forest / syntropic row
- biomass/support strip
- water/infiltration concept
- **graded water-conveyance concept**
- path/access
- fence/boundary
- habitat/wild edge
- free sketch/note

Editable regenerative elements include food-growing, animal/fertility, water, access/infrastructure and ecology/resilience elements. Chicken coop, mobile chicken tractor, duck shelter, fencing/gates, compost/worms, raised beds, nursery, greenhouse, pond, tank, half-moon basin, windbreak, hedgerow, pollinator patch, biomass bank and wild zones are present.

## Water truth rule

This is non-negotiable:

**A permaculture infiltration swale is level / on true contour.**

Do not add a generic downhill percentage to make water run along a contour swale.

If the design purpose is to deliberately carry water, label the feature as a **graded diversion / conveyance line** instead. Grade, capacity, outlet and erosion protection are site-specific technical design questions and must not be invented by the app.

Read `docs/WATER_DESIGN_JOURNEY.md`.

## Water Journey pattern family

The app now teaches graphically:
1. level contour infiltration swale
2. graded diversion / conveyance
3. swale cascade with safe overflow
4. swale/diversion → pond → controlled overflow → lower spreading feature
5. zig-zag / switchback water-spreading concept
6. half-moon / crescent micro-catchments
7. infiltration island / tree basin
8. Keyline-informed landscape patterning

Every pattern is educational/conceptual until field checked, surveyed where required and professionally reviewed where consequence/risk/regulation warrants it.

## Scenario Studio

The next visual-planning layer is already implemented.

Users can:
- choose two points on the visual plan
- enter a distance they actually measured/know
- calculate an approximate metres-per-canvas-unit scale
- store that calibration with the project
- save the current plan into Scenario A, B or C
- compare three regenerative futures
- load a scenario back for editing

Default scenario framing:
- A — Minimal intervention
- B — Abundant food forest
- C — Syntropic regeneration

Calibration does **not** turn a distorted screenshot, oblique field photo or unverified boundary into survey data.

## Eden Mentor

Eden Mentor has:
- project-aware deterministic local guidance
- optional server-side OpenAI Responses API mode when `OPENAI_API_KEY` is configured
- no API key in browser code
- no embedded project photos/data URLs sent through the text Mentor endpoint
- explicit unknown-vs-known and earthworks truth boundaries

Do not replace the deterministic truth/safety core with unconstrained LLM generation.

## Learning doors

Water Journey currently links to:
- Oregon State University / Andrew Millison permaculture water education
- Brad Lancaster rainwater-harvesting videos/resources
- NRCS diversion and conservation-practice standards

These are learning/reference doors, not construction approval.

## Visual/UX direction

Keep the experience beginner-clear:

**Photo/map → draw → try patterns → compare A/B/C → measure/calibrate → field-check → design plants/systems → ask Eden Mentor → make a phased plan.**

Advanced complexity should remain one layer deeper.

Use the existing Awakening Eden botanical field-journal language. No generic SaaS dashboard redesign. Sacred geometry remains the exact approved 12-fold Lotus of Life only.

## Do not build next without need

Avoid feature sprawl. The strongest next polish is:
- mobile touch ergonomics
- clearer visual previews for A/B/C scenarios
- measured-line labels on calibrated visual plans
- seasonal field-return prompts
- optional georeferenced Map Mode later
- optional opt-in image AI later with explicit consent and uncertainty

Do not scrape Google imagery, imply Google Earth licensing rights, infer surveyed contour from a screenshot or generate earthwork dimensions from AI vision.
