// Field observations — "Read the land".
// An observation is something the user recorded. It is never a survey result,
// professional assessment or automatic conclusion, and it never becomes measured intake data by itself.

export const OBS_GROUPS = [
  { id: "light_heat", label: "Light + heat" },
  { id: "air_cold", label: "Air + cold" },
  { id: "water_ground", label: "Water + ground" },
  { id: "life_use", label: "Life + use" },
  { id: "stewardship", label: "Problem + opportunity" },
];

export const OBS_TYPES = [
  { key: "morning_sun", category: "light_heat", label: "Morning sun", explanation: "early-day light" },
  { key: "afternoon_heat", category: "light_heat", label: "Afternoon sun + heat", explanation: "often the hottest, driest exposure" },
  { key: "seasonal_shade", category: "light_heat", label: "Seasonal shade", explanation: "shade from trees, buildings or landform" },
  { key: "warm_spot", category: "light_heat", label: "Warm or reflected-heat spot", explanation: "a sun trap beside stone, walls or paving" },
  { key: "prevailing_wind", category: "air_cold", label: "Prevailing wind", explanation: "the usual main wind direction", hasWindDir: true },
  { key: "strong_wind", category: "air_cold", label: "Strong-wind exposure", explanation: "a gusty corner, wind tunnel or wind-prone area" },
  { key: "frost_pocket", category: "air_cold", label: "Cold-air drainage / frost pocket", explanation: "where cold air settles or becomes trapped" },
  { key: "runoff", category: "water_ground", label: "Runoff / surface flow", explanation: "where rainwater moves over the ground" },
  { key: "ponding", category: "water_ground", label: "Ponding / slow-drying ground", explanation: "where water collects or remains wet after rain" },
  { key: "erosion", category: "water_ground", label: "Erosion sign", explanation: "a rill, scoured soil, sediment deposit or exposed roots" },
  { key: "soil_note", category: "water_ground", label: "Soil / ground note", explanation: "texture, depth, stones, compaction or biological signs you observed" },
  { key: "habitat", category: "life_use", label: "Existing life / habitat", explanation: "a mature tree, hedge, nesting place or wildlife route" },
  { key: "existing_tree", category: "life_use", label: "Existing tree / crop", explanation: "a tree, vine, crop or useful plant already growing here" },
  { key: "access_compaction", category: "life_use", label: "Access / compaction", explanation: "a path, vehicle track, desire line or hard-pressed ground" },
  { key: "biomass_resource", category: "life_use", label: "Biomass / material resource", explanation: "prunings, grass, wood, manure, stone or material already available" },
  { key: "problem", category: "stewardship", label: "Problem to understand", explanation: "something that needs observation before a solution is chosen" },
  { key: "opportunity", category: "stewardship", label: "Opportunity", explanation: "a useful pattern, resource or place to build on" },
  { key: "idea", category: "stewardship", label: "Idea / possibility", explanation: "a design thought that is not yet an observed site fact" },
];

export const OBS_TYPE_MAP = Object.fromEntries(OBS_TYPES.map(t => [t.key, t]));

export const OBS_STATUS = [
  { id: "seen", label: "Seen on site" },
  { id: "needs_checking", label: "Needs checking" },
];

export const OBS_SEASONS = [
  { id: "winter", label: "Winter" },
  { id: "spring", label: "Spring" },
  { id: "summer", label: "Summer" },
  { id: "autumn", label: "Autumn" },
  { id: "not_recorded", label: "Not recorded" },
];

export const WIND_DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "Unknown"];
export const WIND_ANGLES = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };

export const OBS_GROUP_COLORS = {
  light_heat: "#B7791F",
  air_cold: "#3B7B7E",
  water_ground: "#23545A",
  life_use: "#2F5D3A",
  stewardship: "#C97455",
};

