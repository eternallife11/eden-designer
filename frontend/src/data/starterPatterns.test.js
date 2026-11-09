import {
  OLIVE_GROVE_COMPANION_ROW_ID,
  applyOliveGroveCompanionRow,
  canApplyOliveGroveCompanionRow,
  hasOliveGroveCompanionRow,
  isOliveGroveCompanionRowAvailable,
  removeOliveGroveCompanionRow,
} from "./starterPatterns";

const demoState = (extra = {}) => ({
  demo: true,
  fireSafetyAck: { acknowledged: true },
  canvas: { features: [{ id: "user-zone", type: "zone", label: "My note" }] },
  shortlist: ["p01", "p16"],
  ...extra,
});

describe("Olive-grove companion-row starter", () => {
  test("is available only to the illustrative Central Portugal demo", () => {
    expect(isOliveGroveCompanionRowAvailable(demoState())).toBe(true);
    expect(isOliveGroveCompanionRowAvailable({ quick: { type: "orchard_renewal" }, fireSafetyAck: { acknowledged: true } })).toBe(false);
    expect(isOliveGroveCompanionRowAvailable({ intake: { locate: { region: "Central Portugal" } } })).toBe(false);
  });

  test("fire acknowledgement is required before applying", () => {
    const blocked = demoState({ fireSafetyAck: { acknowledged: false } });
    expect(canApplyOliveGroveCompanionRow(blocked)).toBe(false);
    expect(applyOliveGroveCompanionRow(blocked)).toBe(blocked);
  });

  test("apply adds only deterministic pattern-owned planting data and no water features", () => {
    const applied = applyOliveGroveCompanionRow(demoState());
    expect(hasOliveGroveCompanionRow(applied)).toBe(true);
    expect(applied.canvas.features.map(f => f.id)).toEqual([
      "user-zone", "starter:olive-grove-companion-row:pilot-area",
    ]);
    expect(applied.canvas.features.some(f => f.type === "waterConcept")).toBe(false);
    expect(applied.waterSafetyAck).toBeUndefined();
    expect(applied.fireSafetyAck).toEqual({ acknowledged: true });
    expect(applied.shortlist).toEqual(["p01", "p16", "p05", "p06", "p13"]);
    expect(applied.syntropicRow.starterPatternId).toBe(OLIVE_GROVE_COMPANION_ROW_ID);
    expect(applied.syntropicRow.members.every(m => m.spacing === undefined)).toBe(true);
  });

  test("apply is idempotent", () => {
    const once = applyOliveGroveCompanionRow(demoState());
    expect(applyOliveGroveCompanionRow(once)).toBe(once);
  });

  test("remove clears only additions owned by the pattern", () => {
    const applied = applyOliveGroveCompanionRow(demoState());
    const removed = removeOliveGroveCompanionRow(applied);
    expect(removed.canvas.features).toEqual([{ id: "user-zone", type: "zone", label: "My note" }]);
    expect(removed.shortlist).toEqual(["p01", "p16"]);
    expect(removed.syntropicRow).toBeNull();
    expect(hasOliveGroveCompanionRow(removed)).toBe(false);
  });

  test("remove retains a row edited after the pattern was applied", () => {
    const applied = applyOliveGroveCompanionRow(demoState());
    const edited = { ...applied, syntropicRow: { ...applied.syntropicRow, name: "My edited row" } };
    const removed = removeOliveGroveCompanionRow(edited);
    expect(removed.syntropicRow.name).toBe("My edited row");
    expect(removed.canvas.features.some(f => f.id === "starter:olive-grove-companion-row:pilot-area")).toBe(false);
  });
});
