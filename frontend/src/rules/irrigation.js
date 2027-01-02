// Irrigation calculators. Pure functions, metric units:
//   flow Q in litres per minute (L/min) unless the name says otherwise, lengths in metres, diameters in millimetres,
//   head loss in metres of water (1 bar ≈ 10.2 m).
// These are design ESTIMATES for laying out a plan. The supplier's own tables (pipe ID, dripper curve, dripline maximum
// run length) always win; the UI must say so.
import { MAX_VELOCITY_MS, HW_C_PE, PE_OD_MM, DEFAULT_SDR, DRIPLINE_ID_MM } from "@/data/irrigationRefs";

export const M_PER_BAR = 10.2;
export const ZONE_SHARE_MAX = 0.8;
const HW_M = 1.852;

/** Inside diameter of a PE pipe from its outside diameter and SDR (wall = OD / SDR). */
export function pipeInnerDiameter(odMm, sdr = DEFAULT_SDR) {
  return odMm * (1 - 2 / sdr);
}

/** Water speed (m/s) for a flow in L/min through an inside diameter in mm. */
export function velocity(flowLpm, idMm) {
  const area = Math.PI * (idMm / 1000) ** 2 / 4;
  return flowLpm / 60000 / area;
}

/** Largest flow (L/min) that keeps the speed at or below the limit (default 1.5 m/s). */
export function maxFlowLpm(idMm, vMax = MAX_VELOCITY_MS) {
  return (Math.PI * (idMm / 1000) ** 2 / 4) * vMax * 60000;
}

/** Smallest standard PE size whose speed stays within the limit. Null when even the largest is too small. */
export function suggestPipe(flowLpm, { sdr = DEFAULT_SDR, vMax = MAX_VELOCITY_MS, sizes = PE_OD_MM } = {}) {
  for (const od of sizes) {
    const id = pipeInnerDiameter(od, sdr);
    if (maxFlowLpm(id, vMax) >= flowLpm) return { odMm: od, idMm: round1(id), sdr, velocityMs: round2(velocity(flowLpm, id)), maxFlowLpm: Math.floor(maxFlowLpm(id, vMax)) };
  }
  return null;
}

/** Hazen-Williams friction loss (m of water) for a flow along a pipe length. */
export function headLossHW(flowLpm, idMm, lengthM, C = HW_C_PE) {
  if (!(flowLpm > 0) || !(lengthM > 0)) return 0;
  const qLs = flowLpm / 60;
  const per100 = 1.212e12 * Math.pow(qLs / C, HW_M) * Math.pow(idMm, -4.87);
  return per100 * lengthM / 100;
}

/**
 * Main line loss: a dead-end branch carries the full flow the whole way; a ring (loop) main fed at one point lets the
 * water reach the farthest point both ways, so roughly half the flow travels half the ring. That is why a looped main
 * gives more even pressure (Hunter's technical manual describes looped mains the same way).
 */
export function mainLineLoss({ flowLpm, idMm, lengthM, layout = "branch", C = HW_C_PE }) {
  const lossM = layout === "ring" ? headLossHW(flowLpm / 2, idMm, lengthM / 2, C) : headLossHW(flowLpm, idMm, lengthM, C);
  return { layout, lossM: round2(lossM), lossBar: round2(lossM / M_PER_BAR) };
}

/** Christiansen factor for a pipe with N equal outlets, first outlet one spacing from the inlet. */
export function christiansenF(n, m = HW_M) {
  if (n <= 1) return 1;
  return 1 / (m + 1) + 1 / (2 * n) + Math.sqrt(m - 1) / (6 * n * n);
}

/**
 * Longest dripline run (m) before friction uses up the allowed pressure loss. allowedLossM defaults to 20% of the
 * inlet pressure for ordinary drippers (the common rule of about 10% flow difference along the line);
 * pressure-compensating drippers tolerate more: pass their working range.
 * An ESTIMATE on level ground: always compare with the maker's maximum-run table.
 */
