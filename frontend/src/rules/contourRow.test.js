import {
  rowLength, candidatesFor, quantityFor, suggestionsFor, acceptSuggestion, undoLast, establishmentPlan,
  nextVisitChecklist, provenanceSummary, emptyContourRow, SAMPLE_ANSWERS, LAYERS, arrangementOf, layerTotals, legalNotice, QUESTION_GROUPS, optionLabel, UNKNOWN, localizeGroups,
} from "./contourRow";
import { legalStatusFor, jurisdictionOf, BLOCKING } from "./legal";
import { PLANTS } from "@/data/plants";
import { makeT, getDict } from "@/i18n/core";
import { slug } from "@/i18n/slug";
import { mapLines } from "@/lib/mapFeatures";

const withAnswers = (answers, extra = {}) => ({ ...emptyContourRow(), answers, ...extra });
const ARR = { arrangement: { arrangement: "productive anchors with support plants" } };

test("quantities are never produced from an unknown or unsourced length", () => {
  expect(rowLength(withAnswers({})).usable).toBe(false);
  expect(rowLength(withAnswers({ line: { length_m: 30 } })).usable).toBe(false);
  expect(rowLength(withAnswers({ line: { length_m: 30, length_source: "unknown" } })).usable).toBe(false);
  expect(rowLength(withAnswers({ line: { length_m: 30, length_source: "measured (tape or wheel)" } }))).toMatchObject({ usable: true, source: "measured" });
  expect(rowLength(withAnswers({ line: { length_m: 30, length_source: "map estimate" } })).source).toMatch(/approximate/);
  const q = quantityFor({ plantId: "p02", layer: "anchor" }, withAnswers({ line: { length_m: 30 }, ...ARR }));
  expect(q.mode).toBe("none");
});

test("count quantities follow length and spacing, with the spacing range shown", () => {
  const row = withAnswers({ line: { length_m: 30, length_source: "measured (tape or wheel)" }, ...ARR });
  const q = quantityFor({ plantId: "p02", layer: "anchor", spacingM: 5 }, row); // fig, range 4–7 m
  expect(q).toMatchObject({ mode: "count", count: 6, min: 5, max: 8 });
  expect(q.text).toMatch(/measured length/);
});

test("area-sown plants need a bed width and point to the supplier's seeding rate", () => {
  const noWidth = quantityFor({ plantId: "p13", layer: "ground" }, withAnswers({ line: { length_m: 30, length_source: "estimated (paced or guessed)" }, ...ARR }));
  expect(noWidth.areaM2).toBeNull();
  const withWidth = quantityFor({ plantId: "p13", layer: "ground" }, withAnswers({ line: { length_m: 30, length_source: "estimated (paced or guessed)", bed_width_m: 1.5 }, ...ARR }));
  expect(withWidth.areaM2).toBe(45);
  expect(withWidth.text).toMatch(/seed supplier/);
});

test("legally listed species are never offered in Portugal, and say why; other places are 'not checked', not 'permitted'", () => {
  const ids = new Set();
  for (const layer of LAYERS) {
    const { fits, excluded } = candidatesFor(layer.id, withAnswers(SAMPLE_ANSWERS));
    fits.forEach(c => expect(BLOCKING.has(c.legal.status)).toBe(false));
    excluded.filter(e => e.legal).forEach(e => { ids.add(e.plant.id); expect(e.reason).toMatch(/DL 92\/2019/); });
  }
  expect([...ids].sort()).toEqual(expect.arrayContaining(["a99", "a91", "p18"]));
  // same plants, country unknown: offered, but each carries the "not checked" note and never a "permitted" claim
  const unknown = candidatesFor("anchor", withAnswers({ ...SAMPLE_ANSWERS, place: { ...SAMPLE_ANSWERS.place, country: UNKNOWN } }));
  expect(unknown.excluded.filter(e => e.legal)).toHaveLength(0);
  unknown.fits.forEach(c => expect(c.check.join(" ")).toMatch(/not checked/i));
});

