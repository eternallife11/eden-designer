# Studio integration checkpoint · 9 November 2026

Integration base: `8e6e6035c5934f1aac7e677c581ec26e1d0ce213`. The older polish commit `de9e00290e6cbbbed0200bf4e931b554347579b2` is preserved on `codex/design-table-polish-source` and verified remotely. Its canvas and branding changes were ported onto the advanced integration application; integration's routes and navigation were retained. The painted mark is byte-identical to the approved Awakening Eden Library source noted in the original checkpoint. No Lotus geometry was added.

Validation on local production build with FastAPI and MongoDB:
- `CI=true corepack yarn test --watchAll=false --runInBand`: 14 suites, 91 tests passed.
- `REACT_APP_BACKEND_URL=http://localhost:8001 corepack yarn build`: passed.
- `REACT_APP_BACKEND_URL=http://localhost:8001 pytest backend/tests -q`: 13 passed, including deterministic Mentor fallback; no paid AI call.
- Chromium desktop 1440 × 1000 and phone emulation 390 × 844: both demos opened; edited labels persisted after reload; drag coordinates persisted; print action invoked and A4 PDFs generated. The 500 m² width of 60 m persisted and appeared in print. Quinta has no dimension control.
- Advanced route smoke: Map, Photo Planner, Scenario Studio, Water Journey, Palette, Syntropic Studio and Mentor loaded without page errors. Scenario A saved and survived reload. Photo canvas appeared; map drawing, external basemap loading, photo upload/calibration, Water Journey interactions and physical-device use were not fully verified.
- Screenshots were captured locally at `/workspace/after-{eden500,portugal}-{desktop,phone}.png`; 390 px captures had no horizontal page overflow. These files are local evidence, not versioned artifacts.

The old continuation performance baseline in `13_DESIGN_TABLE_CHECKPOINT_2026-11-09.md` is historical and does not measure this advanced integration. No speed claim is made for the combined app. Existing printable summaries omit the editable drawing and some labels. Real phone, actual print dialog, thorough advanced interaction tests, and project ownership/access remain review gates. This checkpoint has not been deployed or merged to main.
