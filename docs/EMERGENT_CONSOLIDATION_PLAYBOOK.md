# Emergent Consolidation Playbook · One Eden Designer

Updated: 15 Sep 2026

## Goal

Stop creating parallel Eden Designer versions and make GitHub the single source of truth.

Use one existing Emergent project as the continuing home, then pull the canonical GitHub branch into a new task associated with that existing project.

## Canonical branch

Use:

`codex/emergent-builders-fest-v2`

This branch contains the latest green Eden Designer runtime plus the current handoff, naming, learning-journey and wider Awakening Eden ecosystem vision.

Do not manually merge the old Emergent projects together. Treat them as historical prototypes / experiments unless a manual Preview reveals a genuinely unique feature that is missing from GitHub.

## The three existing Emergent versions

Likely roles based on the work history:
- **Pre Build Verify** · strongest older full-app candidate
- **Calibration Mobile** · focused calibration / mobile experiment
- **Eden Intake** · earlier intake-focused build

Before choosing the host, open each briefly and record:
- permanent deployment URL, if any
- best visual / UX ideas worth preserving
- anything that appears to exist there but not in the canonical GitHub branch
- whether it is already tied to Builder's Fest submission

Do not spend credits rebuilding these separately.

## Best consolidation workflow

### 1. Choose one Emergent host project

Prefer the project that already has:
- the strongest public deployment / URL
- the most complete user journey
- existing Builder's Fest identity, if already submitted
- the least broken production state

If no existing project is clearly better, use the most complete / stable one and make GitHub canonical from that point onward.

### 2. Start a NEW TASK, but attach it to the EXISTING PROJECT

Emergent separates **projects** from **tasks**. A project can contain multiple tasks.

When starting the GitHub pull task:
- choose the existing Eden Designer project as the task's project association
- do not create another new project if Emergent offers the choice
- then use GitHub → Pull from GitHub
- repo: `eternallife11/eden-designer`
- branch: `codex/emergent-builders-fest-v2`

Important: Emergent documentation says a task cannot be moved to a different project after assignment, so confirm the project association before submitting the task.

### 3. Tell Emergent to CONTINUE, not recreate

First instruction:

> Continue the existing Eden Designer project using GitHub branch `codex/emergent-builders-fest-v2` as the canonical source. Do not rebuild from scratch and do not merge older Emergent prototypes blindly. Read `EMERGENT_START_HERE.md`, `VISION.md`, `docs/AWAKENING_EDEN_ECOSYSTEM_MASTER_VISION.md`, `docs/EMERGENT_BUILDERS_FEST_V2_HANDOFF.md`, `docs/EDEN_EXPERIENCE_NAMING_AND_JOURNEY.md`, `docs/EDEN_GUIDED_LEARNING_PATH.md`, and `docs/EMERGENT_NEXT_SYNC_MAP_QUICK_ADVICE.md` before changing code. Run the existing tests/build first. Then Preview and fix only proven integration, mobile/touch, navigation, persistence, MapLibre/Terra Draw, Eden Mentor, loading/error-state and visual-polish issues. Preserve all existing ecological truth/safety rules.

### 4. Do not merge old code unless it proves unique

If Pre Build Verify or Calibration Mobile contains something visibly valuable that GitHub lacks:
1. name the exact feature
2. inspect its code / behavior
3. reproduce or port only that feature into the canonical GitHub branch
4. test it
5. save it back to the same canonical branch

Do not copy entire old projects into the new one. That reintroduces stale code and regressions.

## Deployment choice

### If the chosen host is already deployed
Prefer **redeploy/update existing** when the task is continuing the same deployed app. Emergent documents that redeploy preserves the same URL, database and app identity while updating code.

### If working from a fork / separate task
Emergent also offers **Replace Existing Deployment**. Use this carefully because it creates a new app identity behind the replacement workflow.

If a Builder's Fest submission is already attached to an existing deployed app, do not assume replacing it preserves contest identity. Prefer updating/redeploying the same app when possible, or confirm with Emergent before replacing a submitted deployment.

## Builder's Fest strategy

If not yet submitted:
1. consolidate into the chosen host
2. Preview and smoke test
3. deploy/redeploy
4. submit that one app
5. keep improving the same app afterward

If already submitted:
- preserve the submitted app identity
- update/redeploy rather than starting another contest app
- verify the public submission link still opens the current deployment

## What Emergent should see about the bigger vision

The Builder's Fest app should remain sharply focused on **Eden Designer**.

Add the wider ecosystem as an elegant secondary layer, not as feature clutter:
- Awakening Eden
- Living Library
- Eden Circle / community
- Eden Mycelium future connection space
- animal rescue / sanctuary project
- regenerative village / living commons vision
- Eden Allies / regenerative experts
- work with Benji / regenerative consulting

Best UI treatment:
- one **Awakening Eden** or **Beyond the Designer** section
- small cards linking outward
- one Founding Circle invitation
- no half-built rescue/community modules inside the land-design navigation

## Suggested "Beyond the Designer" copy

### One living ecosystem

Eden Designer is part of Awakening Eden, a growing regenerative ecosystem connecting land design, learning, community, animal care and real-world regeneration.

**Learn** · Living Library  
**Design** · Eden Designer  
**Ask** · Eden Mentor  
**Find help** · Eden Allies  
**Connect** · Eden Circle / future Eden Mycelium  
**Care for all beings** · animal rescue / sanctuary pathway  
**Live it** · regenerative village / living commons vision

CTA:

**Join the Eden Designer Founding Circle**

For land testers, regenerative practitioners, developers, designers, teachers and aligned supporters who want to help shape the next generation of regenerative design tools.

## Canonical workflow after tomorrow

From this point forward:

**GitHub canonical branch → Emergent pull → Preview → test → fix → Save to GitHub SAME branch → CI → redeploy SAME app.**

No more "Calibration version", "Intake version", "Pre-build version" as separate long-lived products.

Experiments belong on short-lived GitHub feature branches and are merged back only when they pass tests.

## Release gate

Before any public deployment:
- all automated truth tests green
- production build green
- backend regression green
- Quick Advice works
- Photo / Eden Canvas works
- 5 m calibration works
- Possible Futures A/B/C works
- Eden Map / MapLibre / Terra Draw works
- geometry persists after reload
- Water Journey keeps swale vs graded conveyance truth
- Eden Mentor works or clearly falls back safely
- phone/touch journey works
- provider attribution visible
- beginner knows where to start in five seconds
- no critical health-check issue

## What not to do

- do not rebuild from scratch
- do not merge three old Emergent apps wholesale
- do not add another giant module before Preview QA
- do not scrape Google imagery
- do not claim photos are surveys
- do not let AI invent site observations
- do not make water/earthworks engineering prescriptions
- do not bury the beginner under professional complexity

## Definition of done

One Eden Designer project. One canonical GitHub branch. One public deployment. One Builder's Fest submission. One coherent Awakening Eden story.