export function maxLateralLength({ dripperLph, spacingM, inletBar = 1.0, allowedLossM, idMm = DRIPLINE_ID_MM, C = HW_C_PE, slopeM = 0 }) {
  if (!(dripperLph > 0) || !(spacingM > 0)) return null;
  const allowed = (allowedLossM ?? inletBar * M_PER_BAR * 0.2) + slopeM;
  let best = 0;
  for (let n = 1; n <= 2000; n++) {
    const flowLpm = n * dripperLph / 60;
    const L = n * spacingM;
    const loss = headLossHW(flowLpm, idMm, L, C) * christiansenF(n);
    if (loss > allowed) break;
    best = n;
  }
  return { drippers: best, lengthM: round1(best * spacingM), flowLpm: round2(best * dripperLph / 60), allowedLossM: round2(allowed), estimate: true };
}

/** Flow of a zone from its drippers (count × L/h) or driplines (total metres / spacing × L/h), in L/min. */
export function zoneFlowLpm({ drippers = 0, dripperLph = 0, driplineM = 0, spacingM = 0 }) {
  const fromLines = spacingM > 0 ? (driplineM / spacingM) * dripperLph : 0;
  return round2((drippers * dripperLph + fromLines) / 60);
}

/** A zone should use at most ~80% of what the source can give, so pressure holds at the far end. */
export function checkZone({ zoneLpm, sourceLpm, share = ZONE_SHARE_MAX }) {
  if (!(sourceLpm > 0)) return { ok: null, reason: "source_unknown", limitLpm: null };
  const limit = sourceLpm * share;
  return { ok: zoneLpm <= limit, reason: zoneLpm <= limit ? null : "zone_too_big", limitLpm: round1(limit), sharePct: Math.round((zoneLpm / sourceLpm) * 100) };
}

/** Split zones into groups that each fit the source limit (largest first). Returns arrays of zone ids. */
export function groupZones(zones, sourceLpm, share = ZONE_SHARE_MAX) {
  const limit = sourceLpm * share;
  const groups = [];
  for (const z of [...zones].sort((a, b) => b.lpm - a.lpm)) {
    const g = groups.find(x => x.lpm + z.lpm <= limit);
    if (g) { g.ids.push(z.id); g.lpm += z.lpm; } else groups.push({ ids: [z.id], lpm: z.lpm, tooBig: z.lpm > limit });
  }
  return groups.map(g => ({ ...g, lpm: round1(g.lpm) }));
}

/** Minutes to deliver a volume of water at a zone flow. */
export function runtimeMinutes({ litres, flowLpm }) {
  if (!(flowLpm > 0)) return null;
  return Math.ceil(litres / flowLpm);
}

/**
 * Pressure vessel (pressure tank) size so the pump runs at least minRunMin each start.
 * Pressures are gauge bar (as on the pressure switch). Drawdown = pump flow × minimum run time; total volume follows
 * Boyle's law: V = drawdown × (P_stop + 1) / (P_stop − P_start). Pre-charge is usually set a little below the start
 * pressure. The minimum run time comes from the pump maker: 1 minute is only a common starting value.
 */
export const VESSEL_SIZES_L = [24, 50, 60, 80, 100, 150, 200, 300, 500, 750, 1000];
export function pressureVessel({ pumpLpm, startBar, stopBar, minRunMin = 1 }) {
  if (!(pumpLpm > 0) || !(stopBar > startBar) || !(startBar >= 0)) return null;
  const drawdown = pumpLpm * minRunMin;
  const total = drawdown * (stopBar + 1) / (stopBar - startBar);
  const standard = VESSEL_SIZES_L.find(s => s >= total) ?? null;
  return { drawdownL: round1(drawdown), totalL: Math.ceil(total), standardL: standard, prechargeBar: round1(Math.max(0, startBar - 0.2)), estimate: true };
}

const round1 = (v) => Math.round(v * 10) / 10;
const round2 = (v) => Math.round(v * 100) / 100;
