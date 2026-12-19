// Water storage calculators: tanks, cisterns, ponds, roof catchment. Pure functions, litres and metres.
// Volumes are geometric; real usable volume is lower (dead water below the outlet, freeboard at the top).

export const RUNOFF_ROOF = 0.8; // common first-estimate share of rain that reaches the tank from a hard roof

export const TANK_TYPES = [
  { id: "metal_above", material: "metal", placement: "above", note: "Galvanised or zincalume steel with a food-grade liner. Does not melt: the best tank for a firefighting reserve." },
  { id: "concrete_above", material: "concrete", placement: "above", note: "Very long-lived and fire-proof; heavy, needs a firm base. Fresh concrete raises water pH for a while." },
  { id: "concrete_in", material: "concrete", placement: "in_ground", note: "Cistern: cool, dark water and no frost or sun damage. Needs an engineer for large sizes and a pump to lift water." },
  { id: "plastic_above", material: "plastic", placement: "above", note: "Light and cheap. Melts in a wildfire: keep it away from fuel and do not count it as the fire reserve. Use a UV-stable, opaque model." },
  { id: "plastic_in", material: "plastic", placement: "in_ground", note: "Only models rated for burial; follow the maker's backfill rules. Buried, it is protected from fire and sun." },
];

/** Round tank: π r² h, in litres. */
export function roundTankLitres({ diameterM, heightM }) {
  if (!(diameterM > 0) || !(heightM > 0)) return 0;
  return Math.round(Math.PI * (diameterM / 2) ** 2 * heightM * 1000);
}

/** Rectangular tank or cistern: l × w × h, in litres. */
export function rectTankLitres({ lengthM, widthM, heightM }) {
  if (!(lengthM > 0) || !(widthM > 0) || !(heightM > 0)) return 0;
  return Math.round(lengthM * widthM * heightM * 1000);
}

/** Rain harvested from a roof: area (plan view, m²) × rain (mm) × runoff share = litres. */
export function roofHarvestLitres({ roofM2, rainMm, runoff = RUNOFF_ROOF }) {
  if (!(roofM2 > 0) || !(rainMm > 0)) return 0;
  return Math.round(roofM2 * rainMm * runoff);
}

/**
 * Pond volume = surface area × AVERAGE depth. When only the deepest point is known, a pond with sloping sides holds
 * roughly half of area × max depth; that shape factor is an estimate and is returned as such.
 */
export function pondVolume({ areaM2, avgDepthM, maxDepthM, shapeFactor = 0.5 }) {
  if (!(areaM2 > 0)) return { litres: 0, estimate: false };
  if (avgDepthM > 0) return { litres: Math.round(areaM2 * avgDepthM * 1000), estimate: false };
  if (maxDepthM > 0) return { litres: Math.round(areaM2 * maxDepthM * shapeFactor * 1000), estimate: true };
  return { litres: 0, estimate: false };
}

/** Days of dry season a store covers at a daily use (L/day). */
export function dryDaysCovered({ litres, dailyUseL }) {
  if (!(dailyUseL > 0)) return null;
  return Math.floor(litres / dailyUseL);
}

/** Polygon area in m² (shoelace), for ponds and catchments drawn on the plan in metres. */
export function polygonAreaM2(points = []) {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

export const FIRE_ACCESS_NOTE = "Mark where a fire engine can reach this water: a firm, turnable track and a hard standing close to the edge. Ask the local bombeiros which hose coupling and suction depth they use.";
