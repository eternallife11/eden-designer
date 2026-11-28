# Guided pilot: one contour food-forest row · 28 November 2026

Branch `claude/contour-row-pilot`, stacked on `claude/safe-save-share-2026-11` (PR #8), which is stacked on PR #7.
Route: `/project/:id/contour-row`, also linked as "Contour row" in the project navigation and "Design one contour row" on the landing page.
All testing used anonymised sample data.

## The journey

1. **Your goals:** hopes, favourite harvests and realistic hours per week.
2. **Climate and water:** region, climate pattern, hemisphere, frost, heat, and water for young plants.
3. **The planting line:** length *and how you know it* (measured, estimated, map estimate or unknown), whether the contour was checked on the ground, bed width, slope, aspect, soil depth, drainage and runoff. A line drawn in Map Mode can be chosen; its length follows the bends and is labelled "map estimate (approximate)". Lines over 300 m get a gentle check.
4. **What is already there:** trees, vegetation, access, tools, browsing animals.
5. **Resources:** plants, mulch and biomass, budget and help.
6. **Choose plants, layer by layer:** productive anchors, support/biomass, shrubs, herbs and flowers, ground covers, climbers. Each candidate shows *why it fits* and *what to check*. Plants unsuited to your frost or water are left out with the reason. Species on Portugal's invasive list (nasturtium, prickly pear, amaranth) are never offered.
7. **Plan and care:** planting list with quantity ranges, and phases (before planting, planting, the first two summers, ongoing care). It also gives materials (a mulch volume only when length and width are known), a next-visit observation list, and what is recorded, estimated or still unknown.

Every question allows "I don't know yet". Each group starts with one sentence on why it matters. Sample answers are available and stay labelled as samples in the plan and print.

**Suggestions** are rule-based proposals ("add a support plant", "add living ground cover", "check the contour with an A-frame"). A plant change applies only when you press Accept, and "Undo last plant change" restores the previous list. Answers, drawings and other sections are never changed by a suggestion.

**Existing versus proposed.** In Map Mode, choose Select / edit, tap a shape, then "Mark selected: existing / proposed". The counts appear beside the map, and the pilot shows each line's status.

## Capability audit (28 Nov)

| Capability | Status | Evidence |
| --- | --- | --- |
| Progressive, skippable questions with "why it matters" | Implemented and tested | Browser journey steps 1–3, phone and desktop |
| Honest line length and contour status | Implemented and tested | `rules/contourRow.test.js`; journey step 3 |
| Map line as row (follows bends, approximate) | Implemented and tested | Journey step 3 with a controlled blank map; real tiles not shown in this sandbox |
| Existing vs proposed marking | Implemented and tested (map shapes only) | Journey step 3 |
| Curved-row measurement on the Living Canvas | **Missing** | Canvas paths are straight segments without scale; use Map Mode or a tape measure |
| Layer candidates with reasons, checks and legal blocks | Implemented and tested | 12 rule tests; journey step 6 |
| Quantities only from usable length; spacing ranges shown | Implemented and tested | Rule tests; journey step 6 |
| Succession and strata teaching | Implemented, unverified with users | Short texts on the plants step; not yet reviewed by a learner |
| Establishment, water, protection and care phases | Implemented and tested (logic) | Rule tests for water, runoff and calendar gating |
| Mediterranean calendar gated by climate and hemisphere | Implemented and tested | Rule test; Mentor test |
| Reversible suggestions | Implemented and tested | Rule test; journey step 5 |
| Mentor with row context, honest mode, missing facts | Implemented and tested (local mode) | 3 backend tests; journey step 4 |
| Hosted AI Mentor | Implemented but unverified | No key or model configured; switched off by default (see proposal below) |
| Printable report and portable export with provenance | Implemented and tested | Journey step 8; `pilot-2026-11-28/pilot-phone-report.pdf` |
| Full EN / pt-PT for the pilot | **Missing** | Pilot is English only; only the welcome screen is bilingual |
| Plant data verification | Partial | Catalogue entries are an Eden summary; each candidate says so |
| Physical phone and printer | Not tested | Human review |

## Evidence (28 Nov)

- Frontend: 22 suites, 124 tests passed. Production build passed (only the known MapLibre warning).
- Backend: 20 in-process tests passed, including the Mentor's row context, its pilot answers and calendar gating.
- Browser acceptance, sample data, 390×844 touch phone and 1280×900 desktop: **8 of 8 PASS on both**, with no page errors. See [`review-package/pilot-2026-11-28/`](review-package/pilot-2026-11-28/).

| # | Acceptance item | Phone | Desktop |
| --- | --- | --- | --- |
| 1 | Start an anonymised, private project | PASS | PASS |
| 2 | Record goals and unknowns | PASS | PASS |
| 3 | Proposed row with honest measurement status | PASS | PASS |
| 4 | Ask Mentor; see its real mode | PASS (local guidance) | PASS (local guidance) |
| 5 | Accept a suggestion without losing work; undo | PASS | PASS |
| 6 | Choose candidates and understand assumptions | PASS | PASS |
| 7 | Save, reload, recover from failed and conflicting saves | PASS | PASS |
| 8 | Export with provenance intact | PASS | PASS |

The browser runs drew rows across a zoomed-out map, giving lengths of 811 m and 4 km. That is a test artefact, and it prompted the new length warning.

## Eden Mentor: what it receives, and a hosted-AI proposal (not enabled)

The Mentor receives structured project facts only:
- goals, climate answers and area with its source;
- row length with its source, contour status, slope, soil and drainage;
- chosen plants by layer, and whether sample answers are in use.

It also receives the project name. It does **not** receive free-text notes, existing-tree descriptions, photos or map geometry. It cannot see photos or interpret map shapes, and says so. Hosted AI needs all three of: a server-side key, `EDEN_MENTOR_HOSTED_ENABLED=true` and an explicit `OPENAI_MODEL`. None is set today, so every answer is local guidance.

**Proposal for your decision.** Nothing is enabled. The current code calls OpenAI; moving to Claude would be a small backend change, made only if you approve it.

| Option (Anthropic API, list prices 28 Nov) | Price per 1M tokens (in / out) | Cost per answer* | Cost per 1,000 answers* |
| --- | --- | --- | --- |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.10 / $0.50 | ≈ $0.0004 | ≈ $0.40 |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | $2 / $10 | ≈ $0.008 | ≈ $8 |
| Claude Opus 5.5 (`claude-opus-5-5`) | $4 / $20 | ≈ $0.016 | ≈ $16 |

\*Assumes about 1,500 input and 500 visible output tokens. Thinking tokens add output cost, so real figures will be higher; measure them on a sample.

Cost controls to keep or add:
- the existing per-project rate limit (30 answers per 10 minutes);
- an output cap of about 1,000 tokens per answer;
- low effort for chat;
- a monthly spend limit in the provider console;
- usage logging without project content;
- the explicit opt-in switch.

Suggested pilot: one model for a month with 5–10 testers, a usage review, then decide.

## Prioritised backlog (not implemented)

1. Physical-phone and printer review by Benjy (no code).
2. Native pt-PT review, then translate the pilot and its report.
3. Curved-row measurement on the Living Canvas, or a "walk the row with GPS" option, both labelled approximate.
4. Plant claims with sources and Flora-On native status (plant-library proposal).
5. Flower Power area and presets.
6. Accounts and per-person sharing (needed beyond a small pilot).
7. Hosted Mentor, after you choose a provider and model.
8. Seasonal reminders inside the plan (no scheduling service).

## Benjy's first contour-row checklist

Use sample answers first, then your own land. Do not enter client data until you are happy with the privacy model in doc 31.

1. Run `./scripts/review-local.sh` on your laptop ([setup](review-package/README.md)). It prints the branch and commit; the Projects page shows the same version.
2. Press **Design one contour row**, then "Try it with anonymised sample answers".
3. Walk through steps 1–5. Change two answers to "I don't know yet" and see how the plan changes.
4. In Map Mode, draw your row with "Row / line", choose Select / edit, tap it, and press "Mark selected: proposed". Save Map Mode.
5. Back in the pilot, step 3: "Use this line". Check the length says "map estimate".
6. Step 6: add one anchor, accept a suggestion, then try Undo.
7. Ask Mentor: "What is the smallest useful next step?" Check that it says "Local guidance".
8. Step 7: read the plan. Then use "Printable report and export", print to PDF and export the project file.
9. On your phone (see the Wi-Fi note in the review README): repeat steps 4 and 6 with your finger, and note anything hard to tap or read.
10. Note anything that felt wrong, confusing or untrue. That is the most valuable feedback.
