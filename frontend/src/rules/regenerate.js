// REGENERATE MY DESIGN — deterministic regenerative analysis of the user's OWN design.
// No LLM, no random redesign. Reads the placed features + intake and returns 3–5 meaningful,
// explainable improvements. Each finding can optionally add concrete concept features.
import { PLANT_MAP } from "@/data/plants";

let _rgCounter = 0;
function uid(p) { _rgCounter += 1; return `${p}-${Date.now()}-${_rgCounter}`; }

function plantFeat(plantId, cx, cy) {
  const p = PLANT_MAP[plantId];
  return { id: uid("rg"), type: "plant", kind: p?.symbol || "shrub", treeKind: p?.treeKind,
    plantId, cx, cy, label: p?.common, fireChecked: true, fromRegenerate: true };
}

function collectFunctions(plants) {
  const set = new Set();
  plants.forEach(f => { const p = PLANT_MAP[f.plantId]; (p?.functions || []).forEach(fn => set.add(fn)); });
  return set;
}

function clusterCenter(plants) {
  if (!plants.length) return { x: 400, y: 300 };
  const x = plants.reduce((a, f) => a + (f.cx || 400), 0) / plants.length;
  const y = plants.reduce((a, f) => a + (f.cy || 300), 0) / plants.length;
  return { x, y };
}

