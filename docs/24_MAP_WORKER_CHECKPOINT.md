# Map worker and fresh-project checkpoint

Started from `193125ecd3d704e4d031ea04e60a7261aa3293ca` after checking the remote and PR #7. No earlier print or review package work was repeated.

## Diagnosis and fix

Instrumentation installed before navigation captured console messages, uncaught errors, requests, HTTP responses, worker creation/errors, container dimensions and WebGL2. In the failing production build the worker was constructed with an empty URL and emitted a worker error. The compiled MapLibre code shows its `import.meta.url` had become `file:///workspace/.../maplibre-gl.mjs`, so MapLibre returned an empty worker URL for a non-HTTP source. This is an application build integration defect. Container was 1206 × 446 CSS px and WebGL2 was available. The browser fetched the real style JSON, sprite JSON/PNG and source metadata before the worker failure; HTTP 200 alone did not establish a working map.

Set MapLibre's worker URL to same-origin, version-matched 6.9.0 worker and shared modules under `public/maplibre`; their license is included. A regression test compares the vendored files with the installed dependency so a version mismatch is caught. Select mode now enables polygon, line and point dragging and polygon/line coordinate editing. Existing saved project schema is unchanged.

After the fix, the real style became ready and the browser resource list included the style, source metadata, sprites and glyphs. The console recorded three OpenFreeMap shield-filter warnings; no worker error was recorded. No internal MapLibre `error` event listener was instrumented, so absence of such events is not asserted.

## Geometry checks

Real OpenFreeMap style: in headless Chromium with SwiftShader, created a polygon, selected and dragged it, saved, reloaded, saved again and compared restored coordinates with the edited coordinates: passed. [Screenshot](review-package/map-edited-real.png).

Controlled empty local style: repeated the same create, drag, save, reload and coordinate comparison: passed. [Screenshot](review-package/map-edited-local.png). This is not proof of real basemap availability. The browser test did not verify vertex editing or a physical device. Terra Draw coordinate-point helper features remain in snapshots; removing them without validating its restoration semantics could break existing maps.

## Fresh projects and validation

Fresh measured and unknown area projects: saved area provenance, added a path, edited its label and verified persistence after reload. With no site dimensions, print summary said “Not to scale” in both cases. Previous doc 23 covers the full estimated-area combined journey on desktop and phone emulation. No new schema or ecological measurements were introduced.

`CI=true corepack yarn test --watchAll=false --runInBand`: 17 suites, 97 tests passed. Production build passed. A targeted browser script checked geometry against the running build. Physical-device map use, actual physical printing, and full MapLibre event tracing remain manual review; do not represent this as universal basemap availability. The worker files are derived unmodified from the pinned dependency; update them with MapLibre versions and retain the version-match test. No deployment or merge.
