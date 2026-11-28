import {
  rowLength, candidatesFor, quantityFor, suggestionsFor, acceptSuggestion, undoLast, establishmentPlan,
  nextVisitChecklist, provenanceSummary, emptyContourRow, SAMPLE_ANSWERS, BLOCKED_IN_PORTUGAL, LAYERS,
} from "./contourRow";
import { mapLines } from "@/lib/mapFeatures";

const withAnswers = (answers, extra = {}) => ({ ...emptyContourRow(), answers, ...extra });

test("quantities are never produced from an unknown or unsourced length", () => {
  expect(rowLength(withAnswers({})).usable).toBe(false);
  expect(rowLength(withAnswers({ line: { length_m: 30 } })).usable).toBe(false);
  expect(rowLength(withAnswers({ line: { length_m: 30, length_source: "unknown" } })).usable).toBe(false);
  expect(rowLength(withAnswers({ line: { length_m: 30, length_source: "measured (tape or wheel)" } }))).toMatchObject({ usable: true, source: "measured" });
  expect(rowLength(withAnswers({ line: { length_m: 30, length_source: "map estimate" } })).source).toMatch(/approximate/);
  const q = quantityFor({ plantId: "p02" }, withAnswers({ line: { length_m: 30 } }));
  expect(q.mode).toBe("none");
});

test("count quantities follow length and spacing, with the spacing range shown", () => {
  const row = withAnswers({ line: { length_m: 30, length_source: "measured (tape or wheel)" } });
  const q = quantityFor({ plantId: "p02", spacingM: 5 }, row); // fig, range 4–7 m
  expect(q).toMatchObject({ mode: "count", count: 6, min: 5, max: 8 });
  expect(q.text).toMatch(/measured length/);
});

test("area-sown plants need a bed width and point to the supplier's seeding rate", () => {
  const noWidth = quantityFor({ plantId: "p13" }, withAnswers({ line: { length_m: 30, length_source: "estimated (paced or guessed)" } }));
  expect(noWidth.areaM2).toBeNull();
  const withWidth = quantityFor({ plantId: "p13" }, withAnswers({ line: { length_m: 30, length_source: "estimated (paced or guessed)", bed_width_m: 1.5 } }));
  expect(withWidth.areaM2).toBe(45);
  expect(withWidth.text).toMatch(/seed supplier/);
});

test("legally listed species are never offered in Portugal, and say why", () => {
  for (const layer of LAYERS) {
    const { fits, excluded } = candidatesFor(layer.id, withAnswers(SAMPLE_ANSWERS));
    expect(fits.some(c => BLOCKED_IN_PORTUGAL[c.plant.id])).toBe(false);
    excluded.filter(e => BLOCKED_IN_PORTUGAL[e.plant.id]).forEach(e => expect(e.reason).toMatch(/DL 92\/2019/));
  }
});

test("hard frost and no summer water exclude unsuitable plants with reasons", () => {
  const hard = candidatesFor("anchor", withAnswers({ place: { frost: "hard (below about −5 °C)" } }));
  expect(hard.fits.every(c => c.plant.minTempC <= -5)).toBe(true);
  expect(hard.excluded.some(e => /hard frost/.test(e.reason))).toBe(true);
  const dry = candidatesFor("anchor", withAnswers({ place: { establishment_water: "none" } }));
  expect(dry.fits.every(c => !/high/i.test(c.plant.water))).toBe(true);
});

test("every candidate says why it fits and what to check; unknown frost is named", () => {
  const { fits } = candidatesFor("anchor", withAnswers({}));
  expect(fits.length).toBeGreaterThan(3);
  fits.forEach(c => { expect(c.check.length).toBeGreaterThan(0); expect(c.check.join(" ")).toMatch(/Frost at your site is unknown/); });
});

test("planting calendar is only applied for a northern Mediterranean climate", () => {
  const med = establishmentPlan(withAnswers(SAMPLE_ANSWERS), 11);
  expect(med.calendarApplies).toBe(true);
  expect(med.phases.find(p => p.id === "planting").tasks[0]).toMatch(/cool, wet planting season/);
  const other = establishmentPlan(withAnswers({ place: { climate_type: "other", hemisphere: "south" } }), 11);
  expect(other.calendarApplies).toBe(false);
  expect(other.phases.find(p => p.id === "planting").tasks[0]).toMatch(/does not apply a Mediterranean calendar/);
});

test("summer plan depends on available water and runoff stays a separate decision", () => {
  const none = establishmentPlan(withAnswers({ place: { establishment_water: "none" } }));
  expect(none.phases.find(p => p.id === "summer").tasks.join(" ")).toMatch(/drought-adapted/);
  const unknown = establishmentPlan(withAnswers({}));
  expect(unknown.phases.find(p => p.id === "summer").tasks[0]).toMatch(/Find out how you will water/);
  const runoff = establishmentPlan(withAnswers({ line: { runoff: "yes" } }));
  expect(runoff.phases[0].tasks.join(" ")).toMatch(/does not need a swale/);
});

test("mulch volume is estimated only from a sourced length and a bed width", () => {
  expect(establishmentPlan(withAnswers(SAMPLE_ANSWERS)).materials[0]).toMatch(/5.4 m³/);
  expect(establishmentPlan(withAnswers({})).materials[0]).toMatch(/add a line length/);
});

test("suggestions are proposals: accepting is reversible and touches only the member list", () => {
  const row = withAnswers(SAMPLE_ANSWERS, { members: [{ plantId: "p02", layer: "anchor", spacingM: 5 }], answersMarker: "keep" });
  const sugg = suggestionsFor(row);
  const support = sugg.find(s => s.id === "add-support");
  expect(support.change.type).toBe("add");
  expect(sugg.find(s => s.id === "check-contour").change).toBeNull();
  const accepted = acceptSuggestion(row, support);
  expect(accepted.members).toHaveLength(2);
  expect(accepted.answers).toBe(row.answers);
  expect(accepted.answersMarker).toBe("keep");
  expect(suggestionsFor(accepted).find(s => s.id === "add-support")).toBeUndefined();
  const undone = undoLast(accepted);
  expect(undone.members).toEqual(row.members);
  expect(suggestionsFor(undone).find(s => s.id === "add-support")).toBeDefined();
});

test("provenance separates facts, sample answers and unknowns", () => {
  const blank = provenanceSummary(withAnswers({ line: { length_m: 20, length_source: "measured (tape or wheel)" } }));
  expect(blank.facts[0]).toMatch(/20 m · measured/);
  expect(blank.unknowns).toContain("Winter frost");
  const sample = provenanceSummary(withAnswers(SAMPLE_ANSWERS, { sampleFilled: true }));
  expect(sample.facts).toHaveLength(0);
  expect(sample.estimates.join(" ")).toMatch(/sample answer/);
  expect(nextVisitChecklist(withAnswers({})).join(" ")).toMatch(/Measure the planting line/);
});

test("map lines give an approximate length that follows the drawn bends", () => {
  const mapPlan = { features: [
    { id: "row-1", geometry: { type: "LineString", coordinates: [[-8, 39.5], [-7.9999, 39.5], [-7.9999, 39.5001]] }, properties: { edenStatus: "proposed" } },
    { id: "h", geometry: { type: "Point", coordinates: [-8, 39.5] }, properties: { coordinatePoint: true } },
  ] };
  const [line] = mapLines(mapPlan);
  expect(line).toMatchObject({ id: "row-1", status: "proposed", vertices: 3 });
  expect(line.lengthM).toBeGreaterThan(19); expect(line.lengthM).toBeLessThan(20);
});