export function regenerate(state) {
  const features = state?.canvas?.features || [];
  const intake = state?.intake || {};
  const quick = state?.quick || {};
  const foundations = state?.foundations || {};
  const goals = quick.goals || [];
  const plants = features.filter(f => f.type === "plant" || f.type === "tree");
  const groundAreas = features.filter(f => f.type === "groundcoverArea");
  const groundPlants = plants.filter(f => (PLANT_MAP[f.plantId]?.symbol) === "ground");
  const water = features.filter(f => f.type === "waterConcept" || f.type === "swale" || f.type === "keyline" || f.type === "pond");
  const fns = collectFunctions(plants);
  const species = new Set(plants.map(p => p.plantId).filter(Boolean));
  const strata = new Set(plants.map(p => PLANT_MAP[p.plantId]?.stratum).filter(Boolean));
  const c = clusterCenter(plants);
  const slope = intake.landform?.slope_avg_pct ?? 0;
  const rainfall = intake.climate?.rainfall_mm ?? 0;

  const findings = [];

  // Empty design
  if (plants.length === 0 && groundAreas.length === 0) {
    findings.push({
      id: "start", weight: 100,
      title: "The canvas is still open ground",
      observation: "No plants or systems have been placed yet.",
      suggestion: "Read the foundations first, then drop a starter system or a single structural tree.",
      why: "Water, access, soil and biomass make the later planting pattern easier to establish and manage.",
      alternative: "If you only want to sketch, add one anchor plant now and keep the rest provisional.",
      learning: "food_forest",
      target: { x: 300, y: 220, w: 200, h: 160 },
      addLabel: "Add living ground cover",
      add: () => [{ id: uid("rg"), type: "groundcoverArea", label: "living ground cover", x: 320, y: 250, w: 180, h: 60 }],
    });
  }

  // Foundation check. The software can notice that planning choices are missing, not decide them for the user.
  const foundationsStarted = !!foundations.accessMode || !!foundations.soilPrep || (foundations.biomassMixes || []).length > 0;
  if (plants.length > 0 && !foundationsStarted) {
    findings.push({
      id: "foundations", weight: 96,
      title: "Planting is ahead of the foundations plan",
      observation: "Plants are on the canvas, but access, soil preparation and the biomass strategy have not been recorded yet.",
      suggestion: "Open Foundations and check water movement, wheelbarrow / machine access, soil disturbance and how fertility will be grown on site.",
      why: "Permanent planting is easier to live with when movement, water and maintenance are designed before rows close access.",
      alternative: "Keep the current planting provisional and field-check the site before scaling it.",
      learning: "biomass",
      target: { x: c.x - 110, y: c.y - 80, w: 220, h: 160 },
    });
  }

  // 1. Soil cover
  if (plants.length > 0 && groundAreas.length === 0 && groundPlants.length === 0) {
    findings.push({
      id: "soil_cover", weight: 92,
      title: "Large exposed ground under your plants",
      observation: "Trees and shrubs are placed, but no living or mulched soil cover.",
      suggestion: "Add a temporary biomass / ground-cover layer beneath the canopy.",
      why: "Bare Mediterranean soil bakes and loses water in summer. Living roots and cover keep it cooler and protect the soil surface.",
      alternative: "If you cannot plant cover yet, use suitable clean mulch while preparing a living layer.",
      learning: "cover_soil",
      target: { x: c.x - 100, y: c.y + 10, w: 200, h: 60 },
      addLabel: "Add ground-cover layer",
      add: () => [{ id: uid("rg"), type: "groundcoverArea", label: "living ground cover", x: c.x - 90, y: c.y + 20, w: 180, h: 55 }],
    });
  }

  // 2. Biomass / nitrogen
  if (plants.length > 0 && !fns.has("BIOMASS") && !fns.has("N_FIX")) {
    findings.push({
      id: "biomass", weight: 84,
      title: "No biomass or nitrogen engine yet",
      observation: "None of your placed plants are carrying an explicit biomass or nitrogen-fixing support role.",
      suggestion: "Choose a site-fit biomass layer: a cool-season green manure, warm-season biomass mix, or managed perennial support strip.",
      why: "Support plants keep photosynthesis and roots working while growing mulch and fertility close to the productive system.",
      alternative: "Start smaller with lucerne / vetch or another locally proven cover, then observe before expanding.",
      learning: "biomass",
      target: { x: c.x - 70, y: c.y + 30, w: 150, h: 50 },
      addLabel: "Add simple biomass belt",
      add: () => [plantFeat("p12", c.x - 40, c.y + 55), plantFeat("p14", c.x + 30, c.y + 58)],
    });
  }

  // 3. Pollinators
  if (plants.length > 1 && !fns.has("POLLINATOR")) {
    findings.push({
      id: "pollinators", weight: 70,
      title: "Few flowers for pollinators",
      observation: "Your design has little explicit nectar or pollen support through the seasons.",
      suggestion: "Add flowering layers that suit this site and extend the bloom season.",
      why: "Flowering resources support pollinators and other beneficial insects while adding seasonal diversity.",
      alternative: "A locally suitable aromatic or flowering edge can provide a simpler first layer.",
      learning: "support_species",
      target: { x: c.x + 60, y: c.y - 40, w: 140, h: 90 },
      addLabel: "Add pollinator edge",
      add: () => [plantFeat("p05", c.x + 90, c.y - 20), plantFeat("p16", c.x + 120, c.y + 10)],
    });
  }

  // 4. Stratification
  if (plants.length >= 2 && !strata.has("Ground") && !strata.has("Low")) {
    findings.push({
      id: "strata", weight: 66,
      title: "Missing the lower strata",
      observation: "Your planting sits mostly in the upper canopy.",
      suggestion: "Fill low and ground niches where light, access and management allow.",
      why: "Stratification can use vertical space more completely while protecting soil and diversifying functions.",
      alternative: "Even one low flowering layer plus a managed ground cover begins the transition.",
      learning: "stratification",
      target: { x: c.x - 80, y: c.y + 20, w: 160, h: 55 },
      addLabel: "Add lower strata",
      add: () => [plantFeat("p09", c.x - 30, c.y + 40), plantFeat("p13", c.x + 30, c.y + 50)],
    });
  }

  // 5. Diversity
  if (plants.length >= 3 && species.size < 4) {
    findings.push({
      id: "diversity", weight: 55,
      title: "Low species diversity",
      observation: `Only ${species.size} species across ${plants.length} plants.`,
      suggestion: "Introduce two or three additional site-fit species to spread functions, harvest windows and ecological roles.",
      why: "Functional and species diversity can improve resilience when the plants are genuinely suited to the site and management.",
      alternative: "If keeping it simple, prioritise one more productive plant and one support species.",
      learning: "succession",
      target: { x: c.x - 90, y: c.y - 60, w: 180, h: 120 },
      addLabel: "Add diversity",
      add: () => [plantFeat("p03", c.x - 60, c.y - 40), plantFeat("p06", c.x + 55, c.y - 30)],
    });
  }

  // 6. Shade (goal- or observation-driven)
  const wantsShade = goals.includes("shade") || features.some(f => f.type === "observation" && f.obsType === "afternoon_heat");
  const canopy = plants.filter(f => (PLANT_MAP[f.plantId]?.symbol) === "tree");
  if (wantsShade && canopy.length < 2) {
    findings.push({
      id: "shade", weight: 60,
      title: "Little canopy for shade",
      observation: "Hot exposure is part of the project context, but few structural trees are placed.",
      suggestion: "Explore site-fit structural trees or a temporary vertical shade layer.",
      why: "Appropriate shade can cool soil and understory and reduce summer stress, while too much shade can reduce production in other layers.",
      alternative: "A vine on a simple trellis can provide quick seasonal shade while trees establish.",
      learning: "living_roots",
      target: { x: c.x - 60, y: c.y - 70, w: 120, h: 90 },
      addLabel: "Add shade tree",
      add: () => [plantFeat("p07", c.x, c.y - 45)],
    });
  }

  // 7. Water cycling (never auto-adds gated earthworks — points to the check)
  if (slope > 3 && rainfall >= 500 && water.length === 0 && (goals.includes("water") || goals.length === 0)) {
    findings.push({
      id: "water", weight: 50,
      title: "Water movement deserves a design check",
      observation: "Slope and rainfall are recorded, but no water-slowing concept is sketched.",
      suggestion: "Observe runoff first, then use the Water & earthworks check before sketching any infiltration or storage concept.",
      why: "On sloping land, water, roads and overflow routes influence almost every permanent design decision.",
      alternative: "Start by marking where runoff concentrates and where it safely leaves the property after rain.",
      learning: "living_roots",
      target: { x: 120, y: 360, w: 560, h: 60 },
      // no add(): earthworks stay behind the safety gate
    });
  }

  // 8. Fire awareness
  const dense = plants.length >= 5;
  if (dense && !state?.fireSafetyAck?.acknowledged) {
    findings.push({
      id: "fire", weight: 45,
      title: "Dense planting without a fire check",
      observation: "Several plants are placed but the fire-resilient planting check is not recorded.",
      suggestion: "Complete the Fire-resilient planting check and preserve access, spacing and dry-season biomass management.",
      why: "In Mediterranean fire landscapes, planting density, dead fuel, access and maintenance are safety constraints as well as ecological design questions.",
      alternative: "Keep dense planting provisional until the fire context has been checked on site.",
      learning: "cover_soil",
      target: { x: c.x - 110, y: c.y - 90, w: 220, h: 180 },
    });
  }

  return findings.sort((a, b) => b.weight - a.weight).slice(0, 5);
}
