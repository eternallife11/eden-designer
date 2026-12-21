import { PLANTS } from "@/data/plants";
import { newRow, generateRow, regenerateRow, PRESETS, FREIXO, roleApplies } from "./rowBuilder";
import { crossSection, marketBeds, footprint, defaultLayout } from "./edges";
import { cropPlan, marketAreas, familyOf, seasonOf } from "./marketGarden";
import { seedNeeds, biomassBalance, seedRateFor, SEED_RATES } from "./biomass";
import { locateOn, offsetPoint } from "./geometry";
import { emptyScenario } from "./model";

const id = (latin) => PLANTS.find(p => p.latin === latin).id;
const line = (L) => [[0, 0], [L, 0]];

describe("presets resolve to real catalogue plants", () => {
  test.each(["silvopasture", "market_alley"])("%s: every species exists", (k) => {
    for (const [role, cfg] of Object.entries(PRESETS[k].roles)) {
      expect(cfg.species.length).toBeGreaterThan(0);
      for (const s of cfg.species) expect(s.startsWith("custom:") || PLANTS.some(p => p.id === s)).toBe(true);
      expect(role).toBeTruthy();
    }
  });
  test("silvopasture carries the native ash as a named plant", () => {
    expect(PRESETS.silvopasture.roles.main.species).toContain(FREIXO.key);
    expect(PRESETS.silvopasture.customSpecies).toContainEqual(FREIXO);
  });
  test("every seed rate names a catalogue species", () => {
    for (const latin of Object.keys(SEED_RATES)) expect(PLANTS.some(p => p.latin === latin)).toBe(true);
  });
});

describe("alleys", () => {
  test("market strip of 6 m holds 5 beds of 0.75 m with 0.45 m paths", () => {
    expect(marketBeds({ ...defaultLayout(), bedWidthM: 6 })).toBe(5);
    expect(marketBeds({ ...defaultLayout(), bedWidthM: 0.75 })).toBe(1);
    expect(marketBeds({ ...defaultLayout(), bedWidthM: 0.5 })).toBe(0);
  });
  test("cross-section bands carry the alley use", () => {
    const b = crossSection({ ...defaultLayout(), alley: "pasture", style: "none", rowWidthM: 3, bedWidthM: 12 });
    expect(b.filter(x => x.kind === "bed").map(x => x.use)).toEqual(["pasture", "pasture"]);
    expect(footprint({ ...defaultLayout(), alley: "pasture", style: "none", rowWidthM: 3, bedWidthM: 12 })).toEqual([-13.5, 13.5]);
  });
  test("pasture role only applies to pasture alleys, crops never do", () => {
    expect(roleApplies("pasture", { alley: "pasture" })).toBe(true);
    expect(roleApplies("pasture", { alley: "beds" })).toBe(false);
    expect(roleApplies("understory", { alley: "pasture" })).toBe(false);
    expect(roleApplies("understory", { alley: "market" })).toBe(true);
  });
});

describe("silvopasture row", () => {
  const row = newRow("sp", line(100), { presetId: "silvopasture" });
  const g = generateRow(row);
  test("trees every 8 m and fodder shrubs between them", () => {
    const trees = g.plants.filter(p => p.role === "main"), shrubs = g.plants.filter(p => p.role === "support");
    expect(trees.map(p => p.s).slice(0, 3)).toEqual([2, 10, 18]);
    expect(shrubs[0].s).toBe(6);
    expect(trees.length).toBe(13);
  });
  test("pasture area is both alleys over the full length", () => {
    const pasture = g.areas.find(a => a.role === "pasture");
    expect(pasture.areaM2).toBe(2400);
    expect(g.areas.some(a => a.role === "understory")).toBe(false);
  });
  test("seed for the pasture mix is shared across the species", () => {
    const sc = regenerateRow({ ...emptyScenario("A"), rows: [row] }, row);
    const seeds = seedNeeds(sc);
    const sub = seeds.find(s => s.key === id("Trifolium subterraneum"));
    expect(sub.areaM2).toBe(600);                // 2400 m² / 4 species
    expect(sub.kg).toEqual([0.6, 1.8]);          // 0.06 ha × 10–30 kg/ha
    const bal = biomassBalance(sc);
    expect(bal.pasture.fenceM).toBe(200);        // both sides of a 100 m strip
    expect(bal.pasture.guards).toBe(g.plants.filter(p => ["main", "support"].includes(p.role)).length);
    expect(bal.pasture.areaHa).toBe(0.24);
  });
});

