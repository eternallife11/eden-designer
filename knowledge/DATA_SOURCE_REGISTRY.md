# Eden Designer — Data Source Registry

Purpose: keep all external data sources explicit, attributable, replaceable and licence-aware.

## Rules

For every external dataset/provider store where possible:
- provider name
- dataset/resource name
- source URL
- licence/terms
- attribution text
- version/date
- what fields we import
- whether redistribution is allowed
- whether commercial use is allowed
- confidence/quality notes

Do not silently scrape or copy proprietary databases.

## Candidate source categories

### Plant/ecology databases
Potentially useful sources to verify before implementation:
- PermaPeople — plant/guild data and API possibilities; use only according to current API/licensing/attribution terms.
- GBIF — taxonomy/occurrence context where useful.
- Open government/agricultural datasets — climate, taxonomy, crop or regional data where licence permits.
- World Agroforestry / CIFOR-ICRAF resources — use only datasets/resources whose licence allows intended use.
- Other open botanical or agroforestry datasets discovered during implementation.

### Climate/context
Potential future providers:
- open climate normals
- elevation/terrain data
- soil maps
- public land-cover layers

MVP does not require automated GIS integration. Manual project context is acceptable first.

## Awakening Eden curated layer

Create a curated knowledge layer that adds fields external databases often lack:
- Mediterranean suitability
- syntropic stratum
- succession stage
- biomass role
- pruning/coppicing notes
- establishment notes
- regenerative functions
- practitioner observations
- cautions
- source/confidence

Every curated claim should carry provenance.

## Licensing architecture

Recommended fields on `plant_sources` / `sources`:
- `provider`
- `source_record_id`
- `source_url`
- `licence_name`
- `licence_url`
- `attribution_required`
- `attribution_text`
- `commercial_use_allowed`
- `redistribution_allowed`
- `retrieved_at`
- `source_version`

## Knowledge documents/books

Do not upload full copyrighted books or paid course material into the app simply because they are referenced in Awakening Eden's research compass.

Use instead:
- bibliographic reference
- short permitted excerpts where legally appropriate
- Awakening Eden-owned summaries/notes
- public/open teacher resources
- links back to original sources
- openly licensed manuals and datasets

## Images

Use only:
- Awakening Eden-owned photography/illustration
- public-domain imagery
- appropriately licensed imagery
- explicit partner permission
- generated images we have rights to use

Keep AI concept visualization clearly labeled as conceptual.

## First implementation priority

Start with a small curated Mediterranean dataset, approximately 60–100 species, and a handful of high-quality templates. Expand only after schema/provenance/import logic is stable.

## Seed mixes, soil and climate (added 15 Dec 2026)

- Seed mixes and soil amendments: `frontend/src/data/seedMixes.js` keeps a `sources` id on every mix and amendment,
  resolved in `SEED_MIX_SOURCES` (SARE, INIAV, EU CAP Network, AFINET, Biolivar, GRDC, NSW DPI, Chen 2009, NWRM).
  Rates marked `verify` are not yet checked against a primary source.
- Climate from place (`frontend/src/data/climateProfiles.js`, `docs/38_CLIMATE_AND_PLACE_START.md`), candidates:
  - Open-Meteo geocoding and climate APIs: no key; free for non-commercial use, paid plan for commercial use.
  - Beck et al. 2023 Köppen–Geiger 1-km maps (gloh2o.org/koppen): cite the paper; check the licence before bundling a raster.
  - IPMA climate normals for Portugal: check reuse terms.
- The full Mediterranean source register and the extraction plan live in the Awakening Eden Library repository:
  `docs/awakening-eden/knowledge/eden-designer/` (02 register, 03 plan). Edit there first; this file only points to it.
