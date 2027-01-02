import { polylineLength, pointAt, offsetPoint, bearingOf, projectOnto } from "./geometry";
import { crossSection, edgeSuitability, totalWidth, defaultLayout, abundantEdgeLayers, edgeSides } from "./edges";
import { newRow, generateRow, regenerateRow, PRESETS, candidatesForRole, rowMeasurement, GIESTA } from "./rowBuilder";
import { emptyScenario } from "./model";
import { PLANT_MAP } from "@/data/plants";

test("geometry: straight and curved lengths, points along, offsets and bearings", () => {
  expect(polylineLength([[0, 0], [30, 40]])).toBe(50);
  expect(polylineLength([[0, 0], [10, 0], [10, 10]])).toBe(20);
  expect(pointAt([[0, 0], [10, 0], [10, 10]], 15)).toMatchObject({ x: 10, y: 5 });
  const o = offsetPoint([[0, 0], [10, 0]], 5, 2); expect(o.x).toBeCloseTo(5); expect(o.y).toBeCloseTo(-2);
  expect(bearingOf([[0, 10], [0, 0]]).axis).toBe("N–S");
  expect(bearingOf([[0, 0], [10, 0]]).axis).toBe("E–W");
  expect(projectOnto([[0, 0], [10, 0]], [4, 3]).s).toBeCloseTo(4);
});

test("cross-section: bed · edge · row · edge · bed, with editable widths and single or no edges", () => {
  const bands = crossSection(defaultLayout());
  expect(bands.map(b => b.kind)).toEqual(["bed", "edge", "row", "edge", "bed"]);
  expect(totalWidth(defaultLayout())).toBeCloseTo(3 + 1.2 + 1.5 + 1.2 + 3);
  expect(crossSection({ style: "single_edge", side: "left" }).filter(b => b.kind === "edge")).toHaveLength(1);
  expect(crossSection({ style: "none", beds: "none" }).map(b => b.kind)).toEqual(["row"]);
  expect(crossSection({ edgeWidthM: 1.4 }).find(b => b.kind === "edge").widthM).toBe(1.4);
  expect(edgeSides({ style: "mulch_path" })).toEqual(["left", "right"]);
});

test("buried wood and trenches stay conditional on the site", () => {
  expect(edgeSuitability("double_trench", {})).toEqual({ status: "check", reasons: ["unknownSite"] });
  expect(edgeSuitability("double_trench", { slope: "gentle", drainage: "stays waterlogged", soil_depth: "moderate" }).reasons).toContain("waterlogged");
  expect(edgeSuitability("double_trench", { slope: "steep", drainage: "drains quickly", soil_depth: "shallow (under 30 cm)" })).toMatchObject({ status: "not_advised", reasons: ["shallow", "steep"] });
  expect(edgeSuitability("double_trench", { slope: "gentle", drainage: "drains quickly", soil_depth: "deep (over 60 cm)" }).status).toBe("suitable");
  expect(edgeSuitability("surface_wood", {}).status).toBe("suitable");
  expect(edgeSuitability("mulch_path", {}).status).toBe("suitable");
  expect(abundantEdgeLayers()).toHaveLength(6);
});

test("the draft fruit row places plants at its planning intervals along a 20 m row", () => {
  const row = newRow("r1", [[0, 0], [20, 0]]);
  const { plants, areas, lengthM } = generateRow(row);
  expect(lengthM).toBe(20);
  const main = plants.filter(p => p.role === "main");
  expect(main.map(p => p.s)).toEqual([1, 6, 11, 16]);
  expect(main.map(p => PLANT_MAP[p.speciesKey].latin)).toEqual(["Diospyros kaki", "Cydonia oblonga", "Pyrus communis", "Prunus armeniaca"]);
  expect(plants.filter(p => p.role === "support").every(p => p.speciesKey === GIESTA.key)).toBe(true);
  expect(plants.filter(p => p.role === "biomass")).toHaveLength(20);
  const ground = areas.find(a => a.role === "ground"); expect(ground.areaM2).toBeCloseTo(20 * 1.5);
  // every main plant exists in the catalogue (presets resolve by scientific name)
  expect(PRESETS.fruit_row_draft.roles.main.species).toHaveLength(6);
});

test("curved rows follow the bend; plants stay on the line", () => {
  const row = newRow("r2", [[0, 0], [10, 0], [10, 10]]);
  const main = generateRow(row).plants.filter(p => p.role === "main");
  expect(main.map(p => [Math.round(p.x), Math.round(p.y)])).toEqual([[1, 0], [6, 0], [10, 1], [10, 6]]);
});

test("regenerating keeps locked (hand-edited) plants and never stacks a suggestion on them", () => {
  const row = newRow("r1", [[0, 0], [20, 0]]);
  let sc = regenerateRow(emptyScenario("A"), row);
  const firstMain = sc.plants.find(p => p.role === "main");
  sc = { ...sc, plants: sc.plants.map(p => (p.id === firstMain.id ? { ...p, speciesKey: "p02", locked: true, s: 1.2 } : p)) };
  const other = { id: "x", rowId: "other", role: "main", speciesKey: "p01", s: 0, locked: false };
  sc = { ...sc, plants: [...sc.plants, other] };
  const again = regenerateRow(sc, { ...row, roles: { ...row.roles, main: { ...row.roles.main, species: [PLANT_MAP.p01.id] } } });
  const mains = again.plants.filter(p => p.rowId === "r1" && p.role === "main");
  expect(mains.find(p => p.locked).speciesKey).toBe("p02");
  expect(mains.filter(p => Math.abs(p.s - 1) < 0.5)).toHaveLength(1);
  expect(again.plants.find(p => p.id === "x")).toBeDefined();
});

test("role pickers never offer a plant restricted in Portugal; measurement says if it is scaled or an estimate", () => {
  expect(candidatesForRole("pollinator", "PT-mainland").some(c => c.plant.latin === "Tropaeolum majus")).toBe(false);
  expect(candidatesForRole("main").length).toBeGreaterThan(10);
  const row = { ...newRow("r", [[0, 0], [30, 40]]), basemapId: "m1" };
  expect(rowMeasurement(row, { id: "m1", scale: { mPerPx: 0.1 } })).toMatchObject({ lengthM: 50, source: "scaled" });
  expect(rowMeasurement(row, { id: "m1" }).source).toBe("estimate");
});