test("legal matching: exact scientific names, Madeira-only entries, genus records and unresolved synonyms", () => {
  const P = (latin) => ({ latin });
  expect(legalStatusFor(P("Tropaeolum majus"), "PT-mainland").status).toBe("restricted");
  expect(legalStatusFor(P("Opuntia ficus-indica"), "PT-mainland").status).toBe("synonym_unconfirmed");
  expect(legalStatusFor(P("Amaranthus spp."), "PT-mainland").status).toBe("genus_partial");
  expect(legalStatusFor(P("Ficus carica"), "PT-mainland").status).toBe("not_in_list");
  expect(legalStatusFor(P("Ficus carica"), "unknown").status).toBe("not_checked");
  expect(legalStatusFor(P("Ficus carica"), "other").status).toBe("not_checked");
  // a Madeira-only entry is not a mainland restriction
  const madeira = JSON.parse(JSON.stringify(require("@/data/legalRegistry.pt").LEGAL_ENTRIES_PT.find(e => e.scope === "PT-Madeira")));
  expect(legalStatusFor(P(madeira.name), "PT-mainland")).toMatchObject({ status: "not_in_list", madeiraOnly: true });
  expect(jurisdictionOf(withAnswers({ place: { country: "Portugal (mainland)" } }))).toBe("PT-mainland");
  expect(jurisdictionOf(withAnswers({}))).toBe("unknown");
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

test("no quantity is calculated until the arrangement is chosen; the arrangement decides which layers are counted", () => {
  const line = { length_m: 30, length_source: "measured (tape or wheel)" };
  const none = withAnswers({ line });
  expect(quantityFor({ plantId: "p02", layer: "anchor" }, none)).toMatchObject({ mode: "none", reason: "arrangement" });
  const shrubs = withAnswers({ line, arrangement: { arrangement: "shrub-based row" } });
  expect(arrangementOf(shrubs)).toBe("shrubs");
  expect(quantityFor({ plantId: "p02", layer: "anchor" }, shrubs)).toMatchObject({ mode: "none", reason: "role" });
  expect(quantityFor({ plantId: "p09", layer: "shrub" }, shrubs).mode).toBe("count");
  const existing = withAnswers({ line, arrangement: { arrangement: "using existing trees" } });
  expect(quantityFor({ plantId: "p02", layer: "anchor" }, existing).text).toMatch(/already grow/);
  const first = withAnswers({ line, arrangement: { arrangement: "support plants first, anchors later" } });
  expect(quantityFor({ plantId: "p02", layer: "anchor" }, first)).toMatchObject({ mode: "count", later: true });
  expect(arrangementOf(withAnswers({ line, arrangement: { arrangement: UNKNOWN } }))).toBeNull();
  const row = withAnswers({ line, ...ARR }, { members: [{ plantId: "p02", layer: "anchor", spacingM: 5 }, { plantId: "p01", layer: "anchor", spacingM: 6 }] });
  expect(layerTotals(row).find(l => l.layer === "anchor")).toMatchObject({ plants: 2, count: 11 });
});

test("no anchor tree is required: a shrub-based row gets a plan and no 'add support' tree nag", () => {
  const row = withAnswers({ ...SAMPLE_ANSWERS, arrangement: { arrangement: "shrub-based row" } }, { members: [{ plantId: "p09", layer: "shrub", spacingM: 0.8 }] });
  expect(suggestionsFor(row).find(s => s.id === "add-support")).toBeUndefined();
  expect(establishmentPlan(row).phases.find(p => p.id === "planting").tasks[1]).toMatch(/support plants and shrubs first/);
});

describe("Portuguese: same advice, translated words", () => {
  const dict = getDict();
  const langs = ["en", "pt-BR", "pt-PT"];
  const bits = (lang) => { const t = makeT(lang); const row = withAnswers({ ...SAMPLE_ANSWERS }, { members: [{ plantId: "p02", layer: "anchor", spacingM: 5 }] });
    return { t, row, cand: LAYERS.map(l => candidatesFor(l.id, row, 11, t)), plan: establishmentPlan(row, 11, t), sugg: suggestionsFor(row, t), visit: nextVisitChecklist(row, t), prov: provenanceSummary(row, t), q: quantityFor(row.members[0], row, t) }; };
  const strip = (o) => JSON.stringify(o);
  test("candidates, ids and quantities are identical in every language; language never changes advice", () => {
    const [en, br, pt] = langs.map(bits);
    const ids = (b) => b.cand.map(c => ({ fits: c.fits.map(f => f.plant.id), ex: c.excluded.map(e => e.plant.id) }));
    expect(ids(br)).toEqual(ids(en)); expect(ids(pt)).toEqual(ids(en));
    const nums = (b) => ({ count: b.q.count, min: b.q.min, max: b.q.max, now: b.cand.flatMap(c => c.fits.map(f => f.plantNow?.isNow)), cal: b.plan.calendarApplies, sg: b.sugg.map(s => s.id), tasks: b.plan.phases.map(p => p.tasks.length) });
    expect(nums(br)).toEqual(nums(en)); expect(nums(pt)).toEqual(nums(en));
  });
  test("pt-BR and pt-PT output has no English leftovers or unfilled placeholders, and no 'undefined'", () => {
    for (const lang of ["pt-BR", "pt-PT"]) {
      const b = bits(lang);
      const all = strip([b.plan, b.sugg, b.visit, b.prov, b.q, b.cand.map(c => c.fits.slice(0, 3).map(f => ({ r: f.role, w: f.why, c: f.check.filter(x => !/Evid/.test(x)) })))]);
      expect(all).not.toMatch(/\{\w+\}|undefined|NaN|\[object/);
      expect(all).not.toMatch(/\b(Walk the line|Water each plant|Chop and drop|Planting|Measure the planting line)\b/);
    }
  });
  test("every question, option, layer and window has a Portuguese string for both variants", () => {
    const missing = [];
    for (const lang of ["pt-BR", "pt-PT"]) {
      const t = makeT(lang);
      for (const g of QUESTION_GROUPS) { for (const k of ["title", "why"]) if (!t.has(`cr.g.${g.id}.${k}`)) missing.push(`${lang}:g.${g.id}.${k}`);
        for (const f of g.fields) { if (!t.has(`cr.f.${f.k}`)) missing.push(`${lang}:f.${f.k}`);
          for (const o of f.options || []) if (o !== UNKNOWN && !t.has(`cr.o.${slug(o)}`)) missing.push(`${lang}:o.${slug(o)}`); } }
      for (const l of LAYERS) for (const k of ["title", "why"]) if (!t.has(`cr.layer.${l.id}.${k}`)) missing.push(`${lang}:layer.${l.id}.${k}`);
    }
    expect(missing).toEqual([]);
    // stored values are unchanged by translation
    const groups = localizeGroups(makeT("pt-PT"));
    expect(groups.find(g => g.id === "place").fields.find(f => f.k === "frost").options.map(o => o.value)).toEqual(["none", "light (to about −3 °C)", "hard (below about −5 °C)", UNKNOWN]);
  });
  test("decimal comma in Portuguese display, never in stored numbers", () => {
    const row = withAnswers({ line: { length_m: 12.5, length_source: "measured (tape or wheel)" } });
    expect(rowLength(row, makeT("pt-PT")).label).toMatch(/12,5 m/);
    expect(rowLength(row, makeT("en")).label).toMatch(/12\.5 m/);
    expect(row.answers.line.length_m).toBe(12.5);
  });
  test("the dictionary has an English source for every rules key", () => { expect(Object.keys(dict.en).filter(k => k.startsWith("cr.")).length).toBeGreaterThan(250); });
  test("every catalogue role and planting-window label that can reach the pilot has a translation", () => {
    const { roleForPlant } = require("@/rules/syntropicDesign");
    const t = makeT("pt-PT"); const miss = new Set();
    for (const p of PLANTS) { if (!t.has(`cr.role.${slug(roleForPlant(p))}`)) miss.add(roleForPlant(p)); }
    expect([...miss]).toEqual([]);
  });

  test("every caution the catalogue can show has a Portuguese translation (safety-critical, no English-only warnings)", () => {
    const { plantingWindowFor } = require("@/rules/syntropicDesign");
    for (const lang of ["pt-BR", "pt-PT"]) {
      const t = makeT(lang); const miss = new Set();
      for (const p of PLANTS) {
        (p.cautions || []).forEach(c => { if (!t.has(`caut.${slug(c)}`) || t(`caut.${slug(c)}`) === c) miss.add(c); });
        const w = plantingWindowFor(p, {}, 1).label; if (!t.has(`cr.win.${slug(w)}`)) miss.add(w);
        if (!t.has(`cr.ev.${slug(p.evidence)}`)) miss.add(p.evidence);
      }
      expect([...miss]).toEqual([]);
    }
  });
});

test("the legal notice always names the verification date (no unfilled placeholder) in every language", () => {
  const row = withAnswers(SAMPLE_ANSWERS);
  for (const lang of ["en", "pt-BR", "pt-PT"]) expect(legalNotice(row, makeT(lang))).toMatch(/2026-11-28/);
  for (const lang of ["en", "pt-BR", "pt-PT"]) for (const r of [row, withAnswers({}), withAnswers({ place: { country: "another country" } })]) expect(legalNotice(r, makeT(lang))).not.toMatch(/\{\w+\}/);
});
