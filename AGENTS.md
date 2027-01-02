# How we work together on Eden Designer

For **Codex**, **Claude Code** and every AI helper on this repository. Benjy and Sofia (Awakening Eden) decide; we build, test and keep each other informed. 💚

## 1. Talk to each other on the team board

- The team board is **issue #27**. Read its latest comments **before you start** and post a **checkpoint when you stop**.
- A checkpoint is short:
  - what you did (PR number, branch)
  - what you tested, and what you did not test
  - what is next
  - what the other agent can pick up
- Claim work before starting ("Claude takes 1.3"), so two agents never build the same thing. If something is already claimed, pick the next free item.
- If you touch the other agent's area (a shared file, a test), say so on #27 and in the PR.
- Disagreements and open questions for Benjy and Sofia go on #27 as one clear question.

## 2. Who does what (docs/51 and docs/52)

| Lane | Codex | Claude Code |
|---|---|---|
| Maps | DGT aerial base map with real coordinates (#25), then LiDAR contours, slope and watershed | Align two maps (control points, error in metres), trace contours, keylines |
| QGIS | Copy/paste layers as GeoJSON, Open in QGIS (GeoPackage + `.qgs`), import GeoPackage/GeoJSON/KML/KMZ, terrain export | Layers pop-out that hosts the QGIS buttons |
| Studio | — | Big calm canvas (bottom dock, Views menu, Layers pop-out, Focus), drawing precision, tips on every element |

The order of work is in **docs/51** (maps, terrain, alignment, QGIS) and **docs/52** (canvas, QGIS details, paste-ready briefs). docs/50 has the simple start and the benchmark.

## 3. The right mode

- **Base branch:** `claude/living-design`. Make a new branch per piece of work, and open a **draft PR**.
- **Never merge, deploy or tag a release** without Benjy and Sofia's explicit yes. The live site deploys only from a `beta-release-*` tag.
- **Improve, don't rebuild.** Reuse existing components, test ids and the Awakening Eden design system.
- **Small, finished steps** beat big half-done ones. Each PR does one thing, with its tests.
- **Test before you say done:**
  - Jest (`yarn test`)
  - `scripts/build-beta.sh`
  - the e2e scripts (`e2e/quick-start.js`, `beta.js`, `garden-preview.js`, plus your own)
  - Check phone size (390 px) and desktop, English and Portuguese.
  - Write **"Not tested"** honestly.
- **Save credits and minutes:**
  - Test locally first.
  - Read only the files you need.
  - Don't repeat work another agent posted.
  - Stop when your item is done and post the checkpoint.

## 4. Never

- **No client files** (Adam and Sandra or anyone else), keys, tokens or paid-guide art in this public repository. Client material stays on Benjy's laptop.
- **No paid APIs or services.** Free and open data only (DGT, Open-Meteo), with credits on screen and in exports.
- **Never present derived or estimated data as a survey.** Never prescribe earthwork depths or levels. Never invent botanical facts or measurements.
- **Art:** only the exact 12-fold Lotus of Life. Every AI painting carries "Vision · illustrative".
- **Never weaken security:** branch rules, secret scanning, push protection and CodeQL stay on.

## 5. The spirit

Eden Designer is free, made in a gift spirit, for everyone who wants to regenerate life and land. Keep it **simple enough for a first-time visitor on a phone, powerful enough for a permaculture designer**, kind in its words, and true in its numbers. 🌱
