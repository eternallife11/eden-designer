# Plant library, planning matrix and learning audit — 2026-11-09

## Scope and evidence
Reviewed source on codex/studio-polish-integration (reported milestone commit 1c7d15219d69fd0c16649f22c91786f614af19b1), not the older Emergent workspace. This is a source audit and public-resource review, not a new runtime test or a complete botanical validation. Do not infer that every route, external service or botanical recommendation is tested.

Emergent's printable-plans report is supplied by the user; its new source and PDFs have not been independently reviewed in this audit. Save that work to emergent/printable-plans before porting. Do not overwrite the advanced application with the older workspace.

## Existing implementation
- frontend/src/data/plants.js combines 18 core records with 112 additional pack records: 130 catalog entries, not a claim of 130 distinct verified species. Packs contain 112 unique IDs and botanical-name strings.
- Six packs: fruitNut, berriesSupport, perennialsSpecialty, communityStaples, herbs, biomassEngines.
- English common names and botanical names exist. Sweet chestnut already exists as a23, Castanea sativa, in the integrated catalog. Diagnose print lookup before adding another chestnut.
- Fields include stratum, lifecycle, collections, functions, climate, water, soil, uses, cautions, seasonality and sourceKeys. Many citations currently point to broad Eden editorial synthesis, not independently checked references for each claim.
- PlantPalette.jsx uses plants.js, searches common/botanical names and collection names, offers collection chips and grouped categories, and has plant/guild actions.
- rules/syntropicDesign.js already builds a matrix with name, botanical name, stratum, lifecycle, role, spacing basis/range, quantity estimate and planting window. It includes row dimensions, layout and support-species inputs. These are planning estimates, not surveyed installation quantities.
- Intake.jsx has ten stages: welcome, locate, landform, climate, water, soil, life, built, goals, capacity. Map/photo functions exist elsewhere in the advanced app; the intake does not yet provide the unified map/photo/manual entry requested.
- knowledge/DATA_SOURCE_REGISTRY.md already describes provenance and permission fields.

## Gaps and checks
1. No complete externally validated Mediterranean syntropic database established by this audit.
2. No Portuguese common-name localization found in reviewed catalog schema.
3. No combined dedicated stratum + succession + function filters found in the reviewed palette UI.
4. frontend/src/data/plantCatalog.js appears to append ABUNDANCE_PLANTS to an imported PLANTS catalog that already contains them. Inspect its callers and consolidate; do not claim the current palette visibly duplicates plants, because it uses plants.js.
5. Food-forest physical layers and syntropic light strata must remain distinct concepts. Mature height alone cannot determine syntropic stratum.
6. Lifecycle categories alone do not describe production duration, succession stage, pruning, thinning or transition management.
7. Existing sourceKeys do not establish claim-level verification, climate transferability or dataset reuse rights.
8. Audit printed scale and north arrows against actual project data; illustrative demo geometry and assumed orientation must be labelled accordingly.

## Public sources reviewed / identified
- Scave World research library: https://www.scave.world/Researchlibrary
  Public research page accessible. No downloadable species database, API or explicit dataset reuse license identified on that page. This does not prove no database exists. Obtain the specific database URL/export and terms before import. Link and attribute the project now; do not describe imported data as Scave-sourced until it is actually imported and traceable.
- Syntropia / Scott Hall resources: https://www.syntropia.com.au/resources
  Public succession guide, consortium technical sheet and planting/production resources identified. These are source candidates, not evidence that their full contents have been integrated or licensed for redistribution.
- Syntropic Solutions: https://www.syntropicsolutions.com/blog/syntropicsystemsandfoodforests
  Practitioner explanation of system structure, species functions, succession and management. Adapt to Mediterranean conditions; do not turn one practitioner's framing into a universal rule.
- Byron Grows / Food-Forestry: https://www.food-forestry.com/templates
  Species Matrix and Module Design Template advertised behind a signup form. No signup performed and underlying templates not obtained. Do not claim their exact matrix has been incorporated.
- Regen Waves: https://www.regenwaves.com/superforest-impact
  Candidate practitioner case study and collaboration context; verify exact accessible resource and claims before importing content. No endorsement or partnership assumed.
- Petals in the Park, Tolga: likely the farm the user means; public practitioner material concerns a tropical site. Confirm identity and adapt, rather than transferring tropical species prescriptions to Portugal.
- Existing internal syntropic rules reference Agenda Gotsch and ShadOT. Preserve and review these references alongside new material.

