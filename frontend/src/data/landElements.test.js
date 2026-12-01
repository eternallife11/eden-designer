import { LAND_ELEMENTS } from "./landElements";
import { LAND_ITEMS } from "./library";
import { findElement } from "./visualPlanning";
import { DESIGN_MODES, getDesignMode } from "./designModes";
import { buildPlanLegend } from "@/components/print/planLegend";

test("keeps legacy placement IDs and the water check through both registry adapters", () => {
  expect(LAND_ITEMS.find(item => item.id === "land:building")).toMatchObject({ elementId: "house", kind: "building" });
  expect(LAND_ITEMS.find(item => item.id === "land:pond")).toMatchObject({ kind: "pond", gate: "water" });
  expect(findElement("pond")).toMatchObject({ symbol: "pond", caution: "water" });
  expect(findElement("chicken_tractor")).toMatchObject({ symbol: "tractor", movable: true });
});

test.each(["well", "borehole", "chicken_coop", "chicken_tractor", "raised_coop"])(
  "%s has one identity across both libraries and the print legend",
  elementId => {
    const meta = LAND_ELEMENTS[elementId];
    expect(LAND_ITEMS.find(item => item.elementId === elementId)).toMatchObject({ kind: "landmark", label: meta.label });
    expect(findElement(elementId)).toMatchObject({ label: meta.label, symbol: meta.symbol });
    expect(meta.guidance).toBeTruthy();
    const print = buildPlanLegend([{ id: "p", type: "landmark", elementId }]);
    expect(print.points).toEqual([{ code: "S1", label: meta.label }]);
    expect(print.codes.p).toBe("S1");
  },
);

test("defaults old projects to general and keeps every group in every mode", () => {
  expect(getDesignMode().id).toBe("general");
  expect(getDesignMode("unknown").id).toBe("general");
  for (const mode of DESIGN_MODES) {
    expect(getDesignMode(mode.id)).toBe(mode);
    expect([...mode.groups].sort()).toEqual(["animals", "land", "observe", "plants", "soil", "systems", "water"]);
  }
});
