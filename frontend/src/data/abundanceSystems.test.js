import { PLANT_MAP } from "./plants";
import { ABUNDANCE_SYSTEMS, ABUNDANCE_SYSTEM_MAP, instantiateAbundanceSystem } from "./abundanceSystems";

describe("Abundance design pathways",()=>{
  test("ids are unique and map cleanly",()=>{
    const ids=ABUNDANCE_SYSTEMS.map(s=>s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(ABUNDANCE_SYSTEM_MAP)).toHaveLength(ids.length);
  });
  test("every pattern is explicit about truth and checks",()=>{
    for(const s of ABUNDANCE_SYSTEMS){
      expect(s.title).toBeTruthy(); expect(s.truthLabel).toBeTruthy(); expect(s.evidence).toBeTruthy();
      expect(s.checks?.length).toBeGreaterThan(0); expect(s.howToBuild?.length).toBeGreaterThan(0);
    }
  });
  test("all plant references resolve",()=>{
    for(const s of ABUNDANCE_SYSTEMS)for(const item of s.spec?.plants||[])expect(PLANT_MAP[item.plantId]).toBeTruthy();
  });
  test("instantiation stays editable and contains no earthworks",()=>{
    for(const s of ABUNDANCE_SYSTEMS){
      const features=instantiateAbundanceSystem(s.id,400,250);
      expect(features.length).toBeGreaterThan(0);
      expect(features.every(f=>f.id&&f.type)).toBe(true);
      expect(features.some(f=>["pond","swale","keyline"].includes(f.type))).toBe(false);
    }
  });
  test("five-row starter is visibly five conceptual role bands",()=>{
    const s=ABUNDANCE_SYSTEM_MAP.five_row_food_forest;
    expect(s.spec.zones).toHaveLength(5);
    expect(s.truthLabel.toLowerCase()).toContain("not five straight lines");
  });
});
