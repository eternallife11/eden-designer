// Seasonal implementation calendar for a Mediterranean northern-hemisphere site (Central Portugal by default).
// Planting months come from each chosen plant; the regenerative tasks are the general pattern in Benjy's method.
import { PLANT_MAP } from "@/data/plants";
import { plantingWindowFor } from "@/rules/syntropicDesign";

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
// month lists are for the northern hemisphere; shift(6) for the southern
export const REGEN_TASKS = [
  { id: "edges", months: [9, 10] }, { id: "groundcover", months: [9, 10, 11] }, { id: "woody", months: [11, 12, 1, 2] },
  { id: "chopdrop", months: [2, 3, 6] }, { id: "mulch", months: [4, 5] }, { id: "water", months: [6, 7, 8, 9] },
  { id: "fire", months: [5, 6] }, { id: "observe", months: [10, 11, 12, 1, 2, 3] },
];
const shift = (m, by) => ((m - 1 + by) % 12) + 1;

/** Per month: what to plant (by species code) and which regenerative tasks are due. */
export function seasonalCalendar(design, scenario, { hemisphere = "north" } = {}) {
  const by = hemisphere === "south" ? 6 : 0;
  const keys = [...new Set([...(scenario.plants || []).map(p => p.speciesKey), ...(scenario.seedAreas || []).flatMap(a => a.species)])];
  const months = MONTHS.map(m => ({ month: m, plant: [], tasks: REGEN_TASKS.filter(t => t.months.map(x => shift(x, by)).includes(m)).map(t => t.id) }));
  for (const k of keys) {
    const p = PLANT_MAP[k]; if (!p) continue;
    const w = plantingWindowFor(p, {}, 1);
    for (const m of w.months.map(x => shift(x, by))) months[m - 1].plant.push({ key: k, code: design.species?.[k]?.code || "", name: p.common });
  }
  return months;
}
