# Eden Designer · Map + Photo Scale + Quick Advice + Release Workflow

Updated: 13 Sep 2026

## Product intent

Eden Designer now has three distinct spatial modes because they solve different problems:

1. **Photo / Canvas** — user-supplied field photo, drone image, lawful aerial/screenshot, topographic plan or hand sketch. Best for visual design and free drawing.
2. **Scenario Studio** — turns the Photo / Canvas into an approximate measured canvas after the user marks one known distance, for example a 5 m tape-measured reference. Then A/B/C design futures can be compared without losing the original.
3. **Map Mode** — MapLibre + Terra Draw geographic editing for real latitude/longitude geometry, line lengths, points, zones and editable GeoJSON.

Do not blur these three confidence levels.

## Why MapLibre + Terra Draw

MapLibre GL JS is an open-source WebGL geographic renderer with a strong ecosystem for vector tiles, terrain, raster/satellite sources and GeoJSON. Terra Draw provides map-library-agnostic drawing with a first-class MapLibre adapter and editable point, line, polygon, freehand and selection modes.

Current package choices:

- `maplibre-gl` 6.9.0
- `terra-draw` 1.33.0
- `terra-draw-maplibre-gl-adapter` 1.4.1

References:

- https://maplibre.org/maplibre-gl-js/docs/
- https://maplibre.org/maplibre-gl-js/docs/examples/draw-geometries-with-terra-draw/
- https://github.com/JamesLMilner/terra-draw

The v1 Map Mode uses OpenFreeMap as a keyless basemap. Attribution stays visible. Commercial/satellite providers can be added later behind their own terms and keys.

## Photo scale workflow

The image itself does not know scale.

Recommended field flow:

1. Place a tape / known object across a useful part of the site.
2. Prefer a longer known distance when practical because relative click error becomes smaller.
3. A simple **5 m** reference is the beginner default.
4. Take or upload the image.
5. In Scenario Studio choose **Mark a 5 m reference**.
6. Tap the two matching endpoints on the image.
7. Eden calculates metres per canvas unit.
8. Drawn rows receive approximate metre labels.

Truth boundary:

- an oblique field photograph can be perspective-distorted
- an unrectified screenshot can be distorted
- a user calibration is planning scale, not survey accuracy
- use Map Mode, georeferenced imagery or professional survey data for geographic precision

## Quick Advice

Route:

`/project/:id/quick-advice`

Purpose:

A person should be able to ask, **“I have this patch, roughly 6 existing trees, what could I plant now and what should I do to the soil?”** without understanding the full Designer.

Current deterministic inputs:

- project goals
- recorded realistic minimum winter temperature
- irrigation appetite
- recorded soil / compaction / drainage status
- current planning month
- user-entered existing tree count
- optional work area in m²
- existing Photo / Canvas reference when present

The photo is shown as context but is **not silently machine-read**.

Output:

- short “plant now” list
- prepare / propagate / source next
- climate / temperature cues
- soil-care / amendment guidance
- clear links into Photo Plan, 5 m calibration, Map Mode and full Plant Palette

## Amendment truth rules

Do not create a shopping list by default.

### Compost

Mature compost can be a useful surface fertility / establishment tool. No universal depth or rate without crop, soil and material context.

### Manure

Only well-aged or properly composted material from a known source. Consider:

- salinity
- persistent herbicides
- pathogens
- food-safety timing
- nutrient loading

### Mulch

Useful for soil protection and moisture, but:

- keep it off trunks / crowns
- monitor pest habitat
- manage fine dry fuels around structures before fire season
- combine with living roots rather than replacing them everywhere

### Minerals

Lime, dolomite, gypsum, basalt and other minerals solve specific conditions. Use a soil test or clear diagnosis. Never default-prescribe them because they sound regenerative.

### Biochar

Clean and traceable material only. Prefer charged / biologically integrated material and small comparison trials before scaling.

### Mechanical soil preparation

No blanket ripping. Deep ripping / subsoiling only enters the recommendation set after a restrictive layer is field-confirmed and the timing, soil moisture, depth, equipment, access and geometry are appropriate.

## Map Mode data model

`state.mapPlan`

```text
features: Terra Draw GeoJSON features
center: [longitude, latitude]
zoom: MapLibre zoom
style: basemap style URL
updatedAt: ISO timestamp
truthStatus: user-drawn geographic geometry
```

Map Mode supports:

- points
- lines
- polygons
- freehand lines
- select / edit
- restore from saved GeoJSON
- total drawn line length
- manual coordinates
- opt-in browser device position

Next Map Mode milestones:

- polygon area calculation
- feature role labels: food row / biomass / access / water observation / fence / habitat
- import/export GeoJSON
- optional GPX/KML conversion
- legal/licensed raster or satellite provider adapters
- contour/elevation overlays only when source/provenance is explicit

