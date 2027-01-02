// Plane geometry in metres. Design space: x to the east, y to the south (screen-like), origin at the top-left of the base map.
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function polylineLength(points = []) { let m = 0; for (let i = 1; i < points.length; i++) m += dist(points[i - 1], points[i]); return m; }

/** Point and direction at distance s along a polyline (clamped to its ends). */
export function pointAt(points, s) {
  if (!points?.length) return { x: 0, y: 0, angle: 0 };
  if (points.length === 1) return { x: points[0][0], y: points[0][1], angle: 0 };
  let left = Math.max(0, s);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], seg = dist(a, b);
    if (left <= seg || i === points.length - 1) {
      const k = seg ? Math.min(1, left / seg) : 0;
      return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    }
    left -= seg;
  }
  return { x: points.at(-1)[0], y: points.at(-1)[1], angle: 0 };
}
/** A point offset sideways from the line: positive offset is to the left when walking along the row. */
export function offsetPoint(points, s, offset) {
  const p = pointAt(points, s);
  return { x: p.x + Math.sin(p.angle) * offset, y: p.y - Math.cos(p.angle) * offset, angle: p.angle };
}
/** Compass bearing (0 = north, 90 = east) from the first to the last point, and the axis it runs along. */
export function bearingOf(points = []) {
  if (points.length < 2) return null;
  const a = points[0], b = points.at(-1);
  const deg = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 360) % 360;
  const axis = deg % 180;
  const names = ["N–S", "NNE–SSW", "NE–SW", "ENE–WSW", "E–W", "ESE–WNW", "SE–NW", "SSE–NNW"];
  return { deg, axisDeg: axis, axis: names[Math.round(axis / 22.5) % 8] };
}
/** Distance along the polyline of the point on it nearest to p (for moving a plant along its row). */
export function projectOnto(points, p) {
  let best = { s: 0, d: Infinity }, run = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], seg = dist(a, b);
    const k = seg ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (seg * seg))) : 0;
    const q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const d = dist(q, p);
    if (d < best.d) best = { s: run + seg * k, d };
    run += seg;
  }
  return best;
}
/** Offset copy of a polyline (for drawing edges and beds as bands). */
export function offsetPolyline(points, offset, step = 0.5) {
  const L = polylineLength(points); if (!L) return [];
  const n = Math.max(2, Math.ceil(L / step) + 1);
  return Array.from({ length: n }, (_, i) => { const p = offsetPoint(points, (L * i) / (n - 1), offset); return [p.x, p.y]; });
}
/** Where a point sits relative to a row: distance along it and signed sideways offset (positive = left). */
export function locateOn(points, p) {
  const { s } = projectOnto(points, p); const q = pointAt(points, s);
  return { s, offset: (p[0] - q.x) * Math.sin(q.angle) - (p[1] - q.y) * Math.cos(q.angle) };
}
