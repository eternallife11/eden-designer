// Place → coordinates → monthly climate normals, for the "Where is your land?" start (docs/38).
//
// Network calls happen only when the person presses "Look up". Coordinates are rounded to 0.1° (about 10 km) before
// the climate request, so the exact spot never leaves the device for that call. Provider: Open-Meteo (no key; free
// for non-commercial use; see knowledge/DATA_SOURCE_REGISTRY.md). The climate request covers 2006–2020, ERA5 reanalysis:
// long ranges count as many requests on Open-Meteo's free tier, and 15 years stays well inside the per-minute limit.

export const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
export const ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";
export const NORMALS_PERIOD = { start: "2006-01-01", end: "2020-12-31", label: "2006–2020 (ERA5 reanalysis, Open-Meteo)" };

export const round1 = (x) => Math.round(Number(x) * 10) / 10;

/** "40.12, -8.25" or "40.12 -8.25" → {latitude, longitude}; anything else → null. */
export function parseCoordinates(text) {
  const m = String(text || "").trim().match(/^(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/);
  if (!m) return null;
  const latitude = Number(m[1].replace(",", ".")), longitude = Number(m[2].replace(",", "."));
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

async function getJson(url, { timeoutMs = 20000, fetchImpl = fetch } = {}) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs) : null;
  try {
    const r = await fetchImpl(url, ctl ? { signal: ctl.signal } : undefined);
    const body = await r.json().catch(() => ({}));
    if (!r.ok || body?.error) {
      const err = new Error(body?.reason || `HTTP ${r.status}`);
      err.kind = r.status === 429 ? "limit" : "service";
      throw err;
    }
    return body;
  } catch (e) {
    if (!e.kind) e.kind = e.name === "AbortError" ? "timeout" : "network";
    throw e;
  } finally { if (timer) clearTimeout(timer); }
}

/** Places matching the typed text (village, parish, town), most relevant first. */
export async function geocode(query, lang = "en", opts = {}) {
  const coords = parseCoordinates(query);
  if (coords) return [{ id: "coords", name: `${round1(coords.latitude)}, ${round1(coords.longitude)}`, ...coords, country: "", country_code: "", admin1: "" }];
  const q = String(query || "").trim();
  if (q.length < 2) return [];
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(q)}&count=6&language=${encodeURIComponent(lang.slice(0, 2))}&format=json`;
  const body = await getJson(url, opts);
  return (body.results || []).map((r) => ({
    id: r.id, name: r.name, latitude: r.latitude, longitude: r.longitude, elevation: r.elevation,
    country: r.country || "", country_code: r.country_code || "", admin1: r.admin1 || "", admin2: r.admin2 || "",
  }));
}

/**
 * Monthly normals from daily values: mean temperature per calendar month, and precipitation as the average monthly
 * total across years. Months with fewer than 20 days of data in a year are left out of that year's total.
 * @param {{time:string[], temperature_2m_mean:number[], precipitation_sum:number[]}} daily
 */
export function monthlyNormals(daily) {
  const tSum = Array(12).fill(0), tN = Array(12).fill(0);
  const pByYearMonth = new Map();
  const times = daily?.time || [];
  for (let i = 0; i < times.length; i++) {
    const m = Number(times[i].slice(5, 7)) - 1;
    const y = times[i].slice(0, 4);
    const t = daily.temperature_2m_mean?.[i];
    const p = daily.precipitation_sum?.[i];
    if (Number.isFinite(t)) { tSum[m] += t; tN[m] += 1; }
    if (Number.isFinite(p)) {
      const k = `${y}-${m}`;
      const cur = pByYearMonth.get(k) || { m, sum: 0, n: 0 };
      cur.sum += p; cur.n += 1; pByYearMonth.set(k, cur);
    }
  }
  const pSum = Array(12).fill(0), pN = Array(12).fill(0);
  for (const v of pByYearMonth.values()) if (v.n >= 20) { pSum[v.m] += v.sum; pN[v.m] += 1; }
  if (tN.some((n) => n === 0) || pN.some((n) => n === 0)) throw Object.assign(new Error("incomplete climate record"), { kind: "service" });
  const r = (x) => Math.round(x * 10) / 10;
  return { t: tSum.map((s, i) => r(s / tN[i])), p: pSum.map((s, i) => r(s / pN[i])), years: Math.round(pN.reduce((a, b) => a + b, 0) / 12) };
}

/** Monthly normals for a point, from Open-Meteo's ERA5 archive, with coordinates rounded to 0.1°. */
export async function climateNormals(latitude, longitude, opts = {}) {
  const lat = round1(latitude), lon = round1(longitude);
  const url = `${ARCHIVE_URL}?latitude=${lat}&longitude=${lon}&start_date=${NORMALS_PERIOD.start}&end_date=${NORMALS_PERIOD.end}`
    + `&daily=temperature_2m_mean,precipitation_sum&timezone=UTC`;
  const body = await getJson(url, { timeoutMs: 45000, ...opts });
  return { ...monthlyNormals(body.daily), latitude: lat, longitude: lon, period: NORMALS_PERIOD.label };
}
