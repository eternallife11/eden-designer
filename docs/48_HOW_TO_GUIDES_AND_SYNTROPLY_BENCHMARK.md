# 48 · How-to guides on the website and the Syntroply benchmark · 17 December 2026

Note for Claude Code and Codex. Read with docs/46, docs/47 and issue #27.

## 1 · Simple step guides on the public site (Benjy's request, 17 Dec)
Add one page (e.g. `/how-to`, linked from the landing page and the mode picker) with three short guides. Each step is one sentence, one approved painting or app screenshot, and a button that opens the tool for that step. No account. Reuse `DesignPathways`, `Foundations`, `WaterJourney`, `FieldGuides`, `PlantingDay`, the Design Studio and the approved forest-story paintings (see docs/47). English first, then pt-PT, pt-BR, de, es.

**A · Food forest and syntropic rows (agroforestry)**
1. Find your land and mark what is there (Map Mode, aerial layer once #25 lands).
2. Prepare the soil: soil checks, then edges on both sides of each tree row (Abundant Edge, hügel, logs on top or mulch).
3. Draw tree rows across the slope, with garden or biomass alleys between them (Design Studio, Row tool).
4. Choose main fruit trees; add helpers beside each tree, then shrubs, herbs, vegetables and ground cover in every layer.
5. Plant dense on one day: seeds and seedlings together, then mulch thick.
6. Watch it grow: 3 months → mature (Watch it grow), and prune to feed the soil.
7. Print the planting day sheet and the season calendar.

**B · Permaculture design and food forest**
1. Observe: sun, wind, water, access, what already grows (sector notes).
2. Zones: house, kitchen garden, market garden, orchard / food forest, wild edges.
3. Access first: road, access path, woodchip garden paths.
4. Gardens and market beds; tree rows or plant islands; orchard zone.
5. Nursery and compost; fences around what animals must not reach.
6. Read the totals: plants, mulch, woodchip, gravel, fence and posts (Soil view).

**C · Water retention**
1. Walk in the rain: where water arrives, runs, pools and leaves.
2. Protect the soil first: cover, living roots, mulch.
3. Slow, spread, sink: small measures high up first (mulch lines, contour rows, rolling dips on tracks).
4. Bigger earthworks only after a survey and a qualified person on site.
5. Plant the water: trees and biomass rows on contour below each measure.
6. Watch and adjust after every big rain.

## 2 · Benchmark: Syntroply (syntroply.com, checked 17 Dec)
What it does well: a 3-step guided flow (describe land and climate lookup → pick fruit trees → it adds helpers, layers and spacing); tree-line and guild designers; 430+ species with invasive-risk flags; 3D growth year 0–20; a printable "Forest Book" (3D layout, plant list with quantities and spacing, planting plan per 10 m segment, first-year care calendar); free, no account to start.
What Eden Designer adds: real Portuguese aerial maps and terrain (#25 and after), editable whole-site design (paths, roads, fences, nursery, compost, gardens), Abundant Edge and soil preparation, mulch/woodchip/fence quantities, water retention, local guidance with no AI service, browser-only privacy, Benjy and Sofia's field knowledge.

## 3 · Gaps worth closing (proposed order, after Milestone A/B)
1. **How-to page** (section 1). Claude lane.
2. **Pick fruit trees → helpers added**: in a drawn row, choose main trees; helpers, layers and spacing are filled from `data/companions.js`, plant packs and the spacing table; invasive species stay blocked (`legalRegistry.pt.js`). Claude lane, Codex review.
3. **Forest Book export**: one printable document from the studio: plan, plant list with quantities, per-10 m planting segments, first-year care calendar (from Seasons view), mulch and fence totals. Reuse `PlantingDay`, `StudioReport`. Either lane.
4. **Climate from location**: Open-Meteo archive (already allowed) for frost and dry-month counts to filter the plant picker; labelled regional model data. Codex lane with M5.
5. **3D growth**: Milestone E prototype.

## 4 · Benjy's direction (17 Dec, 23:00): simple and powerful, our own way
Not a copy of Syntroply. Three simple doors, a few steps each, and people already get species tips:
- **Food forest** · **Property planning** · **Permaculture & food forest** (the modes already exist; the door is a short guided start on top of them).

**Quick start, 4–5 steps per door:** where is your land (climate and frost from location) → what do you want (fruit, shade, biomass, water, animals) → draw or pick a row or area → choose main trees → get a planting list.

**What people get from us that others don't:**
1. **What to plant together:** helpers, layers and spacing filled in around each main tree (companions, plant packs, spacing table), with why each one is there; invasive species blocked.
2. **Prepare the land before planting:** soil checks, then the edge on both sides of every tree row: the **Abundant Edge** (big wood to small with sticks and lava rock, forest IMO, charged charcoal, manure and green cuttings, straw cap), **Hügel mound**, **logs on top** (gentle start), or **mulch**. Each shown with its layer drawing and tap-for-tip layers (already in the studio: Section and Soil views, `design/edges.js`, `frontend/public/knowledge/*.svg`).
3. **Use the wood on the land:** we don't pile and burn; wood and prunings become logs, edges and mulch; no chemicals.
4. **Quantities:** mulch, woodchip, logs, compost, paths and fences counted from the drawing.
5. **Watch it grow** with pruning feeding the soil, and later the painted plant sheets (GPT, in progress) for the side view.

**Done when:** a first-time visitor reaches a planting list with helpers, an edge choice with its layer drawing, and material quantities in under five minutes, on a phone.
