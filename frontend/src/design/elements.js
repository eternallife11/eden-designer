// Regenerative design elements placed on the plan, in metres. Every dimension is editable.
// shape: area (rectangle x,y,w,h, rotation) · line (points, width) · point (x,y, r)
// gate "water": ponds, swales and drainage need the water and earthworks acknowledgement before they are placed.
import { WICKING_DEFAULTS } from "@/rules/gardenWater";

export const ELEMENT_CATEGORIES = ["sketch", "zones", "water", "growing", "habitat", "animals", "access", "structures"];
export const ELEMENTS = {
  // Reading the land and sketching ideas: observations, never earthworks (no water gate, no levels inferred).
  contour_line: { cat: "sketch", shape: "line", widthM: 0.3, fill: "#3B7B7E", dashPattern: [5, 3], sketch: true },
  keyline: { cat: "sketch", shape: "line", widthM: 0.4, fill: "#1f5f8a", sketch: true },
  sketch_line: { cat: "sketch", shape: "line", widthM: 0.3, fill: "#8a5a3a", sketch: true },
  // Editable sketch footprints, including paths. No planting quantities inferred.
  bird_bath: {cat:"habitat", art:true, shape:"point", r:0.6, fill:"#82bcb6", defaultLabel:true},
  frog_refuge: {cat:"habitat", art:true, shape:"point", r:1, fill:"#769764", defaultLabel:true},
  wildlife_pool: {cat:"habitat", art:true, shape:"point", r:2, fill:"#8ac5bc", gate:"water", defaultLabel:true},
  mandala: { cat:"growing", art:true, shape:"point", r:6, fill:"#98b67d", defaultLabel:true },
  herb_spiral: { cat:"growing", art:true, shape:"point", r:1.5, fill:"#aac881", defaultLabel:true },
  potager: { cat:"growing", art:true, shape:"area", w:8, h:8, fill:"#99bd80", defaultLabel:true },
  keyhole: { cat:"growing", art:true, shape:"point", r:2, fill:"#86aa75", defaultLabel:true },
  keyhole_rect: { cat:"growing", art:true, shape:"area", w:4, h:3, fill:"#86aa75", defaultLabel:true },
  greenhouse: { cat:"structures", art:true, shape:"area", w:6, h:4, fill:"#98ccc2", defaultLabel:true },
  raised_mandala: { cat:"growing", art:true, raised:true, shape:"point", r:5, fill:"#a8b970", defaultLabel:true },
  raised_rectangle: { cat:"growing", art:true, raised:true, shape:"area", w:10, h:6, fill:"#a8b970", defaultLabel:true },
  raised_triangle: { cat:"growing", art:true, raised:true, shape:"area", w:8, h:7, fill:"#a8b970", defaultLabel:true },
  zone: { cat: "zones", shape: "area", w: 30, h: 20, fill: "rgba(201,162,107,.10)", stroke: "#8a6b3f", dash: true },
  // A line along a fire hazard (e.g. a neighbouring eucalyptus or pine stand); the fire layer draws the buffer from it.
  fire_hazard_edge: { cat: "zones", shape: "line", widthM: 0.5, fill: "#b3261e", dashPattern: [6, 3] },
  swale: { cat: "water", shape: "line", widthM: 1.5, fill: "#3B7B7E", gate: "water" },
  infiltration_pond: { cat: "water", shape: "point", r: 4, fill: "rgba(59,123,126,.35)", gate: "water" },
  swimming_pond: { cat: "water", shape: "area", w: 12, h: 7, fill: "rgba(59,123,126,.45)", gate: "water" },
  drainage_corridor: { cat: "water", shape: "line", widthM: 3, fill: "rgba(59,123,126,.25)", gate: "water" },
  irrigation_line: { cat: "water", shape: "line", widthM: 0.2, fill: "#2f6f9a" },
  water_tank: { cat: "water", shape: "point", r: 1.5, fill: "#9cc3d4" },
  // A bed watered from below by a lined reservoir; an unglazed clay pot buried to its neck (r = middle of its reach).
  wicking_bed: { cat: "growing", shape: "area", w: 1.2, h: 2.4, fill: "rgba(95,150,170,.45)", stroke: "#3d6f80", defaultLabel: true },
  olla: { cat: "water", shape: "point", r: 0.4, fill: "rgba(184,116,74,.45)", stroke: "#8a4f2c", defaultLabel: true },
  fertility_island: { cat: "growing", shape: "point", r: 3, fill: "rgba(107,143,90,.35)" },
  orchard_block: { cat: "growing", shape: "area", w: 25, h: 15, fill: "rgba(107,143,90,.18)" },
  nursery: { cat: "growing", shape: "area", w: 6, h: 4, fill: "rgba(104,153,115,.35)", stroke: "#426a52", defaultLabel: true },
  raised_bed: { art:true, raised:true, cat: "growing", shape: "area", w: 1.2, h: 6, fill: "rgba(157,190,126,.6)" },
  market_rows: { cat: "growing", shape: "area", w: 10, h: 15, fill: "rgba(157,190,126,.35)", rows: true },
  green_manure: { cat: "growing", shape: "area", w: 10, h: 10, fill: "rgba(201,217,138,.5)" },
  // A planted windbreak line; height and density drive the shelter drawn with the Sectors view.
  windbreak: { cat: "growing", shape: "line", widthM: 3, fill: "#4f7a45", dashPattern: [2, 1.5] },
  silvopasture: { cat: "growing", shape: "area", w: 40, h: 25, fill: "rgba(170,190,120,.2)" },
  building: { cat: "structures", shape: "area", w: 12, h: 9, fill: "rgba(120,110,100,.55)", stroke: "#4d443b", defaultLabel: true },
  pergola: { cat: "structures", shape: "area", w: 3, h: 6, fill: "rgba(138,107,63,.25)" },
  fence: { cat: "structures", shape: "line", widthM: 0.15, fill: "#6d5a45" },
  wooden_post_fence: { cat: "structures", shape: "line", widthM: 0.15, fill: "#805132", dashPattern: [8, 3], defaultLabel: true },
  wire_mesh_fence: { cat: "structures", shape: "line", widthM: 0.15, fill: "#56686c", dashPattern: [1, 3], defaultLabel: true },
  electric_fence: { cat: "structures", shape: "line", widthM: 0.15, fill: "#99642c", dashPattern: [8, 3, 1, 3], defaultLabel: true },
  flowering_fence: { cat: "structures", shape: "line", widthM: 0.6, fill: "#9a6bb0" },
  compost: { cat: "structures", shape: "area", w: 3, h: 2, fill: "rgba(138,107,63,.45)" },
  biomass_area: { cat: "structures", shape: "area", w: 6, h: 4, fill: "rgba(138,107,63,.3)" },
  habitat_island: { cat: "habitat", shape: "point", r: 5, fill: "rgba(63,111,58,.3)" },
  chicken_shelter: { cat: "animals", shape: "area", w: 3, h: 2, fill: "rgba(201,162,107,.6)" },
  paddock: { cat: "animals", shape: "area", w: 20, h: 15, fill: "rgba(201,162,107,.15)" },
  path: { cat: "access", shape: "line", widthM: 0.8, fill: "#b98a5a" },
  machinery_route: { cat: "access", shape: "line", widthM: 3.5, fill: "#cdb88a" },
};

