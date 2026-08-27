// Quick Project entry data + deterministic "Make it real" action deck rules.
// No universal recipes: no trenches, dimensions, quantities or "dig here".

export const PROJECT_TYPES = [
  { id: "garden", label: "Garden" },
  { id: "food_forest", label: "Food forest" },
  { id: "orchard_renewal", label: "Orchard renewal" },
  { id: "vegetable_beds", label: "Vegetable beds" },
  { id: "syntropic_row", label: "Syntropic row" },
  { id: "land_restoration", label: "Land restoration" },
  { id: "other", label: "Other / not sure yet" },
];

export const QUICK_GOALS = [
  { id: "food", label: "Food" },
  { id: "shade", label: "Shade / cooling" },
  { id: "soil", label: "Soil recovery" },
  { id: "water", label: "Water resilience" },
  { id: "habitat", label: "Habitat" },
  { id: "beauty", label: "Beauty" },
  { id: "learning", label: "Learning" },
  { id: "livelihood", label: "Livelihood / resilience" },
];

export const START_MODES = [
  { id: "blank", label: "Blank canvas", desc: "Start with an empty plan and sketch freely." },
  { id: "underlay", label: "Private image underlay", desc: "Trace over your own photo or sketch. Processed in your browser and saved inside this private project. It is not sent to a third-party image service." },
  { id: "sample", label: "Central Portugal sample", desc: "Open the demonstration site and adapt it." },
  { id: "guided", label: "Guided questions", desc: "Answer the friendly ten-step intake first." },
];

export const EVIDENCE = {
  established: "established evidence",
  practitioner: "practitioner-informed",
  observation: "observation task",
};

export function typeLabel(id) {
  return PROJECT_TYPES.find(t => t.id === id)?.label || id || "not chosen";
}

export function goalLabel(id) {
  return QUICK_GOALS.find(g => g.id === id)?.label || id;
}

