// Market-garden beds beside a row: standard beds, two seasons a year (cool and warm) and a simple family rotation.
// Everything here is a planning starting point: the grower adjusts crops, dates and spacing to the place and market.
import { PLANT_MAP } from "@/data/plants";
import { polylineLength } from "./geometry";
import { defaultLayout, marketBeds, MARKET } from "./edges";

// Botanical families by genus, for rotation (keep the same family off the same bed in consecutive years).
const FAMILY_BY_GENUS = {
  Solanum: "solanaceae", Capsicum: "solanaceae", Physalis: "solanaceae",
  Brassica: "brassicaceae", Eruca: "brassicaceae", Raphanus: "brassicaceae",
  Phaseolus: "fabaceae", Pisum: "fabaceae", Vicia: "fabaceae", Cicer: "fabaceae", Lens: "fabaceae", Vigna: "fabaceae", Lupinus: "fabaceae",
  Cucurbita: "cucurbitaceae", Cucumis: "cucurbitaceae", Sechium: "cucurbitaceae",
  Beta: "amaranthaceae", Chenopodium: "amaranthaceae", Amaranthus: "amaranthaceae",
  Daucus: "apiaceae", Foeniculum: "apiaceae", Allium: "amaryllidaceae",
  Lactuca: "asteraceae", Cichorium: "asteraceae", Helianthus: "asteraceae", Calendula: "asteraceae",
  Zea: "poaceae", Ipomoea: "convolvulaceae", Abelmoschus: "malvaceae", Ocimum: "lamiaceae", Fagopyrum: "polygonaceae", Rumex: "polygonaceae",
};
export const FAMILIES = [...new Set(Object.values(FAMILY_BY_GENUS))];

export function familyOf(key) {
  const latin = PLANT_MAP[key]?.latin || "";
  const genus = latin.replace(/^×\s*/, "").split(/\s+/)[0];
  return FAMILY_BY_GENUS[genus] || "other";
}
/** Growing season from the catalogue's seasonality text: cool, warm, or any (perennial or unknown). */
export function seasonOf(key) {
  const s = String(PLANT_MAP[key]?.seasonality || "").toLowerCase();
  if (/warm|frost-tender/.test(s)) return "warm";
  if (/cool/.test(s)) return "cool";
  return "any";
}
const sides = (layout) => (layout.beds === "both" ? 2 : layout.beds === "none" ? 0 : 1);
/**
 * Order crops so neighbours belong to different families as far as possible, also around the cycle (crops move one
 * bed along each year, so neighbours in this list follow each other on a bed). Largest families first, placed on
 * every other position, then the gaps are filled.
 */
export function interleave(keys) {
  const groups = new Map();
  for (const k of [...keys].sort()) { const f = familyOf(k); groups.set(f, [...(groups.get(f) || []), k]); }
  const flat = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).flatMap(([, v]) => v);
  const slots = [...Array(keys.length).keys()].filter(i => i % 2 === 0).concat([...Array(keys.length).keys()].filter(i => i % 2 === 1));
  const out = Array(keys.length);
  flat.forEach((k, i) => { out[slots[i]] = k; });
  return out;
}

/**
 * Bed plan for a market row: every bed gets a cool-season and a warm-season crop each year, and the crops move one
 * bed along each year (sorted by family, so a family rarely returns to the same bed the next year). Warnings list
 * the beds where it still does.
 */
export function cropPlan(row, { years = 4 } = {}) {
  const layout = { ...defaultLayout(), ...row.layout };
  const L = polylineLength(row.points);
  const perSide = marketBeds(layout);
  const bedM = layout.marketBedM > 0 ? layout.marketBedM : MARKET.bedM;
  const pathM = layout.marketPathM >= 0 ? layout.marketPathM : MARKET.pathM;
  const crops = row.roles?.understory?.species || [];
  // Crops without a clear season (perennial or "grown as annual") go with the cool season, so a bed never shows the
  // same crop twice in one year; they fill the warm season only when there is no warm crop at all.
  const warmOnly = crops.filter(k => seasonOf(k) === "warm");
  const cool = interleave(crops.filter(k => seasonOf(k) !== "warm"));
  const warm = interleave(warmOnly.length ? warmOnly : crops.filter(k => seasonOf(k) === "any"));
  const total = perSide * sides(layout);
  const bedAreaM2 = Math.round(L * bedM * 10) / 10;
  const beds = Array.from({ length: total }, (_, b) => ({
    index: b + 1, side: sides(layout) === 2 ? (b < perSide ? "left" : "right") : layout.beds, areaM2: bedAreaM2,
    years: Array.from({ length: years }, (_, y) => ({ year: y + 1, cool: cool.length ? cool[(b + y) % cool.length] : null, warm: warm.length ? warm[(b + y) % warm.length] : null })),
  }));
  const warnings = [];
  for (const bed of beds) for (let y = 1; y < years; y++) for (const season of ["cool", "warm"]) {
    const a = bed.years[y - 1][season], c = bed.years[y][season];
    if (a && c && familyOf(a) !== "other" && familyOf(a) === familyOf(c)) warnings.push({ bed: bed.index, year: y + 1, season, family: familyOf(c) });
  }
  const pathsPerSide = Math.max(0, perSide - 1) + (perSide ? 1 : 0); // paths between beds plus one access path
  return { perSide, totalBeds: total, bedAreaM2, bedsAreaM2: Math.round(bedAreaM2 * total * 10) / 10,
    pathAreaM2: Math.round(L * pathM * pathsPerSide * sides(layout) * 10) / 10, lengthM: L, beds, warnings, cool, warm };
}

/** Area of each crop in year 1 (each bed carries one cool and one warm crop), as seed/plant areas for the schedule. */
export function marketAreas(row) {
  const plan = cropPlan(row, { years: 1 });
  const byKey = new Map();
  for (const bed of plan.beds) for (const season of ["cool", "warm"]) {
    const k = bed.years[0][season]; if (!k) continue;
    const prev = byKey.get(k) || { areaM2: 0, beds: 0, seasons: new Set() };
    prev.areaM2 += bed.areaM2; prev.beds++; prev.seasons.add(season); byKey.set(k, prev);
  }
  return [...byKey.entries()].map(([k, v]) => ({ id: `${row.id}:understory:${k}`, rowId: row.id, role: "understory", species: [k],
    areaM2: Math.round(v.areaM2 * 10) / 10, beds: v.beds, season: [...v.seasons].join("+") }));
}
