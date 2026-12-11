// Several independent design scenarios on one property, and their comparison.
// A scenario is a deep copy: editing one never changes another.
import { emptyScenario } from "./model";
import { newRow, regenerateRow, ROLES } from "./rowBuilder";
import { newElement, areaOf } from "./elements";
import { polylineLength } from "./geometry";
import { plantAt, bedLight } from "./growth";
import { crossSection } from "./edges";
import { PLANTS } from "@/data/plants";

export const SCENARIO_IDS = ["A", "B", "C"];
export const deepCopy = (x) => JSON.parse(JSON.stringify(x));

export function copyScenario(design, fromId, toId, name) {
  const src = design.scenarios?.[fromId] || emptyScenario(fromId);
  return { ...design, scenarios: { ...design.scenarios, [toId]: { ...deepCopy(src), id: toId, name: name ?? src.name } } };
}
export function renameScenario(design, sid, name) {
  return { ...design, scenarios: { ...design.scenarios, [sid]: { ...(design.scenarios[sid] || emptyScenario(sid)), name } } };
}

const byLatin = (latin) => PLANTS.find(p => p.latin === latin)?.id;
const rowAt = (sc, id, y, x0, x1, opts) => { const row = { ...newRow(id, [[x0, y], [x1, y]], opts) }; return regenerateRow({ ...sc, rows: [...sc.rows, row] }, row); };
function setRole(sc, rowId, role, species, everyM, firstAtM) {
  const rows = sc.rows.map(r => (r.id === rowId ? { ...r, roles: { ...r.roles, [role]: { species, everyM, firstAtM } } } : r));
  return regenerateRow({ ...sc, rows }, rows.find(r => r.id === rowId));
}
const place = (sc, type, at, patch = {}) => ({ ...sc, elements: [...sc.elements, { ...newElement(type, at, { id: `${type}-${sc.elements.length + 1}`, zoneNumber: patch.number }), ...patch }] });

/**
 * Demo layouts for comparing directions (written for the 100 × 60 m blank sketch; they are starting points to adapt,
 * never a client's measured design). The names follow the three directions discussed for a first consulting project.
 */
export const TEMPLATES = {
  hybrid: (sid) => {
    let sc = { ...emptyScenario(sid), name: "Hybrid orchard, four raised beds and market-garden rows" };
    sc = place(sc, "zone", [30, 30], { x: 5, y: 5, w: 50, h: 50, number: 1, name: "Orchard" });
    sc = place(sc, "zone", [80, 30], { x: 60, y: 5, w: 35, h: 50, number: 2, name: "Kitchen and market garden" });
    for (let i = 0; i < 3; i++) sc = rowAt(sc, `r${i + 1}`, 15 + i * 14, 8, 52, { name: `Orchard row ${i + 1}` });
    for (let i = 0; i < 4; i++) sc = place(sc, "raised_bed", [65 + i * 3, 14], { name: `Raised bed ${i + 1}` });
    sc = place(sc, "market_rows", [80, 40], { w: 20, h: 18, name: "Market-garden rows" });
    sc = place(sc, "path", [60, 30], { points: [[57, 5], [57, 55]], name: "Main path" });
    return sc;
  },
  syntropic: (sid) => {
    let sc = { ...emptyScenario(sid), name: "Syntropic orchard with vegetables between the rows and two raised beds" };
    sc = place(sc, "zone", [45, 30], { x: 5, y: 5, w: 75, h: 50, number: 1, name: "Syntropic orchard" });
    for (let i = 0; i < 4; i++) {
      sc = rowAt(sc, `r${i + 1}`, 10 + i * 11, 8, 78, { name: `Syntropic row ${i + 1}` });
      sc = setRole(sc, `r${i + 1}`, "understory", [byLatin("Solanum lycopersicum"), byLatin("Lactuca sativa"), byLatin("Allium cepa")].filter(Boolean));
    }
    for (let i = 0; i < 2; i++) sc = place(sc, "raised_bed", [86 + i * 3, 20], { name: `Raised bed ${i + 1}` });
    return sc;
  },
  guilds: (sid) => {
    let sc = { ...emptyScenario(sid), name: "Orchard guild mosaic with fertility islands and a compact kitchen garden" };
    sc = place(sc, "zone", [35, 30], { x: 5, y: 5, w: 60, h: 50, number: 1, name: "Guild mosaic" });
    const spots = [[15, 15], [35, 12], [55, 18], [20, 35], [42, 32], [60, 40], [28, 50], [50, 50]];
    spots.forEach((p, i) => { sc = place(sc, "fertility_island", p, { name: `Island ${i + 1}` }); });
    sc = rowAt(sc, "r1", 57, 10, 60, { name: "Edge row", presetId: "shrub_row" });
    sc = place(sc, "zone", [82, 20], { x: 70, y: 5, w: 25, h: 25, number: 2, name: "Kitchen garden" });
    sc = place(sc, "raised_bed", [76, 15], { name: "Bed 1" }); sc = place(sc, "raised_bed", [80, 15], { name: "Bed 2" });
    sc = place(sc, "habitat_island", [85, 45], { name: "Habitat" });
    return sc;
  },
};
export function applyTemplate(design, sid, templateId) {
  return { ...design, scenarios: { ...design.scenarios, [sid]: TEMPLATES[templateId](sid) } };
}

