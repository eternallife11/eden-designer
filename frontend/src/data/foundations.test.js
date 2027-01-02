import {
  BIOMASS_MIXES, SOIL_PREP_OPTIONS, suggestedAccessMode, soilPrepGuidance, biomassMixFit,
} from "./foundations";

describe("Regenerative foundations", () => {
  test("cover and roots remain the default rather than automatic ripping", () => {
    const g = soilPrepGuidance({});
    expect(g.defaultOption).toBe("cover_first");
    expect(g.deepRipStatus).toBe("candidate_only_after_confirmed_restrictive_layer");
    expect(g.note.toLowerCase()).toContain("does not infer compaction");
    const deep = SOIL_PREP_OPTIONS.find(x => x.id === "deep_rip");
    expect(deep.when.toLowerCase()).toContain("confirmed");
    expect(deep.caution.toLowerCase()).toContain("do not auto-rip");
  });

  test("area only offers a starting access lens", () => {
    expect(suggestedAccessMode({ intake: { locate: { area_ha: 0.1 } } })).toBe("foot");
    expect(suggestedAccessMode({ intake: { locate: { area_ha: 0.8 } } })).toBe("mower");
    expect(suggestedAccessMode({ intake: { locate: { area_ha: 4 } } })).toBe("tractor");
    expect(suggestedAccessMode({})).toBe("mixed");
  });

  test("biomass engine includes warm-season syntropic workhorses", () => {
    const warm = BIOMASS_MIXES.find(x => x.id === "warm_season_biomass");
    const joined = warm.species.join(" ").toLowerCase();
    expect(joined).toContain("cowpea");
    expect(joined).toContain("sunn hemp");
    expect(joined).toContain("sorghum-sudangrass");
    expect(joined).toContain("sunflower");
    expect(joined).toContain("buckwheat");
  });

  test("low irrigation appetite downgrades a high-biomass summer mix", () => {
    const warm = BIOMASS_MIXES.find(x => x.id === "warm_season_biomass");
    const result = biomassMixFit(warm, { intake: { capacity: { irrigation_appetite: "low — dry-tolerant preferred" } } });
    expect(result.fit).toBe("CONTEXT");
    expect(result.cautions.join(" ").toLowerCase()).toContain("establishment moisture");
  });

  test("erosion and poor drainage create disturbance warnings", () => {
    const result = soilPrepGuidance({ intake: { landform: { erosion_notes: "bare eroding slope" }, soil: { drainage: "poor", texture: "clay" } } });
    expect(result.warnings.length).toBeGreaterThanOrEqual(2);
  });
});
