import { DESIGN_CONCEPTS, ELEMENT_CATEGORIES, VISUAL_LAYERS, VISUAL_PLANNING_TRUTH, findElement } from "./visualPlanning";

describe("visual planning library",()=>{
  test("includes the essential regenerative drawing layers",()=>{
    const ids=VISUAL_LAYERS.map(x=>x.id);
    expect(ids).toEqual(expect.arrayContaining(["food_row","biomass","water","conveyance","path","fence","habitat"]));
  });

  test("includes poultry, fencing-adjacent and truthful water elements",()=>{
    expect(findElement("chicken_coop")?.label).toMatch(/Chicken coop/);
    expect(findElement("chicken_tractor")?.movable).toBe(true);
    expect(findElement("duck_shelter")?.label).toMatch(/Duck/);
    expect(findElement("gate")?.label).toBe("Gate");
    expect(findElement("half_moon")?.caution).toBe("water");
    expect(findElement("swale")?.label).toMatch(/Level contour/);
    expect(findElement("graded_diversion")?.label).toMatch(/Graded diversion/);
  });

  test("offers multiple editable layout ideas without calling them prescriptions",()=>{
    const ids=DESIGN_CONCEPTS.map(x=>x.id);
    expect(ids).toEqual(expect.arrayContaining(["one_row","contour_bands","island_guilds","half_moons","kitchen_garden","chicken_alley","swale_cascade","swale_pond_overflow","zigzag_spreading"]));
    for(const c of DESIGN_CONCEPTS) expect(c.truth).toBeTruthy();
  });

  test("keeps level infiltration separate from graded conveyance",()=>{
    const truth=VISUAL_PLANNING_TRUTH.join(" ").toLowerCase();
    expect(truth).toContain("swale is level");
    expect(truth).toContain("graded feature");
    const cascade=DESIGN_CONCEPTS.find(x=>x.id==="swale_cascade");
    expect(cascade.truth.toLowerCase()).toContain("level on contour");
  });

  test("element categories cover food animals water access and ecology",()=>{
    const ids=ELEMENT_CATEGORIES.map(x=>x.id);
    expect(ids).toEqual(expect.arrayContaining(["food","animals","water","access","ecology"]));
  });
});
