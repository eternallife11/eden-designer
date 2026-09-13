import {
  PLANTS as CORE_PLANTS,
  DEFAULT_SYNTROPIC_ROW,
  STRATA,
  LIFECYCLES,
  FUNCTION_BADGES as CORE_BADGES,
} from "@/data/plants";
import {
  ABUNDANCE_PLANTS,
  ABUNDANCE_COLLECTIONS,
  ABUNDANCE_GROUPS,
  ABUNDANCE_SOURCE_NOTES,
  CLIMATE_BANDS,
} from "@/data/abundancePlants";

export { DEFAULT_SYNTROPIC_ROW, STRATA, LIFECYCLES, CLIMATE_BANDS, ABUNDANCE_COLLECTIONS, ABUNDANCE_GROUPS, ABUNDANCE_SOURCE_NOTES };

export const FUNCTION_BADGES = {
  ...CORE_BADGES,
  STAPLE: { key: "STAPLE", label: "Staple crop", tone: "#C97455" },
  FODDER: { key: "FODDER", label: "Fodder", tone: "#8A6B3F" },
  EROSION_CONTROL: { key: "EROSION_CONTROL", label: "Erosion support", tone: "#3B7B7E" },
  AROMATIC: { key: "AROMATIC", label: "Aromatic", tone: "#8B6D9A" },
  MEDICINAL: { key: "MEDICINAL", label: "Traditional medicinal use", tone: "#8B6D9A" },
};

