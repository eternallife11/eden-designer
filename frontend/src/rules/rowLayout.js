// Where each plant of a Contour Row stands: positions for the drawing and pegs for planting day.
//
// Everything follows the row's own answers: its length, the chosen arrangement and each plant's spacing. The number of
// plants is exactly what quantityFor in contourRow.js counts; they are spread evenly along the line, so the spacing on
// the ground can come out a little closer than the one chosen (never wider). Each layer has its own lane across the bed
// (trees on the centre line, support and shrubs either side), so a peg also says how far off the centre line it goes.
// Two plants of one lane closer than MIN_GAP_M are shifted a little; if there is no room, the later one gives way.
// Positions are planning marks, not a survey: the person moves a peg for a rock, a root or a wet patch.
// Plants sown by area (cover crops, ground covers) are a band across the bed, not pegs.

import { PLANT_MAP } from "@/data/plants";
import { quantityFor, rowLength } from "./contourRow";
import { spacingForPlant } from "@/data/plantSpacing";
import { enT } from "@/i18n/core";

/** Placement order: long-lived anchors first, everything else finds room around them. */
export const LAYER_ORDER = ["anchor", "climber", "support", "shrub", "herb", "ground"];
/** One colour per layer, for the drawing and as a suggestion for peg colours. */
export const LAYER_COLOR = { anchor: "#2f5d3a", climber: "#7b5ea7", support: "#9a8f2e", shrub: "#4f7f7a", herb: "#b5657a", ground: "#c9b37e" };
/** Lane across the bed, as a fraction of half the bed width: 0 = centre line, + = side A, − = side B. */
export const LANE = { anchor: 0, climber: 0, support: 0.5, shrub: -0.5, herb: -0.85, ground: 0 };
export const MIN_GAP_M = 0.4;
export const ILLUSTRATIVE_M = 20;
export const DEFAULT_BED_M = 1.5;
const STRATUM_H = { Emergent: 12, High: 8, Medium: 5, Low: 2, Ground: 0.3 };
const LAYER_H = { anchor: 5, climber: 3, support: 3, shrub: 1.8, herb: 0.7, ground: 0.25 };

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;

/** Indicative mature height (m) for the side view: from the plant's stratum, capped for herbs and ground covers. */
export function indicativeHeight(plantId, layer) {
  const p = PLANT_MAP[plantId];
  const h = (p && STRATUM_H[p.stratum]) || LAYER_H[layer] || 2;
  if (layer === "ground" || p?.symbol === "ground") return Math.min(h, 0.4);
  return layer === "herb" || p?.symbol === "herb" ? Math.min(h, 1.2) : h;
}

/** Evenly spread n marks over a length: the first and last sit half a gap in from each end. */
export function evenMarks(n, lengthM) {
  if (!n || !lengthM) return [];
  const gap = lengthM / n;
  return Array.from({ length: n }, (_, k) => r1((k + 0.5) * gap));
}

function fitInLane(x, lane, lengthM, maxShift) {
  const free = (p) => p >= 0 && p <= lengthM && lane.every((y) => Math.abs(y - p) >= MIN_GAP_M - 1e-9);
  if (free(x)) return { x, moved: false };
  for (let d = 0.1; d <= maxShift + 1e-9; d += 0.1) {
    for (const p of [x + d, x - d]) if (free(r1(p))) return { x: r1(p), moved: true };
  }
  return null;
}

/**
 * Lay out the row. With no usable length, an illustrative 20 m stretch is drawn and flagged, so the person still sees
 * the pattern; it is never used for counts or pegs (`illustrative: true`, `pegs: 0`).
 */
