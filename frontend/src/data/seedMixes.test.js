import { SEED_MIX_LIBRARY, SEED_MIX_SOURCES, SOIL_AMENDMENTS, SEED_MIX_CARDS, recommendSeedMixes, amendmentsFor } from "./seedMixes";
import { BIOMASS_MIXES } from "./foundations";
import { EVIDENCE_META } from "./evidence";

describe("Seed-mix library", () => {
  test("Benjy's winter mix holds the house species with Portuguese names", () => {
    const m = SEED_MIX_LIBRARY.find((x) => x.id === "benjy_winter_mix");
    const pt = m.species.map((s) => s.pt).join(" ");
    for (const name of ["aveia", "centeio", "ervilhaca", "ervilha forrageira", "trevo", "facélia"]) expect(pt).toContain(name);
  });

  test("every mix has an evidence label, a sowing window, and sources that exist", () => {
    for (const m of SEED_MIX_LIBRARY) {
      expect(EVIDENCE_META[m.evidence]).toBeDefined();
      expect(m.sowWindow.length).toBeGreaterThan(10);
      expect(m.terminate.length).toBeGreaterThan(10);
      for (const id of m.sources) expect(SEED_MIX_SOURCES[id]).toBeDefined();
    }
  });

  test("acid soil ranks the lupin–serradella mix above the alkaline clay mix", () => {
    const ranked = recommendSeedMixes({ ph: 5.2, texture: "sandy" });
    const ids = ranked.map((r) => r.mix.id);
    expect(ids.indexOf("acid_sandy_granite")).toBeLessThan(ids.indexOf("alkaline_clay"));
    expect(ranked.find((r) => r.mix.id === "alkaline_clay").warnings.join(" ")).toContain("acid");
  });

  test("a compaction flag brings the daikon mix to the top", () => {
    expect(recommendSeedMixes({ compaction: true })[0].mix.id).toBe("compaction_breaker");
  });

  test("gypsum is never presented as a pH fix", () => {
    const g = SOIL_AMENDMENTS.find((a) => a.id === "gypsum");
    expect(g.does).toMatch(/WITHOUT raising pH/);
    expect(g.avoid.toLowerCase()).toContain("not a fix for acid soil");
    expect(amendmentsFor({ ph: 5 }).map((a) => a.id)).not.toContain("gypsum");
    expect(amendmentsFor({ ph: 5 }).map((a) => a.id)).toContain("agricultural_lime");
    expect(amendmentsFor({ ph: 7, dispersive: true }).map((a) => a.id)).toContain("gypsum");
  });

  test("the Foundations page receives the new mixes", () => {
    for (const c of SEED_MIX_CARDS) expect(BIOMASS_MIXES.some((b) => b.id === c.id)).toBe(true);
    expect(new Set(BIOMASS_MIXES.map((b) => b.id)).size).toBe(BIOMASS_MIXES.length);
  });
});

describe("Common regenerative mixtures", () => {
  const byId = (id) => SEED_MIX_LIBRARY.find((m) => m.id === id);

  test("the library holds the common mixtures alongside Benjy's own", () => {
    for (const id of ["multispecies_cocktail", "summer_cover_with_water", "biofumigation_brassicas", "herbal_ley_grazing", "native_flower_meadow", "perennial_biomass_strip"]) expect(byId(id)).toBeDefined();
    expect(new Set(SEED_MIX_LIBRARY.map((m) => m.id)).size).toBe(SEED_MIX_LIBRARY.length);
  });

  test("the honest limits travel with the mix", () => {
    expect(byId("multispecies_cocktail").cautions.join(" ")).toMatch(/rarely beat the best single species/);
    expect(byId("summer_cover_with_water").cautions.join(" ")).toMatch(/Without summer water/);
    expect(byId("biofumigation_brassicas").evidence).toBe("Context dependent");
    expect(byId("native_flower_meadow").cautions.join(" ")).toMatch(/non-native/);
    expect(byId("perennial_biomass_strip").soilFit.ph).not.toContain("acid");
  });

  test("a summer cover is not offered as a Mediterranean default", () => {
    const med = recommendSeedMixes({ climateFamily: "mediterranean" });
    expect(med.find((r) => r.mix.id === "summer_cover_with_water").warnings.join(" ")).toMatch(/another climate/);
  });
});
