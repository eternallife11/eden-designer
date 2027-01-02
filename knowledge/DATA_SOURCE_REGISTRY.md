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

## Common regenerative mixtures and seed suppliers (added 15 Dec 2026, second pass)

New mixes in `frontend/src/data/seedMixes.js`: `multispecies_cocktail`, `summer_cover_with_water`,
`biofumigation_brassicas`, `herbal_ley_grazing`, `native_flower_meadow`, `perennial_biomass_strip`. Their sources:

| Id | Source | Used for |
|---|---|---|
| brown-dirt-to-soil | Gabe Brown (2018) *Dirt to Soil*, Chelsea Green | Multi-species cocktail (practitioner account) |
| florence-mcguire-2020 | Florence & McGuire (2020) Agronomy Journal 112(5), systematic review; WSU Extension summary | Honest limit: mixtures rarely beat the best single species for biomass |
| matthiessen-kirkegaard-2006 | Critical Reviews in Plant Sciences 25: 235–265 | Biofumigation mechanism |
| biofumigation-variability | HAL hal-01173205 | Biofumigation field variability |
| jordon-2022-herbal-leys | Frontiers of Agricultural Science and Engineering (2022) review | Herbal leys: likely soil benefits |
| cooledge-2023-herbal-leys | Bangor University PhD thesis (2023) | Herbal leys: no soil change after two years |
| ahdb-multispecies | AHDB knowledge library | Multi-species swards |
| semillas-silvestres-mediterranean | semillassilvestres.com Mediterranean revegetation mix | Native meadow seed of Iberian origin |
| iniav-flore | INIAV FLoRE project sheet | Restoration with native seed of local origin |
| flora-on | flora-on.pt | Native status of each meadow species |

Seed suppliers: `frontend/src/data/seedSuppliers.js` (15 entries, PT → ES → rest of Europe → organicXseeds). Each
entry carries its organic status as known ("organic only", "organic range", "ask", "not a shop") and where it was
checked. Not an endorsement. Re-check yearly.
