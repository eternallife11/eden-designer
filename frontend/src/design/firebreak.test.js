// The abundant firebreak demo must pass the fire rules it teaches (Despacho 675/2026 art. 14.º, as coded in #28).
import { applyTemplate } from "./scenarios";
import { emptyDesign } from "./model";
import { plantAt } from "./growth";
import { STAGES } from "./growth";
import { PLANT_MAP } from "@/data/plants";
import { FREIXO } from "./rowBuilder";
import { checkFireZone, checkFireBuffer, flammabilityOf } from "@/rules/fire";

const latinOf = (key) => PLANT_MAP[key]?.latin || (key === FREIXO.key ? "Fraxinus angustifolia" : "");
const sc = applyTemplate(emptyDesign(), "A", "firebreak").scenarios.A;
const house = sc.elements.find(e => e.type === "building");
const poly = [[house.x, house.y], [house.x + house.w, house.y], [house.x + house.w, house.y + house.h], [house.x, house.y + house.h]];
const mature = STAGES.length - 1;
const trees = sc.plants.filter(p => p.role === "main").map(p => ({ id: p.id, x: p.x, y: p.y, latin: latinOf(p.speciesKey), crownM: 2 * plantAt(p, mature).r }));

test("the layout has the house, the three legal zones, water and tracks", () => {
  expect(sc.elements.filter(e => e.type === "zone").map(z => z.number).sort()).toEqual([1, 2, 3]);
  expect(house).toBeTruthy();
  expect(sc.elements.some(e => e.type === "water_tank")).toBe(true);
  expect(sc.elements.some(e => e.type === "infiltration_pond")).toBe(true);
  expect(sc.elements.filter(e => e.type === "machinery_route").length).toBe(2);
  expect(sc.rows.length).toBe(5);
  expect(trees.length).toBeGreaterThan(20);
});

test("every tree is a known, rated species and no fire-zone rule is broken at maturity", () => {
  for (const t of trees) expect(t.latin).toBeTruthy();
  const { warnings } = checkFireZone({ buildings: [poly], plants: trees });
  expect(warnings.filter(w => w.type !== "high_flammability")).toEqual([]);
  expect(warnings.filter(w => w.type === "high_flammability")).toEqual([]);
});

test("toward the eucalyptus edge: nothing in the open strip; only low-flammability trees in the green strip", () => {
  const edge = [[100, 0], [100, 60]];
  const { warnings } = checkFireBuffer({ edge, plants: trees });
  expect(warnings).toEqual([]);
  const green = trees.filter(t => t.x > 78 && t.x < 88);
  expect(green.length).toBeGreaterThan(0);
  for (const t of green) expect(flammabilityOf(t.latin).level).toBe("low");
});
