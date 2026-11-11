# Local review and map closeout

Starting branch: `codex/print-library-integration`, remote and local `7973c543574eaa5e1db37c0e20457b1cb45c45a2`, clean worktree. No newer remote work found.

In Chromium desktop with SwiftShader, the real OpenFreeMap style and a controlled empty local style were each used to create a polygon, select it, move a vertex, save, reload, save and compare polygon coordinates. Both comparisons passed. The local test database contained a polygon and four Terra Draw coordinate-point helpers after reload; helper coordinates matched the polygon's four unique vertices in both cases. This covers these sample geometries, not every legacy map or editing mode; snapshot serialization is unchanged. Real and controlled styles are distinct tests.

MapLibre now has an error-event listener that writes the error to the browser console. In the real-style dev-server trace, the map became ready, the style, source metadata, sprites and glyphs appeared in resource entries, and no MapLibre error event was logged. One initial style request was aborted during development reload, followed by a successful load. Three provider shield-filter warnings and PostHog bot warnings appeared; no universal external-service availability is claimed. Container had dimensions and WebGL2. Physical-device and physical-print testing remain manual.

Review screenshots for the demo copy action and inherited-assumption banner were captured on desktop and 390 px emulated phone, and are linked in `review-package/README.md`. The local startup script is sample-only, uses loopback and an isolated local database name, checks prerequisites and refuses existing `.env` files. Its clean-environment startup was smoke-tested against local MongoDB and returned backend HTTP 200. Shell syntax passed. The trusted-Wi-Fi SSH forwarding option is documented but was not tested on a phone.

Frontend tests: 17 suites, 97 passed; production build passed after the MapLibre error-listener change. The existing webpack dynamic-dependency warning remains. No new product features, deployment or merge.
