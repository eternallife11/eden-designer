// Live planting schedule and gentle warnings for one scenario. Warnings never block a decision.
import { PLANT_MAP } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { plantingWindowFor } from "@/rules/syntropicDesign";
import { dist } from "./geometry";

/** One line per species: requested, placed, remaining, spacing, where, season, cost; area plantings in m². */
export function plantingSchedule(design, scenario) {
  const lines = new Map();
  const rowName = (id) => scenario.rows?.find(r => r.id === id)?.name || id;
  const line = (key) => {
    if (!lines.has(key)) {
      const reg = design.species?.[key] || {};
      const plant = PLANT_MAP[key];
      lines.set(key, { key, code: reg.code || "", name: plant?.common || reg.customName || key, latin: plant?.latin || "", origin: reg.origin || "consultant",
        requested: reg.requestedQty ?? null, placed: 0, areaM2: 0, rows: new Set(), roles: new Set(), spacingM: null,
        season: plant ? plantingWindowFor(plant, {}, 1).label : null, unitCost: reg.unitCost ?? null,
        stratum: plant?.stratum || null, lifecycle: plant?.lifecycle || null, functions: plant?.functions || [], custom: !plant });
    }
    return lines.get(key);
  };
  for (const p of scenario.plants || []) { const l = line(p.speciesKey); l.placed++; l.rows.add(rowName(p.rowId)); l.roles.add(p.role); }
  for (const a of scenario.seedAreas || []) { const share = a.areaM2 / Math.max(1, a.species.length); for (const k of a.species) { const l = line(k); l.areaM2 += share; l.rows.add(rowName(a.rowId)); l.roles.add(a.role); } }
  for (const k of Object.keys(design.species || {})) line(k);
  for (const row of scenario.rows || []) for (const [role, cfg] of Object.entries(row.roles || {})) for (const k of cfg.species || []) if (lines.has(k) && cfg.everyM) lines.get(k).spacingM = cfg.everyM;
  return [...lines.values()].map(l => ({
    ...l, rows: [...l.rows], roles: [...l.roles],
    mode: l.areaM2 > 0 && !l.placed ? "area" : "count",
    areaM2: Math.round(l.areaM2 * 10) / 10,
    remaining: l.requested == null ? null : l.requested - l.placed,
    cost: l.unitCost != null && l.placed ? Math.round(l.unitCost * l.placed * 100) / 100 : null,
    spacingM: l.spacingM ?? (PLANT_MAP[l.key] ? spacingForPlant(PLANT_MAP[l.key]).alongM : null),
  })).sort((a, b) => (a.code || "~").localeCompare(b.code || "~") || a.name.localeCompare(b.name));
}

export function filterSchedule(lines, { q = "", row = "", fn = "", stratum = "", lifecycle = "" } = {}) {
  const s = q.trim().toLowerCase();
  return lines.filter(l => (!s || `${l.code} ${l.name} ${l.latin}`.toLowerCase().includes(s)) && (!row || l.rows.includes(row))
    && (!fn || l.functions.includes(fn)) && (!stratum || l.stratum === stratum) && (!lifecycle || l.lifecycle === lifecycle));
}

const TREE_ROLES = new Set(["main", "support", "nfix", "companion"]);
const needsPartner = (p) => /male|female|pollinat/i.test(`${(p?.cautions || []).join(" ")} ${p?.notes || ""} ${p?.management || ""}`);
const WATER = (p) => (/high/i.test(p?.water || "") ? 3 : /med/i.test(p?.water || "") ? 2 : 1);

/**
 * Warnings for the scenario: plants closer than their planning spacing allows, species that need a pollination
 * partner but appear once, and very different water needs in one row. Each carries the plants involved.
 */
export function designWarnings(scenario) {
  const out = [];
  const trees = (scenario.plants || []).filter(p => TREE_ROLES.has(p.role) && PLANT_MAP[p.speciesKey]);
  for (let i = 0; i < trees.length; i++) for (let j = i + 1; j < trees.length; j++) {
    const a = trees[i], b = trees[j];
    // syntropic rows are dense on purpose: compare long-lived trees with each other, and like with like
    const canopyPair = (["main", "nfix"].includes(a.role) && ["main", "nfix"].includes(b.role)) || a.role === b.role;
    if (!canopyPair) continue;
    const need = 0.6 * Math.min(spacingForPlant(PLANT_MAP[a.speciesKey]).range[0], spacingForPlant(PLANT_MAP[b.speciesKey]).range[0]);
    if (dist([a.x, a.y], [b.x, b.y]) < need) out.push({ type: "crowded", ids: [a.id, b.id], keys: [a.speciesKey, b.speciesKey], need: Math.round(need * 10) / 10 });
  }
  const counts = {};
  for (const p of scenario.plants || []) counts[p.speciesKey] = (counts[p.speciesKey] || 0) + 1;
  for (const [k, n] of Object.entries(counts)) if (n === 1 && needsPartner(PLANT_MAP[k])) out.push({ type: "partner", keys: [k] });
  for (const row of scenario.rows || []) {
    const keys = [...new Set((scenario.plants || []).filter(p => p.rowId === row.id).map(p => p.speciesKey))].filter(k => PLANT_MAP[k]);
    const w = keys.map(k => WATER(PLANT_MAP[k]));
    if (w.length && Math.max(...w) - Math.min(...w) >= 2) out.push({ type: "water", rowId: row.id, keys: keys.filter(k => WATER(PLANT_MAP[k]) === 3 || WATER(PLANT_MAP[k]) === 1) });
  }
  return out;
}

/** The planting schedule as CSV for spreadsheets and nurseries. */
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
export function scheduleCsv(lines) {
  const head = ["code", "plant", "scientific_name", "origin", "wanted", "placed", "still_to_place", "spacing_m", "where", "planting_season", "area_m2", "price_each", "cost"];
  return [head, ...lines.map(l => [l.code, l.name, l.latin, l.origin, l.requested ?? "", l.mode === "area" ? "" : l.placed, l.remaining ?? "", l.spacingM ?? "", l.rows.join("; "), l.season ?? "", l.areaM2 || "", l.unitCost ?? "", l.cost ?? ""])]
    .map(r => r.map(csvCell).join(",")).join("\n");
}

