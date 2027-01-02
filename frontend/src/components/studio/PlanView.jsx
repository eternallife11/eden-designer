import { GardenFootprint } from "./GardenArt";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { crossSection, marketBeds, defaultLayout } from "@/design/edges";
import { offsetPolyline } from "@/design/geometry";
import { linePath } from "@/design/sketch";
import { ROLE_MAP } from "@/design/rowBuilder";
import { ELEMENTS, bboxOf } from "@/design/elements";
import { boundsOf, layoutLabels, nearestGap, snapMove } from "@/design/snap";
import { SECTOR_COLOUR, wedgePath, atBearing } from "@/design/sectors";
// Path and road colours by surface: woodchip brown, gravel grey, dirt sand, grass green, paved stone.
const SURFACE_FILL = { woodchip: "#b98a5a", gravel: "#b9b3a6", dirt: "#d2bd8f", grass: "#a9c98a", paved: "#8f8c86" };

// Top-down plan in metres. The SVG viewBox is in metres, so widths drawn here are true to the design's scale.
export const ROLE_STYLE = {
  main: { r: 0.7, fill: "#3f6f3a" }, support: { r: 0.5, fill: "#b8862f" }, nfix: { r: 0.4, fill: "#7a9a3a" },
  companion: { r: 0.45, fill: "#6b8f5a" }, biomass: { r: 0.2, fill: "#8a6b3f" }, pollinator: { r: 0.22, fill: "#9a6bb0" },
};
const BAND = { bed: { stroke: "#cfe3b5", opacity: 0.75 }, edge: { stroke: "#8a6b3f", opacity: 0.7 }, row: { stroke: "#6b8f5a", opacity: 0.85 },
  pasture: { stroke: "#e3e7b4", opacity: 0.6 }, market: { stroke: "#efe6d2", opacity: 0.6 },
  path: { stroke: "#d9c39a", opacity: 0.85 }, strip: { stroke: "#7fa35a", opacity: 0.75 } };
/** Market alleys are drawn bed by bed (paths between them stay pale); pasture alleys show the fence of the tree strip. */
function bandPaths(row, b, i, groundShare) {
  const mid = (b.from + b.to) / 2;
  const kind = b.kind === "bed" && b.use !== "beds" && b.use ? b.use : b.kind;
  const base = <path key={i} d={path(offsetPolyline(row.points, mid))} fill="none" stroke={BAND[kind].stroke} strokeOpacity={BAND[kind].opacity * (b.kind === "row" ? 0.35 + 0.65 * groundShare : 1)}
    strokeWidth={b.widthM} strokeLinecap="butt" strokeLinejoin="round" strokeDasharray={b.kind === "edge" ? `${b.widthM * 0.5} ${b.widthM * 0.15}` : undefined} data-band={kind} />;
  if (kind === "market") {
    const L = { ...defaultLayout(), ...row.layout }; const sign = Math.sign(b.from + b.to) || 1; const inner = Math.min(Math.abs(b.from), Math.abs(b.to));
    return <g key={i}>{base}{Array.from({ length: marketBeds(L) }, (_, j) => { const c = sign * (inner + j * (L.marketBedM + L.marketPathM) + L.marketBedM / 2);
      return <path key={j} d={path(offsetPolyline(row.points, c))} fill="none" stroke="#a9cf8a" strokeOpacity="0.85" strokeWidth={L.marketBedM} data-testid="studio-market-bed" />; })}</g>;
  }
  if (kind === "pasture" && row.layout?.fenceStrip) {
    const sign = Math.sign(b.from + b.to) || 1; const inner = Math.min(Math.abs(b.from), Math.abs(b.to));
    return <g key={i}>{base}<path d={path(offsetPolyline(row.points, sign * inner))} fill="none" stroke="#7a5a3a" strokeWidth="0.15" strokeDasharray="0.6 0.4" data-testid="studio-fence" /></g>;
  }
  return base;
}
const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");

