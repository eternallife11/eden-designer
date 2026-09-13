// Editable STARTER SYSTEMS: original Eden patterns, never surveyed plans.
// Each system drops a labelled concept zone plus botanical plant symbols the user can move,
// edit, duplicate or delete individually. Mediterranean-first (Central Portugal).
//
// Design basis: goals + site first, then strata, succession, function and management capacity.
// Public references include Edible Forest Gardens, Martin Crawford / forest gardening practice,
// Agenda Goetsch Mediterranean design material, and the publicly described species-matrix / module
// workflow from Food-Forestry.com. These Eden layouts are original and are not copies of third-party templates.
import { PLANT_MAP } from "@/data/plants";

let _sysCounter = 0;
function uid(sysId) { _sysCounter += 1; return `${sysId}-${Date.now()}-${_sysCounter}`; }

function plantFeature(sysId, plantId, cx, cy) {
  const p = PLANT_MAP[plantId];
  return {
    id: uid(sysId), type: "plant", kind: p?.symbol || "tree", treeKind: p?.treeKind,
    plantId, cx, cy, label: p?.common || "Plant", fireChecked: true, system: sysId,
  };
}

function buildFromSpec(sysId, spec, cx, cy) {
  const feats = [];
  if (spec.zone) {
    feats.push({
      id: uid(sysId), type: "zone", label: spec.zone.label,
      x: cx + spec.zone.dx, y: cy + spec.zone.dy, w: spec.zone.w, h: spec.zone.h,
      fireChecked: true, system: sysId,
    });
  }
  if (spec.ground) {
    spec.ground.forEach(g => feats.push({
      id: uid(sysId), type: "groundcoverArea", label: g.label,
      x: cx + g.dx, y: cy + g.dy, w: g.w, h: g.h, system: sysId,
    }));
  }
  (spec.plants || []).forEach(pl => feats.push(plantFeature(sysId, pl.plantId, cx + pl.dx, cy + pl.dy)));
  return feats;
}

const COMMON_FOOD_FOREST_CHECKS = [
  "Confirm summer water for establishment.",
  "Check mature canopy size, shade and access before fixing spacing.",
  "Keep fire context and maintenance capacity visible in Mediterranean sites.",
  "Treat the pattern as a pilot, then adapt from observation.",
];

