import { pathQuantities, fenceQuantities, accessTotals, postsFor } from "./access";

const line = (type, points, extra = {}) => ({ id: type + points.length, type, points, widthM: 1, ...extra });

test("a woodchip garden path gives length, area and woodchip at 10 cm", () => {
  const q = pathQuantities(line("path", [[0, 0], [30, 0], [30, 10]], { widthM: 0.8 }));
  expect(q).toMatchObject({ surface: "woodchip", lengthM: 40, areaM2: 32, depthM: 0.1, volumeM3: 3.2 });
});
test("a dirt access road needs no material; gravel does, at the depth chosen", () => {
  expect(pathQuantities(line("machinery_route", [[0, 0], [100, 0]], { widthM: 3.5 })).volumeM3).toBe(0);
  expect(pathQuantities(line("path", [[0, 0], [20, 0]], { widthM: 1.5, surface: "gravel", depthM: 0.15 })).volumeM3).toBe(4.5);
});
test("fence lines and fenced areas count metres and posts", () => {
  expect(postsFor(10, 2.5)).toBe(5);
  expect(fenceQuantities(line("fence", [[0, 0], [50, 0]]))).toEqual({ lengthM: 50, posts: 21 });
  expect(fenceQuantities({ type: "orchard_block", x: 0, y: 0, w: 25, h: 15, fenced: true, postSpacingM: 4 })).toEqual({ lengthM: 80, posts: 21 });
  expect(fenceQuantities({ type: "orchard_block", x: 0, y: 0, w: 25, h: 15 }).lengthM).toBe(0);
});
test("totals group paths by surface and add every fence", () => {
  const sc = { elements: [
    line("path", [[0, 0], [10, 0]], { widthM: 0.8 }), line("path", [[0, 5], [10, 5]], { widthM: 0.8 }),
    line("path", [[0, 9], [40, 9]], { widthM: 1.5, surface: "gravel" }), line("machinery_route", [[0, 20], [60, 20]], { widthM: 3.5 }),
    line("fence", [[0, 0], [0, 40]]), { id: "o", type: "market_rows", x: 0, y: 0, w: 10, h: 15, fenced: true },
  ] };
  const t = accessTotals(sc);
  expect(t.bySurface.woodchip).toMatchObject({ lengthM: 20, areaM2: 16, volumeM3: 1.6, count: 2 });
  expect(t.bySurface.gravel.volumeM3).toBe(6);
  expect(t.bySurface.dirt).toMatchObject({ lengthM: 60, areaM2: 210, volumeM3: 0 });
  expect(t.fence).toMatchObject({ lengthM: 90, lines: 1, areas: 1 });
  expect(accessTotals({}).empty).toBe(true);
});