// Fire layer, drawn under the design: rings around buildings (a rectangle grown by d metres is a rounded rectangle with
// corner radius d) and the bands along each hazard edge (open strip on top of the green strip).
const RING_STYLE = { immediate: { fill: "#8f8576", opacity: 0.35 }, near: { fill: "#e3a76a", opacity: 0.2 }, zone: { fill: "#f1d9ae", opacity: 0.22 } };
const BAND_STYLE = { open: { stroke: "#e8d6a8", opacity: 0.75 }, green: { stroke: "#9cc68a", opacity: 0.45 } };
function FireUnder({ fire, unit }) {
  return <g pointerEvents="none" data-testid="fire-layer">
    {fire.buffers.map(b => <g key={b.id} data-testid={`fire-buffer-${b.id}`}>
      {[...b.bands].filter(x => x.toM).reverse().map(x => <path key={x.band} d={path(b.points)} fill="none" stroke={BAND_STYLE[x.band].stroke} strokeOpacity={BAND_STYLE[x.band].opacity} strokeWidth={2 * x.toM} strokeLinecap="round" strokeLinejoin="round" data-band={x.band} />)}
    </g>)}
    {fire.rings.map(({ id, el, radii }) => <g key={id} data-testid={`fire-rings-${id}`} transform={el.rotation ? `rotate(${el.rotation} ${el.x + el.w / 2} ${el.y + el.h / 2})` : undefined}>
      {[...radii].reverse().map(({ key, m }) => <g key={key}>
        <rect x={el.x - m} y={el.y - m} width={el.w + 2 * m} height={el.h + 2 * m} rx={m} fill={RING_STYLE[key].fill} fillOpacity={RING_STYLE[key].opacity} stroke="#a0522d" strokeOpacity="0.6" strokeWidth={unit * 1.2} strokeDasharray={`${unit * 6} ${unit * 4}`} data-ring={key} />
        <text x={el.x + el.w / 2} y={el.y - m + unit * 12} textAnchor="middle" fontSize={unit * 11} fill="#7a3b1e" stroke="#f4f1e6" strokeWidth={unit * 3} paintOrder="stroke">{`${m} m`}</text>
      </g>)}
    </g>)}
  </g>;
}

// Sectors: faint wedges from the plan centre (sun arcs, and the directions wind, fire and cold air come from, with an
// arrow pointing in), plus the shelter bands behind each windbreak for each wind that is set.
function SectorsUnder({ sectors, extent, unit }) {
  const c = [extent.w / 2, extent.h / 2], R = Math.min(extent.w, extent.h) * 0.48;
  return <g pointerEvents="none" data-testid="sectors-layer">
    {sectors.shelters.map((s, i) => <g key={`${s.id}-${s.wind}`} data-testid={`shelter-${s.id}-${s.wind}`}>
      {s.bands.filter(b => b.band === "useful").map(b => <path key="u" d={path(offsetPolyline(s.points, (b.fromM + b.toM) / 2))} fill="none" stroke={SECTOR_COLOUR[s.wind]} strokeOpacity="0.12" strokeWidth={Math.abs(b.toM - b.fromM)} strokeLinecap="butt" data-band="useful" />)}
      {s.bands.filter(b => b.band === "strongest").map(b => <path key="s" d={path(offsetPolyline(s.points, (b.fromM + b.toM) / 2))} fill="none" stroke={SECTOR_COLOUR[s.wind]} strokeOpacity="0.18" strokeWidth={Math.abs(b.toM - b.fromM)} strokeLinecap="butt" data-band="strongest" />)}
    </g>)}
    {sectors.wedges.map(w => { const col = SECTOR_COLOUR[w.kind]; const mid = w.centreDeg ?? (w.fromDeg + w.toDeg) / 2;
      const tip = atBearing(c, mid, R * 0.55), tail = atBearing(c, mid, R * 0.95), lab = w.sun ? atBearing(c, w.fromDeg + 12, R * 0.82) : atBearing(c, mid, R * 0.98);
      return <g key={w.kind} data-testid={`sector-${w.kind}`}>
        <path d={wedgePath(c, R, w.fromDeg, w.toDeg)} fill={col} fillOpacity={w.sun ? 0.08 : 0.12} stroke={col} strokeOpacity="0.5" strokeWidth={unit * 1.2} />
        {!w.sun && <path d={`M${tail[0]},${tail[1]} L${tip[0]},${tip[1]}`} stroke={col} strokeWidth={unit * 3} />}
        {!w.sun && <circle cx={tip[0]} cy={tip[1]} r={unit * 5} fill={col} />}
        <text x={lab[0]} y={lab[1]} textAnchor="middle" fontSize={unit * 11} fill={col} stroke="#f4f1e6" strokeWidth={unit * 3} paintOrder="stroke">{sectors.label(w.kind)}</text>
      </g>; })}
  </g>;
}

