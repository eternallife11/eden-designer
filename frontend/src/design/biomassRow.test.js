// The 10 m biomass example row (Benjy, 2 January 2027).
import { PLANT_MAP } from "@/data/plants";
import { newRow, generateRow, regenerateRow, roleMarks, PRESETS, ROLE_FIT, EXAMPLE_ROW_M } from "./rowBuilder";
import { crossSection } from "./edges";
import { emptyScenario } from "./model";
import { biomassBalance } from "./biomass";

describe.each(["biomass_row_dry", "biomass_row_moist"])("%s", (presetId) => {
  const row = newRow("b", [[0, 0], [EXAMPLE_ROW_M, 0]], { presetId });
  const { plants, areas } = generateRow(row);
  const at = (role) => plants.filter(p => p.role === role).map(p => p.s);
  test("10 m holds 1 fruit tree, 10 support trees and 8 shrubs", () => {
    expect(at("main")).toEqual([5]);
    expect(at("support")).toEqual([0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5]);
    expect(at("companion")).toEqual([1, 2, 3, 4, 6, 7, 8, 9]);
  });
  test("green manure is 3 m on each side: 60 m², three times the 20 m² row with its edges", () => {
    const strips = crossSection(row.layout).filter(b => b.kind === "strip");
    expect(strips.map(b => b.widthM)).toEqual([3, 3]);
    const own = crossSection(row.layout).filter(b => b.kind !== "strip").reduce((s, b) => s + b.widthM, 0) * EXAMPLE_ROW_M;
    expect(own).toBe(20);
    expect(areas).toHaveLength(1); expect(areas[0]).toMatchObject({ role: "strip", season: "cool", areaM2: 60 });
    expect(areas[0].species).toHaveLength(4);
    expect(biomassBalance(regenerateRow({ ...emptyScenario("A"), rows: [row] }, row)).strip).toEqual({ winterM2: 60, summerM2: 0 });
  });
  test("every plant is known: in the catalogue and right for its role, or a named plant the preset brings", () => {
    const named = PRESETS[presetId].customSpecies.map(c => c.key);
    for (const [role, cfg] of Object.entries(PRESETS[presetId].roles)) {
      expect(cfg.species.length).toBeGreaterThan(0);
      for (const k of cfg.species) expect([k, named.includes(k) || !!PLANT_MAP[k]]).toEqual([k, true]);
      if (["main", "support", "strip"].includes(role)) for (const k of cfg.species.filter(x => PLANT_MAP[x])) expect([k, ROLE_FIT[role](PLANT_MAP[k])]).toEqual([k, true]);
    }
  });
});

test("a longer row repeats the pattern and keeps every fruit-tree place free of shrubs", () => {
  const row = newRow("b", [[0, 0], [20, 0]], { presetId: "biomass_row_dry" });
  expect(roleMarks(row, "main", 20).map(m => m.s)).toEqual([5, 10, 15]);
  expect(roleMarks(row, "companion", 20).map(m => m.s)).toEqual([1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19]);
});
