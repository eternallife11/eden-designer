import { quickStartStatus, QS_STEPS } from "./quickStart";
import { linePath, simplify, fromFreehand, straighten, addBendPoint, SKETCH_TYPES } from "./sketch";
import { ELEMENTS, newElement, needsWaterGate } from "./elements";
import { emptyDesign } from "./model";

describe("quick start steps tick from what is really on the plan", () => {
  test("a fresh design has nothing done and step 1 open", () => {
    const d = emptyDesign();
    const s = quickStartStatus({ design: d, scenario: d.scenarios.A, planSource: "blank", stageIdx: 0 });
    expect(QS_STEPS).toEqual(["land", "scale", "mode", "draw", "grow"]);
    expect(s.count).toBe(0);
    expect(s.next).toBe("land");
  });
  test("map, scale, focus, a drawn line and a later stage complete all five", () => {
    const d = { ...emptyDesign(), focus: "water", basemaps: [{ id: "m1", w: 100, h: 50, scale: { mPerPx: 0.5 } }] };
    const sc = { ...d.scenarios.A, basemapId: "m1", elements: [newElement("contour_line", [10, 10], { points: [[0, 0], [10, 2]] })] };
    const s = quickStartStatus({ design: d, scenario: sc, planSource: "scaled", stageIdx: 4 });
    expect(s.done).toEqual({ land: true, scale: true, mode: true, draw: true, grow: true });
    expect(s.next).toBeNull();
  });
  test("an unscaled map leaves the scale step open", () => {
    const d = { ...emptyDesign(), basemaps: [{ id: "m1", w: 100, h: 50, scale: null }] };
    const s = quickStartStatus({ design: d, scenario: { ...d.scenarios.A, basemapId: "m1" }, planSource: "unscaled" });
    expect(s.done.land).toBe(true);
    expect(s.next).toBe("scale");
  });
  test("an unknown focus does not count as chosen", () => {
    const d = { ...emptyDesign(), focus: "something" };
    expect(quickStartStatus({ design: d, scenario: d.scenarios.A }).done.mode).toBe(false);
  });
});

describe("sketch lines", () => {
  test("contour lines, keylines and sketch lines are observations: no water gate", () => {
    for (const type of SKETCH_TYPES) { expect(ELEMENTS[type].shape).toBe("line"); expect(ELEMENTS[type].cat).toBe("sketch"); expect(needsWaterGate(type)).toBe(false); }
  });
  test("straight path for two points, a smooth curve that passes through every point", () => {
    expect(linePath([[0, 0], [10, 0]], true)).toBe("M0.00,0.00 L10.00,0.00");
    const d = linePath([[0, 0], [10, 5], [20, 0]], true);
    expect(d.startsWith("M0.00,0.00 C")).toBe(true);
    expect(d).toContain("10.00,5.00");
    expect(d.trim().endsWith("20.00,0.00")).toBe(true);
    expect(linePath([[0, 0], [10, 5], [20, 0]], false)).toBe("M0.00,0.00 L10.00,5.00 L20.00,0.00");
    expect(linePath([])).toBe("");
  });
  test("a shaky freehand stroke along a straight line simplifies to its two ends", () => {
    const raw = Array.from({ length: 50 }, (_, i) => [i, (i % 2) * 0.05]);
    expect(simplify(raw, 0.2)).toEqual([[0, 0], [49, 0.05]]);
  });
  test("a freehand curve keeps its bend", () => {
    const raw = Array.from({ length: 60 }, (_, i) => [i, Math.sin(i / 10) * 8]);
    const pts = fromFreehand(raw, 100);
    expect(pts.length).toBeGreaterThan(3);
    expect(pts.length).toBeLessThan(raw.length);
    expect(pts[0]).toEqual(raw[0]);
    expect(pts[pts.length - 1]).toEqual(raw[raw.length - 1]);
  });
  test("a tap without movement is not a line", () => {
    expect(fromFreehand([[5, 5], [5, 5]], 100)).toBeNull();
  });
  test("straighten keeps the ends; a bend point goes in the middle of the longest part", () => {
    expect(straighten([[0, 0], [3, 4], [10, 0]])).toEqual([[0, 0], [10, 0]]);
    expect(addBendPoint([[0, 0], [10, 0]])).toEqual([[0, 0], [5, 0], [10, 0]]);
    expect(addBendPoint([[0, 0], [2, 0], [12, 0]])).toEqual([[0, 0], [2, 0], [7, 0], [12, 0]]);
  });
});
