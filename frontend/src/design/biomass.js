// Soil, biomass and seed for one scenario: what to sow (kg), what the system can give back as chop-and-drop,
// and what has to come in (woodchip, compost, fencing). Every number is a PLANNING RANGE, labelled as such:
// sowing rates are typical published ranges; biomass yields are rough practitioner-style ranges to check on site.
import { PLANT_MAP } from "@/data/plants";
import { polylineLength } from "./geometry";
import { crossSection, defaultLayout, DIGS } from "./edges";
import { cropPlan } from "./marketGarden";

/**
 * Typical sowing rates in kg/ha when the species is sown alone (cover-crop and forage extension guidance,
 * e.g. SARE "Managing Cover Crops Profitably"). Broadcasting needs the upper end. Always check germination
 * and the seed supplier's own rate.
 */
export const SEED_RATES = {
  "Vicia villosa": [20, 45], "Avena sativa": [90, 140], "Secale cereale": [70, 150], "× Triticosecale": [80, 150],
  "Trifolium incarnatum": [15, 30], "Trifolium repens": [3, 8], "Trifolium subterraneum": [10, 30], "Medicago sativa": [15, 25],
  "Medicago polymorpha": [8, 20], "Lolium multiflorum": [15, 35], "Phacelia tanacetifolia": [7, 12], "Fagopyrum esculentum": [50, 100],
  "Vicia faba": [120, 250], "Lupinus albus": [100, 180], "Raphanus sativus var. longipinnatus": [8, 15], "Crotalaria juncea": [30, 55], "Lablab purpureus": [15, 35],
  "Sorghum bicolor × S. sudanense": [35, 55], "Vigna unguiculata": [70, 120], "Cichorium intybus": [4, 8], "Onobrychis viciifolia": [40, 80],
};
export const seedRateFor = (key) => SEED_RATES[PLANT_MAP[key]?.latin] || null;

// Rough fresh biomass a plant gives back each year once established (kg), by the role it plays. To be replaced by
// the farm's own numbers: weigh a few barrows of cuttings.
export const BIOMASS_KG = { main: [2, 10], support: [5, 20], nfix: [3, 15], biomass: [2, 8], companion: [1, 5], pollinator: [0.2, 1] };
// Winter cover crops in rainfed Mediterranean conditions: roughly 2–6 t of dry matter per hectare.
export const COVER_DM_T_HA = [2, 6];

const r1 = (x) => Math.round(x * 10) / 10;
const range = (a, k) => [a[0] * k, a[1] * k];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

/** Seed needed per species from the scenario's sown areas. In a mix each species gets its share of the area. */
export function seedNeeds(scenario) {
  const out = new Map();
  for (const a of scenario.seedAreas || []) {
    if (a.role === "understory") continue; // market and bed crops are counted as bed area, not broadcast seed
    const share = a.areaM2 / Math.max(1, a.species.length);
    for (const k of a.species) {
      const rate = seedRateFor(k);
      const prev = out.get(k) || { key: k, areaM2: 0, kg: rate ? [0, 0] : null, rate, roles: new Set() };
      prev.areaM2 += share; prev.roles.add(a.role);
      if (rate) prev.kg = add(prev.kg, range(rate, share / 10000));
      out.set(k, prev);
    }
  }
  return [...out.values()].map(l => ({ ...l, areaM2: r1(l.areaM2), kg: l.kg && l.kg.map(r1), roles: [...l.roles] }));
}

/** Biomass the design gives back each year once established, and what must come in from outside. */
export function biomassBalance(scenario) {
  let plantsKg = [0, 0];
  const byRole = {};
  for (const p of scenario.plants || []) {
    const y = BIOMASS_KG[p.role]; if (!y) continue;
    plantsKg = add(plantsKg, y); byRole[p.role] = (byRole[p.role] || 0) + 1;
  }
  let coverM2 = 0, pastureM2 = 0, stripWinterM2 = 0, stripSummerM2 = 0;
  for (const a of scenario.seedAreas || []) {
    if (a.role === "ground") coverM2 += a.areaM2; if (a.role === "pasture") pastureM2 += a.areaM2;
    if (a.role === "strip") { coverM2 += a.areaM2; if (a.season === "warm") stripSummerM2 += a.areaM2; else stripWinterM2 += a.areaM2; }
  }
  const coverKgDM = range(COVER_DM_T_HA, coverM2 / 10); // t/ha × ha × 1000 kg/t = kg; coverM2/10000*1000

  let edgeArea = 0, mulchPathArea = 0, sidePathArea = 0, trenchArea = 0, marketBedsM2 = 0, marketPathM2 = 0, fenceM = 0, guards = 0, pastureRows = 0;
  for (const row of scenario.rows || []) {
    const L = polylineLength(row.points); const layout = { ...defaultLayout(), ...row.layout };
    const edges = crossSection(layout).filter(b => b.kind === "edge");
    const area = edges.reduce((s, b) => s + b.widthM * L, 0);
    if (layout.style === "mulch_path") mulchPathArea += area; else edgeArea += area;
    sidePathArea += crossSection(layout).filter(b => b.kind === "path").reduce((s, b) => s + b.widthM * L, 0);
    if (DIGS.has(layout.style)) trenchArea += area;
    if (layout.alley === "market") { const plan = cropPlan(row, { years: 1 }); marketBedsM2 += plan.bedsAreaM2; marketPathM2 += plan.pathAreaM2; }
    if (layout.alley === "pasture") {
      pastureRows++;
      if (layout.fenceStrip) fenceM += 2 * L;
      guards += (scenario.plants || []).filter(p => p.rowId === row.id && ["main", "support", "nfix"].includes(p.role)).length;
    }
  }
  const needs = {
    edgeMulchM3: r1(edgeArea * 0.1), mulchPathM3: r1((mulchPathArea + sidePathArea) * 0.1),
    buriedWoodM3: trenchArea ? [r1(trenchArea * 0.15), r1(trenchArea * 0.3)] : null,
    marketPathChipM3: marketPathM2 ? [r1(marketPathM2 * 0.05), r1(marketPathM2 * 0.1)] : null,
    compostM3PerYear: marketBedsM2 ? [r1(marketBedsM2 * 0.02), r1(marketBedsM2 * 0.05)] : null,
  };
  return {
    strip: { winterM2: r1(stripWinterM2), summerM2: r1(stripSummerM2) },
    produced: { plantsKg: plantsKg.map(Math.round), byRole, coverKgDM: coverKgDM.map(Math.round), coverM2: r1(coverM2), pastureM2: r1(pastureM2) },
    needs, areas: { edgeArea: r1(edgeArea), mulchPathArea: r1(mulchPathArea + sidePathArea), trenchArea: r1(trenchArea), marketBedsM2: r1(marketBedsM2), marketPathM2: r1(marketPathM2) },
    pasture: { rows: pastureRows, fenceM: Math.round(fenceM), guards, areaHa: Math.round(pastureM2 / 100) / 100 },
  };
}
