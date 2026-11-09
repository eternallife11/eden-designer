// "Syntropic Eden — 500 m² Mediterranean Food Forest": a separate, illustrative demonstration.
// Laid out in metres on a 25 m × 20 m plot (north up). Not a real property, not a survey.
import { PLANT_MAP } from "@/data/plants";

export const EDEN500_ID = "syntropic_eden_500";
export const EDEN500_SITE = { width_m: 25, depth_m: 20, origin: { x: 20, y: 10 } };

export function sitePxPerM(site) {
  const w = Math.max(1, Number(site?.width_m) || 25);
  const d = Math.max(1, Number(site?.depth_m) || 20);
  return Math.min(24, 600 / w, 480 / d);
}

export const clampDim = (v) => Math.min(60, Math.max(5, Math.round(Number(v) || 0)));

// Keep features at the same metre positions when the drawing scale changes.
export function rescaleFeatures(features, k) {
  const { x: ox, y: oy } = EDEN500_SITE.origin;
  const X = (v) => ox + (v - ox) * k, Y = (v) => oy + (v - oy) * k;
  return (features || []).map(f => {
    const g = { ...f };
    if (f.cx !== undefined) { g.cx = X(f.cx); g.cy = Y(f.cy); }
    if (f.x1 !== undefined) { g.x1 = X(f.x1); g.y1 = Y(f.y1); g.x2 = X(f.x2); g.y2 = Y(f.y2); }
    if (f.x !== undefined && f.w !== undefined) { g.x = X(f.x); g.y = Y(f.y); g.w = f.w * k; g.h = f.h * k; }
    if (f.r !== undefined) g.r = f.r * k;
    return g;
  });
}

const S = 24;
const O = EDEN500_SITE.origin;
const px = (mx, my) => ({ x: O.x + mx * S, y: O.y + my * S });

