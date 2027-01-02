import { SEED_MIX_CARDS } from "./seedMixes";
// Whole-property planning foundations for Eden Designer.
// The default is observe -> plan water/access -> diagnose soil -> build living cover/biomass -> plant.
// Mechanised soil disturbance is never prescribed automatically.

export const FOUNDATION_SEQUENCE = [
  { id: "observe", n: 1, title: "Read the land + the vision", body: "Start with what is already alive, where water moves, sun/shade, wind, fire exposure, existing trees, infrastructure, people, budget and the steward's goals." },
  { id: "water", n: 2, title: "Water movement + risk", body: "Trace where rain enters, concentrates, infiltrates, erodes and exits before placing permanent systems. Water concepts stay conceptual until field-checked and, where safety-critical, surveyed or professionally reviewed." },
  { id: "access", n: 3, title: "Access + movement", body: "Plan how people, wheelbarrows, harvest, compost, mulch, mowing equipment, small machines, tractors and emergency vehicles can move without turning roads into drains or fragmenting the living system." },
  { id: "soil", n: 4, title: "Diagnose soil before disturbing it", body: "Check cover, roots, texture, drainage, compaction, soil depth and biology. Choose the least disturbance that solves the real constraint rather than tilling by habit." },
  { id: "biomass", n: 5, title: "Build the biomass engine", body: "Establish living roots, green manure, cover crops and managed support species so the site begins producing fertility, mulch, shade and organic matter from within." },
  { id: "systems", n: 6, title: "Place productive living systems", body: "Add orchards, food forests, syntropic rows, raised beds and habitat after the foundations are legible. Design succession and mature access at the same time." },
  { id: "resources", n: 7, title: "Put resources where work happens", body: "Locate water points, compost, mulch drops, tool storage, propagation, harvest handling and material access to reduce repeated carrying and machine movement." },
  { id: "adapt", n: 8, title: "Phase, observe, adapt", body: "Pilot small areas, watch at least one wet and dry cycle where possible, record what thrives, then scale what the land has actually taught you." },
];

export const ACCESS_MODES = [
  { id: "foot", label: "Foot + wheelbarrow", body: "Useful for small/intensive areas. Protect comfortable loops between beds, compost, water, harvest and tool storage." },
  { id: "mower", label: "Mower / small machine", body: "Keep service routes continuous and avoid pinches that make maintenance awkward. Confirm the real machine before fixing widths." },
  { id: "tractor", label: "Tractor / utility vehicle", body: "For larger or mechanically managed land, map entries, service routes, turning/working space, material drops and all-weather limitations before permanent planting." },
  { id: "mixed", label: "Mixed / not sure yet", body: "Keep a hierarchy: human paths first, service access where genuinely needed, and future machine access unblocked until the management system is clear." },
];

export const ACCESS_CHECKS = [
  "Main entry and reliable all-season route",
  "Daily human path and wheelbarrow loop",
  "Harvest route from productive areas",
  "Compost, mulch and woody-biomass drop points",
  "Water points, tanks and irrigation service access",
  "Mower / small-machine route where used",
  "Tractor / utility-vehicle route where genuinely needed",
  "Turning / loading / unloading space appropriate to the real machine",
  "Fire and emergency access kept clear",
  "Road/track runoff directed safely, not concentrated into erosion",
  "Gates, steep pinches, wet-season soft ground and overhead obstacles checked",
];

