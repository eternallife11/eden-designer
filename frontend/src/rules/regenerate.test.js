import { regenerate } from "./regenerate";

describe("Regenerate My Design foundations", () => {
  const plant = { id: "t1", type: "plant", plantId: "p01", cx: 300, cy: 220 };

  test("flags planting that has skipped the foundations plan", () => {
    const findings = regenerate({ canvas: { features: [plant] }, quick: { goals: [] }, intake: {} });
    expect(findings.some(f => f.id === "foundations")).toBe(true);
  });

  test("does not claim foundations are missing once a foundation choice exists", () => {
    const findings = regenerate({
      canvas: { features: [plant] },
      quick: { goals: [] },
      intake: {},
      foundations: { accessMode: "foot", soilPrep: "cover_first", biomassMixes: ["cool_season_green_manure"] },
    });
    expect(findings.some(f => f.id === "foundations")).toBe(false);
  });

  test("water finding never auto-adds an earthwork", () => {
    const findings = regenerate({
      canvas: { features: [plant] },
      quick: { goals: ["water"] },
      intake: { landform: { slope_avg_pct: 8 }, climate: { rainfall_mm: 800 } },
      foundations: { accessMode: "foot" },
    });
    const water = findings.find(f => f.id === "water");
    if (water) expect(water.add).toBeUndefined();
  });
});
