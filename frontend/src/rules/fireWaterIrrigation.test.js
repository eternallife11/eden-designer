import { flammabilityOf, distanceToPolygon, checkFireZone, fireBufferBands, checkFireBuffer, fireSettings } from "./fire";
import { FIRE_RULES_PT, FIRE_SOURCES } from "@/data/fireRules.pt";
import { pruneHeightM, shrubMaxHeightM } from "./fire";
import {
  pipeInnerDiameter, velocity, maxFlowLpm, suggestPipe, headLossHW, mainLineLoss, christiansenF,
  maxLateralLength, zoneFlowLpm, checkZone, groupZones, runtimeMinutes, pressureVessel,
} from "./irrigation";
import { IRRIGATION_LINKS } from "@/data/irrigationRefs";
import { roundTankLitres, rectTankLitres, roofHarvestLitres, pondVolume, dryDaysCovered, polygonAreaM2, TANK_TYPES } from "./water";

const house = [[0, 0], [10, 0], [10, 8], [0, 8]];

describe("fire rules data", () => {
  test("every rule names a known source and a kind; law values carry the article", () => {
    for (const r of Object.values(FIRE_RULES_PT)) {
      expect(FIRE_SOURCES[r.source]).toBeTruthy();
      expect(["law", "law_summary", "municipal_guidance", "practitioner", "not_checked"]).toContain(r.kind);
      if (r.kind === "not_checked") expect(r.value).toBeNull();
      else expect(typeof r.value).toBe("number");
      if (r.kind === "law") expect(r.ref).toMatch(/art\./);
    }
    expect(FIRE_RULES_PT.immediateZoneM.value).toBe(2);
    expect(FIRE_RULES_PT.crownSpacingNearM.value).toBe(4);
  });
  test("pruning and shrub limits (Despacho 675/2026)", () => {
    expect(pruneHeightM(6)).toBe(3);
    expect(pruneHeightM(12)).toBe(4);
    expect(pruneHeightM(0)).toBeNull();
    expect(shrubMaxHeightM(15)).toBe(1.25);
    expect(shrubMaxHeightM(45)).toBe(0.45);
    expect(shrubMaxHeightM(95)).toBe(0.25);
  });
  test("project settings override defaults", () => {
    expect(fireSettings({ openFirebreakM: 15 }).openFirebreakM).toBe(15);
    expect(fireSettings().buildingZoneM).toBe(50);
  });
});

describe("flammability", () => {
  test("genus and species matching, unknown stays unknown", () => {
    expect(flammabilityOf("Eucalyptus globulus").level).toBe("high");
    expect(flammabilityOf("Quercus suber").level).toBe("low");
    expect(flammabilityOf("Quercus coccifera").level).toBe("unknown");
    expect(flammabilityOf("").level).toBe("unknown");
    expect(flammabilityOf("Eucalyptus globulus").status).toBe("to_verify");
  });
});