export const SYSTEMS = [
  {
    id: "med_food_forest",
    family: "food_forest",
    stage: "Grow",
    title: "Mediterranean Food Forest",
    truthLabel: "Original Eden starting pattern. Adapt to your land.",
    description: "A layered, drought-aware food-forest concept with long-lived anchors, productive mid-storey, biomass and living ground cover.",
    bestFor: "A first whole food-forest block in a Mediterranean property.",
    evidence: "Established + practitioner synthesis",
    checks: COMMON_FOOD_FOREST_CHECKS,
    learning: ["food_forest", "stratification", "succession"],
    strata: "High: olive, carob, mulberry · Medium: pomegranate, strawberry tree · Low: cardoon · Ground: clover, alfalfa.",
    howToBuild: [
      { step: 1, text: "Observe sun, slope, wind, frost pockets, access and existing life before laying out plants." },
      { step: 2, text: "Understand how water arrives, moves and leaves the area before planting." },
      { step: 3, text: "Protect the soil first with mulch and/or living ground cover." },
      { step: 4, text: "Place long-lived structural trees with their mature canopy and access needs in mind." },
      { step: 5, text: "Add productive middle layers and support/biomass plants." },
      { step: 6, text: "Fill lower strata and vertical space without forcing every layer into every square metre." },
      { step: 7, text: "Establish carefully through the dry season, then reduce inputs as roots deepen." },
      { step: 8, text: "Observe, prune, chop-and-drop, thin and adapt through succession." },
    ],
    spec: {
      zone: { label: "Mediterranean food forest: concept", dx: -130, dy: -75, w: 260, h: 150 },
      ground: [{ label: "living ground cover", dx: -115, dy: 20, w: 230, h: 45 }],
      plants: [
        { plantId: "p01", dx: -85, dy: -35 }, { plantId: "p07", dx: 0, dy: -48 }, { plantId: "p03", dx: 90, dy: -35 },
        { plantId: "p06", dx: -45, dy: 5 }, { plantId: "p05", dx: 50, dy: 5 },
        { plantId: "p15", dx: 5, dy: 30 }, { plantId: "p13", dx: -80, dy: 42 }, { plantId: "p12", dx: 80, dy: 42 },
      ],
    },
  },
  {
    id: "one_tree_guild",
    family: "food_forest",
    stage: "Seed",
    title: "One-Tree Food Forest Guild",
    truthLabel: "Begin small. Learn from one working module.",
    description: "A beginner-friendly guild around one fig, using productive, vertical and soil-supporting roles instead of folklore companion claims.",
    bestFor: "People who are overwhelmed by designing a whole property at once.",
    evidence: "Established functions + practitioner pattern",
    checks: COMMON_FOOD_FOREST_CHECKS,
    learning: ["food_forest", "living_roots", "stratification"],
    strata: "Anchor: fig · Medium: pomegranate · Vertical: grape · Ground/support: clover + alfalfa.",
    howToBuild: [
      { step: 1, text: "Choose one existing or planned anchor tree in a place you can care for easily." },
      { step: 2, text: "Mark its future canopy and keep access to the trunk and harvest path." },
      { step: 3, text: "Cover soil before adding complexity." },
      { step: 4, text: "Add one productive lower layer and one vertical crop only where light and support allow." },
      { step: 5, text: "Add living ground cover / biomass, then watch water and shade through one season." },
      { step: 6, text: "Repeat only after the first guild teaches you what thrives." },
    ],
    spec: {
      zone: { label: "One-tree guild: concept", dx: -95, dy: -72, w: 190, h: 144 },
      ground: [{ label: "living mulch + biomass", dx: -75, dy: 16, w: 150, h: 42 }],
      plants: [
        { plantId: "p02", dx: 0, dy: -25 }, { plantId: "p06", dx: 45, dy: 5 },
        { plantId: "p08", dx: -48, dy: -2 }, { plantId: "p13", dx: -35, dy: 38 }, { plantId: "p12", dx: 36, dy: 38 },
      ],
    },
  },
  {
    id: "pilot_food_forest",
    family: "food_forest",
    stage: "Grow",
    title: "Pilot Food Forest Module",
    truthLabel: "Test diversity here before scaling it everywhere.",
    description: "A compact learning block for comparing vigour, shade, pruning response, water need and management effort before repeating a pattern at larger scale.",
    bestFor: "New land, uncertain species choices, workshops and learning sites.",
    evidence: "Practitioner design pattern",
    checks: [
      ...COMMON_FOOD_FOREST_CHECKS,
      "Record survival, vigour, pruning response and labour rather than declaring a winner after one season.",
    ],
    learning: ["succession", "stratification", "biomass"],
    strata: "High: olive + mulberry · Medium: fig + pomegranate · Vertical: grape · Ground: clover + alfalfa.",
    howToBuild: [
      { step: 1, text: "Put the pilot close enough to water, tools and your normal walking route that you will actually observe it." },
      { step: 2, text: "Choose a diverse but manageable set of plants across time, height and function." },
      { step: 3, text: "Record what is measured, what is observed and what is only a hypothesis." },
      { step: 4, text: "Run at least one meaningful seasonal cycle before copying the pattern widely." },
      { step: 5, text: "Keep the best performers, replace weak fits and simplify management where needed." },
    ],
    spec: {
      zone: { label: "Pilot food forest: learning module", dx: -120, dy: -80, w: 240, h: 160 },
      ground: [{ label: "ground cover trial", dx: -105, dy: 25, w: 210, h: 44 }],
      plants: [
        { plantId: "p01", dx: -78, dy: -35 }, { plantId: "p07", dx: 72, dy: -38 },
        { plantId: "p02", dx: -25, dy: 2 }, { plantId: "p06", dx: 35, dy: 4 },
        { plantId: "p08", dx: 5, dy: -12 }, { plantId: "p13", dx: -65, dy: 48 }, { plantId: "p12", dx: 65, dy: 48 },
      ],
    },
  },
  {
    id: "dryland_food_forest_island",
    family: "food_forest",
    stage: "Grow",
    title: "Dryland Food Forest Island",
    truthLabel: "Water-wise concept, not a promise of no irrigation.",
    description: "A compact island weighted toward drought-tolerant Mediterranean species, useful where summer water is limited and establishing a smaller oasis is wiser than planting the whole field.",
    bestFor: "Dry, exposed Mediterranean sites where establishment water is precious.",
    evidence: "Established plant traits + practitioner synthesis",
    checks: [
      ...COMMON_FOOD_FOREST_CHECKS,
      "Do not assume drought tolerance removes the need for establishment water.",
    ],
    learning: ["food_forest", "water_before_planting", "living_roots"],
    strata: "High: carob + olive · Medium: pomegranate + saltbush + prickly pear · Ground: seasonal clover.",
    howToBuild: [
      { step: 1, text: "Choose a place where runoff, stored water or household attention can support establishment without creating waterlogging." },
      { step: 2, text: "Start smaller than your ambition and mulch / cover the full soil surface." },
      { step: 3, text: "Use long-lived dryland anchors, then add edible and nurse layers around them." },
      { step: 4, text: "Keep a simple deep-watering plan for establishment and taper only when plants prove they can cope." },
      { step: 5, text: "Expand outward from the island after surviving a dry season, not before." },
    ],
    spec: {
      zone: { label: "Dryland food forest island: concept", dx: -115, dy: -72, w: 230, h: 144 },
      ground: [{ label: "seasonal living cover", dx: -96, dy: 22, w: 192, h: 40 }],
      plants: [
        { plantId: "p03", dx: -65, dy: -30 }, { plantId: "p01", dx: 55, dy: -28 },
        { plantId: "p06", dx: -12, dy: 8 }, { plantId: "p17", dx: 70, dy: 16 }, { plantId: "p18", dx: -72, dy: 18 },
        { plantId: "p13", dx: 4, dy: 45 },
      ],
    },
  },
  {
    id: "edible_windbreak_edge",
    family: "food_forest",
    stage: "Grow",
    title: "Edible Windbreak Edge",
    truthLabel: "Living edge concept. Not a fire-safety or engineering design.",
    description: "A multi-layer productive edge that can soften wind and add food / habitat while keeping maintenance, access and fire context visible.",
    bestFor: "Exposed food forests, orchard edges and productive boundaries.",
    evidence: "Established windbreak principle + practitioner species use",
    checks: [
      ...COMMON_FOOD_FOREST_CHECKS,
      "Confirm prevailing wind, fire direction, boundary rules and future access before planting a dense edge.",
      "Do not use this template as a certified firebreak.",
    ],
    learning: ["stratification", "fire_aware"],
    strata: "High: carob + olive · Medium: pomegranate + saltbush + spineless prickly pear.",
    howToBuild: [
      { step: 1, text: "Verify the wind you actually experience through the seasons, not only the compass direction." },
      { step: 2, text: "Keep access, neighbouring land, views and fire-management needs in the design." },
      { step: 3, text: "Stagger taller and lower species so the edge filters rather than becomes a solid wall." },
      { step: 4, text: "Prune to keep the edge green, accessible and within your maintenance capacity." },
      { step: 5, text: "Observe shelter effects before extending the pattern along the full boundary." },
    ],
    spec: {
      zone: { label: "Edible windbreak edge: concept", dx: -160, dy: -40, w: 320, h: 80 },
      plants: [
        { plantId: "p03", dx: -135, dy: -8 }, { plantId: "p17", dx: -92, dy: 12 },
        { plantId: "p01", dx: -45, dy: -12 }, { plantId: "p18", dx: 0, dy: 14 },
        { plantId: "p03", dx: 50, dy: -8 }, { plantId: "p06", dx: 96, dy: 12 }, { plantId: "p17", dx: 138, dy: 10 },
      ],
    },
  },
  {
    id: "olive_orchard_regen",
    family: "orchard",
    stage: "Grow",
    title: "Olive Orchard Regeneration",
    truthLabel: "Starting pattern. Adapt to the actual grove.",
    description: "Bring a tired or semi-abandoned olive grove back to life with living ground cover, nitrogen / biomass, and carefully placed support edges.",
    bestFor: "Existing olive groves where regeneration matters more than replacement.",
    evidence: "Established + practitioner synthesis",
    checks: [
      "Assess tree condition and legal constraints before pruning or removal.",
      "Use Agenda Goetsch Mediterranean olive-grove material as a learning reference, not a recipe for another site.",
      "Keep water, access and fire context site-specific.",
    ],
    learning: ["living_roots", "biomass", "succession"],
    strata: "Keep existing olives · add living ground cover and biomass · enrich only where light, water and management allow.",
    howToBuild: [
      { step: 1, text: "Read each existing olive: condition, spacing, past care and regeneration potential. Remove nothing on a guess." },
      { step: 2, text: "Reduce unnecessary bare-soil disturbance and rebuild ground cover." },
      { step: 3, text: "Use seasonal legumes / biomass where they fit and manage dry summer residues." },
      { step: 4, text: "Enrich gaps and edges with additional strata only after checking light, water and access." },
      { step: 5, text: "Rejuvenation-prune old olives gradually rather than shocking the whole grove at once." },
      { step: 6, text: "Compare tree response across seasons before repeating the pattern everywhere." },
    ],
    spec: {
      zone: { label: "Olive regeneration: concept", dx: -130, dy: -70, w: 260, h: 140 },
      ground: [{ label: "clover + alfalfa understorey", dx: -110, dy: -10, w: 220, h: 60 }],
      plants: [
        { plantId: "p01", dx: -80, dy: -35 }, { plantId: "p01", dx: 0, dy: -40 }, { plantId: "p01", dx: 80, dy: -35 },
        { plantId: "p12", dx: -40, dy: 20 }, { plantId: "p13", dx: 40, dy: 20 },
        { plantId: "p17", dx: -105, dy: 45 }, { plantId: "p17", dx: -65, dy: 48 }, { plantId: "p17", dx: -25, dy: 50 },
      ],
    },
  },
  {
    id: "syntropic_10",
    family: "syntropic",
    stage: "Grow",
    title: "10 m Syntropic Row",
    truthLabel: "Learning pattern. Adapt lifecycle, strata and management to place.",
    description: "A short, stratified row that lets users learn succession and pruning rhythm before attempting a larger system.",
    bestFor: "A first syntropic demonstration row near tools and water.",
    evidence: "Practitioner observation / syntropic framework",
    checks: [
      "Do not assume a fixed species recipe transfers between climates.",
      "Match density to pruning skill and management capacity.",
      "Protected species and fire context still require local checks.",
    ],
    learning: ["syntropy", "succession", "stratification"],
    strata: "Emergent (cork oak, legal check) · High (olive) · Medium (pomegranate) · Low aromatic · Ground cover.",
    howToBuild: [
      { step: 1, text: "Mark a short accessible row and verify slope / access before planting." },
      { step: 2, text: "Establish living ground cover and biomass sources." },
      { step: 3, text: "Arrange the planting by lifecycle, light niche and future management, not species count alone." },
      { step: 4, text: "Use density only if you can prune, thin and cycle biomass on time." },
      { step: 5, text: "Observe response after pruning and record what actually works in your climate." },
      { step: 6, text: "Thin and replace through succession rather than trying to keep every plant forever." },
    ],
    spec: {
      zone: { label: "10 m syntropic row: concept", dx: -110, dy: -35, w: 220, h: 70 },
      ground: [{ label: "ground cover", dx: -100, dy: 8, w: 200, h: 22 }],
      plants: [
        { plantId: "p04", dx: -85, dy: -12 }, { plantId: "p01", dx: -35, dy: -8 },
        { plantId: "p06", dx: 20, dy: -4 }, { plantId: "p09", dx: 65, dy: 0 },
      ],
    },
  },
  {
    id: "syntropic_30",
    family: "syntropic",
    stage: "Pro",
    title: "30 m Syntropic Row",
    truthLabel: "Scaling concept after a smaller pattern has been tested.",
    description: "A longer repeated row that makes succession, biomass and management cadence explicit before scaling further.",
    bestFor: "Users who already understand their site and can maintain a longer pruning / biomass rhythm.",
    evidence: "Practitioner observation / syntropic framework",
    checks: [
      "Test the pattern at smaller scale before repeating it widely.",
      "Keep machinery, harvest and pruning access legible.",
      "Adapt species and timing to actual climate and soil.",
    ],
    learning: ["syntropy", "succession", "biomass"],
    strata: "Repeated blocks of long-cycle + productive + support plants over continuous ground cover.",
    howToBuild: [
      { step: 1, text: "Only scale after a smaller row has taught you something useful." },
      { step: 2, text: "Set access width and management rhythm before adding density." },
      { step: 3, text: "Repeat a proven lifecycle / strata pattern, but keep room to replace poor performers." },
      { step: 4, text: "Interplant support / biomass plants according to local performance, not a universal recipe." },
      { step: 5, text: "Prune, chop-and-drop and record labour so the system remains manageable." },
      { step: 6, text: "Thin and select through time, keeping the strongest long-cycle structure." },
    ],
    spec: {
      zone: { label: "30 m syntropic row: concept", dx: -175, dy: -35, w: 350, h: 70 },
      ground: [{ label: "continuous ground cover", dx: -165, dy: 8, w: 330, h: 22 }],
      plants: [
        { plantId: "p04", dx: -150, dy: -12 }, { plantId: "p01", dx: -110, dy: -8 }, { plantId: "p06", dx: -70, dy: -4 }, { plantId: "p14", dx: -35, dy: 2 },
        { plantId: "p03", dx: 5, dy: -12 }, { plantId: "p07", dx: 45, dy: -10 }, { plantId: "p05", dx: 90, dy: -4 }, { plantId: "p09", dx: 135, dy: 0 },
      ],
    },
  },
  {
    id: "syntropic_50",
    family: "syntropic",
    stage: "Pro",
    title: "50 m Syntropic Row",
    truthLabel: "Large-row concept. Scale only after a smaller row and management rhythm have been proven.",
    description: "A longer Mediterranean row concept for experienced users, extending lifecycle, strata and biomass roles while keeping access and pruning capacity visible.",
    bestFor: "A proven site where a 10 m or 30 m pilot has already taught you how the plants and management rhythm behave.",
    evidence: "Practitioner observation / syntropic framework",
    checks: [
      "Treat 50 m as a conceptual length, not surveyed geometry.",
      "Verify slope, contour, access and irrigation in the field before installation.",
      "Scale only after a shorter row has survived a dry season and the pruning workload is realistic.",
      "Adapt species, spacing and lifecycle timing to the actual climate, soil and labour available.",
    ],
    learning: ["syntropy", "succession", "biomass", "stratification"],
    strata: "Repeated long-cycle anchors + productive high/medium layers + temporary biomass/support plants over continuous living cover.",
    howToBuild: [
      { step: 1, text: "Use a successful smaller pilot as the reference, not a copied species recipe." },
      { step: 2, text: "Field-check the route of the row, access points, turning space and water before planting." },
      { step: 3, text: "Repeat functional modules while preserving gaps for access, replacement and future canopy." },
      { step: 4, text: "Stage planting if needed so establishment water and labour do not exceed capacity." },
      { step: 5, text: "Prune and cycle biomass in sections rather than treating the whole row as one event." },
      { step: 6, text: "Record survival, vigour, labour and yield, then adapt the next section instead of forcing uniformity." },
    ],
    spec: {
      zone: { label: "50 m syntropic row: concept", dx: -230, dy: -38, w: 460, h: 76 },
      ground: [{ label: "continuous living cover", dx: -220, dy: 9, w: 440, h: 24 }],
      plants: [
        { plantId: "p03", dx: -205, dy: -12 }, { plantId: "p01", dx: -160, dy: -8 }, { plantId: "p06", dx: -118, dy: -3 },
        { plantId: "p14", dx: -78, dy: 4 }, { plantId: "p07", dx: -35, dy: -11 }, { plantId: "p05", dx: 8, dy: -4 },
        { plantId: "p12", dx: 50, dy: 5 }, { plantId: "p01", dx: 92, dy: -9 }, { plantId: "p06", dx: 135, dy: -3 },
        { plantId: "p13", dx: 175, dy: 5 }, { plantId: "p03", dx: 210, dy: -12 },
      ],
    },
  },
];

export const SYSTEM_MAP = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));
export const FOOD_FOREST_SYSTEMS = SYSTEMS.filter(s => s.family === "food_forest");
export const SYSTEM_FAMILIES = [
  { id: "food_forest", label: "Food forest" },
  { id: "orchard", label: "Orchard regeneration" },
  { id: "syntropic", label: "Syntropic rows" },
];

export function instantiateSystem(sysId, cx, cy) {
  const s = SYSTEM_MAP[sysId];
  if (!s) return [];
  const px = Math.max(190, Math.min(610, cx));
  const py = Math.max(110, Math.min(400, cy));
  return buildFromSpec(sysId, s.spec, px, py);
}