// Existing 18 demo plants remain untouched in plants.js. This metadata lets them participate in the
// richer Mediterranean Abundance filters without rewriting the contest-proven core records.
const CORE_META = {
  p01: { category: "FRUIT_NUT", collections: ["BENJI_PICK","MEDITERRANEAN_ABUNDANCE","PERMACULTURE"], climateBands: ["COLD_MED","COOL_MED","MILD_MED","WARM_MED"], minTempC: -12, soil: ["sand","loam","clay","well_drained"], seasonality: "perennial" },
  p02: { category: "FRUIT_NUT", collections: ["BENJI_PICK","MEDITERRANEAN_ABUNDANCE","PERMACULTURE"], climateBands: ["COLD_MED","COOL_MED","MILD_MED","WARM_MED"], minTempC: -12, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
  p03: { category: "STRUCTURAL", collections: ["MEDITERRANEAN_ABUNDANCE","STAPLE_RESILIENCE"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -7, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
  p04: { category: "NATIVE", collections: ["NATIVE_SUPPORT","COLD_MED"], climateBands: ["COLD_MED","COOL_MED","MILD_MED"], minTempC: -10, soil: ["acid","sand","loam","well_drained"], seasonality: "perennial" },
  p05: { category: "SHRUB_BERRY", collections: ["NATIVE_SUPPORT","MEDITERRANEAN_ABUNDANCE","PERMACULTURE"], climateBands: ["COLD_MED","COOL_MED","MILD_MED"], minTempC: -12, soil: ["acid","sand","loam","well_drained"], seasonality: "perennial" },
  p06: { category: "SHRUB_BERRY", collections: ["MEDITERRANEAN_ABUNDANCE","PERMACULTURE"], climateBands: ["COLD_MED","COOL_MED","MILD_MED","WARM_MED"], minTempC: -12, soil: ["sand","loam","clay","well_drained"], seasonality: "perennial" },
  p07: { category: "FRUIT_NUT", collections: ["PERMACULTURE","MEDITERRANEAN_ABUNDANCE","STAPLE_RESILIENCE"], climateBands: ["COLD_MED","COOL_MED","MILD_MED"], minTempC: -18, soil: ["loam","clay","deep"], seasonality: "perennial" },
  p08: { category: "CLIMBER", collections: ["MEDITERRANEAN_ABUNDANCE","COMMUNITY_GARDEN"], climateBands: ["COLD_MED","COOL_MED","MILD_MED","WARM_MED"], minTempC: -15, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
  p09: { category: "HERB", collections: ["BENJI_PICK","PERMACULTURE","MEDITERRANEAN_ABUNDANCE","POLLINATOR"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -10, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
  p10: { category: "HERB", collections: ["MEDITERRANEAN_ABUNDANCE","NATIVE_SUPPORT","POLLINATOR"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -8, soil: ["acid","sand","well_drained"], seasonality: "perennial" },
  p11: { category: "NATIVE", collections: ["NATIVE_SUPPORT","SOIL_HEALTH"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -8, soil: ["acid","sand","well_drained"], seasonality: "perennial" },
  p12: { category: "BIOMASS_SUPPORT", collections: ["BENJI_PICK","PERMACULTURE","SOIL_HEALTH","SYNTROPIC"], climateBands: ["COLD_MED","COOL_MED","MILD_MED"], minTempC: -20, soil: ["loam","clay","deep"], seasonality: "perennial" },
  p13: { category: "GROUND_COVER", collections: ["PERMACULTURE","SOIL_HEALTH"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -8, soil: ["loam","clay"], seasonality: "cool-season annual / self-seeding" },
  p14: { category: "BIOMASS_SUPPORT", collections: ["PERMACULTURE","SOIL_HEALTH","SYNTROPIC"], climateBands: ["COLD_MED","COOL_MED","MILD_MED"], minTempC: -12, soil: ["loam","well_drained"], seasonality: "cool-season annual" },
  p15: { category: "PERENNIAL_FOOD", collections: ["MEDITERRANEAN_ABUNDANCE","BIOMASS","POLLINATOR"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -8, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
  p16: { category: "FRUIT_NUT", collections: ["MEDITERRANEAN_ABUNDANCE","COLD_MED"], climateBands: ["COLD_MED","COOL_MED","MILD_MED"], minTempC: -15, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
  p17: { category: "NATIVE", collections: ["MEDITERRANEAN_ABUNDANCE","NATIVE_SUPPORT","WATER_RESILIENCE"], climateBands: ["COOL_MED","MILD_MED","WARM_MED"], minTempC: -8, soil: ["sand","loam","saline"], seasonality: "perennial" },
  p18: { category: "PERENNIAL_FOOD", collections: ["MEDITERRANEAN_ABUNDANCE","SPECIALTY","WARM_MED"], climateBands: ["MILD_MED","WARM_MED"], minTempC: -5, soil: ["sand","loam","well_drained"], seasonality: "perennial" },
};

function defaultUses(plant) {
  if (plant.uses?.length) return plant.uses;
  const labels = {
    FOOD: "Food", BIOMASS: "Biomass", SHADE: "Shade", POLLINATOR: "Pollinator",
    HABITAT: "Habitat", GROUND_COVER: "Ground cover", N_FIX: "Nitrogen fixation",
    NURSE: "Nurse / support", WINDBREAK: "Windbreak", FODDER: "Fodder",
    EROSION_CONTROL: "Erosion support", AROMATIC: "Aromatic",
  };
  return (plant.functions || []).map(k => labels[k]).filter(Boolean);
}

function defaultEstablishment(plant) {
  if (plant.establishment) return plant.establishment;
  const seasonal = /annual|seasonal|tender/i.test(plant.seasonality || "");
  if (seasonal) return "Plant or sow in the season that matches this crop's temperature needs. Confirm local sowing dates, soil temperature and irrigation rather than using a universal calendar.";
  if (plant.symbol === "tree" || plant.symbol === "shrub") return "Establish in the cool/wet planting season where appropriate, protect the root zone, and provide reliable establishment water through the first dry seasons. Local nursery stock and cultivar choice matter.";
  return "Establish when soil moisture and temperature suit the species. Keep soil covered and water consistently until roots are established.";
}

function defaultManagement(plant) {
  if (plant.management) return plant.management;
  if ((plant.functions || []).includes("BIOMASS")) return "Manage for useful biomass without letting dry material become unmanaged summer fuel. Cut, prune or cycle material according to the plant and season.";
  if (/annual|seasonal|tender/i.test(plant.seasonality || "")) return "Use this as part of a seasonal crop rotation or succession. Record timing and performance, then adapt the next planting window.";
  return "Prune, harvest and thin according to species/cultivar needs. Keep mature size, access, water and fire context visible as the system develops.";
}

function decorateCore(p) {
  return { ...p, ...(CORE_META[p.id] || {}), sourceKeys: p.sourceKeys || ["eden_horticultural_synthesis"] };
}

function decorateAbundance(p) {
  return {
    ...p,
    uses: defaultUses(p),
    establishment: defaultEstablishment(p),
    management: defaultManagement(p),
    notes: p.notes || "Mediterranean Abundance library plant. Verify cultivar, local performance and final placement before planting.",
    temperatureNote: p.temperatureNote || "Approximate established-plant winter design filter, not a guaranteed survival threshold. Verify cultivar/rootstock and local microclimate.",
  };
}

export const PLANTS = [
  ...CORE_PLANTS.map(decorateCore),
  ...ABUNDANCE_PLANTS.map(decorateAbundance),
];

export const PLANT_MAP = Object.fromEntries(PLANTS.map(p => [p.id, p]));

export function functionsFor(plant) {
  return (plant?.functions || []).map(k => FUNCTION_BADGES[k]).filter(Boolean);
}

const LATER = {
  Pioneer: "Fast and early. Use it to cover, feed, protect or produce, then prune, harvest, thin or allow succession to change its role.",
  Secondary: "A mid-succession worker or producer. Keep it while it serves the system, then thin or reshape as canopy and goals change.",
  Climax: "A long-cycle anchor. Give it mature space and design shorter-lived layers around its future canopy.",
};
export function whatLater(plant) {
  if (/annual/i.test(plant?.seasonality || "")) return "A seasonal layer. Harvest, cut or compost residues at the right time, then rotate or follow with the next crop rather than expecting permanent occupancy.";
  return LATER[plant?.lifecycle] || LATER.Secondary;
}

export function alternativesFor(plant, limit = 5) {
  if (!plant) return [];
  const sameCat = PLANTS.filter(p => p.id !== plant.id && p.category === plant.category);
  const sameStratum = PLANTS.filter(p => p.id !== plant.id && p.stratum === plant.stratum && p.category !== plant.category);
  return [...sameCat, ...sameStratum].slice(0, limit);
}

export function groupMeta(id) {
  return ABUNDANCE_GROUPS.find(g => g.id === id) || { id, label: id?.replaceAll("_", " ") || "Other" };
}

export function collectionMeta(id) {
  return ABUNDANCE_COLLECTIONS.find(c => c.id === id) || { id, label: id?.replaceAll("_", " ") || id };
}

export function climateBandMeta(id) {
  return CLIMATE_BANDS[id];
}

export function plantTemperatureSummary(plant) {
  if (!plant || !Number.isFinite(Number(plant.minTempC))) return "Minimum winter temperature not yet catalogued";
  const n = Number(plant.minTempC);
  return `Approx. winter filter: ${n > 0 ? "+" : ""}${n}°C`;
}

export function sourceNotesFor(plant) {
  return (plant?.sourceKeys || []).map(k => ABUNDANCE_SOURCE_NOTES[k]).filter(Boolean);
}

export function climateBandFromSiteMin(tempC) {
  if (!Number.isFinite(Number(tempC))) return null;
  const t = Number(tempC);
  if (t <= -7) return CLIMATE_BANDS.COLD_MED;
  if (t <= -2) return CLIMATE_BANDS.COOL_MED;
  if (t <= 2) return CLIMATE_BANDS.MILD_MED;
  if (t <= 6) return CLIMATE_BANDS.WARM_MED;
  return CLIMATE_BANDS.FROST_FREE;
}
