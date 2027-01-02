// Where the plan's metres come from: a scaled base map, an unscaled one with an assumed width, or a blank sketch.
export const BLANK = { w: 100, h: 60 };
export function planExtent(design, scenario) {
  const map = (design.basemaps || []).find(m => m.id === scenario.basemapId);
  if (!map) return { extent: BLANK, basemap: null, mpp: null, source: "blank", image: null };
  if (map.scale?.mPerPx) return { ...placeMap(map.w * map.scale.mPerPx, map.h * map.scale.mPerPx, map.northDeg), basemap: map, mpp: map.scale.mPerPx, source: "scaled" };
  const assumed = scenario.assumedWidthM || 100;
  return { ...placeMap(assumed, (assumed * map.h) / map.w, map.northDeg), basemap: map, mpp: assumed / map.w, source: "unscaled" };
}

/** Normalised north bearing: where north points on the image, in degrees clockwise from the image's top (0–359). */
export const normNorth = (deg) => { const d = Math.round(Number(deg) || 0) % 360; return d < 0 ? d + 360 : d; };

/**
 * The plan keeps north at the top. A map whose north points elsewhere is turned by -northDeg about its centre,
 * and the plan grows to the turned image's bounding box. Turning keeps metres per pixel, so the scale stays true.
 * Returns the plan extent and where the image sits in it (metres, rotation in degrees about the image centre).
 */
export function placeMap(W, H, northDeg) {
  const n = normNorth(northDeg), a = (n * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  const w = n % 180 === 0 ? W : n % 90 === 0 ? H : W * c + H * s;
  const h = n % 180 === 0 ? H : n % 90 === 0 ? W : W * s + H * c;
  return { extent: { w, h }, image: { x: (w - W) / 2, y: (h - H) / 2, w: W, h: H, rot: n ? -n : 0 } };
}
