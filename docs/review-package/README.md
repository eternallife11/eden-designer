# Eden Designer review package

These artifacts use illustrative demos or a fresh test project; they contain no private land data. This is not a live deployment.

- [Phone palette](palette-phone.png) · [desktop palette](palette-desktop.png)
- [Phone matrix](matrix-phone.png) · [desktop matrix](matrix-desktop.png)
- [Fresh beginner PDF, phone layout](beginner-phone.pdf) · [desktop layout](beginner-desktop.pdf)
- [Edge-case PDF](edge-plan.pdf) · [all rendered edge pages](edge-pages.jpg)

Five-minute review: (1) compare phone and desktop palette filters; (2) inspect the expandable phone matrix and its editable spacing; (3) follow the beginner PDF from context to the plan; (4) check the edge drawing, its full legend and not-to-scale notice; (5) note any text, controls or warnings that need attention on a real phone and printer. Whole-polygon drag and persistence passed in headless Chromium; vertex editing, MapLibre internal errors and physical-device review remain open.

For interactive local review of the application version compared in this reconciliation (the later reconciliation commits change documentation only), check out commit `ce6f97dac8af79d1c6a2fe842f8b914bea94e5e4` in an authenticated clone of `eternallife11/eden-designer`. With Docker, Python and Corepack installed, run these in separate terminals from the checkout root:

```sh
docker run --rm --name eden-review-mongo -p 127.0.0.1:27017:27017 mongo:7
```

```sh
cd backend
python -m venv .venv
. .venv/bin/activate
pip install fastapi==0.110.1 uvicorn==0.25.0 motor==3.3.1 pymongo==4.6.3 python-dotenv 'pydantic>=2.6.4'
MONGO_URL=mongodb://127.0.0.1:27017 DB_NAME=eden_review CORS_ORIGINS=http://localhost:3000 uvicorn server:app --port 8001
```

```sh
cd frontend
corepack yarn install
REACT_APP_BACKEND_URL=http://localhost:8001 corepack yarn start
```

Open `http://localhost:3000` **on that same computer**. These commands mirror the locally tested minimal backend dependencies; the optional external AI integration is not needed. The repository has no committed frontend lockfile, so dependency resolution may vary. The map worker version-match test identifies a mismatch between the installed MapLibre and its bundled worker files. Use isolated sample data; current project ownership and access controls are not a private-client deployment. No shared preview URL is available from this session.

Workspace save failures require retry before leaving; failed edits are not a durable offline draft. The screenshots predate the demo-copy milestone and do not depict its new action.
