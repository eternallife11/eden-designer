# Knowledge Garden · Eden Designer

The living knowledge behind Eden Designer: Benjy and Sofia's methods, tips, soil checks, row patterns, rules and the guiding library, kept as small files the app can read and people can review.

> One seed of knowledge, many expressions. The same file feeds the tips in the app, the Mentor, the guides and the Academy.

## What lives here

| Folder | What it holds | Used by |
|---|---|---|
| `methods/` | The Abundant Edge (both sides of every tree row), Hügel mound, logs on top (gentle start) and mulch edges, six soil checks | Prepare step, edge tips |
| `patterns/` | Row patterns. The Mediterranean fruit row is a **draft** until Benjy replaces it | Design step, See it grow |
| `rules/` | Non-negotiables: never plant eucalyptus or acacia; we don't pile and burn, we use the biomass on the land and in the surroundings, and we never use chemicals | Mentor, tips, plant pickers |
| `tips/` | Tap-a-thing tips in plain words, each with evidence labels | Every element on the map |
| `sources/` | The guiding library (bibliographic only) and free resources to link | "Learn deeper", Mentor citations |
| `guides/` | Awakening Eden's own guides and offers, with link status | "Learn deeper", Share step |
| `images/` | Example drawings in the app's style (SVG, light palette) | Docs, guides, tests, future app screens |

See also `../DATA_SOURCE_REGISTRY.md`, `../RESEARCH_AND_AI_RULES.md` and `../MEDITERRANEAN_STARTER_SCHEMA.md`; this folder follows them.

## Example images

![Abundant Edge on both sides of a tree row](images/abundant-edge-both-sides.svg)

![Growth storyboard](images/growth-storyboard-abundant-edge.svg)

The images are drawn with the same code as the "Grow your land" prototype: simple, clear shapes in the Awakening Eden palette (water blue, soil brown, plants green, sun gold). They are concept drawings, not measured designs and not AI pictures. The growth strip always carries the line "Concept sequence · general patterns, not a prediction for any land".

## Rules for every entry

1. **Summaries and citations, never copied book text.** Name the book or teacher; write the idea in our own words. Raw notes, PDFs and paid course material stay in Benjy and Sofia's private Drive.
2. **Label every claim:** `evidence`, `practitioner`, `emerging`, `tradition`, `worldview` or `portugal-law`.
3. **Mediterranean first.** Central Portugal conditions unless an entry says otherwise. No tropical recipes copied unchanged.
4. **No invented numbers.** No measurements, depths or earthwork prescriptions. Depth and width are set on site.
5. **Invasive species are lessons, never planting suggestions.** Tagasaste stays conditional: check taxon, law, site and escape risk; pair with native giesta.
6. **Licences are respected.** Link to open resources; import data only where the licence allows it.
7. **Status.** Every file says `draft-for-benjy-review` until Benjy or Sofia approve it. Approved entries change to `approved` with a date.

## How the app will use it (next build step)

- Tips and layers are loaded from these files instead of being written into components.
- The Mentor answers with these files as its first source and names the source it used.
- "Learn deeper" lines link to `guides/` and `sources/free-resources.json`, showing only links that are confirmed.
- Portuguese versions sit beside the English ones (`tips.pt-PT.json`, `tips.pt-BR.json`) once the English is approved.

Nothing in this folder is published, merged or deployed without Benjy and Sofia's yes.

Run `node knowledge/garden/validate.mjs` to check the files.