export function makeItRealDeck(state) {
  const quick = state?.quick || {};
  const goals = quick.goals || [];
  const t = quick.type;
  const intake = state?.intake || {};
  const hasIntake = Object.values(intake).some(v => v && typeof v === "object" && Object.keys(v).length > 0);
  const waterAck = !!state?.waterSafetyAck;
  const fireAck = !!state?.fireSafetyAck?.acknowledged;

  const now = [];
  const season = [];
  const before = [];
  const ret = [];

  if (!hasIntake) {
    now.push({
      id: "first_walk",
      title: "One slow walk before any decision",
      why: "Quick start skipped the intake, so most site knowledge is still unknown. That is honest — observation comes first.",
      action: "Walk once without tools. Note slope, existing trees, signs of water, and how you enter. Photograph from two or three fixed points.",
      evidence: EVIDENCE.observation, designKey: "observation",
    });
  }

  if (goals.includes("shade") || goals.includes("food")) {
    now.push({
      id: "sun_wind_map",
      title: "Map the small climates of your land",
      why: "Sun, shade, wind, heat, water and cold can change within a few steps. These small climates help reveal where different plants and activities may belong.",
      action: "Mark morning and afternoon sun, seasonal shade, the usual wind direction, wind-prone areas, wet or slow-drying ground, and places where cold air settles or frost persists.",
      fieldNote: "Return in another season—the pattern may change.",
      evidence: EVIDENCE.observation, designKey: "observation",
    });
  }

  if (goals.includes("water")) {
    now.push({
      id: "water_watch",
      title: "Watch water, change nothing yet",
      why: "Water shows the shape and condition of the land most clearly during and after rain.",
      action: "Within a day of useful rain, mark runoff lines, pooling, wet ground, erosion signs and the places that remain damp longest. Observe before proposing changes to water or earth.",
      evidence: EVIDENCE.observation, designKey: "water_before_planting",
    });
  }

  if (t === "orchard_renewal") {
    now.push({
      id: "tree_health",
      title: "Read the existing trees first",
      why: "Old trees tell you about soil, water and past care. Nothing is felled or heavily pruned on a guess.",
      action: "Note the condition of each tree on the canvas. Check local guidance before any major pruning or removal.",
      evidence: EVIDENCE.observation,
    });
  }

  if (goals.includes("soil") || ["food_forest", "vegetable_beds", "syntropic_row", "garden", "orchard_renewal"].includes(t)) {
    season.push({
      id: "materials_care",
      title: "Feed the soil, carefully",
      why: "Materials help or harm depending on source, maturity and place — there is no universal recipe.",
      action: "Clean, untreated woody biomass only. Treat carbon-rich and nitrogen-rich materials as a balancing lens, not a fixed formula. Compost or manure only when mature, from a known source, with contamination and food-safety in mind. Any charcoal/biochar is a small source-tracked trial beside a comparison area — not a magic amendment.",
      evidence: EVIDENCE.practitioner,
    });
    season.push({
      id: "soil_cover",
      title: "Choose cover with the season in mind",
      why: "Cover holds moisture and feeds soil life, but the same cover can harbour pests or become fine fuel in the dry months.",
      action: "Pick living cover or mulch that fits the season: enough to hold moisture, pulled back where pests harbour, kept clear of structures as fine fuel builds up.",
      evidence: EVIDENCE.practitioner,
    });
  }

  if (["food_forest", "syntropic_row", "orchard_renewal"].includes(t)) {
    season.push({
      id: "pilot_row",
      title: "Plant a small pilot, sized to the site",
      why: "One small pilot teaches more than a large plan, and a mistake stays small.",
      action: "Choose a gentle spot near existing trees if any. Size it to what you can water and watch. Mix strata — ground cover first, pioneers before climax.",
      evidence: EVIDENCE.practitioner, designKey: "syntropic_strata",
    });
  }

  if (goals.includes("habitat")) {
    season.push({
      id: "leave_wild",
      title: "Leave some wild on purpose",
      why: "Habitat value often lives in what we would tidy away.",
      action: "Mark one area to leave undisturbed this season — standing deadwood, a bramble patch, or an unmown corner — only where that stays compatible with access, buildings, seasonal fuel management and local fire guidance.",
      evidence: EVIDENCE.practitioner,
    });
  }

  if (goals.includes("beauty") || goals.includes("learning")) {
    season.push({
      id: "one_beautiful_corner",
      title: "One corner done well",
      why: "Joy is a real resource. A small finished corner sustains the long work.",
      action: "Choose one small visible spot and finish it properly this season — seating, a path edge, or a tended bed.",
      evidence: EVIDENCE.practitioner,
    });
  }

  before.push({
    id: "water_gate",
    title: "Water & earthworks stay concept-only",
    why: "Moving water or earth can harm land, neighbours and people. The plan holds concepts, never construction approval.",
    action: waterAck
      ? "Water & earthworks check acknowledged — concept sketching only. Qualified review is still required before any construction."
      : "Open the Water & earthworks check before adding any water concept.",
    evidence: EVIDENCE.established, designKey: "water_before_planting",
    blocked: !waterAck,
    blockReason: "Blocked until the Water & earthworks check is acknowledged.",
  });

  before.push({
    id: "fire_gate",
    title: "Fire-resilient edges before dense planting",
    why: "In hot, dry landscapes, spacing, access, maintenance and fuel management need site-specific assessment.",
    action: fireAck
      ? "Fire planting check recorded — keep edges observable and maintainable as you plant."
      : "Complete the Fire-resilient planting check before adding trees or dense zones.",
    evidence: EVIDENCE.practitioner, designKey: "fire_break_plants",
    blocked: !fireAck,
    blockReason: "Blocked until the Fire-resilient planting check is completed.",
  });

  before.push({
    id: "groundworks_block",
    title: "Anything that changes the ground waits",
    why: "Changing water flow, soil level, boundaries, structures, utilities or public watercourses carries legal and safety weight.",
    action: "Gather site information, check local rules, and book qualified review before any such work. Nothing in this plan authorises it.",
    evidence: EVIDENCE.established,
    blocked: true,
    blockReason: "Blocked pending site information, local rules and qualified review.",
  });

  ret.push({
    id: "after_rain",
    title: "Return after the next rain",
    why: "Water tracks are only visible when it rains.",
    action: "Walk within a day of rain. Mark pooling and flow lines on the canvas.",
    evidence: EVIDENCE.observation, designKey: "water_before_planting",
  });
  ret.push({
    id: "summer_check",
    title: "Mid-summer honest check",
    why: "July tells the truth that April hides.",
    action: "Note what stayed green, what struggled, and where wind and heat concentrate.",
    evidence: EVIDENCE.observation,
  });
  ret.push({
    id: "after_planting",
    title: "After first planting",
    why: "Survival and vigour are the real feedback.",
    action: "Record what lived, what was eaten, what you would repeat. Adjust the plan, not the truth.",
    evidence: EVIDENCE.observation,
  });

  return [
    { id: "now", label: "Now / this week", cards: now },
    { id: "season", label: "This season", cards: season },
    { id: "before_building", label: "Before building", cards: before },
    { id: "return_after", label: "Return after rain / summer / planting", cards: ret },
  ].filter(s => s.cards.length > 0);
}
