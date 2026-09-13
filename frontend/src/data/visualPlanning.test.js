import { DESIGN_CONCEPTS, ELEMENT_CATEGORIES, VISUAL_LAYERS, findElement } from "./visualPlanning";

describe("visual planning library",()=>{
  test("includes the essential regenerative drawing layers",()=>{
    const ids=VISUAL_LAYERS.map(x=>x.id);
    expect(ids).toEqual(expect.arrayContaining(["food_row","biomass","water","path","fence","habitat"]));
  });

  test("includes poultry, fencing-adjacent and water elements",()=>{
    expect(findElement("chicken_coop")?.label).toMatch(/Chicken coop/);
    expect(findElement("chicken_tractor")?.movable).toBe(true);
    expect(findElement("duck_shelter")?.label).toMatch(/Duck/);
    expect(findElement("gate")?.label).toBe("Gate");
    expect(findElement("half_moon")?.caution).toBe("water");
  });

  test("offers multiple editable layout ideas without calling them prescriptions",()=>{
    const ids=DESIGN_CONCEPTS.map(x=>x.id);
    expect(ids).toEqual(expect.arrayContaining(["one_row","contour_bands","island_guilds","half_moons","kitchen_garden","chicken_alley"]));
    for(const c of DESIGN_CONCEPTS) expect(c.truth).toBeTruthy();
  });

  test("element categories cover food animals water access and ecology",()=>{
    const ids=ELEMENT_CATEGORIES.map(x=>x.id);
    expect(ids).toEqual(expect.arrayContaining(["food","animals","water","access","ecology"]));
  });
});
