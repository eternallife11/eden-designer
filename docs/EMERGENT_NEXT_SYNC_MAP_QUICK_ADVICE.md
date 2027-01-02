# Emergent next sync · Map Mode + Quick Advice

Updated: 13 Sep 2026

## Source branch

Sync / pull this exact branch into the existing Emergent Eden Designer project:

`release/builders-fest-v2`

Do **not** create a new blank project and do **not** rebuild the application from scratch.

Historical rollback stays untouched:

`release/builders-fest-v1`

## What this checkpoint adds

- Quick Advice: simple project-aware “what could I plant now?” entry point
- safe soil-care / amendment guidance for mulch, compost, manure, minerals and biochar
- field-marked existing trees can feed the Quick Advice tree count
- 5 m / 10 m / custom image calibration in Scenario Studio
- approximate metre labels on calibrated photo-canvas lines
- MapLibre + Terra Draw geographic Map Mode
- editable point / line / polygon / freehand / select geometry
- geographic line-length calculation
- saved/restored GeoJSON-like Terra Draw features in `state.mapPlan`
- manual coordinate navigation and opt-in device geolocation
- Map Mode is lazy-loaded so the large geographic stack does not inflate the normal beginner entry bundle as much

## New dependencies

`frontend/package.json` now includes:

- `maplibre-gl` `6.9.0`
- `terra-draw` `1.33.0`
- `terra-draw-maplibre-gl-adapter` `1.4.1`

The repository currently has no committed `yarn.lock`. When Emergent installs dependencies, if it generates a stable `frontend/yarn.lock`, preserve and save that lockfile rather than repeatedly resolving dependencies from scratch.

## Copy/paste prompt for Emergent

> Continue the EXISTING Eden Designer project from GitHub branch `release/builders-fest-v2`. Do not rebuild, redesign from scratch, or remove working features. First read `docs/EMERGENT_BUILDERS_FEST_V2_HANDOFF.md`, `docs/MAP_QUICK_ADVICE_AND_RELEASE_WORKFLOW.md`, and this file. Install the existing package dependencies with the project package manager. Preserve all truth/safety rules, especially unknowns remain unknown, images are not silently interpreted as surveys, and water/earthworks remain concept-only until field checked and professionally reviewed where required.
>
> Before changing code, run the existing frontend truth tests, production build, and backend regression tests. Then open Preview and manually test these exact flows: Quick Advice, Photo/Canvas upload and drawing, 5 m calibration in Scenario Studio, A/B/C scenario saving/loading, MapLibre Map Mode, Terra Draw point/line/polygon/freehand/select editing, geographic line-length display, saved geometry after reload, Water Journey, and Eden Mentor. Test at a mobile phone viewport with touch interaction.
>
> Do not add a new major feature in this pass. Fix only integration, dependency, runtime, mobile/touch, navigation, persistence, attribution, loading/error-state, and visual-polish issues discovered in the walkthrough. Keep MapLibre provider attribution visible. Do not add or scrape Google Maps/Google Earth imagery. User-supplied imagery remains the Photo/Canvas path unless a properly licensed provider is explicitly integrated later.
>
> Run Emergent’s Pre-Deployment Health Check after the Preview walkthrough. If green, report: (1) tests run, (2) manual journeys passed, (3) anything fixed, (4) remaining warnings, (5) exact deployment URL/preview URL. Do not deploy if there is a critical health-check issue.

## Preview smoke journey

1. Create a Quick Project.
2. Enter region, realistic winter minimum, goals and basic soil information.
3. Open **Quick advice**.
4. Enter 3 existing trees, or mark existing-tree observations first and use that count.
5. Check that hard-frost projects do not surface unverified/tender warm species as confident “plant now” choices.
6. Check amendment guidance: no automatic lime/gypsum/basalt, no blanket ripping, manure source/maturity caveat visible.
7. Open **Photo plan** and upload a field photo or legal reference image.
8. Draw one food-forest row, one access line and one ecological element.
9. Open **Compare** and choose **Mark a 5 m reference**.
10. Tap two known endpoints, accept 5 m, confirm approximate metre labels appear on drawn lines.
11. Save current sketch as Scenario A.
12. Alter the sketch, save Scenario B, then load A again.
13. Open **Map**.
14. Confirm OpenFreeMap / MapLibre renders and attribution is visible.
15. Draw a line, a polygon and a point using Terra Draw.
16. Edit/select geometry and confirm total line length responds.
17. Save Map Mode, reload the project, confirm the saved geometry returns.
18. Test optional device geolocation only after explicit permission.
19. Open **Water** and confirm level swales remain distinct from graded diversions.
20. Ask Eden Mentor: “What is still unknown before I act on this design?”
21. Repeat the essential drawing/editing flow at a phone-size viewport and, if available, a real phone/touch device.

## Manual visual QA

A human reviewer should answer yes to these before deployment:

- Is the beginner next action obvious within five seconds?
- Does Quick Advice feel simpler than the full Designer rather than duplicating it?
- Is “Photo plan” visually distinct from geographic “Map” mode?
- Does the 5 m calibration feel understandable without reading documentation?
- Are approximate measurements clearly labelled as approximate?
- Can a user move between Quick Advice → Photo → Compare → Map → Plants without getting lost?
- Are buttons large enough for outdoor touch use?
- Does Map Mode remain useful on a phone without trapping page scroll or touch gestures?
- Is provider attribution still visible?
- Are error/loading states calm and helpful?
- Does the interface still feel like an Awakening Eden field journal rather than generic GIS software?

## Known technical items to inspect, not automatically rewrite

- The current CRA/CRACO stack compiles successfully but has older dependency warnings. Do not perform a framework migration inside the contest stabilization pass.
- MapLibre/Terra Draw are lazy-loaded into a separate map chunk. Preserve code splitting.
- The production build currently emits a generic “Critical dependency: the request of a dependency is an expression” warning while still compiling successfully. Identify its package/source in Preview/dependency diagnostics before deciding whether it needs action. Do not suppress a warning blindly.
- Terra Draw mobile coordinate editing should be manually tested in the real scrolling layout.
- No automatic computer-vision site diagnosis is enabled. Photo-based advice uses user-recorded site facts and user-marked observations unless a future explicit opt-in visual-analysis feature is built.

## Release discipline

Use:

**green CI → Preview → manual scenarios → Pre-Deployment Health Check → fix only proven issues → rerun → Publish/Deploy**

Do not add another large module before this checkpoint has survived the full user journey.