let counter = 0;
export function newElement(type, at, { id, zoneNumber, points } = {}) {
  const def = ELEMENTS[type];
  if (!def) throw new Error(`unknown element ${type}`);
  const eid = id || `e${Date.now().toString(36)}${(counter++).toString(36)}`;
  const base = { id: eid, type, name: "", notes: "", status: "proposed" };
  if (def.shape === "area") return { ...base, x: at[0] - def.w / 2, y: at[1] - def.h / 2, w: def.w, h: def.h, rotation: 0,
    ...(type === "zone" ? { number: zoneNumber || 1 } : type === "wicking_bed" ? { ...WICKING_DEFAULTS } : {}) };
  if (def.shape === "line") return { ...base, points: points?.length >= 2 ? points : [[at[0] - 5, at[1]], [at[0] + 5, at[1]]], widthM: def.widthM,
    ...(type === "path" ? { surface: "woodchip" } : type === "machinery_route" ? { surface: "dirt" } : type === "windbreak" ? { heightM: 8, densityPct: 50 } : {}) };
  return { ...base, x: at[0], y: at[1], r: def.r };
}
export const nextZoneNumber = (elements = []) => Math.max(0, ...elements.filter(e => e.type === "zone").map(e => e.number || 0)) + 1;

/** Bounding box (for zooming to a zone or element). */
export function bboxOf(el) {
  if (el.points) { const xs = el.points.map(p => p[0]), ys = el.points.map(p => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs) || 1, h: Math.max(...ys) - Math.min(...ys) || 1 }; }
  if (el.r != null) return { x: el.x - el.r, y: el.y - el.r, w: el.r * 2, h: el.r * 2 };
  return { x: el.x, y: el.y, w: el.w, h: el.h };
}
export const areaOf = (el) => (el.w != null ? el.w * el.h * (el.type === "raised_triangle" ? 0.5 : 1) : el.r != null ? Math.PI * el.r * el.r : null);
export const needsWaterGate = (type) => ELEMENTS[type]?.gate === "water";
/** Which rows and plants fall inside a zone (by the plant positions). */
export function inZone(zone, plants = []) {
  const { x, y, w, h } = bboxOf(zone);
  return plants.filter(p => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h);
}

/**
 * A copy of a placed element, shifted so both stay visible and easy to grab. The copy is unlocked, keeps size,
 * shape, rotation, plants and notes, and gets a new id (zones take the next free number).
 */
export function duplicateElement(el, { dx = 1.5, dy = 1.5, id, zoneNumber } = {}) {
  const copy = JSON.parse(JSON.stringify(el));
  copy.id = id || `e${Date.now().toString(36)}${(counter++).toString(36)}`;
  delete copy.locked;
  if (Number.isFinite(copy.x)) copy.x += dx;
  if (Number.isFinite(copy.y)) copy.y += dy;
  if (Array.isArray(copy.points)) copy.points = copy.points.map(([x, y]) => [x + dx, y + dy]);
  if (copy.type === "zone") copy.number = zoneNumber || (copy.number || 0) + 1;
  return copy;
}

/**
 * Repeated beds: count copies in a line after the original, east (x) or south (y), with a gap in metres between
 * neighbours. Each copy keeps size, shape and notes (see duplicateElement). Lines are not repeated.
 */
export function repeatElement(el, { count = 3, gapM = 0.6, dir = "east" } = {}) {
  if (el.points) return [];
  const step = (el.r != null ? el.r * 2 : dir === "east" ? el.w : el.h) + Math.max(0, Number(gapM) || 0);
  const n = Math.max(0, Math.min(50, Math.round(count) - 1));
  return Array.from({ length: n }, (_, i) => duplicateElement(el, dir === "east" ? { dx: step * (i + 1), dy: 0 } : { dx: 0, dy: step * (i + 1) }));
}
