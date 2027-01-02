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

// What the importer accepts. Some Android and cloud pickers send no type or "application/octet-stream", so the
// content decides: only files that are clearly something else (a PDF, a video, text) are refused before decoding.
const NOT_IMAGE = /^(application\/(pdf|zip|json|msword|vnd\.)|video\/|audio\/|text\/)/;
const HEIC = /\.(heic|heif)$/i;
export const IMPORT_MAX_BYTES = 1536 * 1024;                  // one image, after shrinking
export const MIN_DIM = 640;                                   // never shrink a map below this to make it fit

export const isClearlyNotImage = (file) => NOT_IMAGE.test(file?.type || "");
export const isHeic = (file) => /image\/hei[cf]/i.test(file?.type || "") || HEIC.test(file?.name || "");

/** The message key for a failed import. err.message is one of: type, decode, read, space. */
export function importErrorKey(err, file) {
  const why = err?.message;
  if (why === "type") return "imp.err.notImage";
  if (why === "space") return "imp.err.space";
  if (isHeic(file)) return "imp.err.heic";
  return "imp.err.decode";
}

/**
 * Encode at falling quality, then smaller, until the result fits in maxBytes. encode(w, h, q) returns a data URL.
 * Proportions are kept; the longest side never drops below MIN_DIM. Throws Error("space") if it cannot fit.
 */
export function fitEncode(encode, w0, h0, { quality = 0.82, maxBytes = IMPORT_MAX_BYTES, minDim = MIN_DIM } = {}) {
  let w = w0, h = h0;
  for (;;) {
    for (let q = quality; q >= 0.5 - 1e-9; q -= 0.08) {
      const dataUrl = encode(w, h, q);
      if (dataUrlBytes(dataUrl) <= maxBytes) return { dataUrl, w, h };
    }
    const k = 0.8;
    if (Math.max(w, h) * k < Math.min(minDim, Math.max(w0, h0))) throw new Error("space");
    w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k)); quality = 0.75;
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const done = (url, revoke) => { img.onload = () => { revoke(); resolve(img); }; img.onerror = () => { revoke(); reject(new Error("decode")); }; img.src = url; };
    if (typeof URL !== "undefined" && URL.createObjectURL) { const url = URL.createObjectURL(file); done(url, () => URL.revokeObjectURL(url)); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => done(reader.result, () => {});
    reader.readAsDataURL(file);
  });
}

/**
 * Read and shrink an image file in the browser. Returns { dataUrl, w, h }.
 * Transparent areas become white (a JPEG has no transparency: a drawing exported with a clear background
 * used to turn black). maxBytes is the room left for this image; it is shrunk further to fit.
 */
export async function compressImage(file, { maxDim = MAX_DIM, quality = 0.82, maxBytes = IMPORT_MAX_BYTES } = {}) {
  if (!file || isClearlyNotImage(file)) throw new Error("type");
  const img = await loadImage(file);
  if (!(img.width > 0 && img.height > 0)) throw new Error("decode");
  const k = Math.min(1, maxDim / Math.max(img.width, img.height));
  const c = document.createElement("canvas"), g = c.getContext("2d");
  const encode = (w, h, q) => { c.width = w; c.height = h; g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); return c.toDataURL("image/jpeg", q); };
  return fitEncode(encode, Math.round(img.width * k), Math.round(img.height * k), { quality, maxBytes });
}

/** Room left for one more image in a project, capped at IMPORT_MAX_BYTES. */
export const roomForImage = (maps = []) => Math.min(IMPORT_MAX_BYTES, MAX_TOTAL_BYTES - totalBytes(maps));