export function rowLayout(row = {}, t = enT) {
  const len = rowLength(row, t);
  const illustrative = !len.usable;
  const lengthM = illustrative ? ILLUSTRATIVE_M : len.value;
  const bedGiven = Number(row.answers?.line?.bed_width_m) > 0;
  const bedWidthM = bedGiven ? Number(row.answers.line.bed_width_m) : DEFAULT_BED_M;
  const members = [...(row.members || [])].sort((a, b) => LAYER_ORDER.indexOf(a.layer) - LAYER_ORDER.indexOf(b.layer));
  const lanes = {};
  const plants = [], bands = [];
  let moved = 0, gaveWay = 0;
  for (const m of members) {
    const plant = PLANT_MAP[m.plantId];
    const sp = spacingForPlant(plant);
    const q = quantityFor(m, row, t);
    const spacing = Number(m.spacingM) > 0 ? Number(m.spacingM) : sp.alongM;
    const base = { plantId: m.plantId, name: plant?.common || m.common || m.plantId, latin: plant?.latin || "", form: plant?.symbol || null, lifecycle: plant?.lifecycle || null, layer: m.layer, spacing, range: sp.range,
      height: indicativeHeight(m.plantId, m.layer), later: !!q.later };
    if (sp.mode === "area") { bands.push({ ...base, areaM2: q.mode === "area" ? q.areaM2 : null }); continue; }
    // Only what would be planted: a layer the arrangement leaves out is not drawn.
    if (q.mode === "none" && q.reason === "role") continue;
    if (!illustrative && q.mode !== "count") continue;
    const n = q.mode === "count" ? q.count : Math.max(1, Math.ceil(lengthM / spacing));
    const laneKey = String(LANE[m.layer] ?? 0);
    const lane = (lanes[laneKey] = lanes[laneKey] || []);
    const positions = [];
    for (const x of evenMarks(n, lengthM)) {
      const fit = fitInLane(x, lane, lengthM, Math.min(spacing / 2, 1));
      if (!fit) { gaveWay += 1; continue; }
      if (fit.moved) moved += 1;
      lane.push(fit.x); positions.push(fit.x);
    }
    positions.sort((a, b) => a - b);
    plants.push({ ...base, positions, count: positions.length, groundSpacing: r2(lengthM / n), offsetM: r2((LANE[m.layer] ?? 0) * bedWidthM / 2) });
  }
  plants.forEach((p, i) => { p.code = i < 26 ? String.fromCharCode(65 + i) : `Z${i - 25}`; });
  const pegs = illustrative ? 0 : plants.reduce((s, p) => s + p.positions.length, 0);
  return { lengthM, illustrative, lengthLabel: len.label, bedWidthM, bedGiven, plants, bands, pegs, moved, gaveWay };
}

/** Every mark in order along the row, for walking the line with a tape from the start peg. */
export function pegWalk(layout) {
  return layout.plants.flatMap((p) => p.positions.map((x) => ({ x, code: p.code, name: p.name, layer: p.layer, offsetM: p.offsetM })))
    .sort((a, b) => a.x - b.x || b.offsetM - a.offsetM);
}

/** Split a long row into stretches for drawing (a 120 m row is unreadable on one strip). */
export function segments(lengthM, size = ILLUSTRATIVE_M) {
  const out = [];
  for (let a = 0; a < lengthM - 1e-9; a += size) out.push([r1(a), r1(Math.min(a + size, lengthM))]);
  return out.length ? out : [[0, lengthM]];
}

