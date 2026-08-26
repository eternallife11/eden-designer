# Eden Designer — MVP Acceptance Criteria

The MVP is complete enough to demo when a first-time user can finish the core journey without explanation from Benjy or Sofia.

## 1. Entry and orientation
- User understands within the first screen that Eden Designer helps design regenerative land systems.
- Primary CTA is obvious: **Begin with my land**.
- Mobile first screen is readable and uncluttered.

## 2. Project setup
- User can create a project.
- User can enter land/context/goals.
- User can save and return to the project.
- Unknown fields can be skipped without breaking the flow.

## 3. Living Land Profile
- App summarizes known site context.
- App distinguishes known information from missing observations/inference.
- App identifies a small number of meaningful priorities instead of overwhelming the user.

## 4. Pathway/template selection
- User can choose at least orchard regeneration, food forest and syntropic pathway.
- System can generate at least one editable starter pattern per supported pathway.
- Recommended elements have a clear reason/context fit.

## 5. Living Canvas
- User can see a land/base canvas.
- User can place/edit/remove at least plants and simple system/water/biomass elements.
- User can zoom/pan and save without losing work.
- Layout remains usable on tablet and understandable on phone.

## 6. Plant/system information
- Clicking an element exposes useful information.
- User can understand function, fit, establishment and alternatives.
- Data provenance/source fields exist even if not all records are fully populated yet.

## 7. Eden AI
- Explain mode answers “why?”.
- Design mode can suggest an improvement.
- Observe mode gives a field observation rather than pretending it sees the site.
- Act mode converts context into practical next steps.
- AI handles missing context honestly.

## 8. Regenerate My Design
- Function reviews at least: soil cover, living roots, diversity, strata, succession, biomass, water, habitat and management complexity.
- Suggestions are understandable and actionable.
- User can explain/reject/apply recommendations where technically supported.
- No fake scientific score is shown.

## 9. Water/earthwork safety
- Earthwork/water objects show conceptual status.
- App does not present exact engineering certainty from insufficient information.
- Review state supports Concept / Field Checked / Surveyed / Professionally Reviewed.

## 10. Succession
- User can move through Planting / Year 1 / Year 3 / Year 5 / Mature or equivalent states.
- Even if visually simplified, the feature communicates that regenerative design changes through time.

## 11. Action plan
- User can generate a phased Regeneration Plan.
- Plan includes priorities, timing/season and dependencies where relevant.
- User can clearly identify what to do first.

## 12. Save/share/export
- Project persists after refresh/sign-in where applicable.
- User can obtain a shareable or exportable project summary.
- Export clearly distinguishes conceptual design from surveyed/professional plans.

## 13. Awakening Eden pathways
- Living Library pathway is visible but not intrusive.
- Human expert/review pathway is visible.
- User can complete the DIY journey without hiring anyone.

## 14. Mobile / Field Mode readiness
Minimum MVP:
- phone layout works
- photos can be selected/uploaded if project uploads exist
- observations can be entered easily

Field Mode can be expanded later, but the architecture should not prevent it.

## 15. Quality gates
- no obvious dead buttons
- no horizontal overflow on common mobile widths
- readable color contrast
- visible keyboard focus
- meaningful loading/error states
- major flows tested
- no secrets/API keys committed to GitHub
- no copied proprietary/copyrighted datasets hidden inside the repository

## Demo success test

A stranger can go from:

**“I have land and I am unsure where to begin”**

to:

**“I understand the important patterns, I have a regenerative starter design, I know why its elements are there, and I have a phased first action plan.”**

Target experience: approximately ten minutes for the primary demo journey.
