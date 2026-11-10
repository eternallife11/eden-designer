# Eden Designer review package

These artifacts use illustrative demos or a fresh test project; they contain no private land data. This is not a live deployment.

- [Phone palette](palette-phone.png) · [desktop palette](palette-desktop.png)
- [Phone matrix](matrix-phone.png) · [desktop matrix](matrix-desktop.png)
- [Fresh beginner PDF, phone layout](beginner-phone.pdf) · [desktop layout](beginner-desktop.pdf)
- [Edge-case PDF](edge-plan.pdf) · [all rendered edge pages](edge-pages.jpg)

Five-minute review: (1) compare phone and desktop palette filters; (2) inspect the expandable phone matrix and its editable spacing; (3) follow the beginner PDF from context to the plan; (4) check the edge drawing, its full legend and not-to-scale notice; (5) note any text, controls or warnings that need attention on a real phone and printer. Map interaction is not accepted yet.

For interactive local review, check out `codex/print-library-integration`, install the existing frontend and backend dependencies, start a local MongoDB, set `MONGO_URL`, `DB_NAME`, `CORS_ORIGINS`, and `REACT_APP_BACKEND_URL`, then start FastAPI and the React app. See [the local run instructions](../09_HANDOFF_SYNTROPIC_EDEN_500_2026-06.md). Use isolated sample data; current project ownership and access controls are not a private-client deployment. No shared preview URL is available from this session.
