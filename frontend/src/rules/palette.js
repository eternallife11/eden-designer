// CREATE MY PLANT PALETTE — deterministic, context-aware plant matching.
// Uses only what the project already knows. Never invents missing site facts.
// No LLM. Built on the curated PLANTS set.
import { PLANTS, PLANT_MAP } from "@/data/plants";

// Primary palette category per curated plant (single home to avoid duplicate clutter).
const PALETTE_CAT = {
  p01: "FRUIT_NUT", p02: "FRUIT_NUT", p03: "STRUCTURAL", p04: "NATIVE", p05: "SHRUB_BERRY",
  p06: "SHRUB_BERRY", p07: "FRUIT_NUT", p08: "CLIMBER", p09: "HERB", p10: "HERB",
  p11: "NATIVE", p12: "BIOMASS_SUPPORT", p13: "GROUND_COVER", p14: "BIOMASS_SUPPORT",
  p15: "PERENNIAL_FOOD", p16: "FRUIT_NUT", p17: "NATIVE", p18: "PERENNIAL_FOOD",
};

export const PALETTE_GROUPS = [
  { id: "STRUCTURAL", label: "Structural trees" },
  { id: "FRUIT_NUT", label: "Fruit + nut trees" },
  { id: "PERENNIAL_FOOD", label: "Perennial food crops" },
  { id: "SHRUB_BERRY", label: "Shrubs + berries" },
  { id: "HERB", label: "Herbs" },
  { id: "CLIMBER", label: "Climbers" },
  { id: "GROUND_COVER", label: "Ground covers" },
  { id: "BIOMASS_SUPPORT", label: "Biomass + support species" },
  { id: "NATIVE", label: "Native / ecological support" },
];

const FOOD_CATS = ["FRUIT_NUT", "PERENNIAL_FOOD", "SHRUB_BERRY"];

function dryContext(intake, quick) {
  const dry = (intake?.climate?.dry_season_months ?? (quick ? 4 : 0)) >= 3;
  const lowIrr = intake?.capacity?.irrigation_appetite === "low" || quick?.goals?.includes("water");
  return { dry, lowIrr };
}

// Score one plant against the project context. Returns { fit, reasons[], cautions[] }.
function assess(plant, ctx) {
  const reasons = [];
  const cautions = [];
  let score = 2; // baseline GOOD for the curated Mediterranean set
  const fns = plant.functions || [];
  const goals = ctx.goals;

  // Water / drought
  const lowWater = /very low|none|^low/i.test(plant.water);
  if (ctx.dry || ctx.lowIrr) {
    if (lowWater) { score += 1; reasons.push("Drought-tolerant once established — suits the long dry summer."); }
    else if (/med/i.test(plant.water)) { score -= 1; cautions.push("Needs more water than the site easily offers — site near stored water or shade."); }
  }

  // Goals
  if (goals.includes("food") && fns.includes("FOOD")) { score += 1; reasons.push("Produces food, a stated goal."); }
  if (goals.includes("shade") && fns.includes("SHADE")) { score += 1; reasons.push("Gives shade and cooling."); }
  if (goals.includes("soil") && (fns.includes("BIOMASS") || fns.includes("N_FIX"))) { score += 1; reasons.push("Builds soil through biomass / nitrogen."); }
  if (goals.includes("habitat") && fns.includes("HABITAT")) { score += 1; reasons.push("Supports habitat and wildlife."); }
  if (goals.includes("beauty") && fns.includes("POLLINATOR")) { score += 1; reasons.push("Flowers for pollinators and beauty."); }
  if (goals.includes("water") && lowWater) { reasons.push("Water-wise choice for a resilient system."); }

  // Existing vegetation — build around what is alive
  const existing = (ctx.existingTrees || []).join(" ").toLowerCase();
  if (plant.common.toLowerCase().split(" ")[0] && existing.includes(plant.common.toLowerCase().split(" ")[0])) {
    score += 1; reasons.push("You already have this on site — build the design around it.");
  }

  // Cautions
  if (plant.protected) { score = Math.min(score, 2); cautions.push("Protected in Portugal — legal check required before any works nearby."); }
  if (plant.fire_role === "fuel_risk") cautions.push("Volatile oils / fuel load — keep well away from buildings."); 
  if (plant.id === "p16" && /frost/i.test(ctx.frost || "")) { score -= 1; cautions.push("Very early blossom is frost-sensitive — avoid frost pockets."); }

  if (ctx.foodFocus && fns.includes("FOOD")) { score += 1; reasons.push("Boosts food production."); }

  if (reasons.length === 0) reasons.push("Well-adapted to a Central-Portugal / Mediterranean context.");

  let fit = "GOOD";
  if (score >= 4) fit = "EXCELLENT";
  else if (score <= 1 || cautions.some(c => /protected|frost|more water/i.test(c))) fit = "CONTEXT";
  return { fit, reasons: reasons.slice(0, 3), cautions };
}

export const FIT_META = {
  EXCELLENT: { label: "Excellent fit", tone: "#2F5D3A" },
  GOOD: { label: "Good fit", tone: "#6B8F5A" },
  CONTEXT: { label: "Context dependent", tone: "#E5A64C" },
};

// Build the palette from project state.
export function computePalette(state, opts = {}) {
  const intake = state?.intake || {};
  const quick = state?.quick;
  const { dry, lowIrr } = dryContext(intake, quick);
  const goals = [
    ...((quick?.goals) || []),
    ...((intake?.goals?.ranked) || []).map(g => g.toLowerCase()),
  ];
  // map ranked goal words to our goal keys
  const goalStr = goals.join(" ").toLowerCase();
  const goalKeys = [
    /food|resilien|abundan/.test(goalStr) && "food",
    /shade|cool/.test(goalStr) && "shade",
    /soil/.test(goalStr) && "soil",
    /water/.test(goalStr) && "water",
    /habitat|biodivers|beaut/.test(goalStr) && "habitat",
    /beaut/.test(goalStr) && "beauty",
    ...((quick?.goals) || []),
  ].filter(Boolean);

  const ctx = {
    dry, lowIrr, foodFocus: !!opts.foodFocus,
    goals: Array.from(new Set(goalKeys)),
    existingTrees: intake?.life?.existing_trees || [],
    frost: intake?.climate?.frost_risk || "",
  };

  const items = PLANTS.map(p => ({ plant: p, cat: PALETTE_CAT[p.id] || "NATIVE", ...assess(p, ctx) }));

  const order = { EXCELLENT: 0, GOOD: 1, CONTEXT: 2 };
  const groups = PALETTE_GROUPS.map(g => ({
    ...g,
    items: items.filter(it => it.cat === g.id).sort((a, b) => order[a.fit] - order[b.fit]),
  })).filter(g => g.items.length > 0);

  // Food focus: surface food categories first.
  if (opts.foodFocus) groups.sort((a, b) => (FOOD_CATS.includes(b.id) ? 1 : 0) - (FOOD_CATS.includes(a.id) ? 1 : 0));

  // Unknowns worth stating (never invented).
  const unknownNotes = [];
  if (!intake?.soil?.texture && !quick) unknownNotes.push("Soil is not yet described — suggestions assume typical Central-Portugal sandy/schist ground.");
  if (intake?.water?.rights === "unknown" || (!intake?.water && quick)) unknownNotes.push("Water availability is unconfirmed — drought-tolerant choices are favoured to be safe.");
  if (!intake?.landform?.aspect && !quick) unknownNotes.push("Sun / exposure not recorded — verify aspect before final placement.");

  return { groups, ctx, unknownNotes };
}

export function plantById(id) { return PLANT_MAP[id]; }
