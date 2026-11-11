import { matchesPaletteFilters } from './paletteFilters';
import { PLANT_MAP } from '@/data/plants';

test('combines botanical search, recorded function, stratum and succession', () => {
  const fig = PLANT_MAP.p02;
  expect(matchesPaletteFilters(fig, { query: 'ficus carica', function: 'HABITAT' })).toBe(false);
  expect(matchesPaletteFilters(fig, { query: 'ficus carica', stratum: 'Medium', lifecycle: 'Secondary' })).toBe(true);
  expect(matchesPaletteFilters(fig, { stratum: 'High', lifecycle: 'Secondary' })).toBe(false);
});
test('does not infer tags or nitrogen fixation from missing data', () => {
  expect(matchesPaletteFilters({ common: 'Unknown', functions: [], collections: [] }, { system: 'FOOD_FOREST' })).toBe(false);
  expect(matchesPaletteFilters({ common: 'Unknown', functions: ['BIOMASS'] }, { function: 'N_FIX' })).toBe(false);
  expect(matchesPaletteFilters(PLANT_MAP.p13, { function: 'N_FIX' })).toBe(true);
});
test('food forest filter uses existing starter-pattern membership without inventing a tag', () => {
  expect(matchesPaletteFilters(PLANT_MAP.p02, { system: 'FOOD_FOREST' })).toBe(true);
  expect(matchesPaletteFilters({ id: 'custom', common: 'Custom', collections: [] }, { system: 'FOOD_FOREST' })).toBe(false);
});
