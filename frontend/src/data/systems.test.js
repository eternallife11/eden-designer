import { SYSTEMS, SYSTEM_MAP, FOOD_FOREST_SYSTEMS, instantiateSystem } from "./systems";
import { PLANT_MAP } from "./plants";

describe("regenerative template integrity", () => {
  test("system ids are unique and map cleanly", () => {
    const ids = SYSTEMS.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(SYSTEM_MAP)).toHaveLength(SYSTEMS.length);
  });

  test("food forest family contains the intended original starter set", () => {
    const ids = FOOD_FOREST_SYSTEMS.map(s => s.id);
    expect(ids).toEqual(expect.arrayContaining([
      "med_food_forest",
      "one_tree_guild",
      "pilot_food_forest",
      "dryland_food_forest_island",
      "edible_windbreak_edge",
    ]));
    expect(FOOD_FOREST_SYSTEMS.length).toBeGreaterThanOrEqual(5);
  });

  test("syntropic family includes the 10 m, 30 m and 50 m learning progression", () => {
    const ids = SYSTEMS.filter(s => s.family === "syntropic").map(s => s.id);
    expect(ids).toEqual(expect.arrayContaining([
      "syntropic_10",
      "syntropic_30",
      "syntropic_50",
    ]));
    expect(SYSTEM_MAP.syntropic_10.stage).toBe("Grow");
    expect(SYSTEM_MAP.syntropic_30.stage).toBe("Pro");
    expect(SYSTEM_MAP.syntropic_50.stage).toBe("Pro");
  });

  test("every template has truth, evidence and site checks", () => {
    for (const s of SYSTEMS) {
      expect(s.title).toBeTruthy();
      expect(s.truthLabel).toBeTruthy();
      expect(s.evidence).toBeTruthy();
      expect(Array.isArray(s.checks)).toBe(true);
      expect(s.checks.length).toBeGreaterThan(0);
      expect(Array.isArray(s.howToBuild)).toBe(true);
      expect(s.howToBuild.length).toBeGreaterThan(0);
    }
  });

  test("all plant references resolve to curated plant records", () => {
    for (const s of SYSTEMS) {
      for (const item of s.spec?.plants || []) {
        expect(PLANT_MAP[item.plantId]).toBeTruthy();
      }
    }
  });

  test("instantiation produces editable features rather than mutating source specs", () => {
    for (const s of SYSTEMS) {
      const before = JSON.stringify(s.spec);
      const features = instantiateSystem(s.id, 400, 250);
      expect(features.length).toBeGreaterThan(0);
      expect(features.every(f => f.id && f.type)).toBe(true);
      expect(JSON.stringify(s.spec)).toBe(before);
    }
  });
});
