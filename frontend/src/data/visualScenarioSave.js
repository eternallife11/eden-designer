// Preserve the other scenarios and calibration when saving the active visual plan.
export function saveVisualScenario(previous = {}, drawing, updatedAt) {
  const current = { ...previous, ...drawing, updatedAt };
  const id = previous.activeScenario;
  if (id && previous.scenarios?.[id]) {
    current.scenarios = {
      ...previous.scenarios,
      [id]: { ...previous.scenarios[id], ...JSON.parse(JSON.stringify(drawing)), savedAt: updatedAt },
    };
  }
  return current;
}
