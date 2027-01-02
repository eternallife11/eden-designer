# Eden Designer: Visual Planner + Eden Mentor

## Product outcome

A person should be able to walk outside with a phone, photograph or map the place, sketch what they see, explore several regenerative patterns, place the real things that make a land system work, ask a project-aware mentor questions, and then move into measured design and implementation planning.

The core journey is:

**Observe → Photograph / map → Sketch → Compare patterns → Add living systems → Measure → Choose species → Size quantities → Ask Eden Mentor → Build in phases → Observe again.**

This document separates what exists now from the longer-term map/GIS and AI vision.

## What exists in this branch

### 1. Visual Planner

A phone-friendly visual planning route at `/project/:id/visual-plan`.

Users can:

- upload a PNG/JPG/WebP base image from a phone, drone, aerial export, survey/topographic image or hand sketch;
- use an existing private project underlay;
- draw freehand with touch or mouse;
- switch drawing layers for food-forest/syntropic rows, biomass strips, water concepts, paths/access, fences, habitat edges and notes;
- add and drag regenerative design elements;
- add editable concept patterns rather than fixed prescriptions;
- save the vector sketch inside the project;
- export the sketch as SVG;
- keep the same base image available to the existing Living Canvas;
- ask Eden Mentor directly beside the sketch.

### 2. Design pattern ideas

Current visual concepts:

- one food-forest / syntropic row;
- contour-following bands;
- food-forest islands / tree guilds;
- half-moon planting concepts;
- kitchen garden + raised beds;
- syntropic rows + movable chicken tractor.

These are explicitly labelled as design hypotheses or starting patterns. They do not claim to be surveyed layouts.

### 3. Regenerative element library

Current categories:

**Food + growing**
- tree guild / island
- raised bed
- nursery / propagation area
- greenhouse / tunnel
- trellis / climber frame

**Animals + fertility**
- chicken coop
- mobile chicken tractor
- duck shelter / night house
- managed paddock
- beehives / pollinator station

**Water + earth**
- pond / basin concept
- water tank
- swale / infiltration line
- half-moon planting basin
- safe-overflow concept

**Access + infrastructure**
- house / building
- shed / tool store
- compost area
- worm farm
- gate
- parking / turning area

**Ecology + resilience**
- windbreak / shelterbelt
- edible / habitat hedgerow
- pollinator patch
- biomass bank
- wild / low-disturbance zone
- fire-aware access / maintenance zone

The freehand `Fence / managed boundary` layer lets the user draw fencing around any shape rather than only place a rigid fence icon.

## Mapping strategy

### Now: user-supplied visual underlays

The safest zero-credential workflow is to accept a user-supplied image and draw non-destructive vector layers above it.

The interface should say clearly:

- use imagery you own or are licensed to use;
- retain required attribution on third-party maps or imagery;
- aerials and photos do not reveal surveyed boundaries, utilities, soil depth, seasonal drainage or exact elevation;
- measurements need field calibration or an appropriate surveyed source before they drive quantities or construction.

### Next: georeferenced mapping

Recommended architecture:

1. **MapLibre GL JS** as an open, extensible map canvas where appropriate.
2. **Terra Draw** or an equivalent maintained geometry-editing layer for points, lines, polygons and freehand shapes.
3. User-selectable basemap/imagery providers with clear licensing and attribution.
4. GeoJSON as the portable geometry format.
5. Optional import of GPX/KML/GeoJSON, surveyed boundaries and contour/topographic data.
6. Scale calibration for uploaded non-georeferenced images using one or two known field measurements.

Do not build a new dependency on the old Google Maps Drawing Library. Google decommissioned that library in May 2026. If Google Maps imagery is integrated, use the current Maps JavaScript platform and a maintained drawing/geometry layer instead.

## Eden Mentor architecture

### Why hybrid rather than “AI decides the design”

Eden Mentor should explain and question a design, not quietly replace the deterministic truth layer.

The hierarchy is:

1. **Project facts**: measurements and observations the person entered.
2. **Deterministic Eden rules**: spacing ranges, safety gates, strata/succession checks, project warnings.
3. **Eden Mentor**: conversational synthesis, explanation and questions.
4. **External sources / human expert**: where the decision needs fresh evidence, legal information, specialist ecology, engineering or professional review.

