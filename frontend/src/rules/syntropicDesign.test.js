import { PLANT_MAP } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { calculateSyntropicDesign, orientationAdvice, plantingWindowFor } from "./syntropicDesign";

describe("measured syntropic food forest design",()=>{
  test("requires measured length for useful quantities",()=>{
    const r=calculateSyntropicDesign({lengthM:0,widthM:10,rowSpacingM:4},{intake:{}});
    expect(r.warnings.join(" ")).toMatch(/Measure the actual/);
    expect(r.items.filter(x=>x.quantityMode==="count").every(x=>x.total===0)).toBe(true);
  });

  test("calculates row count and centered species quantities from spacing",()=>{
    const r=calculateSyntropicDesign({lengthM:24,widthM:8,rowSpacingM:4,templateId:"syntropic_10",includeSupport:false},{intake:{climate:{climate_profile:"cool Mediterranean"}}});
    expect(r.rowCount).toBe(3);
    const olive=r.items.find(x=>x.plantId==="p01");
    expect(olive.spacingM).toBe(6);
    expect(olive.perRow).toBe(4);
    expect(olive.total).toBe(12);
    expect(r.warnings.join(" ")).toMatch(/End setbacks/);
  });

  test("Plant Palette choices carry into the measured design without duplicates",()=>{
    const state={plantPaletteSelections:["p16","p01"],intake:{climate:{climate_profile:"cool Mediterranean"}}};
    const r=calculateSyntropicDesign({lengthM:20,widthM:0,templateId:"syntropic_10",includeSupport:false},state);
    expect(r.items.some(x=>x.plantId==="p16")).toBe(true);
    expect(r.items.filter(x=>x.plantId==="p01")).toHaveLength(1);
    expect(r.chosenPlantIds).toEqual(expect.arrayContaining(["p16","p01"]));
  });

  test("alternating rows distribute strata without pretending every line is identical",()=>{
    const r=calculateSyntropicDesign({lengthM:30,widthM:12,rowSpacingM:4,templateId:"syntropic_30",includeSupport:false,layoutMode:"alternating"},{intake:{}});
    expect(r.rowCount).toBe(4);
    const emergent=r.items.find(x=>x.stratum==="Emergent");
    const high=r.items.find(x=>x.stratum==="High");
    expect(emergent.effectiveRows).toBe(2);
    expect(high.effectiveRows).toBe(2);
  });

  test("east-west contour does not get replaced by a fake north-south rule",()=>{
    const a=orientationAdvice({bearingDeg:90,onContour:true,slopePct:12});
    expect(a.title).toMatch(/east-west/i);
    expect(a.truth).toMatch(/not a universal syntropic commandment/i);
    expect(a.checks.join(" ")).toMatch(/contour/i);
    expect(a.checks.join(" ")).toMatch(/slope/i);
  });

  test("every catalog plant can display a planning spacing",()=>{
    for(const plant of Object.values(PLANT_MAP)){
      const s=spacingForPlant(plant);
      expect(s.alongM).toBeGreaterThan(0);
      expect(s.range?.length).toBe(2);
      expect(s.basis).toBeTruthy();
    }
  });

  test("cold Mediterranean timing keeps warm biomass in the warm season",()=>{
    const state={intake:{climate:{climate_profile:"cold Mediterranean / inland frost",min_winter_temp_c:-7}}};
    const cowpea=plantingWindowFor(PLANT_MAP.a103,state,1);
    const tagasaste=plantingWindowFor(PLANT_MAP.a47,state,1);
    expect(cowpea.isNow).toBe(false);
    expect(cowpea.months).toEqual(expect.arrayContaining([4,5,6]));
    expect(tagasaste.months).toEqual(expect.arrayContaining([2,3,4]));
  });
});
