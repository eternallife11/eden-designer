import { parseCoordinates, monthlyNormals, geocode, climateNormals, round1 } from "./climateLookup";

// Synthetic daily series: two whole years, each day of month m has temperature m+5 °C and 1 mm of rain (Jan = month 0).
function syntheticDaily(years = [2006, 2007]) {
  const time = [], temperature_2m_mean = [], precipitation_sum = [];
  for (const y of years) for (let m = 0; m < 12; m++) {
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    for (let d = 1; d <= days; d++) {
      time.push(`${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
      temperature_2m_mean.push(m + 5); precipitation_sum.push(1);
    }
  }
  return { time, temperature_2m_mean, precipitation_sum };
}

test("typed coordinates are read in either decimal style; nonsense is not", () => {
  expect(parseCoordinates("40.12, -8.25")).toEqual({ latitude: 40.12, longitude: -8.25 });
  expect(parseCoordinates("40,12; -8,25")).toEqual({ latitude: 40.12, longitude: -8.25 });
  expect(parseCoordinates("-33.9 18.4")).toEqual({ latitude: -33.9, longitude: 18.4 });
  expect(parseCoordinates("Lousã")).toBeNull();
  expect(parseCoordinates("95, 10")).toBeNull();
});

test("monthly normals: mean temperature per month, rain as the average monthly total across years", () => {
  const n = monthlyNormals(syntheticDaily());
  expect(n.t).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  expect(n.p[0]).toBe(31);
  expect(n.p[1]).toBe(28); // 2006 and 2007 are not leap years
  expect(n.years).toBe(2);
});

test("an incomplete record is refused rather than guessed", () => {
  const d = syntheticDaily([2006]);
  const keep = d.time.map((x) => !x.startsWith("2006-07"));
  const cut = { time: d.time.filter((_, i) => keep[i]), temperature_2m_mean: d.temperature_2m_mean.filter((_, i) => keep[i]), precipitation_sum: d.precipitation_sum.filter((_, i) => keep[i]) };
  expect(() => monthlyNormals(cut)).toThrow(/incomplete/);
});

test("the climate request sends only the point rounded to 0.1°", async () => {
  let asked = "";
  const fetchImpl = async (url) => { asked = url; return { ok: true, status: 200, json: async () => ({ daily: syntheticDaily() }) }; };
  const n = await climateNormals(40.11673, -8.24921, { fetchImpl });
  expect(asked).toMatch(/latitude=40\.1&longitude=-8\.2&/);
  expect(asked).not.toMatch(/40\.116|8\.249/);
  expect(n.latitude).toBe(40.1);
  expect(round1(-8.25)).toBe(-8.2);
});

test("service limits and failures come back as a kind the page can explain", async () => {
  const limited = async () => ({ ok: false, status: 429, json: async () => ({ error: true, reason: "Daily API request limit exceeded" }) });
  await expect(climateNormals(40, -8, { fetchImpl: limited })).rejects.toMatchObject({ kind: "limit" });
  const down = async () => { throw new TypeError("Failed to fetch"); };
  await expect(geocode("Lousã", "pt", { fetchImpl: down })).rejects.toMatchObject({ kind: "network" });
});

test("geocode maps results, and typed coordinates skip the network", async () => {
  const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ results: [{ id: 1, name: "Lousã", latitude: 40.11673, longitude: -8.24921, elevation: 150, country_code: "PT", country: "Portugal", admin1: "Coimbra" }] }) });
  const r = await geocode("Lousã", "pt-PT", { fetchImpl });
  expect(r[0]).toMatchObject({ name: "Lousã", country_code: "PT", admin1: "Coimbra" });
  const none = async () => { throw new Error("should not be called"); };
  expect((await geocode("40.1, -8.2", "en", { fetchImpl: none }))[0]).toMatchObject({ latitude: 40.1, longitude: -8.2 });
});
