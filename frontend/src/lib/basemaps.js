// Base maps and reference images kept inside the project (they travel with exports and private links).
// Images are shrunk before saving so a project stays well under the server's size cap.
export const BASEMAP_KINDS = ["plan", "aerial", "photo"];       // architectural/site plan, aerial or satellite image, reference photo
export const MAX_BASEMAPS = 8;
export const MAX_TOTAL_BYTES = 7 * 1024 * 1024;               // leaves room for the design itself under the 12 MB project cap
export const MAX_DIM = 2000;

export const dataUrlBytes = (dataUrl) => Math.round((String(dataUrl).split(",")[1] || "").length * 0.75);
export const totalBytes = (maps = []) => maps.reduce((s, m) => s + dataUrlBytes(m.dataUrl), 0);

/** Metres per image pixel from two clicked points and the real distance between them. */
export function scaleFromPoints(p1, p2, distanceM) {
  const px = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const d = Number(distanceM);
  if (!(px > 3) || !(d > 0)) return null;
  return d / px;
}
/** Image size in metres, or null while the image has no scale. */
export function sizeInMetres(map) {
  if (!map?.scale?.mPerPx) return null;
  return { w: map.w * map.scale.mPerPx, h: map.h * map.scale.mPerPx };
}

/** Read and shrink an image file in the browser. Returns { dataUrl, w, h }. */
export function compressImage(file, { maxDim = MAX_DIM, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpe?g|webp)$/.test(file?.type || "")) { reject(new Error("type")); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode"));
      img.onload = () => {
        const k = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * k), h = Math.round(img.height * k);
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve({ dataUrl: c.toDataURL("image/jpeg", quality), w, h });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
