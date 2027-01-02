// Intelligent row builder: a row is a centre line in metres plus a cross-section layout and a recipe of roles.
// generateRow() proposes an editable arrangement; plants the person changed (locked) are always kept.
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { SYNTROPIC_SUPPORT_IDS } from "@/rules/syntropicDesign";
import { legalStatusFor, BLOCKING } from "@/rules/legal";
import { polylineLength, offsetPoint, bearingOf } from "./geometry";
import { defaultLayout, crossSection } from "./edges";
import { marketAreas, seasonOf } from "./marketGarden";
import { slugName } from "./model";

// Roles in a syntropic row. code = species code prefix (see design/codes). place: where along/across the row.
export const ROLES = [
  { id: "main", code: "F", place: "centre" },        // main productive trees
  { id: "support", code: "S", place: "centre" },     // support / nurse shrubs and trees
  { id: "nfix", code: "N", place: "alternate" },     // nitrogen fixers
  { id: "biomass", code: "B", place: "edge" },       // biomass plants for chop and drop
  { id: "companion", code: "C", place: "alternate" },// companion shrubs and berries
  { id: "pollinator", code: "P", place: "edge" },    // flowering and aromatic plants
  { id: "understory", code: "V", place: "beds" },    // crops in the garden beds (area)
  { id: "ground", code: "G", place: "row" },         // living ground cover (area)
  { id: "pasture", code: "G", place: "beds" },       // sown pasture in grazed alleys (area)
  { id: "strip", code: "B", place: "strip" },        // seasonal biomass / support crops beside the mulch path (area)
];
export const ROLE_MAP = Object.fromEntries(ROLES.map(r => [r.id, r]));
export const AREA_ROLES = new Set(["understory", "ground", "pasture", "strip"]);
/** Which area roles apply to a layout: crops in beds or market beds, pasture in grazed alleys. */
export function roleApplies(role, layout = {}) {
  const alley = layout.alley || "beds";
  if (role === "pasture") return alley === "pasture";
  if (role === "understory") return alley !== "pasture";
  if (role === "strip") return Number(layout.stripWidthM) > 0;
  return true;
}

const f = (p, ...k) => (p.functions || []).some(x => k.includes(x));
/** Which catalogue plants make sense for a role (the person can still choose any plant). */
export const ROLE_FIT = {
  main: (p) => p.symbol === "tree" && f(p, "FOOD"),
  support: (p) => ["tree", "shrub"].includes(p.symbol) && (f(p, "NURSE", "BIOMASS", "N_FIX") || SYNTROPIC_SUPPORT_IDS.includes(p.id)) && p.lifecycle !== "Climax",
  nfix: (p) => f(p, "N_FIX"),
  biomass: (p) => f(p, "BIOMASS") || SYNTROPIC_SUPPORT_IDS.includes(p.id),
  companion: (p) => p.symbol === "shrub" || (p.symbol === "climber" && f(p, "FOOD")),
  pollinator: (p) => p.symbol === "herb" && f(p, "POLLINATOR", "AROMATIC", "MEDICINAL"),
  understory: (p) => p.symbol === "herb" && f(p, "FOOD") && p.lifecycle === "Pioneer",
  ground: (p) => p.symbol === "ground" || f(p, "GROUND_COVER"),
  // Fast annual chop-and-drop and nitrogen-fixing crops: fava, lupin, vetch in winter; cowpea, lablab, sunn hemp in summer.
  strip: (p) => ["herb", "ground", "climber", "shrub"].includes(p.symbol) && f(p, "BIOMASS") && /annual/i.test(p.seasonality || "") && p.symbol !== "tree",
  pasture: (p) => ["ground", "herb"].includes(p.symbol) && (f(p, "FODDER", "N_FIX") || (f(p, "GROUND_COVER") && !f(p, "FOOD", "AROMATIC"))),
};
export function candidatesForRole(role, jurisdiction = "unknown") {
  return PLANTS.filter(ROLE_FIT[role] || (() => true)).map(p => ({ plant: p, legal: legalStatusFor(p, jurisdiction) }))
    .filter(c => !BLOCKING.has(c.legal.status)).sort((a, b) => a.plant.common.localeCompare(b.plant.common));
}

const byLatin = (latin) => PLANTS.find(p => p.latin === latin)?.id;
const ids = (...latins) => latins.map(byLatin).filter(Boolean);
// The native support plant in Benjy's pattern is not in the catalogue yet: it is added as a named plant without catalogue checks.
export const GIESTA = { key: `custom:${slugName("Giesta (Cytisus striatus)")}`, customName: "Giesta (Cytisus striatus)" };
// Native narrow-leaved ash, the traditional leaf-fodder tree of Iberian field edges; not in the catalogue yet.
export const FREIXO = { key: `custom:${slugName("Freixo (Fraxinus angustifolia)")}`, customName: "Freixo (Fraxinus angustifolia)" };

