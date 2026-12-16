import { rowLayout, pegWalk, pegCsv, heightAtStage, STAGES, segments, evenMarks, plantingDaySteps, MIN_GAP_M, ILLUSTRATIVE_M, indicativeHeight } from "./rowLayout";
import { quantityFor, SAMPLE_ANSWERS } from "./contourRow";
import { sampleContourRow } from "@/data/contourRowSample";
import { makeT } from "@/i18n/core";
import "@/i18n/strings";

const sample = () => sampleContourRow();

test("evenMarks spreads n marks with half a gap at each end", () => {
  expect(evenMarks(4, 20)).toEqual([2.5, 7.5, 12.5, 17.5]);
  expect(evenMarks(0, 20)).toEqual([]);
});

test("the sample row: counts match quantityFor and every mark is inside the row", () => {
  const row = sample();
  const L = rowLayout(row);
  expect(L.illustrative).toBe(false);
  expect(L.lengthM).toBe(36);
  const fig = L.plants.find(p => p.plantId === "p02");
  expect(fig.layer).toBe("anchor");
  expect(fig.count).toBe(quantityFor(row.members[0], row).count);
  expect(fig.groundSpacing).toBeLessThanOrEqual(5);
  for (const p of L.plants) for (const x of p.positions) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(36); }
  expect(L.pegs).toBe(L.plants.reduce((s, p) => s + p.positions.length, 0));
  expect(fig.code).toBe("A");
});

test("plants in one lane keep the minimum gap between planting holes", () => {
  const row = sample();
  row.members.push({ plantId: "a40", common: "dup", layer: "support", spacingM: 0.5, source: "test" });
  row.members[1] = { ...row.members[1], plantId: "p01" }; // a second support plant in the same lane
  const L = rowLayout(row);
  const lanes = {};
  for (const p of L.plants) (lanes[p.offsetM] = lanes[p.offsetM] || []).push(...p.positions);
  for (const xs of Object.values(lanes)) {
    xs.sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(MIN_GAP_M - 1e-9);
  }
});

test("trees go on the centre line, support plants off it", () => {
  const L = rowLayout(sample());
  expect(L.plants.find(p => p.layer === "anchor").offsetM).toBe(0);
  expect(L.plants.find(p => p.layer === "support").offsetM).toBeGreaterThan(0);
});

test("no usable length: an illustrative 20 m stretch, never pegs", () => {
  const row = sample();
  row.answers.line.length_source = "unknown";
  const L = rowLayout(row);
  expect(L.illustrative).toBe(true);
  expect(L.lengthM).toBe(ILLUSTRATIVE_M);
  expect(L.pegs).toBe(0);
  expect(L.plants.length).toBeGreaterThan(0);
});

test("area-sown plants become a band, not pegs", () => {
  const row = sample();
  row.members.push({ plantId: "p13", common: "Subterranean clover", layer: "ground", spacingM: 0.2, source: "test" });
  const L = rowLayout(row);
  expect(L.bands.map(b => b.plantId)).toEqual(["p13"]);
  expect(L.plants.some(p => p.plantId === "p13")).toBe(false);
  expect(L.bands[0].areaM2).toBe(36 * 1.5);
});

test("a layer the arrangement leaves out is not drawn", () => {
  const row = sample();
  row.answers.arrangement.arrangement = "shrub-based row";
  expect(rowLayout(row).plants.some(p => p.layer === "anchor")).toBe(false);
});

test("pegWalk lists every mark in order along the row", () => {
  const walk = pegWalk(rowLayout(sample()));
  for (let i = 1; i < walk.length; i++) expect(walk[i].x).toBeGreaterThanOrEqual(walk[i - 1].x);
});

test("segments cover the whole row in 20 m stretches", () => {
  expect(segments(36)).toEqual([[0, 20], [20, 36]]);
  expect(segments(12)).toEqual([[0, 12]]);
});

