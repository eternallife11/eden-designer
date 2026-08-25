// Central Portugal demonstration seed state.
// All values are labelled as demonstration; a real project must re-answer intake.

export const PORTUGAL_DEMO = {
  demo: true,
  name: "Quinta da Ansiã — demonstration",
  intake: {
    welcome: {
      project_name: "Quinta da Ansiã (demo)",
      ownership: "owned",
      privacy: "private",
      goal: "food-forest + water resilience",
      mode: "design + guidance",
    },
    locate: {
      region: "Central Portugal — Serra da Lousã foothills (illustrative)",
      area_ha: 3.2,
      jurisdiction: "Portugal — please confirm parish rules",
      confidence: "medium",
      unknowns: ["exact boundary", "cadastral overlay"],
    },
    landform: {
      slope_avg_pct: 12,
      slope_max_pct: 24,
      aspect: "South-west",
      erosion_notes: "Rills near the access track after November rain",
      rock: "Schist outcrops mid-slope",
      unknowns: ["contour survey"],
    },
    climate: {
      rainfall_mm: 900,
      dry_season_months: 4,
      frost_risk: "Occasional light",
      wind: "Dry easterly (leste) summer; wet SW winter",
      unknowns: ["microclimate mapping"],
    },
    water: {
      sources: ["Winter runoff", "One shallow well (yield unconfirmed)"],
      rights: "unknown — must verify",
      storage: "None yet",
      unknowns: ["well yield", "legal abstraction limits"],
    },
    soil: {
      texture: "Sandy loam over schist",
      ph_estimate: 5.8,
      organic_matter: "Low on cleared areas",
      contamination: "unknown",
      unknowns: ["laboratory test"],
    },
    life: {
      existing_trees: ["Cork oak (protected)", "Olive (old grove, semi-abandoned)", "Chestnut in cool corner"],
      spontaneous: ["Cistus", "Broom", "Brambles"],
      livestock: "None currently",
      unknowns: ["wildlife survey"],
    },
    built: {
      buildings: ["Ruína (stone ruin, unsafe)"],
      access: "One track, seasonal",
      fire_access: "unclear",
      utilities: "electricity at road, no potable water",
      unknowns: ["structural survey of ruína"],
    },
    goals: {
      ranked: ["Food resilience", "Water resilience", "Habitat & beauty"],
      three_years: "Establish first food-forest row and one water storage concept.",
    },
    capacity: {
      budget: "modest",
      time_per_week_hours: 8,
      skills: ["basic pruning", "willing to learn"],
      irrigation_appetite: "low — dry-tolerant preferred",
      unknowns: ["labour availability in summer"],
    },
  },
  canvas: {
    // simple plan elements placed on 800×500 SVG
    features: [
      { id: "f1", type: "ridge", label: "Ridge", d: "M40,80 C 200,60 420,120 760,90" },
      { id: "f2", type: "valley", label: "Valley line", d: "M80,420 C 260,360 480,380 740,430" },
      { id: "f3", type: "zone", label: "Home zone (existing ruína)", x: 120, y: 200, w: 130, h: 90 },
      { id: "f4", type: "zone", label: "Old olive grove", x: 300, y: 260, w: 200, h: 120 },
      { id: "f5", type: "waterConcept", label: "Concept basin (needs engineer)", cx: 560, cy: 220, r: 44 },
      { id: "t1", type: "tree", label: "Cork oak (protected)", cx: 200, cy: 130, kind: "cork" },
      { id: "t2", type: "tree", label: "Cork oak (protected)", cx: 620, cy: 140, kind: "cork" },
      { id: "t3", type: "tree", label: "Olive", cx: 340, cy: 300, kind: "olive" },
      { id: "t4", type: "tree", label: "Olive", cx: 400, cy: 330, kind: "olive" },
      { id: "t5", type: "tree", label: "Chestnut", cx: 700, cy: 400, kind: "chestnut" },
    ],
  },
  waterSafetyAck: false,
  syntropicRow: null, // uses default
};
