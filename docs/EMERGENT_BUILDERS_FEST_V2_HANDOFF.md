# Eden Designer · Builder's Fest v2 · Emergent Handoff

Updated 13 Sep 2026

## Use this branch

Development / stabilization branch:

`codex/eden-designer-v2`

Current Builder's Fest branch that should only be advanced after the development checkpoint is green:

`release/builders-fest-v2`

Keep the original contest snapshot untouched for rollback:

`release/builders-fest-v1`

## Product vision

**Eden Designer helps people read land, plan its foundations, design regenerative living systems, understand why the design works, see succession through time, learn from trusted regenerative sources, and move toward real-world action without inventing certainty.**

Core journey:

**Tell Eden about the land → Read the land + field notes → Plan water / access / soil / biomass foundations → photograph/map + sketch → compare possible futures → choose a living system → Mediterranean Abundance Plant Palette → Living Canvas → Regenerate My Design → succession → practical build steps → Planting List + Regeneration Plan → Living Library → Eden Mentor / human regenerative help.**

This is not decorative landscape software. It is a regenerative land-design, visualisation and learning companion.

## Current living features

### Project setup

- guided intake
- Quick Project
- project location / region
- goals + 5-year thriving vision
- private image underlay
- climate / realistic winter minimum and summer maximum
- soil texture + drainage
- explicit restrictive-layer / compaction status: not checked / no layer noticed / suspected / confirmed in field
- built/access and fire-access notes

### Field mode

- mobile-first field observations
- existing tree
- runoff
- soil note
- erosion
- habitat
- biomass resource
- problem
- opportunity
- idea
- optional compressed field photo
- Seen on site vs Needs checking

### Whole-property Foundations

Route:

`/project/:id/foundations`

Planning sequence:

1. Read the land + vision
2. Water movement + risk
3. Access + movement
4. Diagnose soil before disturbing it
5. Build the biomass engine
6. Place productive systems
7. Put resources where work happens
8. Phase → observe → adapt

Includes access/logistics, fire/emergency checks, road runoff, soil-preparation decision support, cover/living roots first, targeted loosening, context-dependent one-time cultivation, deep ripping only after a restrictive layer is field-confirmed, green manures, warm-season biomass engines, syntropic support strips and dryland perennial soil-building layers.

Read `docs/FOUNDATIONS_BIOMASS_AND_LEARNING.md`.

### Visual Planner

Route:

`/project/:id/visual-plan`

Users can upload a field photo, drone image, lawful aerial/map screenshot, topographic/survey image or hand drawing and sketch directly over it.

Drawing layers:
- food-forest / syntropic row
- biomass/support strip
- water/infiltration concept
- graded water-conveyance concept
- path/access
- fence/boundary
- habitat/wild edge
- free sketch/note

Editable elements include tree guilds, raised beds, nursery, greenhouse, chicken coop, mobile chicken tractor, duck shelter, beehives, pond, tank, half-moon basin, gates, compost, worms, windbreaks, pollinator areas, biomass banks and habitat zones.

### Water Journey

Route:

`/project/:id/water`

Critical truth rule:

**A permaculture infiltration swale is level / on true contour. A deliberately graded line is a diversion / conveyance feature.**

Do not add a generic downhill percentage to a contour swale.

The app teaches graphically:
1. level contour infiltration swale
2. graded diversion / conveyance
3. swale cascade with safe overflow
4. swale/diversion → pond → controlled overflow → lower spreading feature
5. zig-zag / switchback water-spreading concept
6. half-moon / crescent micro-catchments
7. infiltration island / tree basin
8. Keyline-informed landscape patterning

Read `docs/WATER_DESIGN_JOURNEY.md`.

### Scenario Studio

Route:

`/project/:id/scenarios`

Users can:
- calibrate approximate image scale from two points and one distance they genuinely know
- save scale metadata with the project
- save current plan as Scenario A / B / C
- compare Minimal Intervention / Abundant Food Forest / Syntropic Regeneration futures
- reload a scenario for editing

Calibration never turns a distorted screenshot or field photo into survey data.

### Simple design pathways

Route: `/project/:id/pathways`

Beginner-facing systems include Five-Row Food Forest Starter, Abundant Edge, Soil Health Layer and warm/cool raised-bed starters, with a Detailed + Syntropic doorway for deeper succession, strata, support-species and pruning-management logic.

### Food Forest Template Studio

Route: `/project/:id/templates`

Original Eden template family includes Mediterranean Food Forest, One-Tree Guild, Pilot Food Forest Module, Dryland Food Forest Island, Edible Windbreak Edge, Olive Orchard Regeneration, and 10 m / 30 m / 50 m Syntropic Row progression.

Templates stay editable, Mediterranean-first, context-aware and explicit about site checks.

### Mediterranean Abundance Plant Palette

Route: `/project/:id/palette`

