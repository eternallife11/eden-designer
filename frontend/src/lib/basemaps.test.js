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

import { fitEncode, importErrorKey, isClearlyNotImage, roomForImage, MAX_TOTAL_BYTES, IMPORT_MAX_BYTES } from "./basemaps";
// A fake encoder whose size grows with pixels and quality, so the loop can be followed without a browser.
const fake = (w, h, q) => "data:image/jpeg;base64," + "A".repeat(Math.round(w * h * q * 0.5 * 4 / 3));
test("an image that fits is kept at full size and the first quality", () => {
  const r = fitEncode(fake, 1000, 500, { maxBytes: 1e6 });
  expect([r.w, r.h]).toEqual([1000, 500]);
});
test("a big image drops quality first, then shrinks with the same proportions until it fits", () => {
  const r = fitEncode(fake, 2000, 1500, { maxBytes: 400 * 1024 });
  expect(r.w / r.h).toBeCloseTo(2000 / 1500, 2);
  expect(r.w).toBeLessThan(2000);
  expect(Math.round((r.dataUrl.length - 23) * 0.75)).toBeLessThanOrEqual(400 * 1024);
});
test("when even a small version cannot fit, it says so instead of saving a useless thumbnail", () => {
  expect(() => fitEncode(fake, 2000, 1500, { maxBytes: 1000 })).toThrow("space");
});
test("files with no type or a generic type are tried; documents and videos are refused", () => {
  expect(isClearlyNotImage({ type: "" })).toBe(false);
  expect(isClearlyNotImage({ type: "application/octet-stream" })).toBe(false);
  expect(isClearlyNotImage({ type: "image/heic" })).toBe(false);
  expect(isClearlyNotImage({ type: "application/pdf" })).toBe(true);
  expect(isClearlyNotImage({ type: "video/mp4" })).toBe(true);
});
test("each failure has its own message", () => {
  expect(importErrorKey(new Error("type"), { type: "application/pdf" })).toBe("imp.err.notImage");
  expect(importErrorKey(new Error("decode"), { name: "IMG_0001.HEIC", type: "" })).toBe("imp.err.heic");
  expect(importErrorKey(new Error("decode"), { name: "x.jpg", type: "image/jpeg" })).toBe("imp.err.decode");
  expect(importErrorKey(new Error("space"), { name: "x.jpg" })).toBe("imp.err.space");
});
test("the room for one more image is what is left of the budget, at most one image's worth", () => {
  expect(roomForImage([])).toBe(IMPORT_MAX_BYTES);
  const big = "data:x;base64," + "A".repeat(Math.round((MAX_TOTAL_BYTES - 200 * 1024) * 4 / 3));
  expect(roomForImage([{ dataUrl: big }])).toBeLessThanOrEqual(200 * 1024 + 2);
});