## Scenario test matrix

### Scenario 1 · Beginner garden patch

Known:
- field photo
- 5 m measured line
- 3 existing fruit trees
- climate minimum known
- soil texture known

Expected:
- user calibrates photo
- approximate row lengths appear
- Quick Advice gives small seasonal shortlist
- mulch / compost advice remains contextual
- user can save A/B/C futures

### Scenario 2 · Cold Central Portugal food forest

Known:
- minimum winter temperature around -7 to -9°C
- food + soil goals
- low irrigation appetite

Expected:
- tender warm-climate species are not in “plant now”
- cool-season soil builders are elevated in their real window
- warm biomass species are deferred until the warm season
- woody establishment remains tied to wet-season / soil-moisture reality

### Scenario 3 · Warm South Portugal experimental garden

Known:
- mild minimum temperature
- protected site
- adequate establishment water

Expected:
- warm Mediterranean / specialty options can enter the shortlist
- the app still flags cultivar / microclimate uncertainty

### Scenario 4 · Suspected compaction only

Expected:
- no deep-rip recommendation
- field check requested
- cover + living roots remain the default

### Scenario 5 · Field-confirmed restrictive layer

Expected:
- targeted mechanical loosening may enter the options
- blanket whole-site ripping remains prohibited

### Scenario 6 · Geographic planning

Expected:
- Map Mode opens
- line / point / polygon drawing works
- line length is geographic
- saved GeoJSON restores
- Photo Mode remains separate

### Scenario 7 · Water concept

Expected:
- no map/photo inference of contour or hydrology
- Water Journey distinction between level swale and graded diversion remains visible
- any earth-changing action remains concept-only until field/survey/professional review where needed

## Engineering workflow benchmark

### OpenAI / Codex

Current OpenAI guidance for coding agents emphasizes:

1. plan large changes first
2. scope changes like a GitHub issue
3. keep tasks reviewable rather than giant rewrites
4. improve the dev/test environment iteratively
5. run the repository’s programmatic checks after changes
6. review the diff against the original intent before shipping

Reference:
https://openai.com/business/guides-and-resources/how-openai-uses-codex/

### Emergent

Current Emergent deployment guidance emphasizes:

1. preview before deployment
2. run a pre-deployment health check
3. test end-to-end behavior in Preview
4. verify dependencies and environment variables
5. only then deploy to the persistent production environment

References:
- https://help.emergent.sh/deployment-on-emergent
- https://help.emergent.sh/deployment-information

## Eden release loop

Use this as the canonical loop:

**Plan → feature branch → implement one coherent milestone → automated tests → production build → diff review → mobile/manual scenario QA → fast-forward `codex/eden-designer-v2` → fast-forward `release/builders-fest-v2` → sync/pull that branch in Emergent → Preview → end-to-end walkthrough → only then Publish/Deploy.**

### Before advancing the release branch

Require:

- all existing truth tests green
- Quick Advice truth tests green
- production frontend build green
- backend regression green
- package install green with MapLibre / Terra Draw
- PR diff reviewed for accidental unrelated changes

### In Emergent Preview

Run this exact smoke journey:

1. Create a new Quick Project.
2. Record region / climate / soil.
3. Open Quick Advice and enter 3 existing trees.
4. Confirm a plausible seasonal shortlist and safe amendment language.
5. Upload a field photo in Photo Plan.
6. Draw a row / path / guild.
7. Open Scenario Studio and mark a 5 m reference.
8. Confirm approximate metre labels appear.
9. Save Scenario A, alter the plan, save B, load A again.
10. Open Map Mode.
11. Use manual coordinates or opt-in device position.
12. Draw a line, point and polygon.
13. Confirm line length changes and save Map Mode.
14. Reload the project and confirm geometry restores.
15. Open Water Journey and confirm swale vs diversion wording is still correct.
16. Open Eden Mentor and ask what remains unknown.
17. Test on a phone-sized viewport and real touch interaction.

## Manual visual QA questions

- Is the first next action obvious within five seconds?
- Can a beginner ignore Pro/detail features without feeling lost?
- Are touch targets comfortable outdoors?
- Does the map preserve visible attribution?
- Does the Photo / Map / Scenario distinction make sense without explanation?
- Are plant cards beautiful but still scannable?
- Are soil-care cautions concise enough to be useful rather than legal wallpaper?
- Can the user always get back to their project journey?
- Does Eden feel like a living field journal rather than GIS software in a green costume?

## Do not build yet

Until the above flows are proven in Preview:

- no full automated computer-vision site diagnosis
- no automatic swale / pond engineering
- no hidden Google imagery scraping
- no huge GIS stack
- no native mobile rewrite
- no public social network
- no autonomous AI writes to project state without review

Prove the simple path first.