/** Ordered planting-day steps. Ids are stable, so ticks saved in a project keep their meaning when wording changes. */
export function plantingDaySteps(row = {}, layout, t = enT) {
  const a = row.answers || {};
  const contourOk = String(a.line?.contour_checked || "").startsWith("yes");
  const layers = new Set(layout.plants.map((p) => p.layer));
  const pressure = a.existing?.pressure;
  const steps = [
    { id: "gather", text: t("rp.step.gather") },
    { id: "contour", text: contourOk ? t("rp.step.contourChecked") : t("rp.step.contour") },
    { id: "string", text: t("rp.step.string", { m: layout.lengthM }) },
    { id: "pegs", text: t("rp.step.pegs", { n: layout.pegs }) },
    { id: "check", text: t("rp.step.check") },
  ];
  if (layers.has("anchor")) steps.push({ id: "anchors", text: t("rp.step.anchors") });
  if (layers.has("support") || layers.has("shrub") || layers.has("climber")) steps.push({ id: "support", text: t("rp.step.support") });
  if (layers.has("herb")) steps.push({ id: "herbs", text: t("rp.step.herbs") });
  steps.push({ id: "water", text: t("rp.step.water") });
  if (layout.bands.length) steps.push({ id: "sow", text: t("rp.step.sow") });
  steps.push({ id: "mulch", text: t("rp.step.mulch") });
  if (pressure && !["none known", "unknown"].includes(pressure)) steps.push({ id: "guards", text: t("rp.step.guards") });
  steps.push({ id: "photo", text: t("rp.step.photo") });
  return steps;
}

/** The peg walk as CSV (comma-separated, metres with a decimal point) for a spreadsheet or a GPS/field app. */
export function pegCsv(layout) {
  const q = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const lane = (o) => (o === 0 ? "centre" : o > 0 ? "A" : "B");
  const latin = Object.fromEntries(layout.plants.map(p => [p.code, p.latin]));
  return ["mark,plant,latin,lane,offset_m,at_m", ...pegWalk(layout).map(w => [w.code, w.name, latin[w.code] || "", lane(w.offsetM), Math.abs(w.offsetM), w.x].map(q).join(","))].join("\n") + "\n";
}

/** Stages shown in the side view (years after planting; null = mature). */
export const STAGES = [1, 3, 7, 15, null];
const YEARS_TO_MATURE = { Pioneer: 2, Secondary: 6, Climax: 15 };
/**
 * Illustrative height at a stage: plants reach mature height over a time set by their place in succession
 * (pioneers fast, climax trees slow). Support plants are cut back to feed the soil, so from year 3 they are drawn
 * at about 60% of their height. A teaching picture, not a growth model: water, soil, variety and pruning change it.
 */
export function heightAtStage(plant, years) {
  if (years == null) return plant.height;
  const t = YEARS_TO_MATURE[plant.lifecycle] || (plant.layer === "anchor" ? 12 : 4);
  const f = Math.min(1, 0.15 + 0.85 * Math.min(1, years / t));
  const h = plant.height * f;
  return plant.layer === "support" && years >= 3 ? Math.min(h, plant.height * 0.6) : h;
}

/** Several parallel rows with alleys between them: the space they take and the plants they need.
 * Straight-row arithmetic: real contour rows converge and spread, so this is a planning estimate. */
export const ALLEY_DEFAULT_M = 5;
export function rowSet(layout, { rows = 3, alleyM = ALLEY_DEFAULT_M, slopePct = null } = {}) {
  const n = Math.min(12, Math.max(1, Math.round(Number(rows) || 1)));
  const alley = Math.min(30, Math.max(0.5, Number(alleyM) || ALLEY_DEFAULT_M));
  const bed = layout.bedWidthM;
  const pitchM = r2(bed + alley);
  const widthM = r2(n * bed + (n - 1) * alley);
  const areaM2 = Math.round(layout.lengthM * widthM);
  const s = Number(slopePct) > 0 ? Number(slopePct) / 100 : null;
  // Row centres are measured along the ground; the drop between them follows the slope.
  const dropM = s == null || n < 2 ? null : r2(pitchM * s / Math.sqrt(1 + s * s));
  const plants = layout.plants.map((p) => ({ code: p.code, name: p.name, latin: p.latin, layer: p.layer, perRow: p.count, total: p.count * n }));
  return { rows: n, alleyM: alley, bedWidthM: bed, pitchM, widthM, areaM2, areaHa: r2(areaM2 / 10000), dropM, plants,
    totalPlants: plants.reduce((a, p) => a + p.total, 0), illustrative: layout.illustrative, lengthM: layout.lengthM };
}