// Rough yearly care ranges (hours), for comparing options only; real care depends on the people, tools and season.
const CARE = { tree: [1, 2], shrub: [0.3, 0.6], herb: [0.1, 0.2], edgePerM: [0.1, 0.25], raised_bed: [15, 25], market_rows_per100: [40, 80], fertility_island: [3, 6] };

export function scenarioMetrics(design, sc, stageIdx = 5) {
  const plants = sc.plants || [];
  const byRole = Object.fromEntries(ROLES.map(r => [r.id, plants.filter(p => p.role === r.id).length]));
  const rowLen = (sc.rows || []).reduce((s, r) => s + polylineLength(r.points), 0);
  const edgeLen = (sc.rows || []).reduce((s, r) => s + polylineLength(r.points) * crossSection(r.layout).filter(b => b.kind === "edge").length, 0);
  const count = (type) => (sc.elements || []).filter(e => e.type === type).length;
  const area = (type) => (sc.elements || []).filter(e => e.type === type).reduce((s, e) => s + (areaOf(e) || 0), 0);
  const trees = byRole.main + byRole.support + byRole.nfix, shrubs = byRole.companion, herbs = byRole.biomass + byRole.pollinator;
  const care = [0, 1].map(i => Math.round(trees * CARE.tree[i] + shrubs * CARE.shrub[i] + herbs * CARE.herb[i] + edgeLen * CARE.edgePerM[i]
    + count("raised_bed") * CARE.raised_bed[i] + (area("market_rows") / 100) * CARE.market_rows_per100[i] + count("fertility_island") * CARE.fertility_island[i]));
  const priced = plants.reduce((s, p) => s + (design.species?.[p.speciesKey]?.unitCost || 0), 0);
  const unpriced = new Set(plants.filter(p => design.species?.[p.speciesKey]?.unitCost == null).map(p => p.speciesKey)).size;
  const canopy = plants.reduce((s, p) => { const g = plantAt(p, stageIdx, sc.management); return s + (g.state === "removed" ? 0 : Math.PI * g.r * g.r); }, 0);
  const light = (sc.rows || []).map(r => bedLight(r, plants, stageIdx, sc.management)).filter(Boolean);
  return {
    name: sc.name || "", rows: (sc.rows || []).length, rowLengthM: Math.round(rowLen), edgeLengthM: Math.round(edgeLen),
    plants: plants.length, species: new Set(plants.map(p => p.speciesKey)).size, byRole,
    areaPlantingM2: Math.round((sc.seedAreas || []).reduce((s, a) => s + a.areaM2, 0)),
    raisedBeds: count("raised_bed"), marketRowsM2: Math.round(area("market_rows")), islands: count("fertility_island"), zones: count("zone"),
    cost: Math.round(priced * 100) / 100, unpricedSpecies: unpriced, careHours: care,
    canopyM2At5y: Math.round(canopy), bedShadeAt5y: light.length ? Math.round((light.reduce((s, l) => s + l.shaded, 0) / light.length) * 100) : null,
  };
}
