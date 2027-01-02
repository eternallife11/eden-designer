import { boundsOf, gapBetween, layoutLabels, nearestGap, snapMove } from "./snap";

const bed = (id, x, y, extra = {}) => ({ id, type: "raised_bed", x, y, w: 1.2, h: 6, ...extra });

test("bounds follow the rotation", () => {
  const b = boundsOf(bed("a", 0, 0, { rotation: 90 }));
  expect(b.w).toBeCloseTo(6); expect(b.h).toBeCloseTo(1.2); expect(b.x).toBeCloseTo(-2.4);
});

test("gaps use the real shapes", () => {
  const side = gapBetween(bed("a", 0, 0), bed("b", 1.8, 0));
  expect(side.d).toBeCloseTo(0.6); expect(side.a[1]).toBeCloseTo(3); expect(side.b[1]).toBeCloseTo(3);
  expect(gapBetween(bed("a", 0, 0), bed("b", 0.5, 1)).d).toBe(0);
  const round = { id: "k", type: "keyhole", x: 5, y: 3, r: 2 };
  expect(gapBetween(bed("a", 0, 0), round).d).toBeCloseTo(1.8);
  const path = { id: "p", type: "path", widthM: 0.8, points: [[3, -5], [3, 10]] };
  expect(gapBetween(bed("a", 0, 0), path).d).toBeCloseTo(1.4);
});

test("nearest neighbour skips zones, sketch lines and areas that hold the bed", () => {
  const a = bed("a", 2, 2);
  const others = [{ id: "z", type: "zone", x: 0, y: 0, w: 30, h: 20 }, { id: "o", type: "orchard_block", x: 0, y: 0, w: 25, h: 15 },
    { id: "s", type: "sketch_line", points: [[3.3, 0], [3.3, 9]] }, bed("b", 4.2, 2)];
  expect(nearestGap(a, [a, ...others])).toMatchObject({ id: "b" });
  expect(nearestGap(a, [a, ...others]).d).toBeCloseTo(1);
});

test("a dragged bed lines up with a neighbour's edge, else settles on 0.1 m", () => {
  const a = bed("a", 10, 10), b = bed("b", 0, 0);
  const snapped = snapMove(a, [-7.03, -9.81], [a, b], { tol: 0.3 });
  expect(a.y + snapped.offset[1]).toBeCloseTo(0);
  expect(snapped.guides.length).toBeGreaterThan(0);
  const free = snapMove(a, [10.04, 20.07], [a, b], { tol: 0.3 });
  expect(a.x + free.offset[0]).toBeCloseTo(20); expect(a.y + free.offset[1]).toBeCloseTo(30.1);
  expect(free.guides).toEqual([]);
});

test("names never pile up; the selected one always shows", () => {
  const items = [bed("a", 0, 0), bed("b", 1.5, 0), bed("c", 40, 0)].map(el => ({ el, text: "Raised vegetable bed" }));
  const placed = layoutLabels(items, 0.1, "b");
  expect([...placed.keys()].sort()).toEqual(["b", "c"]);
});