let n = 0;
function plant(plantId, mx, my, label) {
  const p = PLANT_MAP[plantId]; const { x, y } = px(mx, my); n += 1;
  return { id: `e5-p${n}`, type: "plant", kind: p.symbol, treeKind: p.treeKind, plantId, cx: x, cy: y, label: label || p.common, fireChecked: true };
}
function area(type, label, mx, my, mw, mh) {
  const { x, y } = px(mx, my); n += 1;
  return { id: `e5-a${n}`, type, label, x, y, w: mw * S, h: mh * S, ...(type === "zone" ? { fireChecked: true } : {}) };
}
function line(type, mx1, my1, mx2, my2) {
  const a = px(mx1, my1), b = px(mx2, my2); n += 1;
  return { id: `e5-l${n}`, type, x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}
function point(type, mx, my) { const { x, y } = px(mx, my); n += 1; return { id: `e5-c${n}`, type, cx: x, cy: y }; }

const FEATURES = [
  // living cover first — it sits beneath the trees
  area("groundcoverArea", "Clover + vetch living cover", 1, 4, 10.5, 3.2),
  area("groundcoverArea", "Clover + vetch living cover", 13.5, 4, 10.5, 3.2),
  area("groundcoverArea", "Alfalfa chop-and-drop strip", 1, 11.2, 10.5, 3.2),
  area("groundcoverArea", "Alfalfa chop-and-drop strip", 13.5, 11.2, 10.5, 3.2),
  area("zone", "Herb + pollinator bed", 1, 16, 9.5, 3.4),
  area("zone", "Shade terrace + tools (concept)", 15, 16, 9, 3.4),
  // paths sized to a small garden: one main spine + one cross walk
  line("path", 12.5, 19.6, 12.5, 2.6),
  line("path", 1, 9.3, 24, 9.3),
  // windward green edge (north) — clipped saltbush hedge sections
  ...[2, 5.5, 9, 12.5, 16, 19.5, 23].map(x => plant("p17", x, 1.4, "Saltbush hedge (clipped green edge)")),
  // row A — structural canopy with sub-canopy between
  plant("p01", 3, 5.4), plant("p06", 6.5, 5.6), plant("p03", 9.8, 5.4),
  plant("p07", 15.5, 5.4), plant("p05", 19, 5.6), plant("p16", 22.5, 5.4),
  // row B — sub-canopy fruit, biomass and a vine
  plant("p02", 3, 12.6), plant("p15", 6.3, 13.2), plant("p16", 9.8, 12.6),
  plant("p06", 15.5, 12.8), plant("p08", 19, 12.8, "Grape vine on arbour"), plant("p02", 22.5, 12.6),
  // herb bed — aromatics kept away from the terrace structure
  plant("p09", 2.8, 17.9), plant("p10", 5.4, 17.9), plant("p10", 8, 17.9),
  point("compost", 16.8, 18.2),
  point("tank", 22.8, 17.4),
];

export const EDEN500_DEFAULT_ART = {
  visionCaption: "Painted design-style reference — Fiona's Oasis concept by Awakening Eden. Not this demonstration site.",
  layersCaption: "Mediterranean food forest layers — educational board.",
  layers: [
    { layer: "Canopy", plants: "Olive, carob, mulberry, almond" },
    { layer: "Sub-canopy", plants: "Fig, pomegranate, strawberry tree" },
    { layer: "Shrubs + biomass", plants: "Saltbush hedge, cardoon" },
    { layer: "Herbs + flowers", plants: "Rosemary, French lavender" },
    { layer: "Climbers", plants: "Grape vine on arbour" },
    { layer: "Groundcover + mulch", plants: "Subterranean clover, hairy vetch, alfalfa" },
  ],
};

export const SYNTROPIC_EDEN_DEMO = {
  demo: true,
  demoId: EDEN500_ID,
  name: "Syntropic Eden — 500 m² Mediterranean Food Forest (illustrative demo)",
  site: { width_m: EDEN500_SITE.width_m, depth_m: EDEN500_SITE.depth_m },
  demoArt: EDEN500_DEFAULT_ART,
  intake: {
    welcome: {
      project_name: "Syntropic Eden (illustrative demo)",
      ownership: "owned",
      privacy: "private",
      goal: "A small, layered food forest that feeds a household, cools the garden and invites wildlife.",
      mode: "design + guidance",
    },
    locate: {
      region: "Mediterranean climate — illustrative (e.g. Central Portugal)",
      area_m2: 500,
      area_ha: 0.05,
      jurisdiction: "please confirm local rules",
      confidence: "medium",
      unknowns: ["exact boundary"],
    },
    landform: {
      slope_avg_pct: 4,
      slope_max_pct: 7,
      aspect: "South",
      erosion_notes: "Bare patches dry and crust in summer",
      unknowns: ["simple level check of the gentle fall"],
    },
    climate: {
      rainfall_mm: 650,
      dry_season_months: 4,
      frost_risk: "Rare, light",
      wind: "Dry summer wind from the north-east",
      unknowns: ["microclimate mapping"],
    },
    water: {
      sources: ["Roof runoff (concept)", "Mains tap"],
      rights: "unknown",
      storage: "None yet — one rain tank as concept",
      unknowns: ["roof catchment area"],
    },
    soil: {
      texture: "Sandy loam",
      ph_estimate: 6.5,
      organic_matter: "Low on the old lawn",
      contamination: "unknown",
      unknowns: ["simple soil test"],
    },
    life: {
      existing_trees: [],
      spontaneous: ["Grasses", "Wild fennel"],
      livestock: "None",
      unknowns: ["wildlife survey"],
    },
    built: {
      buildings: ["House on the south boundary (illustrative)"],
      access: "Garden gate on the south side; hand-tool access only",
      fire_access: "keep the south terrace clear and green",
      utilities: "mains water tap near house",
      unknowns: ["exact position of services"],
    },
    goals: {
      ranked: ["Food resilience", "Shade & cooling", "Habitat & beauty"],
      three_years: "A shaded, layered food garden where soil is always covered and something is always in season.",
    },
    capacity: {
      budget: "modest",
      time_per_week_hours: 5,
      skills: ["basic gardening", "willing to learn"],
      irrigation_appetite: "low — establishment water only",
      unknowns: ["summer holiday cover"],
    },
  },
  canvas: { features: FEATURES },
  waterSafetyAck: false,
  syntropicRow: {
    name: "Syntropic Eden — row A (demo)",
    length_m: 22,
    spacing_m: 1,
    members: [
      { plantId: "p01", role: "Canopy anchor", spacing: 7, note: "Long-lived; open vase pruning" },
      { plantId: "p16", role: "Canopy fruit", spacing: 7, note: "Avoid frost pockets" },
      { plantId: "p06", role: "Sub-canopy fruit", spacing: 3.5, note: "Between the canopy trees" },
      { plantId: "p17", role: "Support / green edge", spacing: 3.5, note: "Clip to keep dense" },
      { plantId: "p09", role: "Low aromatic", spacing: 1, note: "Away from structures" },
      { plantId: "p13", role: "Ground cover", spacing: 0.2, note: "Winter living cover" },
    ],
  },
};
