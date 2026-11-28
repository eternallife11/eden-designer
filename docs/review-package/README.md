# Eden Designer review package

**Latest (28 Nov 2026):** [Safe to save, safe to share](../31_SAFE_TO_SAVE_AND_SHARE_2026-11-28.md) ([evidence](trust-2026-11-28/)) and the [contour-row pilot with Benjy's checklist](../32_CONTOUR_ROW_PILOT_2026-11-28.md) ([evidence](pilot-2026-11-28/)). Projects are now private: each opens with its own private link kept in the browser that created it.

These artifacts use illustrative demos or a fresh test project; they contain no private land data. This is not a live deployment.

Follow-up tested application commit: `e92e9f5735bfb6f00adbdc96244a989b9538e29e`. [Current map](map-current.png) · [photo calibration](photo-current.png) · [map runtime evidence](map-runtime-evidence.txt) · [fresh-project phone PDF](beginner-current-phone.pdf) · [edge PDF](edge-current.pdf) · [all five rendered edge pages](edge-current-pages.jpg). See the [follow-up checklist](../30_BILINGUAL_WELCOME_AND_JOURNEY_SPRINT_2026-11-11.md#follow-up-verification--11-november-tested-application-e92e9f5735bfb6f00adbdc96244a989b9538e29e) for passed and still-untested combinations.

- [Bilingual welcome: phone](welcome-phone.png) · [desktop](welcome-desktop.png). English/pt-PT welcome only; native-language and subject review pending. The full journey has not been reverified for this checkpoint: see [sprint status](../30_BILINGUAL_WELCOME_AND_JOURNEY_SPRINT_2026-11-11.md#checkpoint--11-november--verification-incomplete).

- [Make this mine: phone](copy-entry-phone.png) · [desktop](copy-entry-desktop.png)
- [Inherited assumptions: phone](copy-assumptions-phone.png) · [desktop](copy-assumptions-desktop.png)
- [Scenario brief in Chromium](scenario-brief.png)
- [Phone palette](palette-phone.png) · [desktop palette](palette-desktop.png)
- [Conceptual strata: phone](strata-phone.png) · [desktop](strata-desktop.png)
- [Phone matrix](matrix-phone.png) · [desktop matrix](matrix-desktop.png)
- [Fresh beginner PDF, phone layout](beginner-phone.pdf) · [desktop layout](beginner-desktop.pdf)
- [Edge-case PDF](edge-plan.pdf) · [all rendered edge pages](edge-pages.jpg)

Five-minute review: (1) compare phone and desktop palette filters; (2) inspect the expandable phone matrix and its editable spacing; (3) follow the beginner PDF from context to the plan; (4) check the edge drawing, its full legend and not-to-scale notice; (5) note any text, controls or warnings that need attention on a real phone and printer. Polygon vertex editing and persistence passed in desktop Chromium; the real basemap rendered in a separate instrumented run, with an aborted style request and style warnings recorded. Physical-device review remains open.

## Run the current app on your laptop

Use an authenticated clone of `eternallife11/eden-designer` and check out the latest `codex/print-library-integration`. Install Docker, Python 3 and Node/Corepack. From the checkout root, start a local MongoDB in one terminal:

```sh
docker run --rm --name eden-review-mongo -p 127.0.0.1:27017:27017 mongo:7
```

In another terminal, prepare dependencies once (a clean checkout without existing `.env` files is required):

```sh
python -m venv backend/.venv
backend/.venv/bin/pip install fastapi==0.110.1 uvicorn==0.25.0 motor==3.3.1 pymongo==4.6.3 python-dotenv 'pydantic>=2.6.4'
cd frontend && corepack yarn install && cd ..
```

Then start both services with one command:

```sh
./scripts/review-local.sh
```

Open `http://localhost:3000` **on that laptop**. The script checks its prerequisites, uses the separate local `eden_review_local` database, binds both services to loopback, refuses existing `.env` files or occupied ports, and does not delete data or overwrite configuration. Press Ctrl-C to stop it; stop MongoDB in its own terminal. If the chosen local database name already contains data, use a separate local MongoDB instance/clean environment. The source repo has no committed frontend lockfile; resolutions can vary. The worker version-match test detects a mismatched MapLibre installation.

## Optional phone review on trusted Wi-Fi

The script deliberately does not listen on the network. If your laptop has an authenticated SSH server and your phone has an SSH client that supports local port forwarding, connect the phone and laptop to the same trusted Wi-Fi and set up forwards **on the phone** for `localhost:3000 → laptop 127.0.0.1:3000` and `localhost:8001 → laptop 127.0.0.1:8001` over SSH to the laptop's private Wi-Fi address. Then open `http://localhost:3000` on the phone. Keep SSH authenticated and private; do not enable router port forwarding or expose services publicly. SSH setup differs by device and is not tested here. If that setup is unavailable, use the screenshots below and review the app on the laptop. Phone emulation is not a physical-device test.

Workspace save failures require retry before leaving; failed edits are not durable offline drafts. Use only illustrative sample data. The app is not ready for private-client data. [Reconciliation](../26_CLAUDE_REVIEW_RECONCILIATION.md) · [Closeout](../27_REVIEW_START_AND_MAP_CLOSEOUT.md).

Latest focused phone-emulation evidence: [touch photo calibration](photo-touch-phone.png). Application code tested: `e92e9f5735bfb6f00adbdc96244a989b9538e29e` (same application tree at `35736e2fbd8e3634a157d7f6e817971240188391`). See the final focused acceptance checkpoint in the sprint document for open automated and human checks. Existing Emergent preview version is unverified; the laptop setup above is the documented route to run this source, not a currently available public preview.
