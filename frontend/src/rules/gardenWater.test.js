import { wickingReservoirLitres, daysOfWater, ollasForArea, WICKING_DEFAULTS } from "./gardenWater";

test("a 1.2 × 2.4 m wicking bed with a 30 cm reservoir at 30% open space holds about 259 L", () => {
  expect(wickingReservoirLitres({ w: 1.2, h: 2.4, ...WICKING_DEFAULTS })).toBeCloseTo(259.2, 1);
  expect(wickingReservoirLitres({ w: 0, h: 2 })).toBeNull();
});

test("days of water only when the daily use is known", () => {
  expect(daysOfWater(259.2, 2.88, 6)).toBeCloseTo(15, 0);
  expect(daysOfWater(259.2, 2.88, null)).toBeNull();
});

test("ollas for a bed: a range from 50 cm to 30 cm reach", () => {
  expect(ollasForArea(2.88)).toEqual({ min: 4, max: 11 });
  expect(ollasForArea(0.1)).toEqual({ min: 1, max: 1 });
  expect(ollasForArea(0)).toBeNull();
});
