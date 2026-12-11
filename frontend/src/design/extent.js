// Where the plan's metres come from: a scaled base map, an unscaled one with an assumed width, or a blank sketch.
export const BLANK = { w: 100, h: 60 };
export function planExtent(design, scenario) {
  const map = (design.basemaps || []).find(m => m.id === scenario.basemapId);
  if (!map) return { extent: BLANK, basemap: null, mpp: null, source: "blank" };
  if (map.scale?.mPerPx) return { extent: { w: map.w * map.scale.mPerPx, h: map.h * map.scale.mPerPx }, basemap: map, mpp: map.scale.mPerPx, source: "scaled" };
  const assumed = scenario.assumedWidthM || 100;
  return { extent: { w: assumed, h: (assumed * map.h) / map.w }, basemap: map, mpp: assumed / map.w, source: "unscaled" };
}