Collections include Permie-picked by Benji, Permaculture classics, Mediterranean Abundance, Cold Mediterranean, Warm Mediterranean + exotics, Community Garden, Raised Beds, Staples + Resilience, Soil Health, Syntropic Support, Pollinator Layer, Specialty Crops, Biomass Engines and nitrogen-fixing support.

Rules:
- deterministic, not LLM-generated
- unknown site conditions remain unknown
- temperature and spacing values are design filters/ranges, not guarantees
- Simple Picks keeps the beginner path calm
- companions are ecological-role suggestions, not folklore certainty

### Measured Syntropic Food Forest Designer

Route: `/project/:id/syntropic-designer`

Users provide actual row length and can work with width/row spacing/orientation/context.

The design engine handles:
- strata
- succession
- main/productive/support roles
- planning spacing
- approximate plant quantities from measured geometry
- support/biomass palette
- seasonal establishment guidance
- contour/orientation/light cautions

Dense sowing/green-manure areas are not converted into fake exact individual plant counts.

### Planting + propagation list

Route: `/project/:id/planting-list`

Counts placed design plants, groups by role, carries climate/spacing notes and refuses to pretend design-object counts are final nursery quantities until scale and mature spacing are verified.

### Living Canvas

- drag / move
- add plants/systems
- duplicate/delete
- undo/redo
- image underlay
- water concepts
- paths/structures/compost/tanks/ground-cover zones
- field observation markers
- succession Planting / Year 1 / Year 3 / Year 5 / Mature

### Eden Mentor

Route: `/project/:id/mentor`

Project-aware copilot with:
- deterministic local fallback
- optional server-side OpenAI Responses API mode when `OPENAI_API_KEY` is configured
- no model key in browser code
- no embedded photos/data URLs sent through the text Mentor endpoint
- explicit known/unknown + earthworks boundaries

AI never silently replaces deterministic context/safety logic.

### Learn while designing

Contextual learning doors connect to Awakening Eden Living Library rooms and selected official/practitioner sources including Andrew Millison / OSU, Regrarians, Agenda Götsch, Terra Sintrópica, Quinta das Abelhas, Brad Lancaster, *Dirt to Soil*, *Earth Restorer's Guide to Permaculture*, *Restoration Agriculture*, *Water for Every Farm*, soil-health sources and regeneration films.

Keep this curated. The full catalogue belongs in the Living Library.

### Human layer

- Find Regenerative Help
- local / remote pathway
- transparent verification state
- project review request
- regulated/safety-critical work requires the appropriate qualified professional

## Evidence / truth layer

Keep separate:
- Established evidence / scientific guidance
- Practitioner observation
- Traditional practice
- Context-dependent design practice
- Emerging hypothesis
- Worldview / spiritual meaning

Teachers are priority sources, not infallible authorities.

## Place lens

Default design lens is Central Portugal / Mediterranean: long dry summers, concentrated winter rainfall, wildfire risk, variable granite/schist-derived soils, orchard restoration, drought resilience, shade/wind, biomass cycling and safe water retention.

Never transplant tropical recipes unchanged.

## Brand / design direction

North Star:

**A living field journal from a regenerative future.**

Use warm parchment, forest/moss, teal water, restrained terracotta/honey, botanical/hand-drawn visual language, calm hierarchy and generous breathing space. Sacred geometry remains the exact approved 12-fold Lotus of Life only.

## Emergent instructions

**Do not rebuild the app from scratch.** Continue the existing React + FastAPI + Mongo structure.

Before making any change:
1. Read this file.
2. Read `README.md`.
3. Read `docs/EMERGENT_WATER_VISUAL_HANDOFF_2026-09-13.md`.
4. Read `docs/WATER_DESIGN_JOURNEY.md`.
5. Read `docs/CODEX_V2_ACCEPTANCE_PASS.md`.
6. Run existing tests/build.
7. Fix regressions before feature work.

Keep these behaviours:
- unknown information remains unknown
- photos/maps are not surveys
- level swale vs graded diversion distinction remains explicit
- water/earthworks stay concept-only until adequate field/survey/professional review
- deep ripping is never automatic
- fire-aware planting gate remains visible
- copyrighted third-party templates are not copied
- plant recommendations expose climate/context uncertainty
- learning links stay curated
- human experts augment software

## Stabilization acceptance

A release candidate is ready only when frontend truth tests/build and backend regression tests are green, core routes are reachable, mobile navigation remains usable, saved project state persists, and no recommendation invents site conditions.

## Next round

Quality and coherence before feature sprawl.

Strong next milestones:
1. polish mobile drawing/touch ergonomics
2. measured labels on calibrated visual-plan lines
3. stronger A/B/C visual previews and comparison annotations
4. seasonal sow/plant/harvest calendar
5. richer pruning/management calendar
6. soil-test interpreter
7. optional opt-in image AI with explicit consent + uncertainty
8. georeferenced Map Mode later
9. expert comments/review workflow later

Rule:

**one high-value milestone → test → checkpoint → next milestone.**
