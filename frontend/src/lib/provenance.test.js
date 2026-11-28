import { describeArea, withUnit } from "./provenance";
import { validateExport, exportFileName } from "./projectFile";
import { drawnFeatures } from "./mapFeatures";

test("area keeps its provenance and never pretends to be measured", () => {
  expect(describeArea({ area_m2: 500, area_source: "measured" }).text).toBe("500 m² (0.05 ha) · measured");
  expect(describeArea({ area_m2: 500, area_source: "estimated" }).text).toBe("500 m² (0.05 ha) · estimated");
  expect(describeArea({ area_ha: 0.05, area_source: "unknown" }).text).toBe("0.05 ha · source unknown");
  expect(describeArea({ area_m2: 500 }).text).toBe("500 m² (0.05 ha) · source not recorded");
  expect(describeArea({})).toBeNull();
});

test("missing values read as unknown, not 'unknown%'", () => {
  expect(withUnit(undefined, "%")).toBe("unknown");
  expect(withUnit(12, "%")).toBe("12%");
  expect(withUnit(0, "%")).toBe("0%");
});

test("project files are validated before import", () => {
  const ok = { format: "eden-designer-project", version: 1, project: { state: {} } };
  expect(validateExport(ok)).toBe(ok);
  expect(() => validateExport({ format: "x", version: 1, project: { state: {} } })).toThrow(/not an Eden Designer/);
  expect(() => validateExport({ ...ok, version: 2 })).toThrow(/version 2/);
  expect(() => validateExport({ ...ok, project: { state: [] } })).toThrow(/no project data/);
  expect(exportFileName("Quinta da Ansiã — row 1", new Date("2026-11-28T10:00:00Z"))).toBe("eden-quinta-da-ansia-row-1-2026-11-28.json");
});

test("vertex helpers are kept for editing but never counted as drawn points", () => {
  const polygon = { geometry: { type: "Polygon" }, properties: { mode: "polygon" } };
  const helpers = [1, 2, 3, 4].map(() => ({ geometry: { type: "Point" }, properties: { coordinatePoint: true } }));
  const tree = { geometry: { type: "Point" }, properties: { mode: "point" } };
  expect(drawnFeatures([polygon, ...helpers, tree])).toEqual([polygon, tree]);
});
