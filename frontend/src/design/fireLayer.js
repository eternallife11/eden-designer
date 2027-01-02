// Fire layer: links the studio's scenario (buildings, hazard edges, plants) to the fire rules in rules/fire.js.
// Pure functions; the plan and panel only draw what this returns.
import { checkFireZone, checkFireBuffer, fireBufferBands, fireSettings } from "@/rules/fire";
import { PLANT_MAP } from "@/data/plants";
import { STAGES, plantAt } from "./growth";
import { BUILT_IN_CUSTOM as ROW_PLANTS } from "./rowBuilder";

// Named plants that presets and demo layouts use before the person has registered them in the project.
const BUILT_IN_CUSTOM = Object.fromEntries(ROW_PLANTS.map(c => [c.key, c.customName]));

/** Corners of a building rectangle, with its rotation applied (degrees, about its centre). */
export function buildingPolygon(el) {
  const cx = el.x + el.w / 2, cy = el.y + el.h / 2, a = ((el.rotation || 0) * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return [[el.x, el.y], [el.x + el.w, el.y], [el.x + el.w, el.y + el.h], [el.x, el.y + el.h]]
    .map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
}

/** Scientific name of a plant: catalogue latin, or the "(Latin name)" part of a named custom plant. */
export function latinFor(speciesKey, design) {
  if (PLANT_MAP[speciesKey]?.latin) return PLANT_MAP[speciesKey].latin;
  const custom = BUILT_IN_CUSTOM[speciesKey] || design?.species?.[speciesKey]?.customName || "";
  return custom.match(/\(([^)]+)\)/)?.[1] || "";
}

/**
 * Plants as the fire rules see them, with crowns at maturity (the size that matters for fire), unless a stage is given.
 * Plants removed by management at that stage are left out.
 */
export function firePlants(design, sc, { stageIdx = STAGES.length - 1, management } = {}) {
  const out = [];
  for (const p of sc.plants || []) {
    if (!(Number.isFinite(p.x) && Number.isFinite(p.y))) continue;
    const g = plantAt(p, stageIdx, management);
    if (g.state === "removed") continue;
    out.push({ id: p.id, x: p.x, y: p.y, latin: latinFor(p.speciesKey, design), crownM: 2 * g.r });
  }
  return out;
}

export const FIRE_DEFAULTS = { zoneKind: "forest", settings: {} };
export const fireConfig = (sc) => ({ ...FIRE_DEFAULTS, ...(sc?.fire || {}), settings: { ...(sc?.fire?.settings || {}) } });

/** Everything the plan and panel need: rings per building, bands per hazard edge, warnings, and warnings per plant. */
export function fireOverlay(design, sc, opts = {}) {
  const cfg = fireConfig(sc);
  const s = fireSettings(cfg.settings);
  const buildings = (sc.elements || []).filter(e => e.type === "building");
  const edges = (sc.elements || []).filter(e => e.type === "fire_hazard_edge" && e.points?.length >= 2);
  const plants = firePlants(design, sc, opts);
  const zoneM = cfg.zoneKind === "agricultural" ? s.agriculturalZoneM : s.buildingZoneM;
  const rings = buildings.map(b => ({ id: b.id, el: b, radii: [{ key: "immediate", m: s.immediateZoneM }, { key: "near", m: s.nearZoneM }, { key: "zone", m: zoneM }] }));
  const zone = buildings.length ? checkFireZone({ buildings: buildings.map(buildingPolygon), plants, settings: cfg.settings, zoneKind: cfg.zoneKind }) : { warnings: [] };
  const buffers = edges.map(e => ({ id: e.id, points: e.points, bands: fireBufferBands(cfg.settings), warnings: checkFireBuffer({ edge: e.points, plants, settings: cfg.settings }).warnings }));
  const warnings = [...zone.warnings, ...buffers.flatMap(b => b.warnings)];
  const byPlant = {};
  for (const w of warnings) if (w.type !== "crown_unknown") for (const id of w.plantIds) (byPlant[id] = byPlant[id] || []).push(w.type);
  return { config: cfg, settings: s, rings, buffers, warnings, byPlant, hasBuildings: buildings.length > 0, hasEdges: edges.length > 0 };
}
