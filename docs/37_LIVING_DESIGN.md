# From Living Land to Living Design: review handoff

- **Branch:** `claude/living-design` (draft PR #14). It builds on the #10 → #11 / #12 → #13 stack, not `main`, which is an unrelated older Emergent history.
- **Rule for this branch:** no merge or deployment without Benjy and Sofia's approval.
- **Data:** demo data only. No client maps, photos or client details are in the repository, tests or screenshots.

## Try it on Benjy's Mac (exact version)

```
git checkout claude/living-design
scripts/review-container.sh review      # http://127.0.0.1:8080, client projects kept in a named volume
scripts/review-container.sh testers     # http://127.0.0.1:8090, a separate server for friends
```

- **Version check:** Help & about shows the exact commit. `scripts/review-smoke.sh http://127.0.0.1:8080 <commit>` checks that page, API and version match.
- **Friends on their phones:** use Cloudflare Access (email one-time code) to the testers server only. See [docs/36](36_FRIEND_TESTING_ACCESS.md). Nothing opens automatically.

## Where things are

| Need | Where |
| --- | --- |
| Guided 8-step journey (Winter to Abundance) | Project → **Journey** |
| Maps, photos, scale, plant wishlist CSV | **Maps & plant wishlist** (journey step 2) |
| Rows, Abundant Edge, plants, views, growth, scenarios | **Design studio** |
| Professional report, PDF, plant-list CSV | Design studio → **Report and export** |
| Tips and guidance tracks | First-visit welcome; settings in **Help & about** |

## Status by request

| # | Request | Status |
| --- | --- | --- |
| 1 | Integrate #11–#13 and keep earlier work | **Implemented and tested.** One conflict resolved (photo planner). All earlier suites pass. |
| 2 | Guided journey, beginner path, jump to workspace | **Implemented.** Status is read from the project and can be marked by hand. |
| 3 | Synchronised views | **Implemented:** plan, side section, layers, seasons, plant list, compare, water and access filter, zone zoom, clean presentation. Pan, zoom, undo, redo, select and duplicate work. **Not built:** a separate client presentation page other than the report. |
| 4 | Intelligent row builder | **Implemented:** draw straight or curved rows; length from a scaled map or labelled as an estimate; bearing; contour flag (only when checked on the ground); eight roles; presets; spacing and counts; editable proposal; hand edits kept. |
| 5 | Double Abundant Edge | **Implemented:** bed · edge · row · edge · bed; widths start at 1–1.5 m and can be edited; six edge styles; digging conditional on recorded slope, drainage and soil depth; layered section from the Knowledge Garden. |
| 6 | Click, identify and change every plant | **Implemented:** full panel, replace, move along the row, shift sideways, duplicate, remove, role spacing and count, replace all in a row or the design after confirmation. **Partial:** a free move off the row is not available yet. |
| 7 | Codes and automatic legends | **Implemented:** stable property codes (F, S, N, B, C, P, V, G, W); codes, names, botanical symbols and function, layer or lifecycle colours; automatic legend; zoom-dependent labels. |
| 8 | Live planting schedule | **Implemented:** wanted, placed, still to place, spacing, location, season, price and cost; area-based ground cover and seed; filters; notes that never block (crowding, pollination partner, water needs). |
| 9 | Wishlist import | **Implemented:** CSV preview; scientific, English and Portuguese name matching; duplicates; unmatched review; editable quantities; legal and frost checks; original text kept; green, ochre and purple origins; several map images. A ZIP pack is intentionally not imported. |
| 10 | See your ecosystem grow | **Implemented:** 8 stages from the actual plants and management assumptions; top and side views in step; ground cover; light in the beds. Labelled illustrative. **Partial:** canopies are circles, not painted trees. |
| 11 | More elements | **Implemented:** 23 element types with editable sizes; water elements need the safety acknowledgement. **Partial:** elements cannot yet be rotated by dragging (the rotation value can be edited). |
| 12 | Compare scenarios | **Implemented:** A/B/C, three demo directions, copy, rename, comparison of layout, quantities, cost (where priced), care ranges and 5-year growth. Isolation is tested. |
| 13 | Implementation and export | **Implemented:** a 13-section report with the separations you asked for, print to PDF and plant-list CSV. **Not built:** a DOCX or PPTX export. |
| 14 | Milestones, testing, review entry, mobile option | **Implemented:** see below. |

## M7 · Silvopasture, market gardens, soil and seed (after first review)

| Feature | Status |
| --- | --- |
| **Silvopasture preset** | **Implemented.** Fodder and food trees (black mulberry, carob, cork oak and native *freixo*, *Fraxinus angustifolia*, as a named plant) every 8 m. Mediterranean saltbush between them. A 3 m fenced tree strip with 12 m grazed alleys each side, sown with a legume-rich pasture mix. All values are editable. |
| **Market-garden alley preset** | **Implemented.** A low fruit-and-flower hedge with standard market beds (0.75 m beds, 0.45 m paths, editable). Every bed carries a cool-season and a warm-season crop. Crops move one bed along each year, with families interleaved so the same family rarely returns to a bed; any repeat is reported. |
| **Beside the row** | **Implemented.** Each row now chooses garden beds, market beds or grazed pasture alleys, shown on the plan (single beds, fence line) and in the side section. |
| **Soil & seed view** | **Implemented.** Seed per species in kg, from typical published sowing rates, shared within mixes. Yearly chop-and-drop and cover-crop dry matter as rough ranges. What has to come in: woodchip, buried wood (only where digging is allowed), path chip, yearly compost, fence metres and tree guards. Also in the report. |
| **Move a plant across its row** | **Implemented.** Drag sideways into an edge, bed or alley, or type the offset; it stays within the row footprint. **Not built:** a plant with no row at all. |
| **Mulch path and biomass strip (M8)** | **Implemented.** Any row can now have a mulch path and a strip of chop-and-drop crops on each side, between the tree row and the beds or alley. Order from the centre: row · edge · path · strip · bed. Widths are editable; 0 means none. The strip carries a winter mix (fava, lupin, vetch, oats) and a summer mix (cowpea, lablab, sunn hemp). Each mix is counted by area for seed, and as biomass. A new preset, "Mediterranean fruit row with mulch path and biomass strip", sets this up, and the market alley now includes it. A summer mix is flagged as needing irrigation in Central Portugal. |
| **Fire-safe spacing near buildings** | **Not built yet.** It needs the current official Portuguese fuel-management rules checked first. |

The numbers are planning ranges, not prescriptions:
- **Sowing rates:** typical extension ranges for each species sown alone (e.g. SARE *Managing Cover Crops Profitably*).
- **Biomass yields:** rough practitioner-style ranges. Weigh a few barrows of cuttings on site.
- **Pasture:** legume-rich biodiverse sown pastures are a documented Portuguese practice. On acidic granite soils, check acid-tolerant subterranean clover cultivars and serradela with the seed supplier.

## Tests (local, at the PR head)

| Check | Result |
| --- | --- |
| Frontend unit tests (Jest) | PASS 240 |
| Backend in-process tests | PASS 31 |
| Critical smoke | PASS 10 |
| Living Canvas | PASS 11 |
| Onboarding and journey | PASS 35 |
| Design studio | PASS 48 |
| Scenarios and report (PDF text read back) | PASS 15 |
| Presets, biomass strip, soil & seed, sideways move (desktop and phone) | PASS 55 |
| Storage and recovery, and Portuguese pilot runs | Run separately; results in the PR |
| Docker review, testers and sample persistence | Run in CI |
| Finger drag on a real phone, real printer, real scaled client plan, native Portuguese review, Cloudflare Access with real friends | NOT TESTED (human checks) |

## Honest limits

- **Language:** studio, maps and wishlist screens are English first, using translation keys. Tips, journey, welcome and the pilot are in English, pt-PT and pt-BR.
- **Draft content:** spacing presets and Benjy's fruit-row pattern are drafts for Benjy's review. Giesta is a named plant with no catalogue data or checks.
- **Estimates:** care hours are rough ranges. Mature heights are typical for the plant's layer, not its cultivar.
- **Legal checks:** they cover Portugal's national invasive-species list only, by scientific name. Whether the list is current is not fully confirmed.
- **Emergent:** untouched. Importing there would be a separate, approved step (a new job, credits).
