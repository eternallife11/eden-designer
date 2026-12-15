import { classifyKoppen, summariseClimate, familyForKoppen, CLIMATE_FAMILIES } from "./climateProfiles";

// Approximate 1991–2020-style monthly normals, January first. Good enough to test the rules, not for design.
const LISBON = { t: [11.6, 12.6, 14.9, 16.0, 18.3, 21.4, 23.2, 23.6, 22.3, 19.3, 15.1, 12.4], p: [100, 90, 60, 65, 40, 10, 4, 6, 32, 90, 105, 110] };
const PORTO = { t: [9.5, 10.5, 12.5, 13.5, 15.8, 18.6, 20.4, 20.6, 19.6, 16.8, 12.9, 10.6], p: [147, 111, 94, 105, 85, 41, 20, 28, 72, 148, 149, 186] };
const LONDON = { t: [5.0, 5.3, 7.6, 9.9, 13.3, 16.4, 18.7, 18.4, 15.7, 12.0, 8.0, 5.5], p: [55, 41, 42, 44, 49, 45, 45, 50, 49, 69, 59, 55] };
const ALMERIA = { t: [12.5, 13.0, 14.7, 16.4, 19.1, 22.8, 25.8, 26.4, 24.0, 20.3, 16.2, 13.6], p: [20, 19, 14, 20, 11, 4, 1, 3, 13, 25, 25, 25] };
const MOSCOW = { t: [-6.5, -6.7, -1.0, 6.5, 13.0, 16.9, 19.2, 17.0, 11.3, 5.6, -0.4, -4.6], p: [52, 41, 35, 37, 49, 80, 85, 82, 68, 71, 55, 52] };
const SINGAPORE = { t: Array(12).fill(27.5), p: [240, 160, 185, 180, 170, 160, 160, 175, 170, 195, 255, 290] };

describe("Climate from place", () => {
  test("Köppen classes for reference places", () => {
    expect(classifyKoppen(LISBON.t, LISBON.p)).toBe("Csa");
    expect(classifyKoppen(PORTO.t, PORTO.p)).toBe("Csb");
    expect(classifyKoppen(LONDON.t, LONDON.p)).toBe("Cfb");
    expect(classifyKoppen(ALMERIA.t, ALMERIA.p)).toMatch(/^B/);
    expect(classifyKoppen(MOSCOW.t, MOSCOW.p)).toBe("Dfb");
    expect(classifyKoppen(SINGAPORE.t, SINGAPORE.p)).toBe("Af");
  });

  test("southern hemisphere summer is October to March", () => {
    // Lisbon shifted by six months behaves like a southern Mediterranean site (e.g. Cape Town, Perth).
    const shift = (a) => [...a.slice(6), ...a.slice(0, 6)];
    expect(classifyKoppen(shift(LISBON.t), shift(LISBON.p), "south")).toBe("Csa");
  });

  test("summary prefills the existing intake fields", () => {
    const s = summariseClimate(LISBON.t, LISBON.p);
    expect(s.family).toBe("mediterranean");
    expect(s.rainfall_mm).toBe(712);
    expect(s.dry_season_months).toBeGreaterThanOrEqual(3);
    expect(s.climate_profile).toBe("mild Mediterranean");
    expect(summariseClimate(LONDON.t, LONDON.p).climate_profile).toBeNull();
  });

  test("every family referenced by a Köppen code exists", () => {
    for (const code of ["Csa", "BSk", "Cfb", "Cfa", "Dfb", "Af", "ET"]) expect(CLIMATE_FAMILIES[familyForKoppen(code, 0.7)]).toBeDefined();
    expect(familyForKoppen("BSh", 0.2)).toBe("semi_arid_summer_rain");
  });
});
