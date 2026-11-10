# Map, photo and print edge checks

Starting commit `0abf7ae53046cb58fb348a1b7c55debff468792e`, clean branch. Local Chromium, FastAPI and isolated MongoDB test projects.

Photo Planner: uploaded the non-private approved mark as a test image, saved, opened Scenario Studio, marked two points as a 5 m reference, saved, reloaded and verified both image data and `visualPlan.scaleCalibration` in the saved project. Screenshot: `/workspace/verified-photo-calibration.png`. This exercises the existing calibration tool in Scenario Studio, not a calibration control inside Photo Planner itself.

Map: page and navigation rendered, but the map remained blank and Save Map Mode stayed disabled after 12 seconds in headless Chromium. Consequently creating/editing/saving a boundary could not be exercised. A separate `curl -IL https://tiles.openfreemap.org/styles/bright` returned HTTP 200; that does not establish the cause of the browser failure. No provider outage is asserted. Screenshot: `/workspace/verified-map.png`. Next diagnose browser WebGL, worker and style errors, then test boundary creation/edit/save/reload and a clear error fallback.

Print: saved an extra zone at x=1200, y=850 with a very long repeated label, removed site dimensions, opened the summary and produced `/workspace/print-edge-check.pdf`. SVG viewBox expanded to `0 0 1330 930`; the full label appears in extracted PDF text and the scale note says not to scale. Earlier checkpoint covers the supported 60 m resize. This is not a comprehensive visual clipping or arbitrary path/extreme symbol-radius test. Physical-device printing remains manual review.

No application fixes, new automated regression tests, deployment, merge, or claim of completed map boundary testing. Next checkpoint should diagnose the blank map and finish geometry editing and print visual edge inspection.