export const PlanView = forwardRef(function PlanView({ extent, basemap, mapImage = null, rows = [], plants = [], selected, tool, draft = [], preview = [], onBackground, onSelectRow, onSelectPlant,
  onDragPlant, onDragVertex, onRotateElement, labelFor, fillFor, symbolFor, highlightRole, highlightIds,
  elements = [], elementLabel, snap = true, formatMetres = (d) => `${d.toFixed(1)} m`, onSelectElement, onDragElement, onDragElementVertex, freehand = false, onFreehand, growthFor, groundShare = 1, show = { plants: true, rows: true, cats: null }, clean = false, fire = null, sectors = null }, ref) {
  const svgRef = useRef(null);
  const [view, setView] = useState({ x: 0, y: 0, w: extent.w, h: extent.h });
  const [pxPerM, setPxPerM] = useState(8);
  const drag = useRef(null);
  // Two fingers on the plan: pinch to zoom and move together to pan. Any drag or stroke in progress is dropped.
  const pointers = useRef(new Map());
  const pinch = useRef(null);
  const pinchInfo = () => { const [a, b] = [...pointers.current.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; };
  // Beds and other shapes that can turn (not lines). A locked element never turns.
  const canTurn = (el) => el && !el.locked && !el.points && (el.w != null || ELEMENTS[el.type]?.art);
  const centreOf = (el) => el.w != null ? [el.x + el.w / 2, el.y + el.h / 2] : [el.x, el.y];
  const [stroke, setStroke] = useState(null);
  const [guides, setGuides] = useState([]);
  const [dragId, setDragId] = useState(null);
  const visible = elements.filter(el => !show.cats || show.cats.includes(ELEMENTS[el.type]?.cat));
  // Where a dragged element lands: snapped to neighbours unless snapping is off or Alt is held.
  const dragOffset = (d, e) => {
    const m = toMetres(e), raw = [m[0] - d.startM[0], m[1] - d.startM[1]];
    return snap && !e.altKey && d.orig ? snapMove(d.orig, raw, visible, { tol: Math.min(unit * 8, 0.75) }) : { offset: raw, guides: [] };
  };
  const endDrag = () => { setGuides([]); setDragId(null); };

  useEffect(() => { setView({ x: 0, y: 0, w: extent.w, h: extent.h }); }, [extent.w, extent.h]);
  useEffect(() => {
    const el = svgRef.current; if (!el) return undefined;
    const suppressTap = e => e.preventDefault();
    el.addEventListener("touchstart", suppressTap, {passive:false});
    const update = () => setPxPerM(el.clientWidth / view.w || 8);
    update();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null; ro?.observe(el);
    return () => {ro?.disconnect();el.removeEventListener("touchstart", suppressTap);};
  }, [view.w]);
  const unit = 1 / Math.max(pxPerM, 0.01);   // metres per screen pixel, to keep handles a constant on-screen size

  const toMetres = (e) => {
    const svg = svgRef.current; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y];
  };
  const zoom = (k, centre) => setView(v => {
    const w = Math.min(extent.w * 4, Math.max(2, v.w / k)), h = w * (v.h / v.w);
    const c = centre || [v.x + v.w / 2, v.y + v.h / 2];
    return { x: c[0] - (c[0] - v.x) * (w / v.w), y: c[1] - (c[1] - v.y) * (h / v.h), w, h };
  });
  useImperativeHandle(ref, () => ({ zoomIn: () => zoom(1.4), zoomOut: () => zoom(1 / 1.4), fit: () => setView({ x: 0, y: 0, w: extent.w, h: extent.h }),
    fitTo: (b) => { const pad = Math.max(b.w, b.h) * 0.15 + 2; const w = Math.max(4, b.w + pad * 2, (b.h + pad * 2) * extent.w / extent.h), h = w * (extent.h / extent.w); setView({ x: b.x + (b.w-w)/2, y: b.y + b.h / 2 - h / 2, w, h }); } }));

  function down(e, target) {
    if (e.button !== undefined && e.button !== 0) return;
    // A touch can move the toolbar under the finger on release. Suppress the
    // compatibility mouse click so it cannot toggle a different control.
    if (e.pointerType==="touch") e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.current.size >= 2) {
      // Two fingers that start on the selected bed turn it; anywhere else they zoom and pan the plan (the map never turns).
      const first = drag.current?.target; drag.current = null; setStroke(null); endDrag(); pinch.current = pinchInfo();
      const sel = selected?.kind === "element" ? elements.find(x => x.id === selected.id) : null;
      // On the bed: a finger started on it, or the two fingers' midpoint is on it (small beds are narrower than two fingers).
      let el = null;
      if (sel && first?.kind === "element" && first.id === sel.id) el = sel;
      else if (sel) { const m = toMetres({ clientX: pinch.current.m[0], clientY: pinch.current.m[1] }), b = bboxOf(sel), pad = unit * 24;
        if (m[0] > b.x - pad && m[0] < b.x + b.w + pad && m[1] > b.y - pad && m[1] < b.y + b.h + pad) el = sel; }
      if (canTurn(el) && onRotateElement) pinch.current.turn = { id: el.id, start: el.rotation || 0, a0: pinch.current.a, last: el.rotation || 0 };
      e.stopPropagation(); return;
    }
    // A locked item can still be selected (to unlock it), but dragging over it pans the plan instead of moving it.
    const locked = target.kind === "element" || target.kind === "elvertex" ? !!elements?.find(x => x.id === target.id)?.locked
      : target.kind === "vertex" || target.kind === "row" ? !!rows?.find(r => r.id === (target.rowId || target.id))?.locked : false;
    drag.current = { target, start: [e.clientX, e.clientY], startView: view, moved: false, startM: toMetres(e), locked,
      orig: target.kind === "element" ? elements.find(x => x.id === target.id) : null };
    if (freehand && target.kind !== "elvertex") { drag.current.stroke = [toMetres(e)]; setStroke(drag.current.stroke); }
    e.stopPropagation();
  }
  function move(e) {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch.current?.turn && pointers.current.size >= 2) {
      const tr = pinch.current.turn; tr.last = Math.round(tr.start + pinchInfo().a - tr.a0); onRotateElement(tr.id, tr.last, false); return;
    }
    if (pinch.current && pointers.current.size >= 2) {
      const now = pinchInfo(), was = pinch.current, r = svgRef.current.getBoundingClientRect();
      zoom(now.d / was.d, toMetres({ clientX: now.m[0], clientY: now.m[1] }));
      const dx = now.m[0] - was.m[0], dy = now.m[1] - was.m[1];
      setView(v => { const k = Math.max(v.w / r.width, v.h / r.height); return { ...v, x: v.x - dx * k, y: v.y - dy * k }; });
      pinch.current = now; return;
    }
    const d = drag.current; if (!d) return;
    if (d.stroke) { d.stroke = [...d.stroke, toMetres(e)]; setStroke(d.stroke); return; }
    if (d.target.kind === "turn") { const el = elements.find(x => x.id === d.target.id); if (!el) return; const c = centreOf(el), m = toMetres(e);
      d.moved = true; d.last = Math.round(Math.atan2(m[1] - c[1], m[0] - c[0]) * 180 / Math.PI + 90); onRotateElement?.(el.id, d.last, false); return; }
    const dx = e.clientX - d.start[0], dy = e.clientY - d.start[1];
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if ((d.target.kind === "background" || d.locked) && tool !== "row") setView({ ...d.startView, x: d.startView.x - dx * unit, y: d.startView.y - dy * unit });
    else if (d.target.kind === "plant") onDragPlant?.(d.target.id, toMetres(e), false);
    else if (d.target.kind === "vertex") onDragVertex?.(d.target.rowId, d.target.index, toMetres(e), false);
    else if (d.target.kind === "elvertex") onDragElementVertex?.(d.target.id, d.target.index, toMetres(e), false);
    else if (d.target.kind === "element") { const at = dragOffset(d, e); setGuides(at.guides); setDragId(d.target.id); onDragElement?.(d.target.id, at.offset, false); }
  }
  function up(e) {
    pointers.current.delete(e.pointerId);
    if (pinch.current) { if (pointers.current.size < 2) { const tr = pinch.current.turn; if (tr) onRotateElement?.(tr.id, tr.last, true); pinch.current = null; } drag.current = null; return; }
    const d = drag.current; drag.current = null; endDrag(); if (!d) return;
    if (d.stroke) { setStroke(null); if (d.stroke.length >= 2) onFreehand?.(d.stroke); return; }
    if (d.target.kind === "turn") { if (d.moved) onRotateElement?.(d.target.id, d.last, true); return; }
    if (d.target.kind === "elvertex") { if (d.moved) onDragElementVertex?.(d.target.id, d.target.index, toMetres(e), true); return; }
    if (!d.moved) {
      if (d.target.kind === "background") onBackground?.(toMetres(e));
      else if (d.target.kind === "plant") onSelectPlant?.(d.target.id);
      else if (d.target.kind === "row") (tool !== "select" ? onBackground?.(toMetres(e)) : onSelectRow?.(d.target.id));
      else if (d.target.kind === "element") (tool !== "select" ? onBackground?.(toMetres(e)) : onSelectElement?.(d.target.id));
      return;
    }
    if (d.locked) return;
    if (d.target.kind === "element") onDragElement?.(d.target.id, dragOffset(d, e).offset, true);
    if (d.target.kind === "plant") onDragPlant?.(d.target.id, toMetres(e), true);
    if (d.target.kind === "vertex") onDragVertex?.(d.target.rowId, d.target.index, toMetres(e), true);
  }
  const wheel = (e) => { if (!e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < 1) return; zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, toMetres(e)); };

  return (
    <svg ref={svgRef} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} preserveAspectRatio="xMidYMid meet" data-testid="studio-plan"
      className={`w-full h-[60vh] min-h-[360px] rounded-2xl border border-[color:var(--stone-dark)] bg-[#f4f1e6] touch-none select-none ${tool === "row" || freehand ? "cursor-crosshair" : "cursor-grab"}`}
      onPointerDown={e => down(e, { kind: "background" })} onPointerMove={move} onPointerUp={up} onPointerCancel={e => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null; drag.current = null; setStroke(null); endDrag(); }} onWheel={wheel} role="application" aria-label="Design plan">
      {/* The map is turned so north is at the top (see design/extent placeMap); with no turn it fills the plan as before. */}
      {basemap && (() => { const im = mapImage || { x: 0, y: 0, w: extent.w, h: extent.h, rot: 0 };
        return <g transform={im.rot ? `rotate(${im.rot} ${im.x + im.w / 2} ${im.y + im.h / 2})` : undefined} data-north={im.rot ? -im.rot : 0}>
          <image href={basemap.dataUrl} x={im.x} y={im.y} width={im.w} height={im.h} preserveAspectRatio="none" opacity={basemap.opacity ?? 0.85} data-testid="studio-basemap-image" />
          {basemap.terrain && ["shade","contours","flow"].map(k=><image key={k} href={basemap.terrain[k]} x={im.x} y={im.y} width={im.w} height={im.h} pointerEvents="none" preserveAspectRatio="none"/>)}
        </g>; })()}
      {basemap?.reference?.map((line,i)=>line.length===1?<circle key={i} cx={line[0][0]} cy={line[0][1]} r={unit*4} fill="#74499c" pointerEvents="none"/>:<polyline key={i} points={line.map(p=>p.join(",")).join(" ")} fill="none" stroke="#74499c" strokeWidth={unit*2} pointerEvents="none"/>)}
      {!basemap && <g opacity="0.35">{Array.from({ length: Math.ceil(extent.w / 10) + 1 }, (_, i) => <line key={`v${i}`} x1={i * 10} y1="0" x2={i * 10} y2={extent.h} stroke="#b9b29a" strokeWidth={unit} />)}
        {Array.from({ length: Math.ceil(extent.h / 10) + 1 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 10} x2={extent.w} y2={i * 10} stroke="#b9b29a" strokeWidth={unit} />)}</g>}
      {fire && <FireUnder fire={fire} unit={unit} />}
      {sectors && <SectorsUnder sectors={sectors} extent={extent} unit={unit} />}
      {(() => { const nameOf = (el) => el.name || (ELEMENTS[el.type]?.defaultLabel ? elementLabel?.(el.type) : null);
        const names = layoutLabels(visible.filter(el => { const def = ELEMENTS[el.type] || {}; return def.shape !== "line" && el.type !== "zone" && nameOf(el); })
          .map(el => ({ el, text: nameOf(el), at: !ELEMENTS[el.type]?.art && el.w != null ? [el.x + unit * 6, el.y + unit * 16] : null })), unit, selected?.kind === "element" ? selected.id : null);
        return visible.map(el => {
        const def = ELEMENTS[el.type] || {}; const isSel = selected?.kind === "element" && selected.id === el.id;
        const common = { "data-element-type": el.type, "data-testid": `studio-el-${el.id}`, onPointerDown: e => down(e, { kind: "element", id: el.id }), style: { cursor: clean ? "default" : "move" } };
        const stroke = isSel ? "#C97455" : def.stroke || "rgba(47,93,58,.5)";
        const at = names.get(el.id);
        const label = el.type === "zone" ? `${el.number || ""} ${el.name || ""}`.trim() : def.shape === "line" ? el.name || (def.defaultLabel ? elementLabel?.(el.type) : null) : at ? nameOf(el) : null;
        if (def.art) return <GardenFootprint key={el.id} el={el} unit={unit} label={label} labelAt={at} selected={isSel} {...common}/>;
        if (def.shape === "line") return <g key={el.id} {...common}><path d={linePath(el.points, el.smooth)} fill="none" stroke={SURFACE_FILL[el.surface] || def.fill} strokeWidth={def.dashPattern ? Math.max(el.widthM, unit * 2.5) : el.widthM} strokeDasharray={def.dashPattern?.map(n => n * unit).join(" ")} strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          {isSel && <path d={linePath(el.points, el.smooth)} fill="none" stroke="#C97455" strokeWidth={unit * 2} />}{label && <text x={el.points[0][0]} y={el.points[0][1] - el.widthM} fontSize={unit * 12} fill="#2f3b2a">{label}</text>}
          {isSel && !clean && !el.locked && tool === "select" && el.points.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={unit * 9} fill="#fff" stroke="#C97455" strokeWidth={unit * 2} data-testid={`studio-el-vertex-${i}`}
            onPointerDown={e => down(e, { kind: "elvertex", id: el.id, index: i })} style={{ cursor: "move" }} />)}</g>;
        if (def.shape === "point") return <g key={el.id} {...common}><circle cx={el.x} cy={el.y} r={el.r} fill={def.fill} stroke={stroke} strokeWidth={unit * (isSel ? 3 : 1)} />{el.fenced && <circle cx={el.x} cy={el.y} r={el.r + 0.4} fill="none" stroke="#6d5a45" strokeWidth="0.15" strokeDasharray="0.8 0.5" />}
          {label && <text x={at.x} y={at.y} textAnchor="middle" fontSize={unit * 12} fill="#2f3b2a" stroke="#f4f1e6" strokeWidth={unit * 3} paintOrder="stroke" pointerEvents={at.inside ? "none" : undefined}>{label}</text>}</g>;
        return <g key={el.id} {...common} transform={el.rotation ? `rotate(${el.rotation} ${el.x + el.w / 2} ${el.y + el.h / 2})` : undefined}>
          <rect x={el.x} y={el.y} width={el.w} height={el.h} fill={def.fill} stroke={stroke} strokeWidth={unit * (isSel ? 3 : 1.5)} strokeDasharray={def.dash ? `${unit * 8} ${unit * 5}` : undefined} rx={el.type === "zone" ? unit * 6 : 0} />
          {el.fenced && <rect x={el.x - 0.4} y={el.y - 0.4} width={el.w + 0.8} height={el.h + 0.8} fill="none" stroke="#6d5a45" strokeWidth="0.15" strokeDasharray="0.8 0.5" data-testid="studio-el-fenceline" />}
          {def.rows && Array.from({ length: Math.max(0, Math.floor(el.w / 1.2)) }, (_, i) => <line key={i} x1={el.x + 0.6 + i * 1.2} y1={el.y + 0.3} x2={el.x + 0.6 + i * 1.2} y2={el.y + el.h - 0.3} stroke="#6b8f5a" strokeWidth="0.25" />)}
          {label && <text x={el.x + unit * 6} y={el.y + unit * 16} fontSize={unit * (el.type === "zone" ? 15 : 12)} fill={el.type === "zone" ? "#6d4c35" : "#2f3b2a"} fontWeight={el.type === "zone" ? 700 : 400}>{label}</text>}
        </g>;
      }); })()}
      {(show.rows !== false) && rows.map(row => {
        const isSel = selected?.kind === "row" && selected.id === row.id;
        return <g key={row.id} data-testid={`studio-row-${row.id}`} onPointerDown={e => down(e, { kind: "row", id: row.id })}>
          {crossSection(row.layout).map((b, i) => bandPaths(row, b, i, groundShare))}
          <path d={path(row.points)} fill="none" stroke={isSel ? "#C97455" : "#2f5d3a"} strokeWidth={unit * (isSel ? 3 : 1.5)} strokeDasharray={`${unit * 6} ${unit * 4}`} />
          {isSel && !clean && tool === "select" && row.points.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={unit * 9} fill="#fff" stroke="#C97455" strokeWidth={unit * 2} data-testid={`studio-vertex-${i}`}
            onPointerDown={e => down(e, { kind: "vertex", rowId: row.id, index: i })} style={{ cursor: "move" }} />)}
        </g>;
      })}
      {show.plants !== false && plants.map(p => {
        const st = ROLE_STYLE[p.role] || ROLE_STYLE.companion; const isSel = (selected?.kind === "plant" && selected.id === p.id) || highlightIds?.includes(p.id);
        const r = Math.max(st.r, unit * 4); const dim = highlightRole && highlightRole !== p.role;
        const fill = fillFor?.(p) || st.fill; const symbol = symbolFor?.(p, r);
        const g = growthFor?.(p);
        if (g?.state === "removed") return <g key={p.id} data-testid={`studio-plant-${p.id}`} opacity="0.5"><circle cx={p.x} cy={p.y} r={r * 0.8} fill="none" stroke="#8a6b3f" strokeWidth={unit} strokeDasharray={`${unit * 3} ${unit * 3}`} /><title>removed</title></g>;
        const canopy = g && g.r > r ? <circle cx={p.x} cy={p.y} r={g.r} fill={fill} opacity={g.state === "pruned" ? 0.22 : 0.34} stroke={fill} strokeOpacity="0.7" strokeWidth={unit} /> : null;
        const label = labelFor?.(p);
        return <g key={p.id} data-testid={`studio-plant-${p.id}`} data-canopy={g ? g.r : undefined} opacity={dim ? 0.3 : 1} onPointerDown={e => down(e, { kind: "plant", id: p.id })} style={{ cursor: "pointer" }}>
          {canopy}
          {symbol || <circle cx={p.x} cy={p.y} r={r} fill={fill} stroke={isSel ? "#C97455" : p.locked ? "#1f3b25" : "#fff"} strokeWidth={unit * (isSel ? 3 : 1.2)} />}
          {symbol && isSel && <circle cx={p.x} cy={p.y} r={r * 1.25} fill="none" stroke="#C97455" strokeWidth={unit * 3} />}
          {label && (label.length <= 3 ? pxPerM * r > 7 : pxPerM > 14) && <text x={p.x} y={label.length <= 3 ? p.y + r * 0.35 : p.y + r + unit * 12} textAnchor="middle" fontSize={label.length <= 3 ? r * 0.8 : unit * 11}
            fill={label.length <= 3 ? "#fff" : "#2f3b2a"} stroke={label.length <= 3 ? "none" : "#f4f1e6"} strokeWidth={unit * 3} paintOrder="stroke" style={{ pointerEvents: "none" }}>{label}</text>}
          <title>{ROLE_MAP[p.role]?.id}</title>
        </g>;
      })}
      {fire && show.plants !== false && <g pointerEvents="none" data-testid="fire-warnings">{plants.filter(p => fire.byPlant[p.id]).map(p => {
        const g = growthFor?.(p); const r = Math.max(g?.r || 0, (ROLE_STYLE[p.role] || ROLE_STYLE.companion).r, unit * 6) + unit * 2;
        return <circle key={p.id} cx={p.x} cy={p.y} r={r} fill="none" stroke="#b3261e" strokeWidth={unit * 2.5} strokeDasharray={`${unit * 5} ${unit * 3}`} data-testid={`fire-warn-${p.id}`} />; })}</g>}
      {preview.map((line,i)=><path key={i} pointerEvents="none" d={path(line)} stroke="#b34f32" strokeWidth={unit*3} strokeDasharray={unit*6} fill="none" data-testid="row-preview"/>)}
      {stroke && stroke.length > 1 && <path pointerEvents="none" d={linePath(stroke)} fill="none" stroke="#C97455" strokeWidth={unit * 2.5} strokeLinecap="round" strokeLinejoin="round" data-testid="studio-freehand-stroke" />}
      {draft.length > 0 && <g pointerEvents="none">
        <path d={path(draft)} fill="none" stroke="#C97455" strokeWidth={unit * 2.5} />
        {draft.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={unit * 6} fill="#C97455" />)}
      </g>}
      {!clean && elements.filter(el => el.locked).map(el => { const at = el.points ? el.points[0] : el.r != null ? [el.x, el.y - el.r] : [el.x, el.y];
        return <text key={`lock-${el.id}`} x={at[0]} y={at[1]} fontSize={unit * 13} pointerEvents="none" data-testid={`studio-lock-mark-${el.id}`} aria-hidden="true">🔒</text>; })}
    {guides.map((g, i) => <line key={`g${i}`} {...g} stroke="#d0366f" strokeWidth={unit * 1.5} pointerEvents="none" data-testid="studio-snap-guide"/>)}
      {(() => { if (clean || tool !== "select") return null;
        const id = dragId || (selected?.kind === "element" ? selected.id : null), el = id && visible.find(x => x.id === id);
        if (!el || ELEMENTS[el.type]?.cat === "zones" || ELEMENTS[el.type]?.cat === "sketch") return null;
        const gap = nearestGap(el, visible); if (!gap) return null;
        const b = boundsOf(el), mid = gap.a ? [(gap.a[0] + gap.b[0]) / 2, (gap.a[1] + gap.b[1]) / 2] : [b.x + b.w / 2, b.y + b.h + unit * 14];
        return <g data-testid="studio-gap" pointerEvents="none">
          {gap.a && <><line x1={gap.a[0]} y1={gap.a[1]} x2={gap.b[0]} y2={gap.b[1]} stroke="#1f5f8a" strokeWidth={unit * 2} strokeDasharray={`${unit * 5} ${unit * 3}`}/>
            {[gap.a, gap.b].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={unit * 3} fill="#1f5f8a"/>)}</>}
          <text x={mid[0]} y={mid[1] + unit * 4} fontSize={unit * 12} fontWeight="700" textAnchor="middle" fill="#174a6d" stroke="#fff" strokeWidth={unit * 4} paintOrder="stroke">{formatMetres(gap.d)}</text>
        </g>; })()}
      {(() => { const el = selected?.kind === "element" && !clean && tool === "select" && onRotateElement ? elements.find(x => x.id === selected.id) : null; if (!canTurn(el)) return null;
        const c = centreOf(el), half = el.w != null ? el.h / 2 : el.r, reach = half + unit * 26, a = ((el.rotation || 0) - 90) * Math.PI / 180;
        const hx = c[0] + Math.cos(a) * reach, hy = c[1] + Math.sin(a) * reach, ex = c[0] + Math.cos(a) * half, ey = c[1] + Math.sin(a) * half;
        return <g data-testid="studio-rotate-handle-g"><line x1={ex} y1={ey} x2={hx} y2={hy} stroke="#C97455" strokeWidth={unit * 2} pointerEvents="none"/>
          <circle cx={hx} cy={hy} r={unit * 11} fill="#fff" stroke="#C97455" strokeWidth={unit * 2.5} style={{ cursor: "grab" }} data-testid="studio-rotate-handle"
            onPointerDown={e => down(e, { kind: "turn", id: el.id })}><title>↻</title></circle>
          <text x={hx} y={hy + unit * 5} fontSize={unit * 14} textAnchor="middle" pointerEvents="none" fill="#C97455">↻</text></g>; })()}
      </svg>
  );
});
