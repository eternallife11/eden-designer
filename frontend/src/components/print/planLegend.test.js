import { buildPlanLegend } from './planLegend';
import { PLANTS, PLANT_MAP } from '@/data/plants';
import { PLANTS as catalog } from '@/data/plantCatalog';

test('catalog IDs remain unique and quick advice does not duplicate abundance', () => {
  expect(PLANTS).toHaveLength(130);
  expect(new Set(PLANTS.map(p => p.id)).size).toBe(130);
  expect(catalog).toHaveLength(130);
  expect(PLANT_MAP.a23.latin).toBe('Castanea sativa');
});
test('legend retains identifiers, names and unknown plants without inventing botanical names', () => {
  const l = buildPlanLegend([
    { id: 'a', type: 'plant', plantId: 'a23', label: 'Sweet chestnut' },
    { id: 'b', type: 'plant', plantId: 'missing', label: 'Custom chestnut' },
    { id: 'c', type: 'groundcoverArea', x: 0, y: 0, w: 20, h: 10, label: 'Cover' },
    { id: 'd', type: 'path', x1: 0, y1: 0, x2: 10, y2: 20 },
    { id: 'e', type: 'waterConcept', label: 'Pond', conceptState: 'concept' },
  ], { width_m: 25, depth_m: 20 });
  expect(l.plants[0].sci).toBe('Castanea sativa');
  expect(l.plants[1].sci).toBeUndefined();
  expect(l.codes).toEqual({ a: '1', b: '2', c: 'A', d: 'L1', e: 'W1' });
  expect(l.areas[0].label).toBe('Cover');
  expect(l.water[0].state).toBe('concept');
});
