import { sunArc, sectorConfig, sectorWedges, wedgePath, downwindSide, windbreakShelters, compassName, DEFAULT_LAT } from "./sectors";

test("sun at 40° N: summer rises NE and sets NW, winter rises SE and sets SW", () => {
  const s = sunArc(40, "summer"), w = sunArc(40, "winter");
  expect(s.riseDeg).toBeCloseTo(58.6, 0);
  expect(s.setDeg).toBeCloseTo(301.4, 0);
  expect(w.riseDeg).toBeCloseTo(121.4, 0);
  expect(s.noonAltDeg).toBeCloseTo(73.4, 1);
  expect(w.noonAltDeg).toBeCloseTo(26.6, 1);
  expect(sunArc(80, "summer")).toBeNull();
});

test("config: latitude from entry, then place, then an assumed default; winds are never assumed", () => {
  expect(sectorConfig({}, undefined)).toMatchObject({ lat: DEFAULT_LAT, latSource: "assumed" });
  expect(sectorConfig({}, 39.6)).toMatchObject({ lat: 39.6, latSource: "place" });
  expect(sectorConfig({ sectors: { lat: 41 } }, 39.6)).toMatchObject({ lat: 41, latSource: "entered" });
  const cfg = sectorConfig({}, 40);
  expect(cfg.items.wind_summer.fromDeg).toBeNull();
  expect(sectorWedges(cfg).map(w => w.kind)).toEqual(["sun_summer", "sun_winter"]);
});

test("a wind wedge is centred on the direction it comes from", () => {
  const cfg = sectorConfig({ sectors: { items: { wind_summer: { on: true, fromDeg: 330, spreadDeg: 40 } } } }, 40);
  const w = sectorWedges(cfg).find(x => x.kind === "wind_summer");
  expect(w).toMatchObject({ fromDeg: 310, toDeg: 350, centreDeg: 330 });
  expect(wedgePath([0, 0], 10, 310, 350)).toMatch(/^M0,0 L/);
});

test("downwind side of a windbreak", () => {
  const eastWest = [[0, 10], [50, 10]]; // walking east, left is north
  expect(downwindSide(eastWest, 0)).toBe(-1);   // north wind blows south: right side
  expect(downwindSide(eastWest, 180)).toBe(1);  // south wind blows north: left side
  expect(downwindSide(eastWest, 90)).toBeNull(); // wind along the line
});

test("windbreak shelter bands scale with height on the downwind side", () => {
  const cfg = sectorConfig({ sectors: { items: { wind_summer: { on: true, fromDeg: 0 } } } }, 40);
  const [s] = windbreakShelters([{ id: "w", type: "windbreak", points: [[0, 10], [50, 10]], heightM: 6, densityPct: 50 }], cfg);
  expect(s.side).toBe(-1);
  expect(s.bands.find(b => b.band === "useful").toM).toBe(-60);
  expect(s.bands.find(b => b.band === "strongest")).toMatchObject({ fromM: -12, toM: -30 });
  expect(windbreakShelters([{ id: "w", type: "windbreak", points: [[0, 0], [1, 0]] }], sectorConfig({}, 40))).toEqual([]);
});

test("compass names", () => {
  expect(compassName(330)).toBe("NNW");
  expect(compassName(-30)).toBe("NNW");
  expect(compassName(180)).toBe("S");
});
