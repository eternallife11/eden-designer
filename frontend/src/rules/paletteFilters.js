import { SYSTEMS } from "@/data/systems";

const foodForestPlants = new Set(SYSTEMS.filter(s => s.family === "food_forest").flatMap(s => (s.spec?.plants || []).map(p => p.plantId)));

// Filters only fields recorded in the canonical catalog; a missing tag is unknown.
export const SYSTEM_FILTERS = [
  ['SYNTROPIC', 'Syntropic agroforestry'],
  ['FOOD_FOREST', 'Food forest'],
  ['COMMUNITY_GARDEN', 'Garden'],
];
export const FUNCTION_FILTERS = [
  ['FRUIT_NUT', 'Fruit / nut'], ['BIOMASS', 'Biomass'],
  ['GROUND_COVER', 'Living cover / green manure'], ['N_FIX', 'Nitrogen-fixing support'],
  ['HABITAT', 'Pollinator / habitat'], ['STRUCTURE', 'Structural / wind support'],
];
export function matchesPaletteFilters(plant, filters = {}) {
  const query = (filters.query || '').trim().toLocaleLowerCase();
  if (query && ![plant.common, plant.latin, ...(plant.aliases?.ptPT || []), plant.commonNames?.ptPT].filter(Boolean).join(' ').toLocaleLowerCase().includes(query)) return false;
  if (filters.system === 'FOOD_FOREST' && !foodForestPlants.has(plant.id) && !(plant.collections || []).includes('FOOD_FOREST')) return false;
  if (filters.system && filters.system !== 'FOOD_FOREST' && !(plant.collections || []).includes(filters.system)) return false;
  if (filters.stratum && plant.stratum !== filters.stratum) return false;
  if (filters.lifecycle && plant.lifecycle !== filters.lifecycle) return false;
  const f = plant.functions || [];
  if (filters.function === 'FRUIT_NUT' && plant.category !== 'FRUIT_NUT') return false;
  if (filters.function === 'HABITAT' && !f.some(x => x === 'HABITAT' || x === 'POLLINATOR')) return false;
  if (filters.function === 'STRUCTURE' && !f.some(x => x === 'WINDBREAK' || x === 'NURSE')) return false;
  if (filters.function && !['FRUIT_NUT', 'HABITAT', 'STRUCTURE'].includes(filters.function) && !f.includes(filters.function)) return false;
  return true;
}
