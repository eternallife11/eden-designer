// How plants are shown on the plan: codes, names, botanical symbols, or colours by function, layer or lifecycle.
import { PLANT_MAP, FUNCTION_BADGES } from "@/data/plants";
import { ROLE_STYLE } from "@/components/studio/PlanView";

export const DISPLAY_MODES = ["codes", "symbols", "names", "function", "strata", "lifecycle"];
export const STRATA_COLOURS = { Emergent: "#1f4a2a", High: "#2f5d3a", Medium: "#5c8a4a", Low: "#93b05a", Ground: "#c9d98a" };
export const LIFECYCLE_COLOURS = { Pioneer: "#d8a24a", Secondary: "#6b8f5a", Climax: "#2f5d3a" };
const UNKNOWN = "#9a9a8a";
const mainFunction = (p) => (p?.functions || []).find(f => FUNCTION_BADGES[f]) || null;

/** Colour and legend group of one plant for the current display mode. */
export function appearance(mode, plant) {
  const p = PLANT_MAP[plant.speciesKey];
  if (mode === "function") { const f = mainFunction(p); return { fill: f ? FUNCTION_BADGES[f].tone : UNKNOWN, group: f ? FUNCTION_BADGES[f].label : "—" }; }
  if (mode === "strata") return { fill: STRATA_COLOURS[p?.stratum] || UNKNOWN, group: p?.stratum || "—" };
  if (mode === "lifecycle") return { fill: LIFECYCLE_COLOURS[p?.lifecycle] || UNKNOWN, group: p?.lifecycle || "—" };
  return { fill: (ROLE_STYLE[plant.role] || ROLE_STYLE.companion).fill, group: plant.role };
}

/** Legend for what is on the plan now: species with code, name and count, plus colour groups for colour modes. */
export function legendFor(mode, design, plants) {
  const bySpecies = new Map();
  for (const pl of plants) {
    const e = bySpecies.get(pl.speciesKey) || { key: pl.speciesKey, code: design.species?.[pl.speciesKey]?.code || "", name: PLANT_MAP[pl.speciesKey]?.common || design.species?.[pl.speciesKey]?.customName || pl.speciesKey, count: 0, ...appearance(mode, pl) };
    e.count++; bySpecies.set(pl.speciesKey, e);
  }
  const species = [...bySpecies.values()].sort((a, b) => (a.code || "~").localeCompare(b.code || "~"));
  const groups = ["function", "strata", "lifecycle", "codes", "symbols", "names"].includes(mode)
    ? [...new Map(species.map(s => [s.group, { group: s.group, fill: s.fill }])).values()] : [];
  return { species, groups };
}
export const shortName = (name) => String(name || "").split(/[/(,]/)[0].trim();
