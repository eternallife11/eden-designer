// Paths, roads and fences: lengths, areas and material volumes for the plan. Planning figures in metres, to check on site.
// Woodchip paths belong to gardens and food forests; the access to the garden is often dirt or gravel; the road in is dirt,
// gravel or paved. Depths are typical planning depths, editable per path.
import { polylineLength } from "./geometry";
import { ELEMENTS } from "./elements";

export const SURFACES = {
  woodchip: { depthM: 0.1, material: true },   // 10 cm settles to about 5–7 cm; topped up each year
  gravel: { depthM: 0.1, material: true },     // over a firm base; check what the ground needs
  dirt: { depthM: 0, material: false },
  grass: { depthM: 0, material: false },
  paved: { depthM: 0, material: false },
};
export const SURFACE_IDS = Object.keys(SURFACES);
export const PATH_TYPES = new Set(["path", "machinery_route"]);
export const FENCE_TYPES = new Set(["fence", "flowering_fence", "wooden_post_fence", "wire_mesh_fence", "electric_fence"]);
export const DEFAULT_SURFACE = { path: "woodchip", machinery_route: "dirt" };
export const DEFAULT_POST_SPACING_M = 2.5;
// Areas that are commonly fenced: the panel offers "fence around" for every area element.

const r1 = (x) => Math.round(x * 10) / 10;

export const surfaceOf = (el) => el.surface || DEFAULT_SURFACE[el.type] || "woodchip";
export const depthOf = (el) => (el.depthM != null ? el.depthM : SURFACES[surfaceOf(el)]?.depthM ?? 0);
export const lineLength = (el) => (el?.points ? polylineLength(el.points) : 0);
/** Perimeter of an element (the panel's "fence around"). */
export const perimeterOf = (el) => el?.type === "raised_triangle"
  ? el.w + 2 * Math.hypot(el.w / 2, el.h)
  : (el?.w != null ? 2 * (el.w + el.h) : el?.r != null ? 2 * Math.PI * el.r : 0);
/** Posts for a straight run: one at each end plus one every spacing. */
export const postsFor = (lengthM, spacingM = DEFAULT_POST_SPACING_M) => (lengthM > 0 ? Math.ceil(lengthM / Math.max(0.5, spacingM)) + 1 : 0);

/** One path or road: length, area and the material it needs at its depth. */
export function pathQuantities(el) {
  const lengthM = lineLength(el), areaM2 = lengthM * (el.widthM || 0), surface = surfaceOf(el), depthM = depthOf(el);
  return { surface, lengthM: r1(lengthM), areaM2: r1(areaM2), depthM, volumeM3: SURFACES[surface]?.material ? r1(areaM2 * depthM) : 0 };
}
/** One fence line, or the fence around an area element. */
export function fenceQuantities(el) {
  const lengthM = FENCE_TYPES.has(el.type) ? lineLength(el) : el.fenced ? perimeterOf(el) : 0;
  return { lengthM: r1(lengthM), posts: postsFor(lengthM, el.postSpacingM || DEFAULT_POST_SPACING_M) };
}

/** Totals for the scenario: paths and roads by surface, and fencing from fence lines and fenced areas. */
export function accessTotals(scenario = {}) {
  const bySurface = {}; const fence = { lengthM: 0, posts: 0, lines: 0, areas: 0 };
  for (const el of scenario.elements || []) {
    if (PATH_TYPES.has(el.type) && el.points) {
      const q = pathQuantities(el); const s = (bySurface[q.surface] ||= { lengthM: 0, areaM2: 0, volumeM3: 0, count: 0 });
      s.lengthM += q.lengthM; s.areaM2 += q.areaM2; s.volumeM3 += q.volumeM3; s.count++;
    }
    if (FENCE_TYPES.has(el.type) || (ELEMENTS[el.type]?.shape !== "line" && el.fenced)) {
      const q = fenceQuantities(el); if (!q.lengthM) continue;
      fence.lengthM += q.lengthM; fence.posts += q.posts; if (FENCE_TYPES.has(el.type)) fence.lines++; else fence.areas++;
    }
  }
  for (const s of Object.values(bySurface)) { s.lengthM = r1(s.lengthM); s.areaM2 = r1(s.areaM2); s.volumeM3 = r1(s.volumeM3); }
  fence.lengthM = r1(fence.lengthM);
  return { bySurface, fence, empty: !Object.keys(bySurface).length && !fence.lengthM };
}