Public availability and attribution alone do not establish permission to redistribute an entire database, course or template. Record the actual terms; use links and original summaries while terms are unresolved.

## Next Codex milestone: consistent plant selection and printable output
Work from the integrated studio, preserve PR #6 and existing advanced routes. No main merge or production deployment in this task.

1. Once remote printable branch exists, compare and port only the needed print components, styles and docs. Keep the advanced schema and catalog; avoid wholesale older-file replacement.
2. Establish one canonical plant catalog and ID lookup shared by palette, matrix, canvas and print. Check duplicate IDs, stale imports and unknown species gracefully. Do not invent botanical names from ambiguous common names.
3. Add compact, combinable filters:
   - Search: English common name and botanical name.
   - System tags: syntropic agroforestry, food forest, garden; tags may overlap.
   - Role: fruit/nut, biomass, living cover/green manure, nitrogen-fixing support, pollinator/habitat, structural/wind support.
   - Syntropic stratum and succession group, independently.
   - Site suitability where supported; missing data remains unknown.
   Keep common filters visible and further filters in an expandable panel. Avoid a crowded dashboard.
4. Display English common name with botanical name beneath. Prepare optional vetted pt-PT common names and aliases; English fallback until translated. Scientific names and IDs remain stable across languages.
5. Keep nitrogen fixation separate from generic soil-support claims; identify management needs and site limitations. Do not mark plants fire-safe or assign universal suitability.
6. Add source links and evidence labels to plant details. Explain why a plant is suggested and what remains uncertain.
7. Targeted tests: combined filters, canonical ID uniqueness, chestnut resolution in print, unknown-name fallback, saved project compatibility, both demos' editing/reload/print. Run build and appropriate existing suites once changes are ready.

## Following milestone: land context to design
Reuse existing MapLibre/Terra Draw and Photo Planner. Offer three entry methods: locate/draw on map, upload/calibrate photo or plan, enter dimensions manually. Allow skipping and returning later.

Record boundary/area, orientation, slope, water observations and access as measured, estimated or unknown, including source. An uncalibrated image cannot provide reliable dimensions or contours.

Offer layout comparisons that account for light, access, slope, drainage and management. Do not automatically prescribe contour or off-contour earthworks from a slope guess.

Keep separate options for:
- Surface woodchip/mulch paths.
- Log-edged planting beds.
- Buried-wood/hugelkultur-inspired structures.
- Water-management earthworks.

The user requests Byron Grows-inspired wood pathways and edges; the precise original method has not been verified. Add as an idea awaiting source review. Assess settlement, maintenance, accessibility, drainage, fire context and structural implications before recommendations. Water-moving features remain concepts pending suitable site assessment.

Review mobile water notices: feature-specific concept state and review requirement should remain visible in selected-feature details even when canvas labels are hidden.

## Knowledge and provenance implementation
Extend the existing source registry rather than creating a second one. For imported claims record: provider, URL, document/page or timestamp, version/date, specific field supported, geography/climate, evidence type, permission/license and verification state.

Evidence categories: established research, practitioner observation, emerging hypothesis, traditional practice, spiritual worldview. Do not silently combine these.

Use curated versioned data bundled with the app first. No paid API, live scrape or AI call on every plant selection. Do not bulk-import unverified records just to increase catalog size.

## Categorized ideas and course backlog
Design:
- Beginner-friendly filters, accessible legend, progressive disclosure.
- Matrix visualization separating light stratum, succession/time and management.
- Site-aware module sizes and machinery access later, after constraints are validated.

Learning:
- Short original 'Why this fits' explanations in context.
- Optional 'Dive deeper': source link, evidence category, Mediterranean caveat, practical observation task.
- Lessons: light strata versus layers; succession and pruning; biomass cycles; living cover; reading water and slope; access planning; species selection; revising a plan after observation.
- No fabricated expert quotes or implied endorsements. Link teachers' material; obtain permission for redistributed media.

Future courses:
- Separate implementation videos, animations, field notes and seasonal follow-ups.
- Optional field workshops with Benjamin and potential collaborators, subject to actual agreements.
- Free planning basics and a future paid guided learning pathway; pricing remains an idea, not implemented billing.

## Acceptance and stopping point
Deliver a reviewed plant-selection and print milestone with source counts, known gaps, screenshots, tests, branch and commit. No claim of a 'complete' library or fully expert-validated designs. Record unresolved resources and stop before building courses, marketplaces or additional AI systems.
