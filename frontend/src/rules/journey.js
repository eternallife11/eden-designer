// "Winter to Abundance": the eight-step design journey. Status is read from what the project already holds,
// and a person can mark a step done or open again (stored in state.journey.marks). No step is ever required.

const has = (v) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length) && !(typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);
const features = (s) => s?.canvas?.features || [];
const ofType = (s, ...types) => features(s).filter(f => types.includes(f.type));
const rowMembers = (s) => s?.contourRow?.members || [];
const design = (s) => s?.design || {};

export const JOURNEY_STEPS = [
  { id: "s1", tools: ["intake", "field", "row"], tracks: ["all"],
    auto: (s) => (has(s?.intake?.climate) || has(s?.contourRow?.answers?.place) ? "done" : (ofType(s, "observation").length || has(s?.intake) || has(s?.contourRow?.answers) ? "started" : "todo")) },
  { id: "s2", tools: ["wishlist", "map", "photo"], tracks: ["all"],
    auto: (s) => {
      const maps = (design(s).basemaps || []);
      const scaled = maps.some(m => m.scale?.mPerPx) || !!s?.visualPlan?.scaleCalibration;
      const any = maps.length || s?.visualPlan?.underlay || (s?.mapPlan?.features || []).length || Object.keys(design(s).species || {}).length;
      return scaled ? "done" : any ? "started" : "todo";
    } },
  { id: "s3", tools: ["canvas", "map"], tracks: ["all"],
    auto: (s) => (ofType(s, "zone", "path", "building").length || (design(s).zones || []).length ? "started" : "todo") },
  { id: "s4", tools: ["water", "canvas"], tracks: ["all"],
    auto: (s) => (ofType(s, "waterConcept", "swale", "keyline").length || s?.waterSafetyAck ? "started" : "todo") },
  { id: "s5", tools: ["foundations", "row"], tracks: ["all"],
    auto: (s) => (ofType(s, "groundcoverArea").length || rowMembers(s).some(m => ["support", "ground"].includes(m.layer)) ? "started" : "todo") },
  { id: "s6", tools: ["studio", "row", "canvas"], tracks: ["all"],
    auto: (s) => (s?.contourRow?.answers?.arrangement?.arrangement && rowMembers(s).length ? "done" : rowMembers(s).length || Object.values(design(s).scenarios || {}).some(sc => (sc.rows || []).length) ? "started" : "todo") },
  { id: "s7", tools: ["studio", "plants", "list"], tracks: ["all"],
    auto: (s) => { const n = rowMembers(s).length + ofType(s, "plant", "tree").length + (s?.plantPaletteSelections || []).length; return n >= 5 ? "started" : "todo"; } },
  { id: "s8", tools: ["report", "scenarios"], tracks: ["all"], auto: () => "todo" },
];

/** The tool routes each step links to. */
export const JOURNEY_TOOLS = {
  intake: (id) => `/project/${id}/intake`, field: (id) => `/project/${id}/field`, row: (id) => `/project/${id}/contour-row`,
  wishlist: (id) => `/project/${id}/maps`, map: (id) => `/project/${id}/map`, photo: (id) => `/project/${id}/visual-plan`,
  canvas: (id) => `/project/${id}/workspace`, studio: (id) => `/project/${id}/studio`, water: (id) => `/project/${id}/water`, foundations: (id) => `/project/${id}/foundations`,
  plants: (id) => `/project/${id}/palette`, list: (id) => `/project/${id}/planting-list`, report: (id) => `/project/${id}/summary`,
  scenarios: (id) => `/project/${id}/scenarios`,
};

/** A manual mark wins over the automatic reading; the automatic reading is always shown too. */
export function journeyStatus(state = {}) {
  const marks = state?.journey?.marks || {};
  return JOURNEY_STEPS.map(step => {
    const auto = step.auto(state);
    const mark = marks[step.id];
    return { id: step.id, auto, mark: mark || null, status: mark === "done" ? "done" : mark === "open" ? (auto === "done" ? "started" : auto) : auto };
  });
}

export function setJourneyMark(state = {}, stepId, mark) {
  const marks = { ...(state?.journey?.marks || {}) };
  if (mark) marks[stepId] = mark; else delete marks[stepId];
  return { ...(state.journey || {}), marks };
}

/** The first step that is not done: the gentle "next" suggestion. */
export function nextStep(statuses) { return statuses.find(s => s.status !== "done")?.id || null; }
