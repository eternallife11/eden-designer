// One honest way to describe a recorded area everywhere (Summary, print, brief, export review).
const SOURCE_LABELS = {
  measured: "measured",
  estimated: "estimated",
  unknown: "source unknown",
};

export function areaSourceLabel(source) {
  return SOURCE_LABELS[source] || "source not recorded";
}

/** Returns null when no area was recorded. Never converts an area into a drawing scale. */
export function describeArea(locate = {}) {
  const m2 = Number(locate?.area_m2), ha = Number(locate?.area_ha);
  let size = null;
  if (Number.isFinite(m2) && m2 > 0) size = `${m2} m² (${Math.round(m2 / 100) / 100} ha)`;
  else if (Number.isFinite(ha) && ha > 0) size = `${ha} ha`;
  if (!size) return null;
  const source = locate?.area_source || null;
  return { size, source, label: areaSourceLabel(source), text: `${size} · ${areaSourceLabel(source)}` };
}

/** "12%" when known, "unknown" otherwise (never "unknown%"). */
export function withUnit(value, unit) {
  return value === undefined || value === null || value === "" ? "unknown" : `${value}${unit}`;
}
