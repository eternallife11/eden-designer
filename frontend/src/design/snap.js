// Snap guides, gaps between shapes and label decluttering for the plan. Pure geometry, metres, x east / y south.
import { ELEMENTS } from "./elements";

const rad = (d) => (d * Math.PI) / 180;

/** The real outline of an element: corners (turned), a circle, or a line with half its width as padding. */
export function outline(el) {
  if (el.points) return { pts: el.points, closed: false, pad: (el.widthM || ELEMENTS[el.type]?.widthM || 0) / 2 };
  if (el.w == null) return { pts: [[el.x, el.y]], closed: false, pad: el.r || 0 };
  const cx = el.x + el.w / 2, cy = el.y + el.h / 2, c = Math.cos(rad(el.rotation || 0)), s = Math.sin(rad(el.rotation || 0));
  const local = el.type === "raised_triangle" ? [[cx, el.y], [el.x + el.w, el.y + el.h], [el.x, el.y + el.h]]
    : [[el.x, el.y], [el.x + el.w, el.y], [el.x + el.w, el.y + el.h], [el.x, el.y + el.h]];
  return { pts: local.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]), closed: true, pad: 0 };
}

/** Axis-aligned box around the turned shape. */
export function boundsOf(el) {
  const { pts, pad } = outline(el), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x = Math.min(...xs) - pad, y = Math.min(...ys) - pad;
  return { x, y, w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y };
}

const shift = (el, dx, dy) => (el.points ? { ...el, points: el.points.map(p => [p[0] + dx, p[1] + dy]) } : { ...el, x: el.x + dx, y: el.y + dy });

/**
 * Where a dragged element should land: edges or centres line up with a neighbour within `tol` metres, otherwise the
 * position settles on a `step` grid. Returns the corrected offset from `origin` and the guide lines to draw.
 */
export function snapMove(origin, [dx, dy], others, { tol = 0.3, step = 0.1 } = {}) {
  const moved = shift(origin, dx, dy), a = boundsOf(moved);
  const targets = others.filter(o => o.id !== origin.id && ELEMENTS[o.type]?.cat !== "sketch").map(boundsOf);
  const pick = (axis) => {
    const size = axis === "x" ? "w" : "h";
    let best = null;
    for (const b of targets) for (const m of [a[axis], a[axis] + a[size] / 2, a[axis] + a[size]]) for (const t of [b[axis], b[axis] + b[size] / 2, b[axis] + b[size]]) {
      const d = t - m;
      if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, at: t, b };
    }
    return best;
  };
  const sx = pick("x"), sy = pick("y");
  const first = moved.points ? moved.points[0] : [moved.x, moved.y];
  const grid = (v) => Math.round(v / step) * step - v;
  const ox = sx ? sx.d : grid(first[0]), oy = sy ? sy.d : grid(first[1]);
  const end = { ...a, x: a.x + ox, y: a.y + oy };
  const guides = [];
  if (sx) guides.push({ x1: sx.at, x2: sx.at, y1: Math.min(end.y, sx.b.y), y2: Math.max(end.y + end.h, sx.b.y + sx.b.h) });
  if (sy) guides.push({ y1: sy.at, y2: sy.at, x1: Math.min(end.x, sy.b.x), x2: Math.max(end.x + end.w, sy.b.x + sy.b.w) });
  return { offset: [dx + ox, dy + oy], guides };
}

function onSegment(p, a, b) {
  const vx = b[0] - a[0], vy = b[1] - a[1], len = vx * vx + vy * vy;
  const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / len)) : 0;
  return [a[0] + t * vx, a[1] + t * vy];
}
const turn = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
const crosses = (a, b, c, d) => turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
const inside = ([x, y], pts) => pts.reduce((in_, [ax, ay], i) => { const [bx, by] = pts[(i + pts.length - 1) % pts.length];
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !in_ : in_; }, false);
const segments = ({ pts, closed }) => (pts.length === 1 ? [[pts[0], pts[0]]] : pts.slice(closed ? 0 : 1).map((p, i) => [pts[(closed ? i + pts.length - 1 : i) % pts.length], p]));

