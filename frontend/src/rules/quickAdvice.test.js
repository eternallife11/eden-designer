import { buildQuickAdvice, plantingWindow, soilCareAdvice } from "./quickAdvice";
import { PLANTS } from "@/data/plantCatalog";

describe("quick advice",()=>{
  test("keeps climate unknown when user did not provide a winter minimum",()=>{
    const result=buildQuickAdvice({quick:{goals:["food","soil"]},intake:{}},{month:10,existingTrees:3});
    expect(result.climateBand).toMatch(/not yet resolved/i);
    expect(result.photoNote).toMatch(/Add a field photo/i);
  });

  test("does not recommend tender plants as plant-now for a hard-frost site",()=>{
    const state={quick:{goals:["food"]},intake:{climate:{min_winter_temp_c:-8}}};
    const result=buildQuickAdvice(state,{month:10});
    expect(result.now.every(x=>!Number.isFinite(Number(x.plant.minTempC)) || Number(x.plant.minTempC)<=-8)).toBe(true);
  });

  test("confirmed compaction opens targeted loosening but does not prescribe blanket ripping",()=>{
    const advice=soilCareAdvice({intake:{soil:{compaction:"confirmed in the field"}}});
    expect(advice[0].title).toMatch(/Confirmed restrictive layer/);
    expect(advice[0].text).toMatch(/targeted/i);
    expect(advice[0].text).toMatch(/Do not rip automatically/i);
  });

  test("manure and mineral advice preserve source/test boundaries",()=>{
    const advice=soilCareAdvice({intake:{soil:{}}});
    expect(advice.find(x=>x.id==="manure").text).toMatch(/well-aged|composted/i);
    expect(advice.find(x=>x.id==="minerals").text).toMatch(/soil test|diagnosis/i);
  });

  test("warm-season plants are not presented as plant-now in midwinter",()=>{
    const warm=PLANTS.find(p=>/warm|summer|tender/i.test(String(p.seasonality||"")) || /after frost|warm soil/i.test(String(p.establishment||"")));
    if (warm) expect(plantingWindow(warm,1)).not.toBe("plant-now");
  });
});
