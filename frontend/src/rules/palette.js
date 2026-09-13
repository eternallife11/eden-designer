// CREATE MY PLANT PALETTE — deterministic, context-aware plant matching.
// Uses only what the project actually knows. Unknown site facts stay unknown.
// No LLM. Built on the curated Mediterranean demonstration set.
import { PLANTS, PLANT_MAP } from "@/data/plants";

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

function normaliseRegion(intake, state) {
  return [
    intake?.locate?.region,
    intake?.locate?.country,
    intake?.locate?.municipality,
    state?.quick?.location,
    state?.demo ? "Portugal" : "",
  ].filter(Boolean).join(" ").toLowerCase();
}

function siteContext(intake, quick, state) {
  const dryMonths = intake?.climate?.dry_season_months;
  const climateKnown = Number.isFinite(Number(dryMonths));
  const region = normaliseRegion(intake, state);
  const mediterraneanKnown = /portugal|mediterr|iberia|spain/.test(region);
  const dry = climateKnown ? Number(dryMonths) >= 3 : mediterraneanKnown;
  const lowIrr = intake?.capacity?.irrigation_appetite === "low";
  const locationKnown = !!region;
  return { dry, lowIrr, climateKnown, mediterraneanKnown, locationKnown, region, quickOnly: !!quick && !locationKnown && !climateKnown };
}

function assess(plant, ctx) {
  const reasons = [];
  const cautions = [];
  let score = 2;
  const fns = plant.functions || [];
  const goals = ctx.goals;
  const lowWater = /very low|none|^low/i.test(plant.water || "");

  if (ctx.dry || ctx.lowIrr) {
    if (lowWater) { score += 1; reasons.push("Low water demand once established supports a dry-site or low-irrigation strategy."); }
    else if (/med/i.test(plant.water || "")) { score -= 1; cautions.push("Moderate water demand — confirm establishment water and summer access before placement."); }
  }

  if (goals.includes("food") && fns.includes("FOOD")) { score += 1; reasons.push("Produces food, one of your stated goals."); }
  if (goals.includes("shade") && fns.includes("SHADE")) { score += 1; reasons.push("Contributes shade and summer cooling."); }
  if (goals.includes("soil") && (fns.includes("BIOMASS") || fns.includes("N_FIX"))) { score += 1; reasons.push("Supports soil-building through biomass and/or nitrogen fixation."); }
  if (goals.includes("habitat") && fns.includes("HABITAT")) { score += 1; reasons.push("Adds habitat structure or ecological resources."); }
  if (goals.includes("beauty") && fns.includes("POLLINATOR")) { score += 1; reasons.push("Adds flowering resources for pollinators and seasonal beauty."); }
  if (goals.includes("water") && lowWater) reasons.push("A water-wise option within this curated Mediterranean set.");

  const existing = (ctx.existingTrees || []).join(" ").toLowerCase();
  const firstName = (plant.common || "").toLowerCase().split(" ")[0];
  if (firstName && existing.includes(firstName)) {
    score += 1;
    reasons.push("You recorded this plant on site — existing healthy plants are worth designing around.");
  }

  if (plant.protected) {
    score = Math.min(score, 2);
    cautions.push("Protected in Portugal — check current legal requirements before works that could affect it.");
  }
  if (plant.fire_role === "fuel_risk") cautions.push("Can contribute volatile or dry fuel — keep away from structures and confirm local fire guidance.");
  if (plant.id === "p16" && /frost/i.test(ctx.frost || "")) {
    score -= 1;
    cautions.push("Very early blossom can be frost-sensitive — avoid known frost pockets.");
  }

  if (ctx.foodFocus && fns.includes("FOOD")) { score += 1; reasons.push("Supports your extra food-production focus."); }

  if (reasons.length === 0) {
    reasons.push(ctx.mediterraneanKnown
      ? "Included in Eden's curated Mediterranean starter set; verify the exact microclimate and soil before final placement."
      : "Included in Eden's Mediterranean starter set; location and site conditions still need checking before treating this as a strong fit.");
  }

  let fit = "GOOD";
  if (score >= 4) fit = "EXCELLENT";
  if (score <= 1 || cautions.some(c => /protected|frost|moderate water/i.test(c))) fit = "CONTEXT";

  if (!ctx.locationKnown && !ctx.climateKnown && fit === "EXCELLENT") fit = "GOOD";
  if (ctx.quickOnly && reasons.length <= 1) fit = "CONTEXT";

  return { fit, reasons: reasons.slice(0, 3), cautions };
}

export const FIT_META = {
  EXCELLENT: { label: "Excellent fit", tone: "#2F5D3A" },
  GOOD: { label: "Good starting fit", tone: "#6B8F5A" },
  CONTEXT: { label: "Context dependent", tone: "#E5A64C" },
};

export function computePalette(state, opts = {}) {
  const intake = state?.intake || {};
  const quick = state?.quick;
  const base = siteContext(intake, quick, state);
  const goals = [
    ...((quick?.goals) || []),
    quick?.vision || "",
    ...((intake?.goals?.ranked) || []).map(g => String(g).toLowerCase()),
    intake?.goals?.vision || "",
  ];
  const goalStr = goals.join(" ").toLowerCase();
  const goalKeys = [
    /food|fruit|nut|vegetable|crop|resilien|abundan|harvest/.test(goalStr) && "food",
    /shade|cool/.test(goalStr) && "shade",
    /soil|organic matter|fertil/.test(goalStr) && "soil",
    /water|drought|dry/.test(goalStr) && "water",
    /habitat|biodivers|wildlife|bird|insect/.test(goalStr) && "habitat",
    /beaut|flower|colour|color/.test(goalStr) && "beauty",
    ...((quick?.goals) || []),
  ].filter(Boolean);

  const ctx = {
    ...base,
    foodFocus: !!opts.foodFocus,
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

  if (opts.foodFocus) groups.sort((a, b) => (FOOD_CATS.includes(b.id) ? 1 : 0) - (FOOD_CATS.includes(a.id) ? 1 : 0));

  const unknownNotes = [];
  if (!ctx.locationKnown) unknownNotes.push("Location / region is not confirmed — this is a Mediterranean starter palette, not a site-specific species prescription yet.");
  if (!intake?.soil?.texture) unknownNotes.push("Soil texture is not described — no soil type is assumed. Verify soil depth, texture, drainage and pH where relevant before final planting.");
  if (!intake?.water || intake?.water?.rights === "unknown") unknownNotes.push("Water availability is not fully confirmed — verify establishment water before planting anything that depends on summer irrigation.");
  if (!intake?.landform?.aspect) unknownNotes.push("Sun / aspect is not recorded — verify exposure and frost pockets before final placement.");

  return { groups, ctx, unknownNotes };
}

export function plantById(id) { return PLANT_MAP[id]; }
