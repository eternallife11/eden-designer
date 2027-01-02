import { newElement, duplicateElement } from "./elements";
test("a copied bed keeps size and rotation, moves a little, gets a new id and is unlocked", () => {
  const bed = { ...newElement("raised_bed", [10, 10]), rotation: 30, locked: true, notes: "north edge" };
  const c = duplicateElement(bed);
  expect(c.id).not.toBe(bed.id);
  expect([c.w, c.h, c.rotation, c.notes]).toEqual([bed.w, bed.h, 30, "north edge"]);
  expect([c.x - bed.x, c.y - bed.y]).toEqual([1.5, 1.5]);
  expect(c.locked).toBeUndefined();
  expect(bed.locked).toBe(true); // the original is untouched
});
test("a copied keyhole keeps its radius; a copied path moves every point; a zone takes the next number", () => {
  const k = newElement("keyhole", [5, 5]); expect(duplicateElement(k).r).toBe(k.r);
  const p = newElement("path", [0, 0], { points: [[0, 0], [4, 0], [4, 3]] });
  expect(duplicateElement(p, { dx: 2, dy: 0 }).points).toEqual([[2, 0], [6, 0], [6, 3]]);
  const z = newElement("zone", [0, 0], { zoneNumber: 2 });
  expect(duplicateElement(z, { zoneNumber: 5 }).number).toBe(5);
});

import { repeatElement, ELEMENTS } from "./elements";
test("a bed repeated east makes a line with the chosen path between, same size", () => {
  const bed = { ...newElement("raised_bed", [10, 10]), w: 6, h: 1.2 };
  const c = repeatElement(bed, { count: 4, gapM: 0.5, dir: "east" });
  expect(c).toHaveLength(3);
  expect(c.map(e => +(e.x - bed.x).toFixed(2))).toEqual([6.5, 13, 19.5]);
  expect(c.every(e => e.w === 6 && e.h === 1.2 && e.y === bed.y)).toBe(true);
  expect(new Set(c.map(e => e.id)).size).toBe(3);
});
test("a round keyhole repeats south by its diameter; lines are not repeated", () => {
  const k = newElement("keyhole", [5, 5]);
  expect(repeatElement(k, { count: 2, gapM: 1, dir: "south" })[0].y - k.y).toBe(k.r * 2 + 1);
  expect(repeatElement(newElement("path", [0, 0]), { count: 3 })).toEqual([]);
});
test("the rectangular keyhole is a resizable garden layout", () => {
  expect(ELEMENTS.keyhole_rect).toMatchObject({ art: true, shape: "area" });
});
