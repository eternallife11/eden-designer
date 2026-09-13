import { PLANTS, PLANT_MAP } from "./plants";
import { computePalette } from "../rules/palette";

function allPaletteIds(result){return result.groups.flatMap(g=>g.items.map(x=>x.plant.id));}

describe("Mediterranean Abundance plant catalog",()=>{
  test("catalog has unique ids and a substantial curated set",()=>{
    const ids=PLANTS.map(p=>p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(PLANTS.length).toBeGreaterThanOrEqual(125);
  });
  test("every catalog plant carries basic ecological and climate metadata",()=>{
    for(const p of PLANTS){
      expect(p.common).toBeTruthy(); expect(p.latin).toBeTruthy(); expect(p.stratum).toBeTruthy();
      expect(p.lifecycle).toBeTruthy(); expect(Array.isArray(p.functions)).toBe(true);
      expect(p.category).toBeTruthy(); expect(Array.isArray(p.collections)).toBe(true);
      expect(Array.isArray(p.climateBands)).toBe(true); expect(p.climateBands.length).toBeGreaterThan(0);
      expect(Number.isFinite(Number(p.minTempC))).toBe(true);
    }
  });
  test("requested permaculture plants are present and tagged",()=>{
    expect(PLANT_MAP.a01.common).toMatch(/Elder/); expect(PLANT_MAP.a01.collections).toContain("BENJI_PICK");
    expect(PLANT_MAP.a40.common).toBe("Comfrey"); expect(PLANT_MAP.a40.collections).toContain("SOIL_HEALTH");
    expect(PLANT_MAP.a62.common).toBe("Cranberry hibiscus"); expect(PLANT_MAP.a62.collections).toContain("WARM_MED");
  });
  test("biomass engine includes core cool and warm season workhorses",()=>{
    expect(PLANT_MAP.a103.common).toBe("Cowpea"); expect(PLANT_MAP.a103.collections).toContain("SYNTROPIC");
    expect(PLANT_MAP.a104.common).toBe("Sorghum-sudangrass"); expect(PLANT_MAP.a104.functions).toContain("BIOMASS");
    expect(PLANT_MAP.a105.common).toBe("Oats");
    expect(PLANT_MAP.a106.common).toBe("Triticale");
    expect(PLANT_MAP.a110.common).toBe("Burr medic");
  });
  test("hard-frost project hides climate-blocked warm perennials from simple recommendations",()=>{
    const state={quick:{location:"Central Portugal",goals:["food"]},intake:{climate:{min_winter_temp_c:-8,frost_pattern:"regular hard frost"},soil:{texture:"loam",drainage:"good"},capacity:{irrigation_appetite:"low — dry-tolerant preferred"}}};
    const ids=allPaletteIds(computePalette(state,{explore:false}));
    expect(ids).not.toContain("a19"); // mango
    expect(ids).not.toContain("a65"); // moringa
    expect(ids).toContain("a01"); // elder
    expect(ids).toContain("a40"); // comfrey
  });
  test("warm protected project can explore warm specialty plants",()=>{
    const state={quick:{location:"South Portugal",goals:["food"]},intake:{climate:{min_winter_temp_c:6,frost_pattern:"frost-free / protected"},soil:{texture:"loam",drainage:"good"},capacity:{irrigation_appetite:"medium"}}};
    const ids=allPaletteIds(computePalette(state,{explore:true,collection:"WARM_MED"}));
    expect(ids).toContain("a19"); expect(ids).toContain("a62");
  });
  test("collection filtering stays deterministic",()=>{
    const state={quick:{location:"Portugal",goals:["food"]},intake:{}};
    const result=computePalette(state,{explore:true,collection:"BENJI_PICK"});
    for(const id of allPaletteIds(result))expect(PLANT_MAP[id].collections).toContain("BENJI_PICK");
  });
});
