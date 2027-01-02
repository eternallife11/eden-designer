// "See it grow": an ILLUSTRATIVE scenario of how the chosen plants develop under the chosen management.
// Not a prediction. Every number comes from the plant's layer (stratum), its lifecycle and the management assumptions.
import { PLANT_MAP } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { crossSection } from "./edges";
import patternKnowledge from "@/knowledge/patterns/mediterranean-fruit-row.draft.json";

export const STAGES = [
  { id: "now", years: 0 }, { id: "m3", years: 0.25 }, { id: "m6", years: 0.5 }, { id: "y1", years: 1 },
  { id: "y3", years: 3 }, { id: "y5", years: 5 }, { id: "y10", years: 10 }, { id: "mature", years: 20 },
];
// Typical mature height by layer, in metres (cultivar, rootstock and pruning change it).
export const MATURE_H = { Emergent: 15, High: 9, Medium: 5, Low: 2, Ground: 0.3 };
const ROLE_H = { main: 5, support: 3, nfix: 2.5, companion: 2, biomass: 1, pollinator: 0.6 };
// Share of mature size reached at each stage, by lifecycle (shape of the curve, not a forecast).
const CURVE = {
  Pioneer: [0.08, 0.3, 0.55, 0.85, 1, 1, 1, 1],
  Secondary: [0.1, 0.13, 0.17, 0.25, 0.55, 0.8, 1, 1],
  Climax: [0.08, 0.09, 0.11, 0.15, 0.35, 0.55, 0.8, 1],
};
export const DEFAULT_MANAGEMENT = { chopAndDrop: true, supportOutYear: 10, biomassCutHeightM: 0.6 };

export function matureSize(speciesKey, role) {
  const p = PLANT_MAP[speciesKey];
  const h = (p && MATURE_H[p.stratum]) || ROLE_H[role] || 2;
  const canopy = p ? Math.max(0.3, spacingForPlant(p).range[1] / 2) : Math.min(2, h / 2);
  return { h: Math.min(h, role === "pollinator" ? 0.8 : role === "biomass" ? 1.5 : h), r: canopy, lifecycle: p?.lifecycle || (role === "main" ? "Secondary" : "Pioneer") };
}

/** One plant at one stage: height (m), canopy radius (m) and state (growing | pruned | removed). */
export function plantAt(plant, stageIdx, management = DEFAULT_MANAGEMENT) {
  const m = { ...DEFAULT_MANAGEMENT, ...management };
  const st = STAGES[Math.max(0, Math.min(STAGES.length - 1, stageIdx))];
  const size = matureSize(plant.speciesKey, plant.role);
  const k = (CURVE[size.lifecycle] || CURVE.Secondary)[STAGES.indexOf(st)];
  let h = size.h * k, r = size.r * k, state = "growing";
  if (["support", "nfix"].includes(plant.role)) {
    if (m.supportOutYear && st.years >= m.supportOutYear) return { h: 0, r: 0, state: "removed" };
    if (m.chopAndDrop && st.years >= 1) { h = Math.min(h, Math.max(1.5, h * 0.6)); r = Math.min(r, Math.max(0.6, r * 0.6)); state = "pruned"; }
  }
  if (plant.role === "biomass" && m.chopAndDrop && st.years >= 0.5) { h = Math.min(h, m.biomassCutHeightM + 0.3); state = "pruned"; }
  return { h: Math.round(h * 100) / 100, r: Math.round(r * 100) / 100, state };
}

/** Living ground cover: how much of the soil it covers (0–1). */
export const groundCover = (stageIdx) => [0.05, 0.4, 0.7, 0.85, 0.9, 0.9, 0.85, 0.8][Math.max(0, Math.min(7, stageIdx))];

/**
 * Light in the garden beds beside a row: how far tree canopies reach over them. Returns the share of bed width under
 * canopy and the kind of crops that suit it (illustrative; aspect, row orientation and pruning change it).
 */
export function bedLight(row, plants, stageIdx, management) {
  const bands = crossSection(row.layout);
  const bed = bands.find(b => b.kind === "bed");
  if (!bed) return null;
  const edgeStart = Math.min(Math.abs(bed.from), Math.abs(bed.to));
  const reach = Math.max(0, ...plants.filter(p => p.rowId === row.id && ["main", "support", "nfix", "companion"].includes(p.role))
    .map(p => { const g = plantAt(p, stageIdx, management); return g.state === "removed" ? 0 : Math.abs(p.offset || 0) + g.r; }));
  const shaded = Math.max(0, Math.min(1, (reach - edgeStart) / bed.widthM));
  const crops = shaded < 0.2 ? "sun" : shaded < 0.5 ? "partial" : "shade";
  return { shaded: Math.round(shaded * 100) / 100, crops };
}

/** Captions for the stages, from Benjy's draft pattern where it has one. */
export function stageCaption(stageId) {
  const map = { now: "Now", m3: "3 months", m6: "6 months", y1: "1 year", y3: "3 years", y5: "5 years", mature: "Mature" };
  return patternKnowledge.step_captions?.[map[stageId]] || null;
}
