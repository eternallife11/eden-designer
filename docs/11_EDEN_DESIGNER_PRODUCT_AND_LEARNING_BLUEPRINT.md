# Eden Designer · Product and learning blueprint

9 November 2026 · Awakening Eden · Grow Back Eden

**Design a landscape that becomes more alive.** Eden Designer helps landowners and practitioners observe a place, explore an editable regenerative concept, understand their choices and leave with a plan they can act on. Central Portugal and comparable Mediterranean conditions are the first place lens.

This is the consolidated product direction and implementation handoff. Read the [November modular design brief](https://github.com/eternallife11/eden-designer/blob/main/docs/08_MODULAR_DESIGN_DIRECTION_2026-11-09.md) for detailed sizing, asset provenance and estimating rules, the [500 m² handoff](09_HANDOFF_SYNTROPIC_EDEN_500_2026-06.md) for the saved demo, and [working principles](10_WORKING_PRINCIPLES_AND_PORTABILITY_2026-11-09.md) for the build and hosting approach. The June wording in the handoff filename is historical. The 500 m² demo and art are present in the continuation branch. The handoff reports desktop/mobile flow checks and 36 passing Jest tests. Re-run the checks in a fresh checkout before relying on them for a release.

## One journey, three levels of depth

Offer **Explore a demo** and **Start with my land** as clear entry points. Preserve both the illustrative 25 × 20 m Syntropic Eden demo and the 3.2 ha Quinta da Ansiã example. The smaller demo has a windward hedge, two layered fruit rows, living cover, herbs, shade, compost and a tank concept. Fiona’s Oasis is credited as a visual reference. Keep the plant symbol count distinct from purchase quantities.

Seed mode reveals one decision at a time. Grow mode adds strata, functions, guilds, succession and maintenance. Pro mode adds measurements, client projects, custom templates and reviews as those capabilities mature. All modes share project data and saved work. A user can change depth without starting over.

| Stage | Primary action | Dive deeper |
| --- | --- | --- |
| Meet the land | Resume the existing ten-step intake and record what is known, assumed or still to observe. | **The first design tool is attention.** Take a site walk and mark shade, access and where rain appears to move. |
| Read the place | Review the Living Land Profile. Confirm goals, constraints and the top observations to make next. | Learn how water, slope, existing life, soil and human capacity shape priorities. |
| Choose a pathway | Start with an orchard retrofit, food forest, syntropic row, kitchen garden, soil recovery, habitat, water study or whole-property concept. | Compare what each approach asks of the user in space, water, time and care. |
| Lay out the design | Use the canvas to explore, edit, compare and save. Inspect a plant or system without losing the current selection. | Explain function, context fit, establishment, mature footprint, pruning, cautions and alternatives. |
| Regenerate the design | Review suggestions for living roots, soil cover, biomass, diversity, strata, shade, access and resilience. Show proposed changes before applying. | **Start with the abundance already here.** Identify retained trees, natural regeneration and materials that can be reused. |
| See it grow | Compare planting, years 1/3/5 and maturity as scenarios. Review how space, labour and management change. | Show how a nurse planting can have a different role later and when an observation or pruning decision matters. |
| Take the next step | Review first actions, prerequisites and the existing 90-day plan. Save and print, with a pathway to a practitioner. | **A living design keeps listening.** Revisit a chosen observation after rain or at the next seasonal check. |

The bold lines are original proposed Awakening Eden reflections. Use them sparingly, with clear labels and no fabricated teacher attribution. Contextual learning should help the user make the next decision.

## Learn while designing

Use **Why this fits** for a brief project-aware explanation. Use **Dive deeper** for a dismissible lesson panel or mobile sheet. Use **Explore in the Living Library** for longer guides, field videos and workshops. On closing a lesson, restore focus and return the user to the same step or canvas selection. Keep the main action visible.

Start with authored, versioned lessons using stable IDs. Associate each lesson with a journey step, design object or action. Include a title, one-sentence takeaway, practical exercise, context and limitations, source records and an optional reviewed Library link. Distinguish evidence, practitioner insight, emerging hypotheses, traditional practice, spiritual worldview and what the user actually observed. Show references for factual guidance once consulted and reviewed. Use only owned, licensed or permitted media and acknowledge the specific communities and sources of traditional knowledge.

First reusable lessons: reading rain, mapping what is already alive, layering a food forest, planting through succession, and planning the first 90 days. Later a **7 Days in Eden** path can sequence these lessons into an optional course with progress, practice tasks and a project to work on. Connect guides, Benjy’s field videos, workshops and human review as they become available. Test the value of paid video guidance and group support during a pilot. Previous €22 and €55 offers remain hypotheses with scope to validate.

## Design, plants and planning

- Keep separately legible views for existing site evidence, editable design logic and painted concept vision. Preserve labels, dimensions, observations and measurements as editable data. Use the current painted botanical brand, restrained parchment, forest and water tones, accessible controls and the exact approved 12-fold Lotus asset where used.
- Improve the Living Canvas and object inspector incrementally. Preserve drag/place, save/reload and print. Stage zoom, layers, undo and calibrated basemaps around those core flows. Clearly identify sample geometry, field observations and survey data. Make full labels available in a readable inspector or legend on small screens.
- Build the 500, 750 and 1,000 m² presets plus custom sizes in stages. Fit paths, planting strips, headlands and mature clearance against net plantable space. Distinguish clear working width from row spacing. Capture equipment and implement sizes before suggesting machinery access. Include orchard recovery, biomass, cover crops, alley cropping, productive and pollinator edges, gardens, habitat and conceptual water modules.
- Start with a reviewed subset of existing Mediterranean plants. Record scientific name, functions, strata, succession, mature size, climate and establishment water, management, local risks and provenance. Expand into guilds and plant palettes through tested examples. Use actual project context and the licensed, traceable source workflow in the November brief.
- Explore water observation, roof collection, tanks, infiltration, ponds and overflow as concepts. Track **Concept → Field Checked → Surveyed → Professionally Reviewed** when applicable. Keep unknown levels, drainage and soil conditions explicit. Pair water plans with safe overflow review and fire-aware access prompts.
- Extend action plans from this week and the next season to establishment and ongoing stewardship. Build quantity estimates from editable, dated unit rates, measured quantities, labour, logistics and stated assumptions. Leave missing rates blank. Keep design-only, guided co-creation, installation and establishment care distinct.
- Layer in field photos, voice notes, observations, soil test interpretation and progress over time once project privacy and basic flows are ready. Label indicators **Measured**, **Observed** or **Estimated**. Give practitioners review, collaboration and export tools as demand is demonstrated.

## Eden AI and delivery order

Start with **Explain my design** as optional assistance over project inputs, deterministic recommendations and reviewed learning content. Cite the passages actually used. If AI is unavailable, the authored lesson and core design tools still work. Later add Design, Observe and Act assistance with user review of proposed edits. Keep provider selection separate from hosting. Evaluate local models or an external provider against accuracy, grounding, cost and privacy after the baseline is stable.

1. **Establish the checkout and compare branches.** Start from the saved continuation branch, review the diff with main and carry forward the November documentation. Preserve both demos and record the starting commit. Run the existing checks and verify current app links, which already use the intended domain in the saved source.
2. **Polish and test both demos.** Improve phone label readability and large-plot label overflow. Use the approved painted identity asset and exact geometry master as applicable. Verify the end-to-end journey, plan resizing, save/reload and print at mobile and desktop widths. Record the results and known limitations in a checkpoint.
3. **Ship one complete learning interaction in the preview.** Pilot a rule-backed “Why this fits” and an authored “Dive deeper” lesson for one supported object or step. Verify mobile navigation, focus restoration, readable copy, reference accuracy and preservation of unsaved work. Then extend to the other steps.
4. **Build the private pilot.** Establish project ownership and authenticated access before real private site data. Make a restorable backup plan, compare hosting and persistence costs, and test with a small number of landowners and practitioners. Prepare a concise collaborator/funder brief showing the demos, scope, roles, phased budget and what funding would enable. Regen Waves is a potential collaborator.
5. **Expand from feedback.** Implement reviewed presets, plant palette and guilds, transparent estimating, optional AI, course progression and practitioner directory by demonstrated need. Keep GIS automation, advanced hydrology, native apps and a marketplace as later candidates.

Use one bounded milestone per implementation run. Reuse tested components and supplied artwork. Record checks and remaining issues. Coordinate across Codex, Claude Code and Emergent by reading the same branch and handoffs. The user selects the model and authorizes deployment separately.

## Design to implementation · proposed sequence

After the current alternatives milestone is complete, extend the existing project-linked **Calm next steps** deck into a small implementation checklist. Reuse its stable action IDs, deterministic cards, safety blocks, notes and project persistence. A homeowner needs one understandable next action, prerequisites, priority and a place to record progress; an emerging consultant needs the same project context and a clear record of questions and prerequisites to discuss with a client. Neither workflow implies professional approval.

Keep action completion independent of measurement provenance (measured / estimated / unknown), design status (proposed / existing) and professional-review state. A completed task cannot certify a measurement, survey, water design or safety review. Existing water and fire safeguards remain authoritative. Do not automatically prescribe mineral purchases or earthwork dimensions. Defer billing, full courses, durable offline recovery and expanded schemas.

## Planned bilingual invitation to regeneration

Fold a short, skippable “Why regeneration?” invitation into the existing EN / European Portuguese localization and learning milestones. Keep **Go to my design** immediately available, let returning users continue directly, and make the introduction available later through Learn. The invitation asks what the place could nourish, what relationships already support life, and what practical step comes next. It leads to one optional observation and connects to the Foundations journey without presenting unknowns as measurements. Draft bilingual onboarding, course opening, purpose passage, sources and review conditions are in [the guided learning path](EDEN_GUIDED_LEARNING_PATH.md#planned-bilingual-opening-why-regeneration). Align the proposed seven-foundations learning plan with the eight existing coded Foundations steps before implementation; preserve all existing steps. This is planned content, not a shipped feature.
