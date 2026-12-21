import { copyScenario, applyTemplate, scenarioMetrics, TEMPLATES, renameScenario } from "./scenarios";
import { emptyDesign } from "./model";
import { assignCodes } from "./codes";

test("the three demo directions build complete, different scenarios", () => {
  let d = emptyDesign();
  for (const [sid, tpl] of [["A", "hybrid"], ["B", "syntropic"], ["C", "guilds"]]) d = applyTemplate(d, sid, tpl);
  d = assignCodes(d);
  const [a, b, c] = ["A", "B", "C"].map(s => scenarioMetrics(d, d.scenarios[s]));
  expect(a).toMatchObject({ rows: 3, raisedBeds: 4, zones: 2 });
  expect(a.marketRowsM2).toBe(360);
  expect(b).toMatchObject({ rows: 4, raisedBeds: 2 });
  expect(b.areaPlantingM2).toBeGreaterThan(a.areaPlantingM2);
  expect(c).toMatchObject({ islands: 8, raisedBeds: 2 });
  for (const m of [a, b, c]) { expect(m.careHours[0]).toBeLessThan(m.careHours[1]); expect(m.plants).toBeGreaterThan(0); }
  expect(Object.keys(TEMPLATES)).toEqual(["hybrid", "syntropic", "guilds", "firebreak"]);
});

test("scenarios are independent: editing a copy never changes the original", () => {
  let d = applyTemplate(emptyDesign(), "A", "hybrid");
  const before = JSON.parse(JSON.stringify(d.scenarios.A));
  d = copyScenario(d, "A", "B", "Variation");
  d.scenarios.B.plants[0].speciesKey = "p02";
  d.scenarios.B.rows[0].layout.edgeWidthM = 1.4;
  d.scenarios.B.elements.push({ id: "x" });
  d = renameScenario(d, "B", "Variation 2");
  expect(d.scenarios.A).toEqual(before);
  expect(d.scenarios.B.name).toBe("Variation 2");
  expect(d.scenarios.B.id).toBe("B");
});

test("costs count only priced plants and say how many species have no price", () => {
  let d = assignCodes(applyTemplate(emptyDesign(), "A", "hybrid"));
  const anyKey = d.scenarios.A.plants.find(p => p.role === "main").speciesKey;
  d = { ...d, species: { ...d.species, [anyKey]: { ...d.species[anyKey], unitCost: 10 } } };
  const m = scenarioMetrics(d, d.scenarios.A);
  const n = d.scenarios.A.plants.filter(p => p.speciesKey === anyKey).length;
  expect(m.cost).toBe(n * 10);
  expect(m.unpricedSpecies).toBe(m.species - 1);
});

test("the plant list CSV has one line per species with codes, quantities and areas", () => {
  const { plantingSchedule, scheduleCsv } = require("./schedule");
  const d = assignCodes(applyTemplate(emptyDesign(), "A", "hybrid"));
  const csv = scheduleCsv(plantingSchedule(d, d.scenarios.A));
  const rows = csv.split("\n");
  expect(rows[0]).toBe('"code","plant","scientific_name","origin","wanted","placed","still_to_place","spacing_m","where","planting_season","area_m2","price_each","cost"');
  expect(rows.some(r => r.startsWith('"F01"'))).toBe(true);
  expect(rows.some(r => /"G0\d".*"\d+(\.\d)?",/.test(r))).toBe(true);
});