/** Named plants the presets bring: shown with their real names even before a project registers them. */
export const BUILT_IN_CUSTOM = [GIESTA, FREIXO];

/**
 * A food forest row built for cover (Benjy, 2 January 2027): if the edges are not covered, it is not growing enough biomass.
 * Planting bed 1.2 m (1.2 to 1.5). Edges 0.5 m, which are also the path. A thick, high edge is 1 m with its own 0.5 m path.
 * Green-manure alley 3 m on each side.
 * density "starter": a support tree every metre. "mixed": every 2.5 m (2 to 3 m), when many other plants share the row.
 */
export const EXAMPLE_ROW_M = 10;
export const PLAN_LIMITS = { lengthM: [2, 200], rows: [1, 10], totalM: 500 };
export function plannedLayout(edge = "low") {
  return { style: "surface_wood", rowWidthM: 1.2, edgeWidthM: edge === "high" ? 1 : 0.5, pathWidthM: edge === "high" ? 0.5 : 0, stripWidthM: 3, beds: "none" };
}
export function plannedRoles({ fruit, picks = {}, density = "starter" }) {
  const at = (species, everyM, firstAtM, more) => (species?.length ? { species, everyM, firstAtM, ...more } : null);
  const strip = [...(picks.winter || []), ...(picks.summer || [])];
  const roles = {
    main: at(fruit ? [fruit] : [], 5, 5),
    support: density === "mixed" ? at(picks.trees, 2.5, 1.25) : at(picks.trees, 1, 0.5),
    companion: at(picks.shrubs, 1, 1, { skipMain: true }),
    biomass: at(picks.soft, 1, 0.5),
    ground: picks.living?.length ? { species: picks.living } : null,
    strip: strip.length ? { species: strip } : null,
  };
  return Object.fromEntries(Object.entries(roles).filter(([, v]) => v));
}
const exampleRow = (fruit, trees, shrubs) => ({
  layout: plannedLayout(), customSpecies: [],
  roles: plannedRoles({ fruit: byLatin(fruit), picks: { trees: ids(...trees), shrubs: ids(...shrubs), winter: ids("Avena sativa", "Secale cereale", "Vicia villosa", "Raphanus sativus var. longipinnatus") } }),
});

