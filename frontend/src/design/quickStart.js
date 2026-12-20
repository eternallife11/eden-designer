// The five quick start steps in the studio, ticked from what is really on the plan (nothing is guessed).
export const QS_STEPS = ["land", "scale", "mode", "draw", "grow"];
export const FOCUSES = ["permaculture", "syntropic", "water"];

/** Which steps are done. focus: "permaculture" | "water" | null (stored on the design). */
export function quickStartStatus({ design, scenario, planSource, stageIdx = 0 }) {
  const maps = design?.basemaps || [];
  const map = maps.find(m => m.id === scenario?.basemapId);
  const els = scenario?.elements || [];
  const done = {
    land: !!map,
    scale: !!map?.scale?.mPerPx || planSource === "scaled",
    mode: FOCUSES.includes(design?.focus),
    draw: (scenario?.rows || []).length > 0 || els.length > 0,
    grow: stageIdx > 0,
  };
  const next = QS_STEPS.find(s => !done[s]) || null;
  return { done, next, count: QS_STEPS.filter(s => done[s]).length };
}
