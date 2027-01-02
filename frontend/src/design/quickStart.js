// The quick start guides in the studio. Every step is ticked from what is really on the plan (nothing is guessed).
// Two paths, as on the front door:
//  - "garden": Create a garden or food forest — five small steps (bring in land, scale, how to begin, draw, grow).
//  - "land":   Design my land — six steps in design order: Context → Map and scale → Water → Sun and wind →
//              Access and layout → Planting (read the land first, plant last).
export const QS_STEPS = ["land", "scale", "mode", "draw", "grow"];
export const LAND_STEPS = ["context", "map", "water", "sunwind", "access", "planting"];
export const FOCUSES = ["permaculture", "syntropic", "water"];
export const GUIDE_PATHS = ["land", "garden"];

const CONTEXT_TYPES = new Set(["building", "fence", "wooden_post_fence", "wire_mesh_fence", "electric_fence", "flowering_fence", "sketch_line"]);
const WATER_TYPES = new Set(["contour_line", "keyline", "swale", "infiltration_pond", "swimming_pond", "drainage_corridor", "irrigation_line", "water_tank", "olla"]);
const ACCESS_TYPES = new Set(["path", "machinery_route", "zone"]);
const PLANTING_TYPES = new Set(["mandala", "herb_spiral", "potager", "keyhole", "keyhole_rect", "raised_mandala", "raised_rectangle", "raised_triangle", "wicking_bed",
  "fertility_island", "orchard_block", "nursery", "market_rows", "green_manure", "silvopasture"]);

/** Which guide a design follows: chosen on the design, else Water first and imported land follow "Design my land". */
export function guidePath(design) {
  if (GUIDE_PATHS.includes(design?.path)) return design.path;
  if (design?.focus === "water") return "land";
  if (design?.focus) return "garden";
  return (design?.basemaps || []).length ? "land" : "garden";
}

/** Which steps are done, and the next one. */
export function quickStartStatus({ design, scenario, planSource, stageIdx = 0 }) {
  const maps = design?.basemaps || [];
  const map = maps.find(m => m.id === scenario?.basemapId);
  const els = scenario?.elements || [];
  const has = (set) => els.some(e => set.has(e.type));
  const scaled = !!map?.scale?.mPerPx || planSource === "scaled";
  const path = guidePath(design);
  const steps = path === "land" ? LAND_STEPS : QS_STEPS;
  const done = path === "land" ? {
    context: has(CONTEXT_TYPES),
    map: !!map && scaled,
    water: has(WATER_TYPES),
    sunwind: !!scenario?.sectors || !!design?.guide?.sunwind || els.some(e => e.type === "windbreak"),
    access: has(ACCESS_TYPES),
    planting: (scenario?.rows || []).length > 0 || has(PLANTING_TYPES),
  } : {
    land: !!map,
    scale: scaled,
    mode: FOCUSES.includes(design?.focus),
    draw: (scenario?.rows || []).length > 0 || els.length > 0,
    grow: stageIdx > 0,
  };
  const next = steps.find(s => !done[s]) || null;
  return { path, steps, done, next, count: steps.filter(s => done[s]).length };
}