### Current Mentor modes

The backend endpoint `/api/mentor/chat` always works in a deterministic local-rules mode.

If `OPENAI_API_KEY` is configured on the server, the same endpoint can use the OpenAI Responses API. `OPENAI_MODEL` is configurable. The API key must never be placed in frontend JavaScript.

The hosted Mentor receives only compact project facts. Embedded field photos and underlay `data:` URLs are deliberately excluded from the text Mentor context.

If the hosted call fails, Eden falls back to local guidance instead of making the design unusable.

### Custom GPTs

Custom GPTs are a ChatGPT product experience and are not directly embeddable in an external website. The correct integration path is an API-based Eden Mentor inside Eden Designer.

A future complementary path is to expose selected Eden Designer actions through an API, MCP app or GPT Action so a ChatGPT user can ask their own assistant to read or update an Eden project with explicit authorization. That is the inverse direction: ChatGPT calls Eden, rather than Eden embedding somebody's custom GPT.

## AI truth and privacy protocol

Eden Mentor must:

- never say it saw a photo unless visual data was actually supplied to the model;
- never infer surveyed slope, boundary, hydrology or engineering dimensions from an aerial image alone;
- label important unknowns;
- distinguish evidence from practitioner judgement and hypothesis;
- keep water/earthworks/fire/structures at appropriate safety levels;
- use Central Portugal / Mediterranean logic when that is the site context;
- avoid transplanting tropical syntropic recipes unchanged;
- return a small next action, not only prose;
- protect API secrets on the server;
- not send private project photos to a hosted model without a separate explicit opt-in visual-analysis flow.

## Future visual intelligence

Later, a clearly opt-in visual model could help the user describe a photo or aerial image. Even then its status must be **possible visual interpretation**, not surveyed fact.

Useful future visual tasks:

- identify likely existing tree crowns for user confirmation;
- propose several candidate row sketches;
- highlight possible access routes or open spaces;
- compare three layout strategies visually;
- turn a hand sketch into editable vector geometry;
- render a hand-drawn field-journal concept view alongside the precise plan;
- generate longitudinal syntropic row sections from measured species placement;
- preview Planting → Year 1 → Year 3 → Year 5 succession.

The model should always show the user what it inferred and ask for confirmation before those objects become project facts.

## Visual concept library to add next

High-value additions after the current branch is stable:

- forest-garden edge / path guild;
- orchard-regeneration islands around existing olives;
- keyhole kitchen garden;
- mandala / circular garden where appropriate;
- terrace concept (safety-gated);
- riparian / wet-edge habitat concept;
- contour hedgerow;
- coppice / biomass production block;
- native habitat corridor;
- fire-aware managed edge;
- compost + nursery + tool-zone cluster;
- greywater garden concept (regulatory / health caution);
- animal rotation cells;
- chicken-tractor travel corridor;
- duck forage / orchard rotation concept;
- grazing lane / temporary electric-fence concept;
- outdoor classroom / workshop circle;
- seating / observation point;
- children / family garden zone;
- accessible path / low-mobility garden;
- mushroom / shade-production area where climate and substrate fit.

## UX structure

Keep the interface in three depths rather than exposing every tool at once:

**Seed**
- photograph or upload
- draw one row
- add one guild / bed / coop
- ask Eden Mentor

**Grow**
- compare patterns
- plant palette
- measured rows
- planting list
- field notes

**Pro**
- georeferenced mapping
- imported survey/GeoJSON/GPX/KML
- contour/elevation layers
- multiple scenarios
- professional project handoff
- richer exports

The app should remain calm enough to trust. Advanced GIS must not turn Eden Designer into a cockpit full of unlabeled switches.

## Product loop

**Visual Planner** asks: what could this place become?

**Living Canvas** asks: what elements are in the design?

**Plant Palette** asks: what could live here?

**Syntropic Designer** asks: how long, how many rows, what strata, what spacing and when?

**Regenerate My Design** asks: what is missing or conflicting?

**Eden Mentor** asks: what do you need to understand next?

**Planting + Propagation List** asks: what do I actually prepare?

**Field Mode** asks: what did the land teach us?

**Expert Network** asks: where does human experience make this safer or better?

That is the Eden ecosystem: not one “AI plan,” but an iterative relationship between person, place, knowledge, tools and living feedback.
