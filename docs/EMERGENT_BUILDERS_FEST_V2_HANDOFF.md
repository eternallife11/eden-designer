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

**Tell Eden about the land → Read the land + field notes → Plan water / access / soil / biomass foundations → choose a living system → Mediterranean Abundance Plant Palette → Living Canvas → Regenerate My Design → succession → practical build steps → Planting List + Regeneration Plan → Living Library → human regenerative help.**

This is not decorative landscape software. It is a regenerative land-design and learning companion.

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

The foundations experience includes:

- human / wheelbarrow / mower / small-machine / tractor access lenses
- harvest, compost, mulch, tool and water-point logistics
- fire / emergency access checks
- road / track runoff reminder
- soil-preparation decision support
- explicit **Cover + roots first** default
- broadfork / targeted loosening option
- one-time shallow cultivation as a context-dependent establishment tool
- deep ripping / subsoiling only as a candidate after a restrictive layer is field-confirmed
- no automatic keyline / contour ripping prescription from maps
- cool-season Mediterranean green-manure mix
- warm-season biomass + nitrogen mix including sorghum-sudangrass, cowpea, sunn hemp, sunflower and buckwheat
- managed syntropic biomass strip
- dryland perennial soil-building layer
- frost / irrigation / dry-season cautions

Read:

`docs/FOUNDATIONS_BIOMASS_AND_LEARNING.md`

### Simple design pathways

Route:

`/project/:id/pathways`

Beginner-facing systems include:

- Five-Row Food Forest Starter
- The Abundant Edge
- Soil Health Layer
- Warm-Season Raised Bed
- Cool-Season Abundance Bed

The Five-Row Food Forest uses five **role bands**, not five straight imposed lines. Users are told to adapt the pattern to contour, access, water movement and the actual site.

The same page offers a **Detailed + syntropic** doorway for users who want deeper succession, strata, support-species and pruning-management logic.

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

- lifecycle × stratum matrix
- living botanical mini-previews
- visible plant-role count and editable status
- build sequence + before-you-scale checks
- public reference / copyright boundary panel
- deterministic **Best starting match / Good starting match / Possible match / Needs more site context / Scale later** guidance based only on known project information
- explicit verification notes when wind, climate, irrigation or other relevant context is still unknown
- hard truth rule that the 50 m syntropic row remains **Scale later** because software cannot infer real-world pilot success

### Mediterranean Abundance Plant Palette

Route:

`/project/:id/palette`

The current catalog combines the original contest-proven core with a much larger Mediterranean / permaculture / community-garden library.

Collections include:

- Permie-picked by Benji
- Permaculture classics
- Mediterranean Abundance
- Cold Mediterranean
- Warm Mediterranean + exotics
- Community Garden
- Raised Beds
- Staples + Resilience
- Soil Health
- Syntropic Support
- Pollinator Layer
- Specialty Crops
- Biomass Engines
- Nitrogen-fixing Support

The palette includes fruit / nut trees, berries, perennial foods, staple crops, vegetables, herbs, climbers, groundcovers, green-manure / biomass plants and warm-climate specialty crops.

Important product rules:

- deterministic, not LLM-generated
- never invents location, soil, water, frost or aspect
- temperature values are conservative **design filters**, never lethal-temperature guarantees
- Simple Picks keeps the beginner experience calm
- Explore Full Library opens the deeper permaculture / syntropic layer
- fit labels remain explicit about confidence
- botanical plant cards remain editable
- companions are grouped by ecological function, not folklore certainty
- one-click guild generation remains editable

### Planting + propagation list

Route:

`/project/:id/planting-list`

- counts plant objects already placed in the design
- groups them by role
- carries approximate climate notes
- prompts local sourcing / propagation and cultivar / rootstock checks
- explicitly refuses to pretend those are final nursery quantities until canvas scale and mature spacing are verified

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

### Learn while designing

The app now has contextual learning doorways rather than making users leave the design journey and search randomly.

Examples include:

- Awakening Eden Living Library rooms: Films, Books, Teachers / Voices, Syntropic Agroforestry, Tools
- Andrew Millison / Oregon State University permaculture learning
- Regrarians Platform
- Agenda Götsch
- Terra Sintrópica in Mértola
- Quinta das Abelhas project profile
- *Kiss the Ground*
- *Common Ground*
- *Dirt to Soil*
- *Earth Restorer's Guide to Permaculture*
- *Restoration Agriculture*
- *Water for Every Farm*
- Brad Lancaster / rainwater harvesting
- NRCS soil-health / cover-crop guidance

Keep the design workspace curated. The full catalogue belongs in Awakening Eden's Living Library.

External teachers / projects are references for learning, not endorsements of every claim or practice.

### Evidence / truth layer

Keep separate:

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

- `docs/FOOD_FOREST_TEMPLATE_VERIFICATION.md`
- `docs/REGENERATIVE_RESEARCH_COMPASS_v2.md`
- `docs/MEDITERRANEAN_ABUNDANCE_PALETTE.md`
- `docs/DESIGN_APP_BENCHMARK_2026.md`
- `docs/FOUNDATIONS_BIOMASS_AND_LEARNING.md`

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
- Andrew Millison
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
4. Read the five current research/design documents listed above.
5. Run the existing tests / build.
6. Fix regressions before adding new features.

### Keep these behaviours

- Unknown information remains unknown.
- Water / earthworks remain concept-only until qualified review where required.
- Compaction is never inferred from soil type, slope, photo or map.
- Deep ripping is never an automatic food-forest recommendation.
- Fire-aware planting gate remains visible.
- Third-party copyrighted templates are not copied.
- Plant recommendations stay explicit about climate/context uncertainty.
- Template recommendations explain why and expose missing context.
- Learn-while-designing links stay curated rather than becoming a giant resource wall.
- Human expert support augments software rather than being replaced by it.

## Stabilization acceptance

A release candidate is ready only when:

- frontend tests pass
- template matching truth tests pass
- Mediterranean Abundance tests pass
- foundation planning truth tests pass
- contextual learning-resource tests pass
- frontend production build passes
- backend tests pass
- project creation works
- guided intake reaches Foundations
- Foundations route loads and saves choices
- no deep-rip recommendation appears without the truth boundary
- demo project opens
- field note can be saved
- simple Design Pathways load
- Template Studio loads
- contextual template ordering remains truthful
- a template can be added after the fire check
- Plant Palette loads
- guild can be added after the fire check
- canvas drag / undo / redo still work
- Planting List and summary / print routes load
- mobile navigation remains usable
- no route is orphaned
- no recommendation invents site conditions

## Next round after stabilization

The priority is now quality and coherence rather than feature sprawl.

Strong next milestones include:

1. scale calibration + mature-spacing guidance
2. seasonal sow / plant / harvest calendar for raised beds and green manures
3. richer succession / pruning management calendar
4. soil-test interpreter
5. optional AI copilot with retrieval + source citations
6. expert comments / review workflow
7. Mycelium project sharing layer

The rule is:

**one high-value milestone → test → checkpoint → next milestone.**