describe("market alley", () => {
  const row = newRow("mk", line(30), { presetId: "market_alley" });
  test("bed plan: 10 beds of 22.5 m², a cool and a warm crop each", () => {
    const plan = cropPlan(row);
    expect(plan.perSide).toBe(5); expect(plan.totalBeds).toBe(10);
    expect(plan.bedAreaM2).toBe(22.5); expect(plan.bedsAreaM2).toBe(225);
    for (const b of plan.beds) for (const y of b.years) { expect(seasonOf(y.cool)).not.toBe("warm"); expect(seasonOf(y.warm)).not.toBe("cool"); }
  });
  test("crops move one bed along each year", () => {
    const plan = cropPlan(row);
    expect(plan.beds[1].years[0].warm).toBe(plan.beds[0].years[1].warm);
  });
  test("year-1 areas add up to two seasons of every bed", () => {
    const areas = marketAreas(row);
    expect(areas.reduce((s, a) => s + a.areaM2, 0)).toBeCloseTo(450, 5);
    expect(areas.every(a => a.role === "understory" && a.species.length === 1)).toBe(true);
  });
  test("families are interleaved: the preset has no repeat on any bed", () => {
    expect(cropPlan(row).warnings).toEqual([]);
    const plan = cropPlan(row);
    for (const b of plan.beds) for (const y of b.years) expect(y.cool).not.toBe(y.warm);
  });
  test("a repeated family on the same bed is reported", () => {
    const r = { ...row, roles: { understory: { species: [id("Solanum lycopersicum"), id("Capsicum annuum")] } } };
    const plan = cropPlan(r);
    expect(familyOf(id("Capsicum annuum"))).toBe("solanaceae");
    expect(plan.warnings.length).toBeGreaterThan(0);
  });
  test("compost and path woodchip scale with the beds", () => {
    const sc = regenerateRow({ ...emptyScenario("A"), rows: [row] }, row);
    const bal = biomassBalance(sc);
    expect(bal.needs.compostM3PerYear).toEqual([4.5, 11.3]);
    expect(bal.areas.marketBedsM2).toBe(225);
    expect(seedNeeds(sc).some(s => s.roles.includes("understory"))).toBe(false);
  });
});

describe("free move across the row", () => {
  test("locateOn inverts offsetPoint", () => {
    const pts = [[0, 0], [10, 0], [20, 10]];
    for (const [s, off] of [[3, 2], [12, -4], [18, 1.5]]) {
      const q = offsetPoint(pts, s, off); const back = locateOn(pts, [q.x, q.y]);
      expect(back.s).toBeCloseTo(s, 5); expect(back.offset).toBeCloseTo(off, 5);
    }
  });
});

test("rates come from the species' latin name", () => {
  expect(seedRateFor(id("Vicia villosa"))).toEqual([20, 45]);
  expect(seedRateFor(id("Olea europaea"))).toBeNull();
});

describe("mulch path and biomass strip", () => {
  const row = newRow("fs", line(50), { presetId: "fruit_row_strip" });
  test("order from the centre: row · edge · path · strip · bed", () => {
    const left = crossSection(row.layout).filter(b => b.from >= 0 || b.to > 0).filter(b => b.kind !== "row").sort((a, b) => a.from - b.from).map(b => b.kind);
    expect(left).toEqual(["edge", "path", "strip", "bed"]);
    const strip = crossSection(row.layout).find(b => b.kind === "strip" && b.side === "left");
    expect(strip.from).toBeCloseTo(0.75 + 1.2 + 0.6, 5); expect(strip.widthM).toBe(0.8);
  });
  test("winter and summer mixes each cover both strips in their season", () => {
    const { areas } = generateRow(row);
    const strips = areas.filter(a => a.role === "strip");
    expect(strips.map(a => a.season).sort()).toEqual(["cool", "warm"]);
    for (const a of strips) expect(a.areaM2).toBe(80);   // 50 m × 0.8 m × 2 sides
    const summer = strips.find(a => a.season === "warm").species;
    expect(summer).toEqual(expect.arrayContaining([id("Vigna unguiculata"), id("Lablab purpureus")]));
    expect(strips.find(a => a.season === "cool").species).toEqual(expect.arrayContaining([id("Vicia faba"), id("Lupinus albus")]));
  });
  test("strip seed, path woodchip and biomass are counted", () => {
    const sc = regenerateRow({ ...emptyScenario("A"), rows: [row] }, row);
    const fava = seedNeeds(sc).find(s => s.key === id("Vicia faba"));
    expect(fava.areaM2).toBe(20);                         // 80 m² shared by 4 winter species
    expect(fava.kg).toEqual([0.2, 0.5]);
    const bal = biomassBalance(sc);
    expect(bal.strip).toEqual({ winterM2: 80, summerM2: 80 });
    expect(bal.needs.mulchPathM3).toBe(6);                // 50 m × 0.6 m × 2 sides × 0.1 m
  });
  test("no strip role without a strip width; existing rows are unchanged", () => {
    expect(roleApplies("strip", defaultLayout())).toBe(false);
    expect(crossSection(defaultLayout()).some(b => ["path", "strip"].includes(b.kind))).toBe(false);
  });
});