/** Presets. every/first are planning figures from the draft pattern (to be replaced by Benjy), never prescriptions. */
export const PRESETS = {
  biomass_row_dry: exampleRow("Ficus carica", ["Cytisus proliferus"], ["Salvia officinalis", "Rosmarinus officinalis"]),
  biomass_row_moist: exampleRow("Cydonia oblonga", ["Populus nigra"], ["Salvia elegans"]),
  fruit_row_draft: {
    layout: { style: "double_trench" },
    roles: {
      main: { species: ids("Diospyros kaki", "Cydonia oblonga", "Pyrus communis", "Prunus armeniaca", "Prunus domestica", "Ziziphus jujuba"), everyM: 5, firstAtM: 1 },
      support: { species: [GIESTA.key], everyM: 5, firstAtM: 3.5 },
      companion: { species: ids("Sambucus nigra"), everyM: 5, firstAtM: 2.25 },
      pollinator: { species: ids("Thymus vulgaris", "Origanum vulgare", "Calendula officinalis", "Achillea millefolium"), everyM: 5, firstAtM: 4.75 },
      biomass: { species: ids("Symphytum officinale"), everyM: 1, firstAtM: 0.5 },
      ground: { species: ids("Trifolium incarnatum", "Trifolium repens") },
    },
    customSpecies: [GIESTA],
  },
  // Benjy's draft fruit row with a mulch path and a seasonal biomass strip on each side before the beds.
  fruit_row_strip: {
    layout: { style: "double_trench", pathWidthM: 0.6, stripWidthM: 0.8 },
    roles: {
      main: { species: ids("Diospyros kaki", "Cydonia oblonga", "Pyrus communis", "Prunus armeniaca", "Prunus domestica", "Ziziphus jujuba"), everyM: 5, firstAtM: 1 },
      support: { species: [GIESTA.key], everyM: 5, firstAtM: 3.5 },
      companion: { species: ids("Sambucus nigra"), everyM: 5, firstAtM: 2.25 },
      pollinator: { species: ids("Thymus vulgaris", "Origanum vulgare", "Calendula officinalis", "Achillea millefolium"), everyM: 5, firstAtM: 4.75 },
      biomass: { species: ids("Symphytum officinale"), everyM: 1, firstAtM: 0.5 },
      ground: { species: ids("Trifolium incarnatum", "Trifolium repens") },
      strip: { species: ids("Vicia faba", "Lupinus albus", "Vicia villosa", "Avena sativa", "Vigna unguiculata", "Lablab purpureus", "Crotalaria juncea") },
    },
    customSpecies: [GIESTA],
  },
  shrub_row: {
    layout: { style: "surface_wood" },
    roles: {
      companion: { species: ids("Sambucus nigra", "Punica granatum", "Myrtus communis"), everyM: 2.5, firstAtM: 1 },
      biomass: { species: ids("Symphytum officinale"), everyM: 1, firstAtM: 0.5 },
      pollinator: { species: ids("Rosmarinus officinalis", "Thymus vulgaris", "Achillea millefolium"), everyM: 2.5, firstAtM: 2.25 },
      ground: { species: ids("Trifolium repens") },
    },
    customSpecies: [],
  },
  // Trees and fodder shrubs in a protected strip, with wide grazed alleys of legume-rich pasture between rows.
  // Alley width (12 m each side here) follows the machinery and the animals: change it to fit the land.
  silvopasture: {
    layout: { style: "none", alley: "pasture", rowWidthM: 3, bedWidthM: 12, beds: "both", fenceStrip: true },
    roles: {
      main: { species: [...ids("Morus nigra", "Ceratonia siliqua", "Quercus suber"), FREIXO.key], everyM: 8, firstAtM: 2 },
      support: { species: ids("Atriplex halimus"), everyM: 8, firstAtM: 6 },
      pasture: { species: ids("Trifolium subterraneum", "Lolium multiflorum", "Cichorium intybus", "Trifolium incarnatum") },
    },
    customSpecies: [FREIXO],
  },
  // A fruit and flower hedge with standard market beds on both sides (0.75 m beds, 0.45 m paths, editable).
  market_alley: {
    layout: { style: "surface_wood", alley: "market", rowWidthM: 1.2, bedWidthM: 6, beds: "both", pathWidthM: 0.6, stripWidthM: 0.6 },
    roles: {
      main: { species: ids("Prunus persica", "Cydonia oblonga"), everyM: 6, firstAtM: 1.5 },
      companion: { species: ids("Punica granatum", "Sambucus nigra"), everyM: 6, firstAtM: 4.5 },
      pollinator: { species: ids("Calendula officinalis", "Achillea millefolium", "Borago officinalis"), everyM: 3, firstAtM: 3 },
      biomass: { species: ids("Symphytum officinale"), everyM: 1.5, firstAtM: 0.75 },
      ground: { species: ids("Trifolium repens") },
      strip: { species: ids("Vicia faba", "Lupinus albus", "Vigna unguiculata", "Lablab purpureus") },
      understory: { species: ids("Lactuca sativa", "Brassica oleracea var. sabellica", "Daucus carota subsp. sativus", "Allium cepa", "Vicia faba",
        "Solanum lycopersicum", "Capsicum annuum", "Cucurbita pepo", "Phaseolus vulgaris", "Beta vulgaris subsp. vulgaris") },
    },
    customSpecies: [],
  },
  planned_row: { layout: plannedLayout(), roles: {}, customSpecies: [] },   // filled by the row planner
  empty: { layout: {}, roles: {}, customSpecies: [] },
};

export function newRow(id, points, { presetId = "fruit_row_draft", name = "" } = {}) {
  const preset = PRESETS[presetId] || PRESETS.empty;
  return {
    id, name, points, presetId,
    layout: { ...defaultLayout(), ...preset.layout },
    roles: JSON.parse(JSON.stringify(preset.roles)),
    followContour: false,
  };
}

/** Default spacing for a role when the recipe gives none: the largest catalogue spacing among its plants. */
function roleSpacing(role, cfg) {
  if (cfg.everyM > 0) return cfg.everyM;
  const sp = (cfg.species || []).map(k => PLANT_MAP[k]).filter(Boolean).map(p => spacingForPlant(p).alongM);
  return sp.length ? Math.max(...sp) : 2;
}
function lateral(role, layout, k) {
  const half = layout.rowWidthM / 2;
  const place = ROLE_MAP[role]?.place;
  if (place === "edge") return (k % 2 ? -1 : 1) * Math.max(0, half - 0.25);
  if (place === "alternate") return (k % 2 ? -1 : 1) * Math.min(0.35, half / 2);
  return 0;
}

