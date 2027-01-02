// Abundant Edge and other row-edge styles (Benjy's method; see knowledge/garden/methods/edges.json).
// Widths are editable STARTING SUGGESTIONS (Benjy and Sofia's instruction): never a requirement, always checked on site.
// Buried wood and digging are offered as conditional: they depend on slope, drainage and soil depth.
import edgesKnowledge from "@/knowledge/methods/edges.json";

export const EDGE_STYLES = ["double_trench", "single_edge", "surface_wood", "hugel", "mulch_path", "none"];
export const DIGS = new Set(["double_trench", "single_edge"]);          // trench with buried wood
export const SUGGESTED = { rowWidthM: 1.5, edgeWidthM: 1.2, edgeRange: [0.5, 1.5], bedWidthM: 3 };
// What fills the strips beside the row: garden beds (default), standard market-garden beds, or grazed pasture alleys.
export const ALLEYS = ["beds", "market", "pasture"];
// Market-garden starting points: 0.75 m beds with 0.45 m paths is a common small-scale standard (editable).
export const MARKET = { bedM: 0.75, pathM: 0.45 };

export function defaultLayout() {
  return { style: "double_trench", side: "both", rowWidthM: SUGGESTED.rowWidthM, edgeWidthM: SUGGESTED.edgeWidthM, bedWidthM: SUGGESTED.bedWidthM, beds: "both",
    alley: "beds", marketBedM: MARKET.bedM, marketPathM: MARKET.pathM, fenceStrip: false, pathWidthM: 0, stripWidthM: 0 };
}
/** Standard market beds that fit in one side strip: beds and paths alternate, starting and ending with a bed. */
export function marketBeds(layout) {
  const L = { ...defaultLayout(), ...layout };
  const bed = L.marketBedM > 0 ? L.marketBedM : MARKET.bedM, path = L.marketPathM >= 0 ? L.marketPathM : MARKET.pathM;
  return Math.max(0, Math.floor((L.bedWidthM + path + 1e-9) / (bed + path)));
}
/** Which sides carry an edge for a style (the double Abundant Edge is the default conceptual arrangement). */
export function edgeSides(layout) {
  if (!layout || layout.style === "none") return [];
  if (layout.style === "single_edge") return [layout.side === "right" ? "right" : "left"];
  return ["left", "right"];
}

/**
 * Bands across the row, from the centre out on each side: tree row · edge · mulch path · biomass strip · bed or alley
 * (missing parts are left out; path and strip are optional, width 0 = none, and sit on the sides that carry beds).
 * Each band: { kind: "bed"|"edge"|"row"|"path"|"strip", widthM, from, to } with from/to as offsets from the row centre line (m).
 */
export function crossSection(layout = defaultLayout()) {
  const L = { ...defaultLayout(), ...layout };
  const sides = new Set(edgeSides(L));
  const half = L.rowWidthM / 2;
  const bands = [{ kind: "row", widthM: L.rowWidthM, from: -half, to: half }];
  for (const side of ["left", "right"]) {
    const sign = side === "left" ? 1 : -1;
    let edge = half;
    if (sides.has(side)) { bands.push({ kind: "edge", side, style: L.style, widthM: L.edgeWidthM, from: sign * half, to: sign * (half + L.edgeWidthM) }); edge = half + L.edgeWidthM; }
    const bedSide = L.beds === "both" || L.beds === side;
    const extraSide = bedSide || L.beds === "none";
    if (extraSide && L.pathWidthM > 0) { bands.push({ kind: "path", side, widthM: L.pathWidthM, from: sign * edge, to: sign * (edge + L.pathWidthM) }); edge += L.pathWidthM; }
    if (extraSide && L.stripWidthM > 0) { bands.push({ kind: "strip", side, widthM: L.stripWidthM, from: sign * edge, to: sign * (edge + L.stripWidthM) }); edge += L.stripWidthM; }
    if (bedSide) bands.push({ kind: "bed", use: ALLEYS.includes(L.alley) ? L.alley : "beds", side, widthM: L.bedWidthM, from: sign * edge, to: sign * (edge + L.bedWidthM) });
  }
  return bands.sort((a, b) => Math.max(b.from, b.to) - Math.max(a.from, a.to));
}
export const totalWidth = (layout) => crossSection(layout).reduce((s, b) => s + b.widthM, 0);

/**
 * Is this edge style suitable here? Reads the site answers already recorded (planting-row questions).
 * status: suitable | check | not_advised, with reason ids for the text.
 */
export function edgeSuitability(style, site = {}) {
  if (!DIGS.has(style) && style !== "hugel") return { status: "suitable", reasons: [] };
  const slope = site.slope, drainage = site.drainage, depth = site.soil_depth;
  const reasons = [];
  const unknown = [slope, drainage, depth].some(v => !v || v === "unknown");
  if (DIGS.has(style)) {
    if (drainage === "stays waterlogged") reasons.push("waterlogged");
    if (depth?.startsWith("shallow")) reasons.push("shallow");
    if (slope === "steep") reasons.push("steep");
  }
  if (style === "hugel" && slope === "steep") reasons.push("steepHugel");
  if (reasons.length) return { status: "not_advised", reasons };
  if (unknown) return { status: "check", reasons: ["unknownSite"] };
  return { status: "suitable", reasons: [] };
}

/** Layers of the Abundant Edge, top to bottom, with their evidence labels (from the Knowledge Garden). */
export const abundantEdgeLayers = () => edgesKnowledge.styles.abundant_edge.layers_top_to_bottom;
export const edgeRule = () => ({ rule: edgesKnowledge.rule, biomass: edgesKnowledge.biomass_rule, golden: edgesKnowledge.golden_rule, status: edgesKnowledge.status });
/** Sideways limits of the whole row footprint (row, edges and beds or alleys), for moving a plant across it. */
export function footprint(layout) {
  const b = crossSection(layout); if (!b.length) return [0, 0];
  const all = b.flatMap(x => [x.from, x.to]); return [Math.min(...all), Math.max(...all)];
}