/** Clear distance between two elements, with the two points it is measured between. 0 means they touch or overlap. */
export function gapBetween(elA, elB) {
  const A = outline(elA), B = outline(elB);
  if ((A.closed && B.pts.some(p => inside(p, A.pts))) || (B.closed && A.pts.some(p => inside(p, B.pts)))) return { d: 0 };
  let best = null, ties = [];
  const take = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (!best || d < best.d - 1e-6) { best = { d, a: p, b: q }; ties = [best]; } else if (d <= best.d + 1e-6) ties.push({ a: p, b: q }); };
  for (const [p, q] of segments(A)) for (const [r, s] of segments(B)) {
    if (crosses(p, q, r, s)) return { d: 0 };
    take(p, onSegment(p, r, s)); take(q, onSegment(q, r, s)); take(onSegment(r, p, q), r); take(onSegment(s, p, q), s);
  }
  const d = best.d - A.pad - B.pad;
  if (d <= 1e-6) return { d: 0 };
  // Parallel edges are equally close along their whole overlap: measure across the middle of it.
  const middle = (k, i) => { const v = ties.map(t => t[k][i]); return (Math.min(...v) + Math.max(...v)) / 2; };
  best = { d: best.d, a: [middle("a", 0), middle("a", 1)], b: [middle("b", 0), middle("b", 1)] };
  const ux = (best.b[0] - best.a[0]) / best.d, uy = (best.b[1] - best.a[1]) / best.d;
  return { d, a: [best.a[0] + ux * A.pad, best.a[1] + uy * A.pad], b: [best.b[0] - ux * B.pad, best.b[1] - uy * B.pad] };
}

/** The closest neighbour a person could bump into. Zones, sketch lines and areas that hold the element are ignored. */
export function nearestGap(el, others, { max = 20 } = {}) {
  const me = boundsOf(el);
  const holds = (outer, innerBox) => outer.w >= innerBox.w && outer.h >= innerBox.h && outer.w * outer.h >= 2 * innerBox.w * innerBox.h
    && innerBox.x >= outer.x && innerBox.y >= outer.y && innerBox.x + innerBox.w <= outer.x + outer.w && innerBox.y + innerBox.h <= outer.y + outer.h;
  let best = null;
  for (const o of others) {
    const cat = ELEMENTS[o.type]?.cat;
    if (o.id === el.id || cat === "sketch" || cat === "zones" || (!o.points && (holds(boundsOf(o), me) || holds(me, boundsOf(o))))) continue;
    const g = gapBetween(el, o);
    if (g.d <= max && (!best || g.d < best.d)) best = { ...g, id: o.id };
  }
  return best;
}

/**
 * Names that do not sit on top of each other: inside the shape when it is big enough on screen, otherwise above it,
 * and left out when that spot is taken. The selected element always keeps its name. `unit` is metres per pixel.
 */
export function layoutLabels(items, unit, selectedId) {
  const placed = [], out = new Map();
  const ordered = [...items].sort((a, b) => (b.el.id === selectedId) - (a.el.id === selectedId));
  for (const { el, text, at } of ordered) {
    const box = boundsOf(el), width = text.length * unit * 6.6, height = unit * 14;
    const fits = !at && box.w >= width + unit * 4 && Math.min(el.w ?? box.w, el.h ?? box.h) >= height * 1.6 && box.h >= height * 1.6;
    const spot = at || (fits ? [box.x + box.w / 2, box.y + box.h / 2 + unit * 4] : [box.x + box.w / 2, box.y - unit * 5]);
    const left = at ? spot[0] : spot[0] - width / 2, rect = { x: left, y: spot[1] - height * 0.8, w: width, h: height };
    const taken = placed.some(p => rect.x < p.x + p.w && p.x < rect.x + rect.w && rect.y < p.y + p.h && p.y < rect.y + rect.h);
    if (taken && el.id !== selectedId) continue;
    placed.push(rect); out.set(el.id, { x: spot[0], y: spot[1], inside: fits });
  }
  return out;
}
