// REGENERATE MY DESIGN \u2014 deterministic regenerative analysis of the user's OWN design.
// No LLM, no random redesign. Reads the placed features + intake and returns 3\u20135 meaningful,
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
      suggestion: "Drop a starter system \u2014 or a single structural tree \u2014 to begin.",
      why: "A design grows from a first anchor. Starting patterns give you something honest to adapt.",
      alternative: "Add one olive or carob as a structural anchor and build outward.",
      learning: "food_forest",
      target: { x: 300, y: 220, w: 200, h: 160 },
      addLabel: "Add living ground cover",
      add: () => [{ id: uid("rg"), type: "groundcoverArea", label: "living ground cover", x: 320, y: 250, w: 180, h: 60 }],
    });
  }

  // 1. Soil cover
  if (plants.length > 0 && groundAreas.length === 0 && groundPlants.length === 0) {
    findings.push({
      id: "soil_cover", weight: 92,
      title: "Large exposed ground under your plants",
      observation: "Trees and shrubs are placed, but no living or mulched soil cover.",
      suggestion: "Add a temporary biomass / ground-cover layer beneath the canopy.",
      why: "Bare Mediterranean soil bakes and loses water in summer. Living roots and cover keep it cool, alive and spongy.",
      alternative: "If you cannot plant cover yet, mulch heavily with clean woody material instead.",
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
      observation: "None of your placed plants build fertility on site.",
      suggestion: "Add a biomass belt of alfalfa and vetch to chop-and-drop.",
      why: "Support species fix nitrogen and grow fast for mulch \u2014 feeding the soil without imported inputs.",
      alternative: "A clover ground cover alone will still add nitrogen if you prefer a lower layer.",
      learning: "biomass",
      target: { x: c.x - 70, y: c.y + 30, w: 150, h: 50 },
      addLabel: "Add biomass belt",
      add: () => [plantFeat("p12", c.x - 40, c.y + 55), plantFeat("p14", c.x + 30, c.y + 58)],
    });
  }

  // 3. Pollinators
  if (plants.length > 1 && !fns.has("POLLINATOR")) {
    findings.push({
      id: "pollinators", weight: 70,
      title: "Few flowers for pollinators",
      observation: "Your design has little nectar or pollen through the seasons.",
      suggestion: "Add a pollinator edge \u2014 strawberry tree and almond spread the flowering season.",
      why: "Pollinators lift fruit set and bring in the predators that keep pests in balance.",
      alternative: "Aromatic rosemary or lavender also feed bees \u2014 kept well away from structures.",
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
      suggestion: "Fill the low and ground layers so light and space are fully used.",
      why: "A stratified planting stacks plants by height instead of letting them compete \u2014 more yield, less bare ground.",
      alternative: "Even one aromatic low layer plus clover begins the stratification.",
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
      suggestion: "Introduce two or three more species to spread risk and season.",
      why: "Diversity buffers pests, disease and weather, and lengthens the harvest window.",
      alternative: "If keeping it simple, prioritise one more fruiting tree and one support species.",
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
      observation: "Hot exposure noted, but few structural trees to cast shade.",
      suggestion: "Add structural trees \u2014 mulberry gives deep, fast summer shade.",
      why: "Shade cools the soil and understorey, cutting summer water stress dramatically.",
      alternative: "A vine on a simple trellis gives quick seasonal shade while trees establish.",
      learning: "living_roots",
      target: { x: c.x - 60, y: c.y - 70, w: 120, h: 90 },
      addLabel: "Add shade tree",
      add: () => [plantFeat("p07", c.x, c.y - 45)],
    });
  }

  // 7. Water cycling (never auto-adds gated earthworks \u2014 points to the check)
  if (slope > 3 && rainfall >= 500 && water.length === 0 && (goals.includes("water") || goals.length === 0)) {
    findings.push({
      id: "water", weight: 50,
      title: "Water leaves the land unslowed",
      observation: "Slope and winter rainfall, but no water-slowing concept sketched.",
      suggestion: "Open the Water & earthworks check, then sketch a swale or basin concept.",
      why: "On slope, where water lingers decides the whole design. Slow, spread and sink it \u2014 as a concept only.",
      alternative: "Start by simply observing and marking runoff after the next rain.",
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
      suggestion: "Complete the Fire-resilient planting check and plan a green edge on the windward side.",
      why: "In Central Portugal, spacing, access and a kept-green edge are life-safety planning \u2014 not decoration.",
      alternative: "A dense saltbush hedge on the windward edge is the traditional living firebreak.",
      learning: "cover_soil",
      target: { x: c.x - 110, y: c.y - 90, w: 220, h: 180 },
    });
  }

  return findings.sort((a, b) => b.weight - a.weight).slice(0, 5);
}