export const OBS_GLYPHS = {
  morning_sun: ["M-7,4 H7", "M-5,4 A5,5 0 0 1 5,4", "M0,-4 V-1.5", "M-4,-2.5 L-2.8,-0.5", "M4,-2.5 L2.8,-0.5"],
  afternoon_heat: ["M-3.2,-1.5 a3.2,3.2 0 1 0 6.4,0 a3.2,3.2 0 1 0 -6.4,0", "M0,-7 V-5", "M-6,-1.5 H-4.5", "M4.5,-1.5 H6", "M-5,6 Q-2.5,4.5 0,6 Q2.5,7.5 5,6"],
  seasonal_shade: ["M0,-5 a5,5 0 1 0 0,10 Z"],
  warm_spot: ["M-6,6 V-1 H-1.5", "M1.5,0 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0", "M4.5,-5 V-3.5", "M4.5,3.5 V5"],
  prevailing_wind: ["M-7,1 H3", "M1,-2 L5,1 L1,4", "M-7,-3.5 Q-3,-3.5 -3,-6.5"],
  strong_wind: ["M-6,-4.5 Q-1,-4.5 -1,0 Q-1,4.5 -6,4.5", "M1,-4.5 Q6,-4.5 6,0 Q6,4.5 1,4.5"],
  frost_pocket: ["M0,-6 V5", "M-4.5,-3 L4.5,3", "M4.5,-3 L-4.5,3", "M-4.5,7.5 Q0,4.5 4.5,7.5"],
  runoff: ["M-4,-7 Q0,-4 -3,-1 Q-6,2 -2,5", "M-2,5 L-4.6,3.4", "M-2,5 L0.6,3.4"],
  ponding: ["M-7,0.5 a7,2.6 0 1 0 14,0 a7,2.6 0 1 0 -14,0", "M-4,5 Q0,6.5 4,5"],
  erosion: ["M-6,-6 L-2,-3 L-5,0 L-1,3 L-4,6", "M3,2.5 h0.1", "M5,4.5 h0.1", "M2.5,6 h0.1"],
  soil_note: ["M-7,-3 Q0,-7 7,-3", "M-7,1 Q0,-3 7,1", "M-7,5 Q0,1 7,5"],
  habitat: ["M0,7 C0,1 0,-3 0,-7", "M0,1 C-4,0 -5,-3 -3,-5 C0,-3 0,-1 0,1", "M0,-2 C3,-3 4,-5 3,-7.5 C1,-5.5 0,-4 0,-2"],
  existing_tree: ["M0,7 V0", "M0,0 C-8,-1 -7,-10 0,-8 C7,-10 8,-1 0,0", "M-4,7 H4"],
  access_compaction: ["M-6,6 L6,-6", "M-4.5,6.8 L-6.5,4.8", "M-0.5,2.8 L-2.5,0.8", "M3.5,-1.2 L1.5,-3.2"],
  biomass_resource: ["M-7,4 C-3,-4 1,-4 6,2", "M-5,6 C0,1 4,1 7,-4"],
  problem: ["M0,-7 V2", "M0,6 h0.1"],
  opportunity: ["M0,6 V0", "M0,0 C-6,-2 -5,-8 0,-7 C5,-8 6,-2 0,0", "M-3,7 H3"],
  idea: ["M-4,1 C-6,-5 -2,-8 0,-8 C4,-8 6,-4 4,0 C2,2 1,3 1,5 H-1 C-1,3 -2,2 -4,1", "M-1,7 H1"],
};

export const OBS_FILL_GLYPHS = ["seasonal_shade"];
export const EMPTY_OBSERVATIONS_TEXT = "No field observations recorded yet.";

export function todayISO(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

let obsCounter = 0;

export function newObservation(draft) {
  const meta = OBS_TYPE_MAP[draft.obsType];
  if (!meta) throw new Error("unknown observation type");
  obsCounter += 1;
  const id = draft.id || `obs_${Date.now()}_${obsCounter}`;
  const windDir = meta.hasWindDir && draft.windDir && draft.windDir !== "Unknown" ? draft.windDir : undefined;
  return {
    id,
    type: "observation",
    obsType: meta.key,
    category: meta.category,
    cx: draft.cx,
    cy: draft.cy,
    status: draft.status === "needs_checking" ? "needs_checking" : "seen",
    season: draft.season || "not_recorded",
    date: draft.date || todayISO(),
    note: draft.note || "",
    ...(draft.photoDataUrl ? { photoDataUrl: draft.photoDataUrl, photoName: draft.photoName || "field-photo.jpg" } : {}),
    ...(windDir ? { windDir } : {}),
  };
}

export function updateObservation(features, id, patch) {
  return features.map(f => {
    if (f.id !== id || f.type !== "observation") return f;
    const next = { ...f };
    const nextType = patch.obsType && OBS_TYPE_MAP[patch.obsType] ? patch.obsType : next.obsType;
    const nextMeta = OBS_TYPE_MAP[nextType];
    if (patch.obsType !== undefined && nextMeta) {
      next.obsType = nextMeta.key;
      next.category = nextMeta.category;
    }
    ["note", "status", "season", "date", "photoDataUrl", "photoName"].forEach(k => { if (patch[k] !== undefined) next[k] = patch[k]; });
    if (patch.photoDataUrl === null) { delete next.photoDataUrl; delete next.photoName; }
    if (patch.windDir !== undefined) {
      if (patch.windDir && patch.windDir !== "Unknown" && nextMeta?.hasWindDir) next.windDir = patch.windDir;
      else delete next.windDir;
    } else if (!nextMeta?.hasWindDir) {
      delete next.windDir;
    }
    return next;
  });
}

export function moveObservation(features, id, cx, cy) {
  return features.map(f => (f.id === id && f.type === "observation") ? { ...f, cx, cy } : f);
}

export function removeObservation(features, id) {
  return features.filter(f => !(f.id === id && f.type === "observation"));
}

export function seasonLabel(id) {
  return OBS_SEASONS.find(s => s.id === id)?.label || "Not recorded";
}

export function statusLine(obs) {
  const season = obs.season && obs.season !== "not_recorded" ? ` · ${seasonLabel(obs.season)}` : "";
  return obs.status === "needs_checking" ? `Needs checking${season}` : `Seen on site${season}`;
}

export function groupObservationsForSummary(features) {
  const obs = (features || []).filter(f => f.type === "observation");
  const seen = {};
  const checking = {};
  for (const o of obs) {
    const bucket = o.status === "needs_checking" ? checking : seen;
    const label = OBS_TYPE_MAP[o.obsType]?.label || o.obsType;
    (bucket[label] = bucket[label] || []).push(o);
  }
  return { seen, checking };
}
