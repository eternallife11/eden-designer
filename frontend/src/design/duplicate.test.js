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