export const SOIL_PREP_OPTIONS = [
  {
    id: "cover_first",
    title: "Cover + roots first",
    label: "Default starting point",
    evidence: "Established",
    when: "No confirmed restrictive layer and the site can be established with mulch, cover crops, planting holes or targeted loosening.",
    action: "Protect soil, add organic cover where appropriate, establish living roots and let biology + root channels do increasing amounts of the work.",
    caution: "This is not a ban on tools. It is the default until a specific physical constraint justifies more disturbance.",
  },
  {
    id: "broadfork",
    title: "Targeted hand loosening / broadfork",
    label: "Small-scale option",
    evidence: "Practitioner Observation",
    when: "Intensive beds or compacted small areas need aeration but inversion is unnecessary.",
    action: "Loosen without deliberately turning the soil profile, then immediately protect the surface and re-root it.",
    caution: "Avoid working saturated soil; repeated traffic can recreate compaction.",
  },
  {
    id: "one_time_shallow",
    title: "One-time shallow cultivation",
    label: "Context dependent",
    evidence: "Context dependent",
    when: "A degraded or heavily grassed establishment zone needs a seedbed and the benefit clearly outweighs the disturbance.",
    action: "If chosen, keep it shallow and one-off, shape the bed, then immediately sow/plant diverse cover so cultivation does not become the management system.",
    caution: "Repeated rotary hoeing/tillage can damage aggregation, fungal habitat and soil structure and can increase erosion risk.",
  },
  {
    id: "deep_rip",
    title: "Deep ripping / subsoiling candidate",
    label: "Only after diagnosis",
    evidence: "Established + practitioner use",
    when: "A real restrictive/compacted layer is confirmed and roots/water are being blocked at depth.",
    action: "Assess depth and continuity of the layer, soil moisture, slope/hydrology, buried services, existing tree roots and machinery access. Rip only when conditions allow fracture rather than smearing, then immediately establish deep-rooted cover and keep traffic controlled.",
    caution: "Do not auto-rip every food-forest row. Deep tillage is not a permanent fix and can create damage when done wet, unnecessarily, or with poor landscape orientation. Contour/keyline-style ripping remains a site-specific design concept until field checked.",
  },
];

export const BIOMASS_MIXES = [
  {
    id: "cool_season_green_manure",
    title: "Cool-season Mediterranean green manure",
    season: "Autumn -> spring",
    evidence: "Established",
    purpose: "Keep winter soil rooted, add nitrogen + carbon, catch nutrients, protect from intense rain and create spring mulch.",
    species: ["Oats or triticale", "Hairy/common vetch", "Broad bean / fava", "Crimson or subterranean clover", "Daikon / forage radish", "Phacelia or another locally suitable flowering forb"],
    management: "Choose a locally available mix, sow with the autumn rains, then graze/cut/crimp/mow before dry-season residue becomes a fire or water-competition problem. Timing depends on the following crop and local rainfall.",
    cautions: ["Do not assume every legume inoculates itself; suitable rhizobia may matter.", "Manage dry residues before summer fire season."],
  },
  {
    id: "warm_season_biomass",
    title: "Warm-season biomass + nitrogen engine",
    season: "Late spring -> warm season",
    evidence: "Established",
    purpose: "Fast photosynthesis, roots, weed competition, nitrogen fixation and chop-and-drop biomass during the warm growing window.",
    species: ["Sorghum-sudangrass", "Cowpea", "Sunn hemp", "Sunflower", "Buckwheat", "Optional millet where locally appropriate"],
    management: "Use only where there is enough establishment moisture or irrigation. Cut vigorous grasses before they become unmanageable, allow regrowth where useful, and cycle biomass onto tree/production rows or as surface cover.",
    cautions: ["Cowpea, sunn hemp and sorghum-sudangrass are warm-season/frost-sensitive crops.", "High biomass still consumes water; drought tolerance is not zero-water production.", "Confirm forage/toxicity management separately if livestock will graze the stand."],
  },
  {
    id: "syntropic_biomass_strip",
    title: "Managed syntropic biomass strip",
    season: "Designed across seasons",
    evidence: "Practitioner Observation",
    purpose: "A deliberately overproductive support strip that is repeatedly pruned/cut so fertility and mulch are grown close to the productive row.",
    species: ["Locally adapted vigorous grasses", "Fast annual legumes", "Sunflower / tall annual forbs", "Alfalfa/lucerne where suitable", "Comfrey in moist niches", "Prunable woody support such as tagasaste only where climate, invasiveness and fire context allow"],
    management: "Design for access to cut it. Biomass is a crop: prune/cut at the right growth stage, place material where it is needed, keep living roots active, and adapt species after observing regrowth through the local dry season.",
    cautions: ["Tropical syntropic species lists are inspiration, not a Mediterranean recipe.", "Woody support plants need active pruning and fire-aware placement."],
  },
  {
    id: "dryland_perennial_support",
    title: "Dryland perennial soil-building layer",
    season: "Multi-year",
    evidence: "Established + practitioner observation",
    purpose: "Keep difficult ground covered with deep roots and repeat biomass while longer-lived trees establish.",
    species: ["Alfalfa / lucerne", "Chicory", "Yarrow", "Subterranean clover in suitable winter-rain contexts", "Drought-adapted native/locally proven support plants"],
    management: "Favor species already proving themselves locally. Cut or graze strategically, retain cover, and allow the perennial root system to do slow structural work.",
    cautions: ["Do not introduce invasive support species simply because they are popular in permaculture.", "Summer-dry biomass must be actively managed for fire context."],
  },
  // Purpose- and soil-specific mixes from the seed-mix library (seedMixes.js).
  ...SEED_MIX_CARDS,
];

