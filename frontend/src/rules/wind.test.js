import { windShelter, inUsefulShelter, WIND_SOURCES } from "./wind";

test("shelter bands scale with height and are marked as estimates", () => {
  const w = windShelter({ heightM: 6 });
  expect(w.bands.find(b => b.band === "strongest")).toMatchObject({ fromM: 12, toM: 30 });
  expect(w.bands.find(b => b.band === "useful").toM).toBe(60);
  expect(w.bands.find(b => b.band === "measurable").toM).toBe(180);
  expect(w.estimate).toBe(true);
  expect(windShelter({ heightM: 0 })).toBeNull();
});

test("density outside 20–60% is flagged", () => {
  expect(windShelter({ heightM: 5, densityPct: 10 }).densityNote).toBe("too_open");
  expect(windShelter({ heightM: 5, densityPct: 80 }).densityNote).toBe("very_dense");
  expect(windShelter({ heightM: 5, densityPct: 50 }).densityNote).toBeNull();
});

test("useful shelter reaches 10H", () => {
  expect(inUsefulShelter(40, 5)).toBe(true);
  expect(inUsefulShelter(60, 5)).toBe(false);
  for (const s of WIND_SOURCES) expect(s.url).toMatch(/^https:\/\//);
});