test("planting-day steps: stable ids, peg count, guards only with animal pressure, in both languages", () => {
  const row = sample();
  const L = rowLayout(row);
  const ids = plantingDaySteps(row, L).map(s => s.id);
  expect(ids.slice(0, 5)).toEqual(["gather", "contour", "string", "pegs", "check"]);
  expect(ids.indexOf("anchors")).toBeLessThan(ids.indexOf("support"));
  expect(ids.indexOf("water")).toBeLessThan(ids.indexOf("mulch"));
  expect(ids[ids.length - 1]).toBe("photo");
  expect(plantingDaySteps(row, L).find(s => s.id === "pegs").text).toContain(String(L.pegs));
  const guarded = { ...row, answers: { ...row.answers, existing: { ...(row.answers.existing || {}), pressure: "rabbits" } } };
  expect(plantingDaySteps(guarded, L).some(s => s.id === "guards")).toBe(true);
  const pt = plantingDaySteps(row, L, makeT("pt-PT"));
  expect(pt.map(s => s.id)).toEqual(ids);
  expect(pt[0].text).not.toEqual(plantingDaySteps(row, L)[0].text);
});

test("indicative heights stay modest for herbs and ground covers", () => {
  expect(indicativeHeight("p13", "ground")).toBeLessThanOrEqual(0.4);
  expect(indicativeHeight("p02", "anchor")).toBeGreaterThan(2);
  expect(indicativeHeight("a40", "support")).toBeLessThanOrEqual(1.2); // comfrey is herbaceous whatever its layer
  expect(SAMPLE_ANSWERS.line.length_m).toBe(36);
});

test("the peg CSV has one line per peg, in walking order", () => {
  const L = rowLayout(sample());
  const lines = pegCsv(L).trim().split("\n");
  expect(lines[0]).toBe("mark,plant,latin,lane,offset_m,at_m");
  expect(lines.length - 1).toBe(L.pegs);
  expect(lines[1]).toMatch(/^[A-Z],/);
});

test("succession stages: everything grows towards its mature height, support plants stay cut back", () => {
  const L = rowLayout(sample());
  for (const p of L.plants) {
    const hs = STAGES.map(y => heightAtStage(p, y));
    for (let i = 1; i < hs.length - 1; i++) expect(hs[i]).toBeGreaterThanOrEqual(hs[i - 1] - 1e-9);
    expect(hs[hs.length - 1]).toBe(p.height);
    expect(hs[0]).toBeLessThan(p.height);
  }
  const fig = L.plants.find(p => p.layer === "anchor");
  expect(heightAtStage(fig, 1)).toBeLessThan(heightAtStage(fig, 7));
});

describe("rowSet", () => {
  const { rowSet } = require("./rowLayout");
  const layout = { lengthM: 40, bedWidthM: 1.5, illustrative: false, plants: [{ code: "A", name: "Fig", latin: "Ficus carica", layer: "anchor", count: 5 }, { code: "B", name: "Comfrey", latin: "", layer: "herb", count: 20 }] };
  test("width, area and plant totals for three rows", () => {
    const s = rowSet(layout, { rows: 3, alleyM: 5 });
    expect(s.widthM).toBe(14.5);       // 3 × 1.5 + 2 × 5
    expect(s.areaM2).toBe(580);        // 40 × 14.5
    expect(s.plants.map(p => p.total)).toEqual([15, 60]);
    expect(s.totalPlants).toBe(75);
    expect(s.dropM).toBeNull();
  });
  test("drop between rows follows the slope along the ground", () => {
    const s = rowSet(layout, { rows: 2, alleyM: 5, slopePct: 20 });
    expect(s.dropM).toBeCloseTo(6.5 * 0.2 / Math.sqrt(1.04), 2);
  });
  test("one row has no alley and nonsense input is kept in range", () => {
    expect(rowSet(layout, { rows: 1, alleyM: 5 }).widthM).toBe(1.5);
    const s = rowSet(layout, { rows: "99", alleyM: -3 });
    expect(s.rows).toBe(12); expect(s.alleyM).toBe(0.5);
  });
});
