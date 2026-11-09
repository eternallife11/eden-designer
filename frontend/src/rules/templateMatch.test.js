import { SYSTEM_MAP } from "@/data/systems";
import { matchTemplate, rankTemplates } from "./templateMatch";

describe("truthful starter-template matching", () => {
  test("food-forest intent surfaces Mediterranean Food Forest without inventing missing site data", () => {
    const state = { quick: { type: "food_forest", goals: ["food", "habitat"] } };
    const match = matchTemplate(SYSTEM_MAP.med_food_forest, state);
    expect(["BEST", "GOOD"]).toContain(match.status);
    expect(match.reasons.join(" ")).toMatch(/Food forest/i);
    expect(match.facts.mediterraneanKnown).toBe(false);
  });

  test("dryland island becomes stronger only when dry-season or irrigation context is actually recorded", () => {
    const unknown = matchTemplate(SYSTEM_MAP.dryland_food_forest_island, { quick: { type: "food_forest", goals: ["water"] } });
    expect(unknown.checks.join(" ")).toMatch(/not confirmed/i);

    const known = matchTemplate(SYSTEM_MAP.dryland_food_forest_island, {
      quick: { type: "food_forest", goals: ["water"] },
      intake: {
        locate: { region: "Central Portugal" },
        climate: { dry_season_months: 4 },
        capacity: { irrigation_appetite: "low — dry-tolerant preferred" },
      },
    });
    expect(known.score).toBeGreaterThan(unknown.score);
    expect(known.reasons.join(" ")).toMatch(/dry season|low-irrigation/i);
  });

  test("windbreak does not claim a wind match when wind is unknown", () => {
    const match = matchTemplate(SYSTEM_MAP.edible_windbreak_edge, {
      quick: { type: "food_forest", goals: ["food"] },
      intake: { locate: { region: "Portugal" }, climate: {} },
    });
    expect(match.checks.join(" ")).toMatch(/wind has not been recorded/i);
    expect(match.reasons.join(" ")).not.toMatch(/recorded wind exposure/i);
  });

  test("50 m syntropic row is always presented as a later scaling concept", () => {
    const match = matchTemplate(SYSTEM_MAP.syntropic_50, {
      quick: { type: "syntropic_row", goals: ["food", "soil"] },
      intake: {
        locate: { region: "Portugal" },
        climate: { dry_season_months: 4 },
        capacity: { time_per_week_hours: 20 },
      },
      templateHistory: [{ systemId: "syntropic_10" }, { systemId: "syntropic_30" }],
    });
    expect(match.status).toBe("LATER");
    expect(match.checks.join(" ")).toMatch(/cannot verify.*real-world row/i);
  });

  test("syntropic 10 m ranks ahead of 50 m for a new syntropic project", () => {
    const ranked = rankTemplates([
      SYSTEM_MAP.syntropic_50,
      SYSTEM_MAP.syntropic_10,
      SYSTEM_MAP.syntropic_30,
    ], { quick: { type: "syntropic_row", goals: ["learning"] } });
    expect(ranked[0].system.id).toBe("syntropic_10");
    expect(ranked[ranked.length - 1].system.id).toBe("syntropic_50");
  });

  test("orchard renewal strongly favours the orchard regeneration template", () => {
    const match = matchTemplate(SYSTEM_MAP.olive_orchard_regen, {
      quick: { type: "orchard_renewal", goals: ["soil", "food"] },
      intake: { locate: { region: "Central Portugal" } },
    });
    expect(["BEST", "GOOD"]).toContain(match.status);
    expect(match.reasons.join(" ")).toMatch(/Orchard renewal/i);
  });
});