/** Where a role's plants stand along the row: { s, k } for each. With skipMain, a place taken by a main tree stays free. */
export function roleMarks(row, role, L) {
  const cfg = row.roles?.[role] || {};
  const every = roleSpacing(role, cfg), first = cfg.firstAtM >= 0 ? cfg.firstAtM : every / 2;
  const taken = cfg.skipMain && row.roles?.main?.species?.length ? roleMarks(row, "main", L).map(m => m.s) : [];
  const out = [];
  for (let s = first, k = 0; s <= L - 0.25 + 1e-9; s += every, k++) if (!taken.some(m => Math.abs(m - s) < 0.4)) out.push({ s, k });
  return out;
}

/**
 * The biomass strip carries a winter mix (cool-season crops) and a summer mix (warm-season crops) on the same ground,
 * one after the other: each mix covers the whole strip in its season. Crops without a clear season join the winter mix.
 */
export function stripAreas(row, layout, species, L) {
  const sidesN = crossSection(layout).filter(b => b.kind === "strip").length;
  const areaM2 = Math.round(L * layout.stripWidthM * sidesN * 10) / 10;
  const winter = species.filter(k => seasonOf(k) !== "warm"), summer = species.filter(k => seasonOf(k) === "warm");
  return [["cool", winter], ["warm", summer]].filter(([, sp]) => sp.length)
    .map(([season, sp]) => ({ id: `${row.id}:strip:${season}`, rowId: row.id, role: "strip", season, species: [...sp], areaM2 }));
}

/**
 * Proposed arrangement for one row. Returns individual plants (trees, shrubs, herbs) and area plantings
 * (ground cover in the row, crops in the beds). Plants keep stable ids, so regenerating replaces only unlocked ones.
 */
export function generateRow(row) {
  const L = polylineLength(row.points);
  const layout = { ...defaultLayout(), ...row.layout };
  const plants = [], areas = [];
  for (const role of ROLES.map(r => r.id)) {
    const cfg = row.roles?.[role];
    if (!cfg?.species?.length) continue;
    if (AREA_ROLES.has(role)) {
      if (!roleApplies(role, layout)) continue;
      if (role === "understory" && layout.alley === "market") { areas.push(...marketAreas({ ...row, layout })); continue; }
      if (role === "strip") { areas.push(...stripAreas(row, layout, cfg.species, L)); continue; }
      const beds = layout.beds === "both" ? 2 : layout.beds === "none" ? 0 : 1;
      const areaM2 = role === "ground" ? L * layout.rowWidthM : L * layout.bedWidthM * beds;
      areas.push({ id: `${row.id}:${role}`, rowId: row.id, role, species: [...cfg.species], areaM2: Math.round(areaM2 * 10) / 10 });
      continue;
    }
    for (const { s, k } of roleMarks(row, role, L)) {
      const off = lateral(role, layout, k);
      const p = offsetPoint(row.points, s, off);
      plants.push({ id: `${row.id}:${role}:${k}`, rowId: row.id, role, speciesKey: cfg.species[k % cfg.species.length], s: Math.round(s * 100) / 100, offset: off, x: p.x, y: p.y, locked: false });
    }
  }
  return { plants, areas, lengthM: L };
}

/**
 * Replace the suggested plants of one row with a fresh proposal, keeping every locked plant (moved, replaced or
 * placed by hand). A suggestion too close to a locked plant of the same role is left out.
 */
export function regenerateRow(scenario, row) {
  const { plants, areas } = generateRow(row);
  const others = (scenario.plants || []).filter(p => p.rowId !== row.id);
  const locked = (scenario.plants || []).filter(p => p.rowId === row.id && p.locked);
  const keep = plants.filter(g => !locked.some(l => l.role === g.role && Math.abs(l.s - g.s) < 0.5) && !locked.some(l => l.id === g.id));
  return {
    ...scenario,
    plants: [...others, ...locked, ...keep],
    seedAreas: [...(scenario.seedAreas || []).filter(a => a.rowId !== row.id), ...areas],
  };
}

/** How sure the length is: measured from a scaled base map, or only an estimate. */
export function rowMeasurement(row, basemap) {
  const lengthM = polylineLength(row.points);
  const scaled = !!basemap?.scale?.mPerPx && row.basemapId === basemap.id;
  return { lengthM: Math.round(lengthM * 10) / 10, source: scaled ? "scaled" : "estimate", bearing: bearingOf(row.points) };
}
