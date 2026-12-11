import { scaleFromPoints, sizeInMetres, dataUrlBytes, totalBytes } from "./basemaps";
test("two clicked points and a real distance give metres per pixel; nonsense gives no scale", () => {
  expect(scaleFromPoints({ x: 0, y: 0 }, { x: 300, y: 400 }, 25)).toBeCloseTo(0.05);
  expect(scaleFromPoints({ x: 0, y: 0 }, { x: 1, y: 1 }, 25)).toBeNull();
  expect(scaleFromPoints({ x: 0, y: 0 }, { x: 100, y: 0 }, 0)).toBeNull();
  expect(sizeInMetres({ w: 2000, h: 1000, scale: { mPerPx: 0.05 } })).toEqual({ w: 100, h: 50 });
  expect(sizeInMetres({ w: 2000, h: 1000 })).toBeNull();
});
test("sizes of stored images are counted", () => {
  expect(dataUrlBytes("data:image/jpeg;base64,AAAA")).toBe(3);
  expect(totalBytes([{ dataUrl: "data:x;base64,AAAA" }, { dataUrl: "data:x;base64,AAAAAAAA" }])).toBe(9);
});
