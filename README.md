> **28 November 2026 status:** Active development continues from `codex/print-library-integration` (`f8fe422`, draft PR #7) through stacked `claude/*` sprint branches. The Emergent preview `pre-build-verify.preview.emergentagent.com` serves the 9 November Emergent build (Syntropic Eden 500 m² demo + printable plans), **not** this source; GitHub pushes do not update it. Emergent-only notes and sample PDFs from that workspace are preserved in [`docs/emergent-2026-11-09/`](docs/emergent-2026-11-09/). Older notes below are historical.

> **9 November 2026 integration note:** For the combined September v2 advanced app + November Syntropic Eden 500 m² demo, use branch `integration/eden-designer-nov09` and read [`EMERGENT_START_HERE.md`](EMERGENT_START_HERE.md). This is a review candidate, not deployed or merged into main. Older instructions below describe the historical September release.

# Eden Designer 🌱

**Awakening Eden · Grow Back Eden**

Eden Designer is a visual regenerative land-design companion that helps people move from **“I have land and I don’t know where to begin”** to **“I understand the main patterns, I can design a living system, and I know what to do next.”**

## Current branches

- Builder's Fest v1 rollback snapshot: `release/builders-fest-v1`
- Builder's Fest v2 living source: `codex/eden-designer-v2`
- Builder's Fest v2 release candidate: `release/builders-fest-v2`
- Pre-Emergent safety snapshot: `safety/pre-emergent-builders-fest-2026-09-13`
- Emergent preview (serves the 9 Nov Emergent build, not current source; verified 28 Nov): `https://pre-build-verify.preview.emergentagent.com/`

`release/builders-fest-v1` stays untouched as the known-good rollback. The living v2 branch contains the expanded product vision and is the source Emergent/Codex should continue from after stabilization.

## What the living v2 branch now includes

- tactile SVG **Living Canvas** with botanical plant symbols and land/water concepts
- **Quick Project** + guided intake + private image underlay
- field observations with clear **Seen on site / Needs checking** states
- phone-first **Field Mode** with compressed photo notes for trees, soil, water, problems, opportunities and ideas
- whole-property **Foundations** planning for water, access, wheelbarrow / mower / machine movement, soil preparation, resource access and biomass strategy
- soil-preparation truth logic: **Cover + roots first** by default, targeted hand loosening where useful, one-time shallow cultivation only in context, and deep ripping only after a restrictive layer is field-confirmed
- cool-season green manure, warm-season biomass + nitrogen mixes, managed syntropic biomass strips and dryland perennial soil-building layers
- original **Food Forest Template Studio** with editable Mediterranean food-forest, dryland, windbreak, orchard-regeneration and syntropic patterns
- simple design pathways including Five-Row Food Forest, Abundant Edge, Soil Health Layer and raised-bed starters
- lifecycle × stratum species matrix for thinking before mapping
- **Mediterranean Abundance Plant Palette** with a large curated Mediterranean/permaculture/community-garden catalogue, including fruit/nut, perennial foods, staples, herbs, biomass engines, support species and warm-climate experiments
- cold / cool / mild / warm Mediterranean filters plus conservative temperature design filters
- **Permie-picked by Benji**, Mediterranean Abundance, Soil Health, Syntropic Support, Staples + Resilience and other useful plant collections
- functional companion suggestions + editable guild generation based on ecological roles rather than folklore certainty
- Plant Inspector with function, establishment, management, cautions, spacing guidance and evidence labels
- **Planting + Propagation List** that counts design objects without pretending they are final nursery quantities before scale and mature spacing are verified
- starter regenerative systems + **How Do I Build This?**
- deterministic **Regenerate My Design**, now also checking whether planting has skipped the foundations plan
- succession slider from planting toward maturity
- measured **Syntropic Food Forest Designer** with actual row length, strata, succession, spacing, support species, orientation considerations and seasonal establishment windows
- contextual **Learn while you design** shelves linking into Awakening Eden's Films, Books, Teachers, Syntropy and Tools rooms plus selected primary / official teacher and project sources
- priorities, phased actions and first Regeneration Plan
- **Find Regenerative Help** with transparent verification states and project-review requests
- Living Library + Work with Benjy pathways
- evidence vocabulary that keeps science, practitioner experience, tradition, emerging ideas and worldview separate
- **Visual Planner** for sketching directly over field photos, drone/aerial images, topographic/survey images or hand drawings
- regenerative design elements including chicken coop, mobile chicken tractor, ducks, fencing/gates, raised beds, compost, worm systems, ponds, tanks, habitat, biomass and access elements
- **Water Journey** with graphic learning patterns for level contour swales, graded diversions, cascading swales, pond overflow systems, zig-zag concepts, half-moons, tree basins and Keyline-informed planning
- **Scenario Studio** with user-calibrated approximate scale and A/B/C regenerative futures
- **Eden Mentor**, a project-aware design copilot with deterministic local guidance and optional server-side OpenAI API mode
- automated frontend and backend regression checks through GitHub Actions

## Product promise

**Tell Eden about your land → Read the land + Field notes → plan Water / Access / Soil / Biomass foundations → upload a photo/map and sketch ideas → compare regenerative futures → choose an editable living system → Create My Plant Palette → design visually → measure syntropic rows → Regenerate My Design → understand why → see succession → How Do I Build This? → Planting List + Regeneration Plan → keep learning in the Living Library → ask Eden Mentor or get human regenerative help when useful.**

The beginner path stays simple. People who want greater depth can open the detailed syntropic, succession, species, management, water and evidence layers without making everyone begin there.

## Foundation philosophy

Before permanent planting, ask:

**Where does water move? How will people and tools move? What does the soil actually need? How will the site grow its own fertility?**

Access and logistics include human paths, wheelbarrow loops, harvest, compost and mulch drops, water points, mowing / brush management, machinery where genuinely needed, gates, turning / loading realities, fire access and road runoff.

Mechanised soil preparation is a tool, not a doctrine. Eden never infers compaction from a photograph, map or soil type and never auto-prescribes a deep rip line.

## Water truth

In Eden terminology, a **permaculture infiltration swale is level / on true contour** so water spreads and infiltrates. A feature intentionally given fall to move water is treated separately as a **graded diversion / conveyance line**. The app does not invent a generic safe grade, capacity or outlet from a photo.

Water and earthworks stay at concept level until field checked, surveyed where needed and professionally reviewed where consequence or regulation requires it.

## Biomass-engine philosophy

A regenerative system should increasingly grow part of its own mulch, roots and fertility.

Current example palettes include:

- cool season: oats / triticale + vetch / fava + clover + radish + flowers
- warm season: sorghum-sudangrass + cowpea + sunn hemp + sunflower + buckwheat
- managed syntropic support: grasses + legumes + tall annuals + suitable perennial / woody support
- dryland perennial support: lucerne, chicory, yarrow and locally proven species

These are starting palettes, not universal recipes. Mediterranean summer water, frost, fire, seed availability and the actual management plan decide what belongs.

## Template philosophy

Templates remove blank-page overwhelm. They are **starting patterns, not prescriptions**.

Every Eden template should keep these visible:

**site + goals · water · access · existing life · strata · succession · mature size · management capacity · fire context · evidence type · what still needs verifying**

Public third-party template ecosystems may be researched for high-level workflow and teaching patterns, but paid, gated, personal-use or no-derivatives layouts are not copied into Eden.

## Learn while designing

Eden Designer gives a few contextual doorways instead of becoming another giant resource database.

The deeper garden of knowledge lives in **Awakening Eden's Living Library**. Contextual doorways can include Films, Books, Teachers / Voices, Syntropic Agroforestry, Planning Tools and Projects / Networks, alongside selected official sources such as Andrew Millison / Oregon State University, Regrarians, Agenda Götsch, Terra Sintrópica, Brad Lancaster and relevant technical references.

External teachers and projects are learning references, not endorsements of every claim or method.

## Read first

1. `VISION.md` — full mission and long-term direction
2. `ROADMAP.md` — Now / Next / Later
3. `docs/EMERGENT_BUILDERS_FEST_V2_HANDOFF.md` — primary Emergent continuation instructions
4. `docs/EMERGENT_WATER_VISUAL_HANDOFF_2026-09-13.md` — newest water/visual/scenario/Mentor delta
5. `docs/WATER_DESIGN_JOURNEY.md` — swale/diversion/water-pattern truth architecture
6. `docs/VISUAL_PLANNER_AND_EDEN_MENTOR.md` — visual planning + copilot architecture
7. `docs/FOUNDATIONS_BIOMASS_AND_LEARNING.md` — access, soil preparation, biomass engine and learning architecture
8. `docs/MEDITERRANEAN_ABUNDANCE_PALETTE.md` — plant-library structure and climate truth rules
9. `docs/DESIGN_APP_BENCHMARK_2026.md` — benchmark against current garden / landscape design software
10. `docs/BUILDERS_FEST.md` — current contest story and demo flow
11. `docs/FOOD_FOREST_TEMPLATE_VERIFICATION.md` — verified template principles and boundaries
12. `docs/REGENERATIVE_RESEARCH_COMPASS_v2.md` — books, teachers, consulting patterns, evidence and licensing
13. `knowledge/RESEARCH_AND_AI_RULES.md` — truth/evidence protocol
14. `knowledge/DATA_SOURCE_REGISTRY.md` — data provenance and licensing

## Regenerative design lens

The product is built around:

**succession · stratification · living roots · soil cover · photosynthesis · biomass · water cycling · biodiversity · relationships · nutrient cycling · resilience · long-term system health**

Unknowns remain unknown. The app must never pretend it has physically observed a property it has not visited.

## Wider Awakening Eden ecosystem

**Living Library** → learn  
**Eden Designer** → design + visualise  
**Eden Mentor / Eden AI** → understand + improve  
**Regenerative Expert Network** → get human help  
**Eden Steward** → manage regeneration through time  
**Eden Mycelium** → connect projects and people

## Continue development

Do not rebuild from scratch. Continue from:

`codex/eden-designer-v2`

using:

**one high-value milestone → test → checkpoint → next milestone.**

For Emergent, begin with both current handoff documents and preserve the truth, copyright, water/earthworks and fire-safety boundaries already in the product.
