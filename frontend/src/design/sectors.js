// Sectors and windbreak shelter on the plan. Plan coordinates: x east, y south; bearings clockwise from north.
// Sun directions are computed from latitude (solstice geometry, no refraction: within about a degree). Wind, fire and
// cold-air directions are never assumed: the person sets them from their own observation.
import { windShelter } from "@/rules/wind";

export const SECTOR_KINDS = ["sun_summer", "sun_winter", "wind_summer", "wind_winter", "fire", "cold_air"];
export const SECTOR_COLOUR = { sun_summer: "#e2a13a", sun_winter: "#e8c66a", wind_summer: "#6c8fb3", wind_winter: "#3f5f86", fire: "#b3261e", cold_air: "#7fa7c9" };
const D = Math.PI / 180;
const TILT = 23.44;

/** Sunrise and sunset bearings and the noon altitude at a solstice. season: "summer" | "winter" (of that hemisphere). */
export function sunArc(latDeg, season) {
  if (!Number.isFinite(latDeg) || Math.abs(latDeg) > 66) return null;
  const north = latDeg >= 0;
  const dec = (season === "summer") === north ? TILT : -TILT;
  const rise = Math.acos(Math.max(-1, Math.min(1, Math.sin(dec * D) / Math.cos(latDeg * D)))) / D;
  const noonAlt = 90 - Math.abs(latDeg - dec);
  return { riseDeg: round(rise), setDeg: round(360 - rise), noonAltDeg: round(noonAlt), noonDeg: north ? 180 : 0 };
}

export const DEFAULT_LAT = 40; // central Portugal, used only when the project has no place; the panel says so
export function sectorConfig(sc, placeLat) {
  const s = sc?.sectors || {};
  const lat = Number.isFinite(s.lat) ? s.lat : Number.isFinite(placeLat) ? placeLat : DEFAULT_LAT;
  const latSource = Number.isFinite(s.lat) ? "entered" : Number.isFinite(placeLat) ? "place" : "assumed";
  const items = {};
  for (const k of SECTOR_KINDS) items[k] = { on: k.startsWith("sun_"), fromDeg: null, spreadDeg: 45, ...(s.items?.[k] || {}) };
  return { lat, latSource, items };
}

/** Wedges to draw: sun sectors span sunrise→sunset through noon; others centre on the direction they come from. */
export function sectorWedges(cfg) {
  const out = [];
  for (const k of SECTOR_KINDS) {
    const it = cfg.items[k]; if (!it?.on) continue;
    if (k.startsWith("sun_")) {
      const a = sunArc(cfg.lat, k === "sun_summer" ? "summer" : "winter"); if (!a) continue;
      const north = cfg.lat >= 0;
      out.push({ kind: k, fromDeg: north ? a.riseDeg : a.setDeg, toDeg: north ? a.setDeg : a.riseDeg + 360, sun: a });
    } else if (Number.isFinite(it.fromDeg)) {
      const half = Math.max(5, Math.min(180, it.spreadDeg || 45)) / 2;
      out.push({ kind: k, fromDeg: it.fromDeg - half, toDeg: it.fromDeg + half, centreDeg: it.fromDeg });
    }
  }
  return out;
}

/** Point at a bearing and distance from a centre, in plan coordinates. */
export const atBearing = ([cx, cy], deg, r) => [cx + r * Math.sin(deg * D), cy - r * Math.cos(deg * D)];

/** SVG path of a wedge from a centre, clockwise from one bearing to another. */
export function wedgePath(c, r, fromDeg, toDeg) {
  const span = ((toDeg - fromDeg) % 360 + 360) % 360 || 360;
  const a = atBearing(c, fromDeg, r), b = atBearing(c, fromDeg + span, r);
  return `M${c[0]},${c[1]} L${a[0].toFixed(2)},${a[1].toFixed(2)} A${r},${r} 0 ${span > 180 ? 1 : 0} 1 ${b[0].toFixed(2)},${b[1].toFixed(2)} Z`;
}

/**
 * Which side of a windbreak line is downwind, for wind coming FROM a bearing: +1 is the left of the line's direction
 * (geometry.offsetPoint convention), -1 the right. Null when the wind runs along the line.
 */
export function downwindSide(points, windFromDeg) {
  if (!points || points.length < 2 || !Number.isFinite(windFromDeg)) return null;
  const [a, b] = [points[0], points.at(-1)];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const left = [Math.sin(ang), -Math.cos(ang)];
  const down = [-Math.sin(windFromDeg * D), Math.cos(windFromDeg * D)];
  const dot = left[0] * down[0] + left[1] * down[1];
  return Math.abs(dot) < 0.15 ? null : dot > 0 ? 1 : -1;
}

/** Shelter bands for each windbreak and each wind set in the sectors: offsets in metres on the downwind side. */
export function windbreakShelters(elements = [], cfg) {
  const winds = ["wind_summer", "wind_winter"].filter(k => cfg.items[k]?.on && Number.isFinite(cfg.items[k].fromDeg));
  const out = [];
  for (const el of elements.filter(e => e.type === "windbreak" && e.points?.length >= 2)) {
    const w = windShelter({ heightM: el.heightM || 8, densityPct: el.densityPct ?? 50 });
    if (!w) continue;
    for (const k of winds) {
      const side = downwindSide(el.points, cfg.items[k].fromDeg);
      out.push({ id: el.id, points: el.points, wind: k, side, heightM: el.heightM || 8, densityNote: w.densityNote,
        bands: side ? w.bands.filter(b => b.band !== "measurable").map(b => ({ ...b, fromM: b.fromM * side, toM: b.toM * side })) : [] });
    }
  }
  return out;
}

export const compassName = (deg) => ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
const round = (v) => Math.round(v * 10) / 10;
