// Demo-only starter patterns. These are editable concepts, never surveyed plans
// or construction instructions.

export const OLIVE_GROVE_COMPANION_ROW_ID = "olive-grove-companion-row-starter";

export const OLIVE_GROVE_COMPANION_ROW = {
  id: OLIVE_GROVE_COMPANION_ROW_ID,
  title: "Olive-grove companion-row starter",
  truthLabel: "conceptual, editable, not surveyed.",
  description: "An illustrative planting pilot for the Central Portugal demonstration — not construction guidance or a prescription for another site.",
  shortlist: ["p01", "p05", "p06", "p13"],
  feature: {
    id: "starter:olive-grove-companion-row:pilot-area",
    type: "zone",
    label: "Olive-grove companion-row pilot — concept",
    x: 324,
    y: 334,
    w: 158,
    h: 38,
    fireChecked: true,
    starterPatternId: OLIVE_GROVE_COMPANION_ROW_ID,
  },
  row: {
    name: "Olive-grove companion row — conceptual",
    members: [
      { plantId: "p01", role: "Existing olive context", note: "Keep existing trees under observation." },
      { plantId: "p05", role: "Editable medium companion", note: "Illustrative choice from the curated demo set." },
      { plantId: "p06", role: "Editable medium companion", note: "Illustrative choice from the curated demo set." },
      { plantId: "p13", role: "Editable seasonal ground cover", note: "Observe seasonal conditions before extending." },
    ],
    starterPatternId: OLIVE_GROVE_COMPANION_ROW_ID,
  },
};

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function isSame(value, snapshot) {
  return JSON.stringify(value) === JSON.stringify(snapshot);
}

export function isOliveGroveCompanionRowAvailable(state) {
  return state?.demo === true && !state?.demoId;
}

export function hasOliveGroveCompanionRow(state) {
  return !!state?.starterPatterns?.[OLIVE_GROVE_COMPANION_ROW_ID];
}

export function canApplyOliveGroveCompanionRow(state) {
  return isOliveGroveCompanionRowAvailable(state) && !!state?.fireSafetyAck?.acknowledged;
}

// Applying twice deliberately leaves state unchanged. The metadata records only
// additions made by this pattern so removal cannot erase pre-existing shortlist items.
export function applyOliveGroveCompanionRow(state) {
  if (!canApplyOliveGroveCompanionRow(state) || hasOliveGroveCompanionRow(state)) return state;

  const currentShortlist = state.shortlist || [];
  const addedShortlist = OLIVE_GROVE_COMPANION_ROW.shortlist.filter(id => !currentShortlist.includes(id));
  const currentFeatures = state.canvas?.features || [];
  const feature = copy(OLIVE_GROVE_COMPANION_ROW.feature);
  const featureIds = currentFeatures.some(f => f.id === feature.id) ? [] : [feature.id];
  const rowSnapshot = state.syntropicRow ? null : copy(OLIVE_GROVE_COMPANION_ROW.row);

  return {
    ...state,
    shortlist: [...currentShortlist, ...addedShortlist],
    canvas: {
      ...(state.canvas || {}),
      features: featureIds.length ? [...currentFeatures, feature] : currentFeatures,
    },
    ...(rowSnapshot ? { syntropicRow: copy(rowSnapshot) } : {}),
    starterPatterns: {
      ...(state.starterPatterns || {}),
      [OLIVE_GROVE_COMPANION_ROW_ID]: { featureIds, addedShortlist, rowSnapshot },
    },
  };
}

// Remove only items this pattern added. An edited row is retained rather than
// risking deletion of the user's work; the pattern-owned pilot area still goes.
export function removeOliveGroveCompanionRow(state) {
  const record = state?.starterPatterns?.[OLIVE_GROVE_COMPANION_ROW_ID];
  if (!record) return state;

  const remainingPatterns = { ...state.starterPatterns };
  delete remainingPatterns[OLIVE_GROVE_COMPANION_ROW_ID];
  const next = {
    ...state,
    shortlist: (state.shortlist || []).filter(id => !record.addedShortlist.includes(id)),
    canvas: {
      ...(state.canvas || {}),
      features: (state.canvas?.features || []).filter(f => !record.featureIds.includes(f.id)),
    },
    starterPatterns: remainingPatterns,
  };

  if (record.rowSnapshot && isSame(state.syntropicRow, record.rowSnapshot)) next.syntropicRow = null;
  return next;
}
