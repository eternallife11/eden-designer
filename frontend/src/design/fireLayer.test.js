import { fireOverlay, buildingPolygon, latinFor, firePlants } from "./fireLayer";
import { applyTemplate } from "./scenarios";
import { assignCodes } from "./codes";
import { emptyDesign, emptyScenario } from "./model";

test("rotated building polygon keeps its centre and size", () => {
  const poly = buildingPolygon({ x: 0, y: 0, w: 10, h: 4, rotation: 90 });
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(4);
  expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(10);
});

test("latin names come from the catalogue or a named custom plant", () => {
  const design = { species: { "custom:eu": { customName: "Eucalipto (Eucalyptus globulus)" } } };
  expect(latinFor("custom:eu", design)).toBe("Eucalyptus globulus");
  expect(latinFor("nope", design)).toBe("");
  // assignCodes may store a built-in named plant under its slug: the built-in name still wins
  expect(latinFor("custom:freixo-fraxinus-angustifolia", { species: { "custom:freixo-fraxinus-angustifolia": { customName: "freixo-fraxinus-angustifolia" } } })).toBe("Fraxinus angustifolia");
});

test("the abundant firebreak demo is clean, with rings and one buffer", () => {
  const d = applyTemplate(emptyDesign(), "A", "firebreak");
  const o = fireOverlay(assignCodes(d), d.scenarios.A);
  expect(o.rings).toHaveLength(1);
  expect(o.rings[0].radii.map(r => r.m)).toEqual([2, 10, 50]);
  expect(o.buffers).toHaveLength(1);
  expect(o.warnings.filter(w => w.type !== "crown_unknown")).toEqual([]);
});

test("a eucalyptus planted beside the house is flagged on the plan", () => {
  const design = { ...emptyDesign(), species: { "custom:eu": { customName: "Eucalipto (Eucalyptus globulus)" } } };
  const sc = { ...emptyScenario("A"), elements: [{ id: "h", type: "building", x: 0, y: 0, w: 10, h: 8 }],
    plants: [{ id: "e1", role: "main", speciesKey: "custom:eu", x: 14, y: 4 }] };
  const o = fireOverlay(design, sc);
  expect(o.byPlant.e1).toEqual(expect.arrayContaining(["high_flammability"]));
  expect(firePlants(design, sc)[0].crownM).toBeGreaterThan(0);
  const ag = fireOverlay(design, { ...sc, fire: { zoneKind: "agricultural" } });
  expect(ag.config.zoneKind).toBe("agricultural");
  expect(ag.rings[0].radii[2].m).toBe(10);
});

test("project settings change the rings", () => {
  const sc = { ...emptyScenario("A"), elements: [{ id: "h", type: "building", x: 0, y: 0, w: 10, h: 8 }], fire: { settings: { nearZoneM: 12 } } };
  expect(fireOverlay(emptyDesign(), sc).rings[0].radii[1].m).toBe(12);
});

test("codes show the real name of built-in named plants in a demo layout", () => {
  const d = assignCodes(applyTemplate(emptyDesign(), "A", "firebreak"));
  const ash = Object.values(d.species).find(s => /fraxinus/i.test(s.key));
  expect(ash.customName).toBe("Freixo (Fraxinus angustifolia)");
});
