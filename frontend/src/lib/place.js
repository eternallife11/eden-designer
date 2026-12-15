// "Where is your land?": the place a person chose on this device, and how it pre-fills a new project (docs/38).
//
// Stored per device only (localStorage "eden.place.v1"); nothing is sent anywhere by this module. Coordinates are kept
// rounded to 0.1° (about 10 km). Pre-filling only fills empty answers of a fresh project: it never overwrites what a
// person typed, never touches samples or demos, and never invents a site minimum temperature (a regional average is not
// a frost pocket).

import { emptyContourRow, COUNTRY_PT, COUNTRY_OTHER, UNKNOWN } from "../rules/contourRow";
import { round1 } from "./climateLookup";

export const PLACE_KEY = "eden.place.v1";

/** Frost answers, from the person; the same four words map onto the Intake and Contour Row vocabularies. */
export const FROST_CHOICES = ["none", "light", "hard", "unknown"];
const FROST_TO_INTAKE = { none: "frost-free / protected", light: "regular light frost", hard: "regular hard frost", unknown: "I don't know" };
const FROST_TO_ROW = { none: "none", light: "light (to about −3 °C)", hard: "hard (below about −5 °C)", unknown: UNKNOWN };

export function readPlace() {
  try {
    const raw = typeof localStorage !== "undefined" && localStorage.getItem(PLACE_KEY);
    const p = raw ? JSON.parse(raw) : null;
    return p && typeof p === "object" && p.family ? p : null;
  } catch { return null; }
}

export function savePlace(place) {
  const clean = { ...place, savedAt: new Date().toISOString() };
  if (Number.isFinite(clean.latitude)) clean.latitude = round1(clean.latitude);
  if (Number.isFinite(clean.longitude)) clean.longitude = round1(clean.longitude);
  try { localStorage.setItem(PLACE_KEY, JSON.stringify(clean)); return true; } catch { return false; }
}

export function clearPlace() { try { localStorage.removeItem(PLACE_KEY); } catch { /* storage blocked: nothing kept */ } }

/** "Lousã · Csb" or "Mediterranean (chosen)" for a header line. */
export function placeLabel(place) {
  if (!place) return "";
  const where = place.name || place.familyLabel || "";
  return place.koppen ? `${where} · ${place.koppen}` : where;
}

const isEmpty = (v) => v === undefined || v === null || v === "";
const fillEmpty = (target, values) => {
  const out = { ...(target || {}) };
  for (const [k, v] of Object.entries(values)) if (!isEmpty(v) && isEmpty(out[k])) out[k] = v;
  return out;
};

/**
 * A project state with the chosen place filled into empty answers. Returns the state unchanged when there is no
 * place, or when the project already has intake or Contour Row answers.
 */
export function applyPlaceToState(state, place) {
  const s = state || {};
  if (!place || !place.family) return s;
  const hasIntake = s.intake && Object.keys(s.intake).length > 0;
  const hasRow = s.contourRow && Object.keys(s.contourRow.answers || {}).length > 0;
  if (hasIntake || hasRow) return s;
  const med = place.family === "mediterranean";
  const frost = FROST_CHOICES.includes(place.frost) ? place.frost : "unknown";
  const climate = fillEmpty({}, {
    climate_profile: med ? (place.climate_profile || "I don't know") : undefined,
    rainfall_mm: Number.isFinite(place.rainfall_mm) ? Math.round(place.rainfall_mm) : undefined,
    dry_season_months: Number.isFinite(place.dry_season_months) ? place.dry_season_months : undefined,
    frost_pattern: FROST_TO_INTAKE[frost],
  });
  // Contour Row's legal and season rules cover mainland Portugal only; Madeira and the Azores lie west of 10° W or south of 36.8° N.
  const isPT = place.country_code === "PT" && !(place.longitude < -10) && !(place.latitude < 36.8);
  const row = emptyContourRow();
  row.answers.place = fillEmpty({}, {
    country: place.country_code ? (isPT ? COUNTRY_PT : COUNTRY_OTHER) : UNKNOWN,
    region: place.admin1 || place.name || undefined,
    climate_type: med ? "mediterranean (dry summer, wet winter)" : (place.family ? "other" : UNKNOWN),
    hemisphere: place.hemisphere || UNKNOWN,
    frost: FROST_TO_ROW[frost],
  });
  return {
    ...s,
    intake: { ...(s.intake || {}), climate },
    contourRow: row,
    place: {
      name: place.name || null, country: place.country || null, country_code: place.country_code || null,
      latitude: Number.isFinite(place.latitude) ? round1(place.latitude) : null,
      longitude: Number.isFinite(place.longitude) ? round1(place.longitude) : null,
      koppen: place.koppen || null, family: place.family, climate_profile: place.climate_profile || null,
      source: place.source || "chosen", period: place.period || null,
    },
  };
}

/** applyPlaceToState with the place saved on this device. */
export const withSavedPlace = (state) => applyPlaceToState(state, readPlace());
