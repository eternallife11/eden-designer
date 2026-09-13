# Eden Designer · Builder's Fest v2 · Emergent Handoff

Updated 13 Sep 2026

## Use this branch

Development / stabilization branch:

`codex/eden-designer-v2`

Current green release branch for Emergent / Builder's Fest:

`release/builders-fest-v2`

Keep the original contest snapshot untouched for rollback:

`release/builders-fest-v1`

## Product vision

**Eden Designer helps people read land, design regenerative living systems, understand why the design works, see succession through time, and move toward real-world action without inventing certainty.**

Core journey:

**Tell Eden about the land → Read the land → Field notes → Food Forest Template Studio → Create My Plant Palette → Living Canvas → Regenerate My Design → succession → practical build steps → Regeneration Plan → Living Library → human regenerative help.**

This is not decorative landscape software. It is a regenerative land-design companion.

## Current living features

### Project setup

- guided intake
- Quick Project
- project location / region
- goals + 5-year thriving vision
- private image underlay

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

### Food Forest Template Studio

Route:

`/project/:id/templates`

Original Eden template family:

1. Mediterranean Food Forest
2. One-Tree Food Forest Guild
3. Pilot Food Forest Module
4. Dryland Food Forest Island
5. Edible Windbreak Edge
6. Olive Orchard Regeneration
7. 10 m Syntropic Row
8. 30 m Syntropic Row
9. 50 m Syntropic Row

Each template is:

- editable
- concept-level
- Mediterranean-first
- explicit about evidence / practitioner synthesis
- explicit about site checks
- gated by the fire-aware planting acknowledgement before dense template placement
- designed for pilot → observe → adapt → scale

The syntropic family is intentionally progressive: **10 m learning row → 30 m repeated pattern → 50 m scaling concept after the smaller row and management rhythm are proven.** These are design-scale concepts, not surveyed dimensions.

The Template Studio also includes:

- lifecycle × stratum matrix built from the current curated plant set
- living botanical mini-previews of every starter system
- visible plant-role count and editable status
- build sequence + before-you-scale checks
- public reference / copyright boundary panel
- deterministic **Best starting match / Good starting match / Possible match / Needs more site context / Scale later** guidance based only on known project information
- automatic family doorway for Food Forest, Orchard Renewal or Syntropic Row when the user explicitly selected that project type
- explicit verification notes when wind, climate, irrigation or other relevant context is still unknown
- a hard truth rule that the 50 m syntropic row remains **Scale later** because software cannot infer that a shorter real-world row has actually succeeded

### Plant Palette

- deterministic, not LLM-generated
- context-aware
- never invents location, soil, water or aspect
- fit labels: Excellent / Good starting fit / Context dependent
- botanical plant cards
- companions grouped by ecological function
- one-click editable guild generation

### Living Canvas

- drag / move
- add plants
- add systems
- duplicate
- delete
- undo / redo
- image underlay
- water concepts
- swales / infiltration concepts
- keyline / rip-line concepts
- paths
- structures
- compost
- tanks
- ground-cover zones
- field observation markers

### Succession

- planting
- Year 1
- Year 3
- Year 5
- mature / later stage

Educational visualisation only, never a biological prediction.

### Regenerative reasoning

- Regenerate My Design
- soil cover
- living roots
- biomass
- diversity
- stratification
- water
- fire
- alternatives + why

### Learning layer

Evidence / truth categories stay separate:

- Established evidence / scientific guidance
- Practitioner Observation
- Traditional Practice
- Context dependent
- Emerging Hypothesis
- Worldview / spiritual meaning

Do not merge these into one vague "regenerative truth" label.

### Human layer

- Find Regenerative Help
- local / remote pathway
- transparent verification state
- project review request
- regulated / safety-critical work still requires the appropriate qualified professional

## Research / template verification

Read:

`docs/FOOD_FOREST_TEMPLATE_VERIFICATION.md`

and:

`docs/REGENERATIVE_RESEARCH_COMPASS_v2.md`

Food-Forestry.com and the public Food Forest Family community were reviewed for their publicly described Species Matrix / Module Design workflow and syntropic learning framing. Do **not** reproduce gated, paid, personal-use or no-derivatives third-party layouts.

Eden's templates are original.

## Regenerative source hierarchy

Priority project sources include:

- Bill Mollison
- David Holmgren
- Rosemary Morrow
- Ernst Goetsch / Agenda Goetsch
- Geoff Lawton
- Darren Doherty / Regrarians
- P.A. Yeomans
- Brad Lancaster
- Dave Jacke
- Eric Toensmeier
- Martin Crawford
- Gabe Brown
- Nicole Masters
- Christine Jones
- Walter Jehne
- Elaine Ingham
- Mark Shepard
- Richard Perkins
- Masanobu Fukuoka
- Donella Meadows
- Janine Benyus

Teachers are priority sources, not infallible authorities. Cross-check factual claims when appropriate.

## Place lens

Default design lens is Central Portugal / Mediterranean:

- long dry summers
- concentrated winter rainfall
- wildfire risk
- variable granite / schist-derived soils
- olive / orchard restoration
- drought resilience
- shade and wind
- biomass cycling
- water infiltration and retention

Never transplant tropical recipes unchanged.

## Brand / design direction

Awakening Eden visual North Star:

**A living field journal from a regenerative future.**

Use:

- warm parchment
- forest / moss
- teal water
- restrained terracotta / honey accents
- Cormorant Garamond headings
- Source Sans 3 body
- botanical / hand-drawn visual language
- calm hierarchy
- generous breathing space

The production sacred geometry rule remains: only the exact approved 12-fold Lotus of Life asset when sacred geometry is used. Never substitute Seed / Flower geometry.

## Emergent instructions

**Do not rebuild the app from scratch.**

Continue the existing React + FastAPI + Mongo structure.

Before making any change:

1. Read this file.
2. Read `README.md`.
3. Read `docs/CODEX_V2_ACCEPTANCE_PASS.md`.
4. Read `docs/FOOD_FOREST_TEMPLATE_VERIFICATION.md`.
5. Run the existing tests / build.
6. Fix regressions before adding new features.

### Keep these behaviours

- Unknown information remains unknown.
- Water / earthworks remain concept-only until qualified review.
- Fire-aware planting gate remains visible.
- Third-party copyrighted templates are not copied.
- Plant recommendations stay explicit about context and uncertainty.
- Template recommendations explain why and expose missing context.
- Human expert support augments AI / software rather than being replaced by it.

## Stabilization acceptance

A release candidate is ready only when:

- frontend tests pass
- template matching truth tests pass
- frontend production build passes
- backend tests pass
- project creation works
- demo project opens
- field note can be saved
- Template Studio loads
- contextual template ordering remains truthful
- a template can be added after the fire check
- Plant Palette loads
- guild can be added after the fire check
- canvas drag / undo / redo still work
- summary / print route loads
- mobile navigation remains usable
- no route is orphaned
- no recommendation invents site conditions

## Next round after stabilization

Visual template previews and deterministic template-to-site matching are now implemented. Continue one milestone at a time:

1. additional verified Mediterranean plant records and productive staples
2. soil-test interpreter
3. richer succession management calendar
4. optional AI copilot with retrieval + source citations
5. generated Year-5 concept visual based on deterministic design
6. expert comments / review workflow
7. Mycelium project sharing layer

The rule is:

**one high-value milestone → test → checkpoint → next milestone.**
