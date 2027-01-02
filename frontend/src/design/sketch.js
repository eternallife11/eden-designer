// Sketch lines for reading the land and drawing ideas: contour lines, keylines and free sketch lines.
// Drawn point by point or freehand; each line can be smooth (a gentle curve through its points) or straight segments.
// These are observations and ideas on the plan, never earthwork specifications: no levels, falls or depths are inferred.

export const SKETCH_TYPES = new Set(["contour_line", "keyline", "sketch_line"]);

const fx = (n) => n.toFixed(2);

/** SVG path through the points: straight segments, or a smooth Catmull-Rom curve that passes through every point. */
export function linePath(points = [], smooth = false) {
  if (!points.length) return "";
  if (!smooth || points.length < 3) return points.map((p, i) => `${i ? "L" : "M"}${fx(p[0])},${fx(p[1])}`).join(" ");
  let d = `M${fx(points[0][0])},${fx(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${fx(c1[0])},${fx(c1[1])} ${fx(c2[0])},${fx(c2[1])} ${fx(p2[0])},${fx(p2[1])}`;
  }
  return d;
}

function perpDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (!len) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
}

/** Fewer points with the same shape (Ramer–Douglas–Peucker). tolerance in metres. */
export function simplify(points = [], tolerance = 0.5) {
  if (points.length < 3) return points.slice();
  let max = 0, idx = 0;
  for (let i = 1; i < points.length - 1; i++) { const d = perpDist(points[i], points[0], points[points.length - 1]); if (d > max) { max = d; idx = i; } }
  if (max <= tolerance) return [points[0], points[points.length - 1]];
  const left = simplify(points.slice(0, idx + 1), tolerance), right = simplify(points.slice(idx), tolerance);
  return [...left.slice(0, -1), ...right];
}

/** A freehand stroke becomes an editable line: points every few metres, with the shape kept. */
export function fromFreehand(raw = [], viewWidthM = 100) {
  const tol = Math.max(0.15, viewWidthM / 250);
  const pts = simplify(raw.filter((p, i) => i === 0 || Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]) > tol / 4), tol);
  return pts.length >= 2 ? pts : null;
}

/** Straighten: keep only the two ends. */
export const straighten = (points = []) => (points.length >= 2 ? [points[0], points[points.length - 1]] : points.slice());

/** Insert a point in the middle of the longest segment, so a straight line can be bent into a curve. */
export function addBendPoint(points = []) {
  if (points.length < 2) return points.slice();
  let best = 0, len = -1;
  for (let i = 0; i < points.length - 1; i++) { const l = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]); if (l > len) { len = l; best = i; } }
  const a = points[best], b = points[best + 1];
  return [...points.slice(0, best + 1), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ...points.slice(best + 1)];
}
