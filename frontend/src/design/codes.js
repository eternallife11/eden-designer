// Species codes, consistent across the whole property: F01 – Pear, S01 – Support shrub, B01, P01, G01, W01…
// A code is given once and never renumbered (removing a plant leaves a gap rather than renaming others).
// Individual plants keep their own ids; the code identifies the SPECIES.
import { PLANT_MAP } from "@/data/plants";
import { ROLE_MAP, GIESTA, FREIXO } from "./rowBuilder";
// Named plants used by presets and demo layouts: show their real names even before the project registers them.
const BUILT_IN_NAMES = Object.fromEntries([GIESTA, FREIXO].map(c => [c.key, c.customName]));

export const PREFIXES = {
  F: "Fruit and nut trees", S: "Support shrubs and trees", N: "Nitrogen fixers", B: "Biomass plants", C: "Companion shrubs and climbers",
  P: "Pollinator and aromatic plants", V: "Vegetables and bed crops", G: "Ground covers", W: "Wetland plants", X: "Other",
};
const fx = (p, ...k) => (p?.functions || []).some(x => k.includes(x));

/** Prefix for a species: from the role it plays in the design, else from what the plant is. */
export function prefixFor(key, role) {
  if (role && ROLE_MAP[role]) return ROLE_MAP[role].code;
  const p = PLANT_MAP[key];
  if (!p) return "X";
  if (/high/i.test(p.water || "") && /wet|bog|pond|marsh/i.test(`${p.notes || ""} ${p.whyFit || ""}`)) return "W";
  if (p.symbol === "tree" && fx(p, "FOOD")) return "F";
  if (p.symbol === "ground" || fx(p, "GROUND_COVER")) return "G";
  if (fx(p, "N_FIX")) return "N";
  if (fx(p, "BIOMASS")) return "B";
  if (p.symbol === "herb" && fx(p, "POLLINATOR", "AROMATIC")) return "P";
  if (p.symbol === "herb" && fx(p, "FOOD")) return "V";
  if (p.symbol === "climber" || p.symbol === "shrub") return p.symbol === "shrub" && fx(p, "NURSE", "BIOMASS") ? "S" : "C";
  return "X";
}

/** Every species used in any scenario (with the first role it plays), plus the species list. */
export function usedSpecies(design) {
  const used = new Map();
  for (const sc of Object.values(design.scenarios || {})) {
    for (const p of sc.plants || []) if (!used.has(p.speciesKey)) used.set(p.speciesKey, p.role);
    for (const a of sc.seedAreas || []) for (const k of a.species || []) if (!used.has(k)) used.set(k, a.role);
  }
  for (const k of Object.keys(design.species || {})) if (!used.has(k)) used.set(k, null);
  return used;
}

/** Give a code to every species that has none. Existing codes are never changed. Returns a new design. */
export function assignCodes(design) {
  const species = { ...(design.species || {}) };
  const taken = new Set(Object.values(species).map(s => s.code).filter(Boolean));
  const nextNumber = {};
  for (const c of taken) { const m = /^([A-Z])(\d+)$/.exec(c); if (m) nextNumber[m[1]] = Math.max(nextNumber[m[1]] || 0, Number(m[2])); }
  let changed = false;
  for (const [key, role] of usedSpecies(design)) {
    if (species[key]?.code) continue;
    const pre = prefixFor(key, role);
    nextNumber[pre] = (nextNumber[pre] || 0) + 1;
    const code = `${pre}${String(nextNumber[pre]).padStart(2, "0")}`;
    species[key] = { key, plantId: PLANT_MAP[key] ? key : null, customName: PLANT_MAP[key] ? null : (species[key]?.customName || BUILT_IN_NAMES[key] || key.replace(/^custom:/, "")),
      origin: species[key]?.origin || "consultant", requestedQty: species[key]?.requestedQty ?? null, clientText: species[key]?.clientText || [], ...species[key], code };
    changed = true;
  }
  return changed ? { ...design, species } : design;
}
export const codeOf = (design, key) => design?.species?.[key]?.code || "";
