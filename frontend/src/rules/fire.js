// Fire-safe design checks. Pure functions: the plan passes in buildings, plants and settings; the app draws the result.
// Coordinates are metres on the plan. Buildings are polygons [[x,y],...]; plants are {id, x, y, latin, crownM}.
import { FIRE_RULES_PT, FLAMMABILITY, CHECK_NOTE } from "@/data/fireRules.pt";

/** Current defaults, overridden by the project's own settings ({ruleKey: number}). */
export function fireSettings(overrides = {}) {
  const out = {};
  for (const [k, r] of Object.entries(FIRE_RULES_PT)) out[k] = overrides[k] ?? r.value;
  return out;
}

/** "high" | "medium" | "low" | "unknown", with the entry's status ("to_verify") so the UI can say how sure it is. */
export function flammabilityOf(latin) {
  const s = String(latin || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (!s) return { level: "unknown", status: null };
  const [genus, species] = s.split(" ");
  const hit = FLAMMABILITY.find(f => f.name === `${genus} ${species}`) || FLAMMABILITY.find(f => f.name === genus);
  return hit ? { level: hit.level, status: hit.status, note: hit.note } : { level: "unknown", status: null };
}

function segDist([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function inside([x, y], poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
/** Distance from a point to a building outline (0 when inside it). */
export function distanceToPolygon(p, poly) {
  if (!poly?.length) return Infinity;
  if (poly.length >= 3 && inside(p, poly)) return 0;
  let d = Infinity;
  for (let i = 0; i < poly.length; i++) d = Math.min(d, segDist(p, poly[i], poly[(i + 1) % poly.length]));
  return d;
}

/**
 * Checks plants against the fire-safe zone around buildings. Returns warnings
 * {type, plantIds, distanceM, limitM, ruleKey} with types:
 *   crown_near_building  — crown edge closer to a building than crownToBuildingM
 *   high_flammability    — high-flammability species inside the building zone
 *   crowns_too_close     — two eucalyptus/pine crowns inside the zone closer than crownSpacingHighM
 * A missing crown size is treated as 0 (point), and reported once as "crown_unknown" so the gap stays visible.
 */
export function checkFireZone({ buildings = [], plants = [], settings = {} }) {
  const s = fireSettings(settings);
  const warnings = [];
  const inZone = [];
  const unknownCrown = [];
  for (const p of plants) {
    const d = Math.min(...buildings.map(b => distanceToPolygon([p.x, p.y], b)), Infinity);
    if (!(d <= s.buildingZoneM)) continue;
    const r = p.crownM > 0 ? p.crownM / 2 : 0;
    if (!(p.crownM > 0)) unknownCrown.push(p.id);
    inZone.push({ ...p, r, d });
    const edge = Math.max(0, d - r);
    if (edge < s.crownToBuildingM) warnings.push({ type: "crown_near_building", plantIds: [p.id], distanceM: round(edge), limitM: s.crownToBuildingM, ruleKey: "crownToBuildingM" });
    if (flammabilityOf(p.latin).level === "high") warnings.push({ type: "high_flammability", plantIds: [p.id], distanceM: round(d), limitM: s.buildingZoneM, ruleKey: "buildingZoneM" });
  }
  const high = inZone.filter(p => flammabilityOf(p.latin).level === "high" && /^(eucalyptus|pinus pinaster)/i.test(String(p.latin).trim()));
  for (let i = 0; i < high.length; i++) for (let j = i + 1; j < high.length; j++) {
    const a = high[i], b = high[j];
    const gap = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
    if (gap < s.crownSpacingHighM) warnings.push({ type: "crowns_too_close", plantIds: [a.id, b.id], distanceM: round(Math.max(0, gap)), limitM: s.crownSpacingHighM, ruleKey: "crownSpacingHighM" });
  }
  if (unknownCrown.length) warnings.push({ type: "crown_unknown", plantIds: unknownCrown, distanceM: null, limitM: null, ruleKey: null });
  return { warnings, note: CHECK_NOTE };
}

/**
 * The forestry buffer from a hazard edge inward: open firebreak, then green firebreak, then normal planting.
 * Returns the bands with their start and end distance from the edge.
 */
export function fireBufferBands(settings = {}) {
  const s = fireSettings(settings);
  const open = s.openFirebreakM, green = s.greenFirebreakM;
  return [
    { band: "open", fromM: 0, toM: open, allowed: "no trees: mown, grazed or bare" },
    { band: "green", fromM: open, toM: open + green, allowed: "low-flammability trees and shrubs only" },
    { band: "normal", fromM: open + green, toM: null, allowed: "any planting" },
  ];
}

/**
 * Checks plants against a buffer drawn along a hazard edge (a polyline). Warns for any tree in the open band and for
 * medium/high/unknown flammability plants in the green band.
 */
export function checkFireBuffer({ edge = [], plants = [], settings = {} }) {
  const [open, green] = fireBufferBands(settings);
  const warnings = [];
  for (const p of plants) {
    let d = Infinity;
    for (let i = 0; i + 1 < edge.length; i++) d = Math.min(d, segDist([p.x, p.y], edge[i], edge[i + 1]));
    const level = flammabilityOf(p.latin).level;
    if (d < open.toM) warnings.push({ type: "in_open_firebreak", plantIds: [p.id], distanceM: round(d), limitM: open.toM });
    else if (d < green.toM && level !== "low") warnings.push({ type: level === "unknown" ? "unrated_in_green_firebreak" : "flammable_in_green_firebreak", plantIds: [p.id], distanceM: round(d), limitM: green.toM });
  }
  return { warnings, note: CHECK_NOTE };
}

const round = (v) => Math.round(v * 10) / 10;