describe("fire zone around buildings", () => {
  test("distance to a building outline", () => {
    expect(distanceToPolygon([5, 4], house)).toBe(0);
    expect(distanceToPolygon([13, 4], house)).toBeCloseTo(3);
    expect(distanceToPolygon([13, 12], house)).toBeCloseTo(5);
  });
  test("inert 2 m strip, 5 m crown distance and 4 m crown gaps near the house", () => {
    const plants = [
      { id: "in", x: 11, y: 4, latin: "Lavandula stoechas", crownM: 1 },   // edge 0.5 m
      { id: "a", x: 17, y: 4, latin: "Quercus suber", crownM: 6 },          // edge 4 m
      { id: "b", x: 10, y: 20, latin: "Quercus suber", crownM: 6 },         // edge 9 m, alone
      { id: "c", x: 26, y: 4, latin: "Quercus suber", crownM: 4 },          // edge 14 m, outside the 10 m zone
      { id: "d", x: 30, y: 4, latin: "Quercus suber", crownM: 4 },
    ];
    const { warnings } = checkFireZone({ buildings: [house], plants });
    const by = t => warnings.filter(w => w.type === t).map(w => w.plantIds.join("+"));
    expect(by("in_immediate_zone")).toEqual(["in"]);
    expect(by("crown_near_building")).toEqual(["a"]);
    expect(by("crowns_too_close")).toEqual(["in+a"]);
    expect(by("crowns_too_close")).not.toContain("c+d");
  });
  test("agricultural territory uses the 10 m strip", () => {
    const plants = [{ id: "e", x: 30, y: 4, latin: "Eucalyptus globulus", crownM: 6 }];
    expect(checkFireZone({ buildings: [house], plants }).warnings.some(w => w.type === "high_flammability")).toBe(true);
    expect(checkFireZone({ buildings: [house], plants, zoneKind: "agricultural" }).warnings).toEqual([]);
  });
  test("eucalyptus in the zone is flagged and crowns closer than 10 m apart are flagged", () => {
    const plants = [
      { id: "e1", x: 30, y: 4, latin: "Eucalyptus globulus", crownM: 6 },
      { id: "e2", x: 38, y: 4, latin: "Eucalyptus globulus", crownM: 6 }, // gap 8 − 6 = 2 m
      { id: "far", x: 200, y: 4, latin: "Eucalyptus globulus", crownM: 6 },
    ];
    const { warnings } = checkFireZone({ buildings: [house], plants });
    expect(warnings.filter(w => w.type === "high_flammability").length).toBe(2);
    const close = warnings.find(w => w.type === "eucalyptus_pine_spacing");
    expect(close.plantIds).toEqual(["e1", "e2"]);
    expect(close.distanceM).toBe(2);
    expect(warnings.some(w => w.plantIds.includes("far"))).toBe(false);
  });
  test("missing crown size is reported, not silently assumed", () => {
    const { warnings } = checkFireZone({ buildings: [house], plants: [{ id: "x", x: 30, y: 4, latin: "Quercus suber" }] });
    expect(warnings.find(w => w.type === "crown_unknown").plantIds).toEqual(["x"]);
  });
});

describe("forestry buffer next to eucalyptus", () => {
  test("bands: open, then green, then normal", () => {
    const b = fireBufferBands();
    expect(b.map(x => x.band)).toEqual(["open", "green", "normal"]);
    expect(b[0].toM).toBe(12);
    expect(b[1].toM).toBe(22);
  });
  test("trees in the open strip and flammable or unrated plants in the green strip are flagged", () => {
    const edge = [[0, 0], [100, 0]];
    const plants = [
      { id: "open", x: 10, y: 5, latin: "Quercus suber" },
      { id: "greenBad", x: 10, y: 15, latin: "Acacia dealbata" },
      { id: "greenUnrated", x: 20, y: 15, latin: "Prunus avium" },
      { id: "greenOk", x: 30, y: 15, latin: "Quercus suber" },
      { id: "normal", x: 30, y: 30, latin: "Acacia dealbata" },
    ];
    const types = Object.fromEntries(checkFireBuffer({ edge, plants }).warnings.map(w => [w.plantIds[0], w.type]));
    expect(types).toEqual({ open: "in_open_firebreak", greenBad: "flammable_in_green_firebreak", greenUnrated: "unrated_in_green_firebreak" });
  });
});

describe("pipes", () => {
  test("50 mm SDR 11 PE: inside diameter ~40.9 mm and ~118 L/min at 1.5 m/s", () => {
    const id = pipeInnerDiameter(50, 11);
    expect(id).toBeCloseTo(40.9, 1);
    expect(Math.round(maxFlowLpm(id))).toBe(118);
    expect(velocity(maxFlowLpm(id), id)).toBeCloseTo(1.5, 5);
  });
  test("suggestPipe picks the smallest size within the speed limit", () => {
    expect(suggestPipe(100).odMm).toBe(50);
    expect(suggestPipe(130).odMm).toBe(63);
    expect(suggestPipe(5000)).toBeNull();
  });
  test("Hazen-Williams: ~1.8 m per 100 m for 1 L/s in 40.9 mm PE (C 140)", () => {
    expect(headLossHW(60, 40.9, 100)).toBeCloseTo(1.82, 1);
    expect(headLossHW(0, 40.9, 100)).toBe(0);
  });
  test("a ring main loses far less than a dead-end branch of the same length", () => {
    const branch = mainLineLoss({ flowLpm: 100, idMm: 40.9, lengthM: 300 });
    const ring = mainLineLoss({ flowLpm: 100, idMm: 40.9, lengthM: 300, layout: "ring" });
    expect(ring.lossM / branch.lossM).toBeCloseTo(Math.pow(0.5, 1.852) * 0.5, 2);
  });
});

