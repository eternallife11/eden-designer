import { planExtent, placeMap, normNorth, BLANK } from "./extent";
const map = { id: "m", w: 1000, h: 500, scale: { mPerPx: 0.1 } };
const design = (extra = {}) => ({ basemaps: [{ ...map, ...extra }] });
const sc = { basemapId: "m" };
test("a blank sketch and a map with north at the top are unchanged", () => {
  expect(planExtent({ basemaps: [] }, {}).extent).toEqual(BLANK);
  const p = planExtent(design(), sc);
  expect(p.extent).toEqual({ w: 100, h: 50 });
  expect(p.image).toEqual({ x: 0, y: 0, w: 100, h: 50, rot: 0 });
});
test("north pointing right turns the map a quarter turn back; the plan swaps width and height", () => {
  const p = planExtent(design({ northDeg: 90 }), sc);
  expect(p.extent.w).toBeCloseTo(50); expect(p.extent.h).toBeCloseTo(100);
  expect(p.image.rot).toBe(-90);
  expect(p.mpp).toBe(0.1); // the scale is untouched
});
test("a slanted north grows the plan to the turned image's bounding box, centred", () => {
  const { extent, image } = placeMap(100, 50, 30);
  expect(extent.w).toBeCloseTo(100 * Math.cos(Math.PI / 6) + 50 * 0.5, 6);
  expect(extent.h).toBeCloseTo(100 * 0.5 + 50 * Math.cos(Math.PI / 6), 6);
  expect(image.x).toBeCloseTo((extent.w - 100) / 2, 6);
  expect(image.rot).toBe(-30);
});
test("north bearings wrap and round", () => {
  expect(normNorth(-90)).toBe(270); expect(normNorth(360)).toBe(0); expect(normNorth(45.4)).toBe(45); expect(normNorth("x")).toBe(0);
});
