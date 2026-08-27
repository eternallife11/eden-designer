import { computePriorities, ninetyDayPlan, isQuickWithoutIntake, contextEmptyMessage, QUICK_START_NOT_ASSESSED_TEXT } from "./engine";

const quickState = (type, goals = []) => ({ quick: { type, goals, startMode: "blank" }, canvas: { features: [] } });
const blob = (priorities) => priorities.map(x => `${x.title} ${x.rationale} ${x.action}`.toLowerCase()).join(" ");

describe("quick projects without intake", () => {
  test("blank food-forest quick project gets exactly three truthful priorities", () => {
    const p = computePriorities(quickState("food_forest", ["food"]));
    expect(p).toHaveLength(3);
    expect(p[0].title).toMatch(/observe/i);
    expect(p[1].title).toMatch(/pilot/i);
    expect(p[2].title).toMatch(/review/i);
    const all = blob(p);
    expect(all).not.toMatch(/syntropic row/);
    expect(all).not.toMatch(/swale|water chain|pond/);
  });

  test("vegetable-garden quick project pilot is bed-appropriate, not a syntropic row", () => {
    const p = computePriorities(quickState("vegetable_beds", ["food"]));
    expect(p).toHaveLength(3);
    expect(p[1].action.toLowerCase()).toMatch(/bed/);
    expect(blob(p)).not.toMatch(/syntropic row/);
  });

  test("water-resilience quick project without intake prescribes no earthworks or water chain", () => {
    const p = computePriorities(quickState("garden", ["water"]));
    expect(blob(p)).not.toMatch(/swale|dam|divert/);
    const plan = ninetyDayPlan(quickState("garden", ["water"]));
    const txt = plan.flatMap(ph => ph.items).join(" ").toLowerCase();
    expect(txt).not.toMatch(/water chain/);
    expect(txt).not.toMatch(/nursery/);
    expect(txt).not.toMatch(/plant the/);
    expect(plan[0].window).toMatch(/look and listen/i);
    expect(plan[2].window).toMatch(/review/i);
  });

  test("every quick project type yields exactly three priorities", () => {
    ["garden", "food_forest", "orchard_renewal", "vegetable_beds", "syntropic_row", "land_restoration", "other"].forEach(t => {
      expect(computePriorities(quickState(t))).toHaveLength(3);
    });
  });

  test("Quick Start context uses truthful not-assessed wording instead of none", () => {
    expect(contextEmptyMessage(quickState("garden"))).toBe(QUICK_START_NOT_ASSESSED_TEXT);
  });

  test("syntropic_row quick project keeps a row-appropriate pilot; unrelated types do not default to it", () => {
    expect(computePriorities(quickState("syntropic_row"))[1].action.toLowerCase()).toMatch(/pilot row/);
    ["garden", "orchard_renewal", "vegetable_beds", "land_restoration"].forEach(t => {
      expect(computePriorities(quickState(t))[1].action.toLowerCase()).not.toMatch(/pilot row|syntropic/);
    });
  });

  test("quick 90-day plan is observation-first and contains no construction actions", () => {
    const plan = ninetyDayPlan(quickState("land_restoration", ["habitat"]));
    expect(plan).toHaveLength(3);
    const first = plan[0].items.join(" ").toLowerCase();
    expect(first).toMatch(/photo points/);
    expect(first).toMatch(/sun/);
    expect(first).toMatch(/wind/);
    expect(first).toMatch(/water/);
    const all = plan.flatMap(ph => ph.items).join(" ").toLowerCase();
    expect(all).not.toMatch(/swale|pond|trench|construction/);
  });
});

describe("guided/demo projects unchanged", () => {
  const demoState = {
    intake: {
      climate: { rainfall_mm: 900, dry_season_months: 4 },
      landform: { slope_avg_pct: 12 },
      life: { existing_trees: ["Olive (old grove)"] },
      water: { rights: "unknown" },
      goals: { ranked: ["Food resilience"] },
      capacity: { time_per_week_hours: 8 },
    },
  };

  test("isQuickWithoutIntake is false for demo, intake and empty states", () => {
    expect(isQuickWithoutIntake(demoState)).toBe(false);
    expect(isQuickWithoutIntake({})).toBe(false);
    expect(isQuickWithoutIntake({ quick: { type: "garden" }, intake: { soil: { texture: "loam" } } })).toBe(false);
  });

  test("guided and demo context-empty wording stays unchanged", () => {
    expect(contextEmptyMessage(demoState)).toBe("None detected from current intake.");
  });

  test("intake projects keep the original priority flow including the syntropic pilot row", () => {
    const p = computePriorities(demoState);
    expect(p.length).toBe(3);
    expect(p.some(x => /syntropic/i.test(x.title))).toBe(true);
    expect(p.some(x => x.requiresSafetyGate)).toBe(true);
  });

  test("intake projects keep the original 90-day plan shape", () => {
    const plan = ninetyDayPlan(demoState);
    expect(plan).toHaveLength(3);
    expect(plan[1].items.join(" ")).toMatch(/water chain/i);
    expect(plan[2].items.join(" ")).toMatch(/engineer/i);
  });
});