describe("drip laterals and zones", () => {
  test("Christiansen F tends to 1/(m+1) for many outlets", () => {
    expect(christiansenF(1)).toBe(1);
    expect(christiansenF(1000)).toBeCloseTo(1 / 2.852, 2);
  });
  test("max dripline run is finite, grows with pressure, and is marked as an estimate", () => {
    const low = maxLateralLength({ dripperLph: 2, spacingM: 0.3, inletBar: 1 });
    const high = maxLateralLength({ dripperLph: 2, spacingM: 0.3, inletBar: 2 });
    expect(low.lengthM).toBeGreaterThan(20);
    expect(low.lengthM).toBeLessThan(300);
    expect(high.lengthM).toBeGreaterThan(low.lengthM);
    expect(low.estimate).toBe(true);
  });
  test("zone flow, the 80% check and grouping", () => {
    expect(zoneFlowLpm({ driplineM: 300, spacingM: 0.3, dripperLph: 2 })).toBeCloseTo(33.33, 1);
    expect(checkZone({ zoneLpm: 40, sourceLpm: 60 }).ok).toBe(true);
    expect(checkZone({ zoneLpm: 50, sourceLpm: 60 }).ok).toBe(false);
    expect(checkZone({ zoneLpm: 50 }).ok).toBeNull();
    const groups = groupZones([{ id: "a", lpm: 30 }, { id: "b", lpm: 20 }, { id: "c", lpm: 25 }], 60);
    for (const g of groups) expect(g.lpm).toBeLessThanOrEqual(48);
    expect(groups.flatMap(g => g.ids).sort()).toEqual(["a", "b", "c"]);
  });
  test("runtime", () => {
    expect(runtimeMinutes({ litres: 600, flowLpm: 20 })).toBe(30);
    expect(runtimeMinutes({ litres: 600, flowLpm: 0 })).toBeNull();
  });
  test("pressure vessel: 40 L/min pump, 2–3.5 bar, 1 min run → ~120 L, next standard 150 L", () => {
    const v = pressureVessel({ pumpLpm: 40, startBar: 2, stopBar: 3.5 });
    expect(v.drawdownL).toBe(40);
    expect(v.totalL).toBe(120);
    expect(v.standardL).toBe(150);
    expect(v.prechargeBar).toBe(1.8);
    expect(pressureVessel({ pumpLpm: 40, startBar: 3, stopBar: 2 })).toBeNull();
  });
  test("supplier links are https and include Rain Bird, Hunter and Netafim", () => {
    const ids = IRRIGATION_LINKS.map(l => l.id);
    for (const id of ["rainbird", "hunter", "netafim"]) expect(ids).toContain(id);
    for (const l of IRRIGATION_LINKS) expect(l.url).toMatch(/^https:\/\//);
  });
});

describe("water storage", () => {
  test("tank volumes", () => {
    expect(roundTankLitres({ diameterM: 2, heightM: 2 })).toBe(6283);
    expect(rectTankLitres({ lengthM: 3, widthM: 2, heightM: 1.5 })).toBe(9000);
    expect(roundTankLitres({ diameterM: 0, heightM: 2 })).toBe(0);
  });
  test("roof harvest: 100 m² × 800 mm × 0.8 = 64 000 L", () => {
    expect(roofHarvestLitres({ roofM2: 100, rainMm: 800 })).toBe(64000);
  });
  test("pond volume uses average depth; max depth only gives a labelled estimate", () => {
    expect(pondVolume({ areaM2: 200, avgDepthM: 1.2 })).toEqual({ litres: 240000, estimate: false });
    expect(pondVolume({ areaM2: 200, maxDepthM: 2 })).toEqual({ litres: 200000, estimate: true });
  });
  test("dry days and polygon area", () => {
    expect(dryDaysCovered({ litres: 10000, dailyUseL: 300 })).toBe(33);
    expect(polygonAreaM2([[0, 0], [10, 0], [10, 20], [0, 20]])).toBe(200);
  });
  test("tank types cover metal, concrete and plastic", () => {
    expect(new Set(TANK_TYPES.map(t => t.material))).toEqual(new Set(["metal", "concrete", "plastic"]));
  });
});