export function foundationFacts(state = {}) {
  const intake = state.intake || {};
  const areaRaw = intake.locate?.area_ha;
  const slopeRaw = intake.landform?.slope_avg_pct;
  const areaHa = Number.isFinite(Number(areaRaw)) && areaRaw !== "" ? Number(areaRaw) : null;
  const slope = Number.isFinite(Number(slopeRaw)) && slopeRaw !== "" ? Number(slopeRaw) : null;
  return {
    areaHa,
    slope,
    access: intake.built?.access || "",
    fireAccess: intake.built?.fire_access || "",
    soil: intake.soil?.texture || "",
    drainage: intake.soil?.drainage || "",
    compaction: intake.soil?.compaction || "",
    erosion: intake.landform?.erosion_notes || "",
    waterSources: intake.water?.sources || "",
    waterStorage: intake.water?.storage || "",
    dryMonths: intake.climate?.dry_season_months,
    irrigation: intake.capacity?.irrigation_appetite || "",
  };
}

export function suggestedAccessMode(state = {}) {
  const f = foundationFacts(state);
  if (!f.areaHa) return "mixed";
  if (f.areaHa <= 0.25) return "foot";
  if (f.areaHa <= 1.5) return "mower";
  return "tractor";
}

export function soilPrepGuidance(state = {}) {
  const f = foundationFacts(state);
  const text = [f.erosion, f.soil, f.drainage].join(" ").toLowerCase();
  const compaction = String(f.compaction || "").toLowerCase();
  const confirmed = compaction.includes("confirmed");
  const suspected = compaction.includes("suspected");
  const warnings = [];
  if (/erosion|gully|wash|bare/.test(text)) warnings.push("Erosion is already mentioned, so avoid broad disturbance until runoff pathways and cover are understood.");
  if (/poor/.test(f.drainage.toLowerCase())) warnings.push("Poor drainage is recorded. Deep machine work can worsen smearing when soil is wet.");
  if (suspected) warnings.push("Compaction is only suspected. Verify depth and continuity in the field before choosing deep ripping/subsoiling.");
  if (confirmed) warnings.push("A restrictive layer is recorded as field-confirmed. Deep ripping can enter the design conversation, but depth, soil moisture, roots, utilities, access and hydrology still need checking.");
  return {
    defaultOption: "cover_first",
    deepRipStatus: confirmed ? "field_confirmed_candidate" : "candidate_only_after_confirmed_restrictive_layer",
    warnings,
    note: "Eden does not infer compaction from soil type, slope or a photograph. Confirm it in the field before selecting deep ripping/subsoiling.",
  };
}

export function biomassMixFit(mix, state = {}) {
  const f = foundationFacts(state);
  const minTempRaw = state.intake?.climate?.min_winter_temp_c;
  const frostKnown = minTempRaw !== "" && minTempRaw !== undefined && minTempRaw !== null && Number.isFinite(Number(minTempRaw));
  const minTemp = frostKnown ? Number(minTempRaw) : null;
  const lowIrr = /low/i.test(f.irrigation);
  const cautions = [...(mix.cautions || [])];
  let fit = "GOOD";
  if (mix.id === "warm_season_biomass" && frostKnown && minTemp <= 0) cautions.unshift("This site records winter frost. Treat warm-season species as annual biomass crops in the frost-free growing window, not winter survivors.");
  if (mix.id === "warm_season_biomass" && lowIrr) { fit = "CONTEXT"; cautions.unshift("Low irrigation appetite is recorded. Only sow a high-biomass summer mix when establishment moisture is realistically available."); }
  if (mix.id === "cool_season_green_manure" && f.dryMonths !== "" && f.dryMonths !== undefined && Number(f.dryMonths) >= 3) cautions.unshift("Finish/terminate in time to avoid unnecessary spring water competition before the dry season.");
  return { fit, cautions: Array.from(new Set(cautions)) };
}
