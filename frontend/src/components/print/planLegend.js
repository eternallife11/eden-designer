import { LAND_ELEMENTS } from "@/data/landElements";
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { OBS_TYPE_MAP, OBS_GROUP_COLORS, statusLine } from "@/data/observations";
import { sitePxPerM } from "@/data/syntropicEdenDemo";

const AREA_TYPES = new Set(["zone", "groundcoverArea"]);
const LINE_TYPES = { path: "Path", swale: "Swale (concept)", keyline: "Keyline (concept)" };
const POINT_TYPES = { building: "Structure", compost: "Compost", tank: "Water tank (concept)" };

const fmt = (v) => (Math.round(v * 10) / 10).toString();

// Older features (e.g. Quinta trees) carry only a label/kind; match to the library by common name only.
function matchPlant(f) {
  const label = (f.label || "").toLowerCase();
  const matches = PLANTS.filter(p => label === p.common.toLowerCase());
  return matches.length === 1 ? matches[0] : null;
}

// Builds numbered/lettered legend entries from the current canvas features (read-only).
export function buildPlanLegend(features, site) {
  const s = site ? sitePxPerM(site) : null;
  const plants = []; const byKey = {};
  const areas = []; const water = []; const lines = []; const points = []; const obs = [];
  const codes = {};
  for (const f of features || []) {
    if (f.type === "plant" || f.type === "tree") {
      const p = f.plantId ? PLANT_MAP[f.plantId] : matchPlant(f);
      const label = f.label || p?.common || f.kind || "Tree";
      const key = `${p?.id || "label"}|${label}`;
      if (!byKey[key]) {
        byKey[key] = { n: plants.length + 1, label, sci: p?.latin, stratum: p?.stratum, count: 0 };
        plants.push(byKey[key]);
      }
      byKey[key].count += 1; codes[f.id] = String(byKey[key].n);
    } else if (AREA_TYPES.has(f.type)) {
      const code = String.fromCharCode(65 + (areas.length % 26)) + (areas.length >= 26 ? Math.floor(areas.length / 26) : "");
      areas.push({ code, kind: f.type === "zone" ? "Zone" : "Ground cover", label: f.label || (f.type === "zone" ? "Zone" : "Ground cover"),
        dims: s ? `≈ ${fmt(f.w / s)} m × ${fmt(f.h / s)} m (from plan)` : null });
      codes[f.id] = code;
    } else if (f.type === "waterConcept") {
      const code = `W${water.length + 1}`;
      water.push({ code, label: f.label || "Water concept", state: f.conceptState || "concept" });
      codes[f.id] = code;
    } else if (LINE_TYPES[f.type]) {
      const code = `L${lines.length + 1}`;
      lines.push({ code, label: f.label || LINE_TYPES[f.type], type: f.type });
      codes[f.id] = code;
    } else if (POINT_TYPES[f.type] || (f.type === "landmark" && LAND_ELEMENTS[f.elementId]?.kind === "landmark")) {
      const code = `S${points.length + 1}`;
      points.push({ code, label: f.label || POINT_TYPES[f.type] || LAND_ELEMENTS[f.elementId].label });
      codes[f.id] = code;
    } else if (f.type === "observation" && OBS_TYPE_MAP[f.obsType]) {
      const code = `O${obs.length + 1}`;
      obs.push({ code, label: OBS_TYPE_MAP[f.obsType].label, status: statusLine(f), color: OBS_GROUP_COLORS[OBS_TYPE_MAP[f.obsType].category] });
      codes[f.id] = code;
    }
  }
  return { plants, areas, water, lines, points, obs, codes, scaled: !!s };
}
