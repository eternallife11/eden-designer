# Design table checkpoint · 9 November 2026

Started at `a60f9c7` on `codex/eden-designer-continuation`. Both demonstrations were opened at 1440 × 1000 and 390 × 844 before changes. The approved painted header mark is copied from Awakening-Eden-Library commit `260967d1e55ee613c312acb85ba8a8b731798892`, `assets/brand/awakening-eden-mark-painted-192.webp`; the approved identity source is that repository's `docs/awakening-eden/design/PREMIUM_BRAND_CONSISTENCY_2026-09-30.md`. The existing demo artwork remains illustrative. No substitute Lotus geometry was added.

The SVG canvas is now ahead of secondary content; labels fit within areas and refer to a full, selectable legend. The selected label can be edited; the library is on demand. The artwork is collapsed until requested. Route splitting defers secondary pages.

## Measurements

Local production build, Chromium headless, local FastAPI and MongoDB, cold cache, external resources blocked consistently, 4× CPU slowdown, 150 ms latency and 1.6 Mbps download. Three runs per case; canvas ready is DOM canvas present plus two animation frames, median. Resource bytes are browser-reported transfer sizes on this local uncompressed server. These are controlled comparative observations, not field performance.

| Demo | Viewport | Ready before → after | Canvas top before → after |
| --- | --- | --- | --- |
| 500 m² | Desktop | 5,125 → 5,551 ms | 1,306 → 505 px |
| Quinta | Desktop | 4,972 → 5,287 ms | 625 → 467 px |
| 500 m² | Phone | 4,959 → 5,108 ms | 1,121 → 742 px |
| Quinta | Phone | 4,907 → 4,890 ms | 1,046 → 678 px |

Initial resource transfer was 709,318 → 707,008 bytes. Loading did not consistently improve; the desktop measurements regressed. Interaction was checked functionally, but before/after interaction latency was not instrumented. Further profiling is needed before claiming a speed improvement.

## Verification

- Baseline: 36 Jest tests and 11 backend API tests passed. After: 38 Jest tests and production build passed.
- Both demos at both sizes: select and edit a long label, save/reload, drag and verify saved coordinates; invoke print and produce an A4 PDF. No browser page errors in those checks.
- 500 m²: resize width to 60 m, reload, and confirm the resized dimensions in the PDF. Quinta has no equivalent plot dimension control.
- Phone and desktop visual checks show no horizontal page overflow at these sizes. Labels are enlarged or abbreviated and full values remain in the legend.

Remaining: the current printable summary does not include the drawing or all ground-cover labels; it prints the existing summary and dimensions. Plot resize does not exist for Quinta. Phone testing used Chromium emulation, not physical devices or a native print dialog. Offline save failure behaviour and project ownership/authentication remain existing limitations. The responsive canvas still requires scrolling on phones. Recheck actual loading and interaction latency on a representative phone and network.
