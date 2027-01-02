import { STAGES, plantAt, matureSize, bedLight, groundCover, stageCaption } from "./growth";
import { newRow, generateRow } from "./rowBuilder";
import { PLANTS } from "@/data/plants";
const idOf = (latin) => PLANTS.find(p => p.latin === latin).id;

test("growth follows each plant's own layer and lifecycle: pioneers race ahead, long-lived trees take years", () => {
  const pear = { speciesKey: idOf("Pyrus communis"), role: "main" };
  const comfrey = { speciesKey: idOf("Symphytum officinale"), role: "biomass" };
  const h = (p, i) => plantAt(p, i, { chopAndDrop: false }).h;
  expect(STAGES).toHaveLength(8);
  expect(h(pear, 3)).toBeLessThan(h(pear, 5));
  expect(h(pear, 7)).toBeCloseTo(matureSize(pear.speciesKey, "main").h);
  expect(plantAt(comfrey, 3, { chopAndDrop: false }).h / matureSize(comfrey.speciesKey, "biomass").h).toBeGreaterThan(plantAt(pear, 3).h / matureSize(pear.speciesKey, "main").h);
});

test("management assumptions change the picture: chop and drop keeps support low; support plants leave when planned", () => {
  const giesta = { speciesKey: "custom:giesta", role: "support" };
  expect(plantAt(giesta, 4, { chopAndDrop: true }).state).toBe("pruned");
  expect(plantAt(giesta, 6, { supportOutYear: 10 }).state).toBe("removed");
  expect(plantAt(giesta, 6, { supportOutYear: 0 }).state).not.toBe("removed");
  expect(plantAt(giesta, 5, { supportOutYear: 5 }).state).toBe("removed");
});

test("light in the beds shrinks as canopies grow, and returns when support plants are removed", () => {
  const row = newRow("r", [[0, 0], [30, 0]]);
  const { plants } = generateRow(row);
  const early = bedLight(row, plants, 1), late = bedLight(row, plants, 7, { supportOutYear: 0, chopAndDrop: false });
  expect(early.crops).toBe("sun");
  expect(late.shaded).toBeGreaterThan(early.shaded);
  expect(groundCover(0)).toBeLessThan(groundCover(3));
  expect(stageCaption("y1")).toMatch(/cut and drop/i);
});

import { newElement, ELEMENTS, bboxOf, areaOf, needsWaterGate, nextZoneNumber, inZone } from "./elements";
test("elements: every type can be placed with editable metric dimensions; water types need the safety acknowledgement", () => {
  for (const type of Object.keys(ELEMENTS)) { const e = newElement(type, [50, 30]); expect(bboxOf(e).w).toBeGreaterThan(0); }
  const pond = newElement("swimming_pond", [50, 30]);
  expect(areaOf(pond)).toBe(84);
  expect(needsWaterGate("swale") && needsWaterGate("infiltration_pond") && !needsWaterGate("raised_bed")).toBe(true);
  const z1 = newElement("zone", [10, 10], { zoneNumber: nextZoneNumber([]) });
  expect(z1.number).toBe(1);
  expect(nextZoneNumber([z1])).toBe(2);
  expect(inZone(z1, [{ x: 10, y: 10 }, { x: 90, y: 90 }])).toHaveLength(1);
});
