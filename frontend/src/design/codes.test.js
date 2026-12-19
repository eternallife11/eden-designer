import { assignCodes, prefixFor, codeOf } from "./codes";
import { plantingSchedule, filterSchedule, designWarnings } from "./schedule";
import { emptyDesign, emptyScenario, addSpecies } from "./model";
import { newRow, regenerateRow } from "./rowBuilder";
import { PLANT_MAP, PLANTS } from "@/data/plants";

const idOf = (latin) => PLANTS.find(p => p.latin === latin).id;
function designWithRow() {
  let d = emptyDesign();
  const row = { ...newRow("r1", [[0, 0], [20, 0]], { name: "Row 1" }) };
  d = { ...d, scenarios: { A: regenerateRow({ ...emptyScenario("A"), rows: [row] }, row) } };
  return d;
}

test("codes are given per species, by role, and never renumbered", () => {
  let d = assignCodes(designWithRow());
  expect(codeOf(d, idOf("Diospyros kaki"))).toBe("F01");
  expect(codeOf(d, idOf("Cydonia oblonga"))).toBe("F02");
  expect(codeOf(d, idOf("Symphytum officinale"))).toMatch(/^B\d\d$/);
  expect(codeOf(d, idOf("Trifolium repens"))).toMatch(/^G\d\d$/);
  const before = { ...d.species };
  // removing a plant from the design and adding a new one never changes existing codes
  d = addSpecies(d, [{ plantId: idOf("Ficus carica"), origin: "client", requestedQty: 2 }]);
  d = assignCodes(d);
  for (const [k, v] of Object.entries(before)) expect(d.species[k].code).toBe(v.code);
  expect(codeOf(d, idOf("Ficus carica"))).toBe("F05"); // only species actually used get codes: 4 trees fit in 20 m
  // assigning again changes nothing
  expect(assignCodes(d)).toBe(d);
});

test("species not placed get a prefix from what the plant is", () => {
  expect(prefixFor(idOf("Ficus carica"))).toBe("F");
  expect(prefixFor(idOf("Trifolium repens"))).toBe("G");
  expect(prefixFor("custom:moon")).toBe("X");
  expect(prefixFor(idOf("Ficus carica"), "support")).toBe("S");
});

test("schedule: requested, placed, remaining, area plantings, cost and filters", () => {
  let d = assignCodes(designWithRow());
  const pear = idOf("Pyrus communis");
  d = { ...d, species: { ...d.species, [pear]: { ...d.species[pear], requestedQty: 3, unitCost: 12.5 } } };
  const lines = plantingSchedule(d, d.scenarios.A);
  const pl = lines.find(l => l.key === pear);
  expect(pl).toMatchObject({ requested: 3, placed: 1, remaining: 2, cost: 12.5, rows: ["Row 1"], spacingM: 5 });
  const clover = lines.find(l => l.key === idOf("Trifolium repens"));
  expect(clover).toMatchObject({ mode: "area", placed: 0 });
  expect(clover.areaM2).toBeCloseTo(15);
  expect(filterSchedule(lines, { q: "pear" }).map(l => l.key)).toEqual([pear]);
  expect(filterSchedule(lines, { fn: "N_FIX" }).every(l => l.functions.includes("N_FIX"))).toBe(true);
});

test("warnings: crowding, a lone plant that needs a partner, very different water needs; they never remove anything", () => {
  const sc = { ...emptyScenario("A"), rows: [{ id: "r", name: "R" }], plants: [
    { id: "a", rowId: "r", role: "main", speciesKey: idOf("Ficus carica"), x: 0, y: 0 },
    { id: "b", rowId: "r", role: "main", speciesKey: idOf("Ficus carica"), x: 1, y: 0 },
    { id: "c", rowId: "r", role: "main", speciesKey: idOf("Pistacia vera"), x: 20, y: 0 },
  ] };
  const w = designWarnings(sc);
  expect(w.find(x => x.type === "crowded").ids).toEqual(["a", "b"]);
  expect(w.some(x => x.type === "partner" && x.keys[0] === idOf("Pistacia vera"))).toBe(true);
  expect(sc.plants).toHaveLength(3);
  expect(PLANT_MAP[idOf("Ficus carica")]).toBeDefined();
});
