import { parseCsv, detectColumns, matchPlant, parseQty, buildPreview, confirmedEntries } from "./wishlistCsv";
import { emptyDesign, addSpecies, ensureDesign } from "@/design/model";

test("CSV: comma, semicolon, tab, quotes, BOM and CRLF", () => {
  expect(parseCsv('﻿name,qty\r\n"Fig, black",3\r\n').rows).toEqual([["name", "qty"], ["Fig, black", "3"]]);
  expect(parseCsv("nome;quantidade\nFigueira;2\n").delimiter).toBe(";");
  expect(parseCsv("a\tb\nc\td").rows).toEqual([["a", "b"], ["c", "d"]]);
  expect(parseCsv('x\n"say ""hi"""').rows[1]).toEqual(['say "hi"']);
});

test("columns are found by English or Portuguese headers, or guessed without a header", () => {
  expect(detectColumns([["Common name", "Scientific name", "Qty", "Notes"]]).map).toEqual({ common: 0, latin: 1, qty: 2, notes: 3 });
  expect(detectColumns([["Nome", "Nome científico", "Quantidade"]]).map).toMatchObject({ common: 0, latin: 1, qty: 2 });
  expect(detectColumns([["Fig", "3"], ["Pear", "2"]])).toEqual({ header: false, map: { common: 0, qty: 1 } });
});

test("matching: scientific first, then English, then Portuguese; cultivars and plurals; spelling is only a suggestion", () => {
  expect(matchPlant("", "Ficus carica 'Brown Turkey'")).toMatchObject({ how: "latin" });
  expect(matchPlant("Pear", "")).toMatchObject({ how: "common" });
  expect(matchPlant("Persimmon", "").plant.latin).toBe("Diospyros kaki");
  expect(matchPlant("Romãzeira", "").plant.latin).toBe("Punica granatum");
  expect(matchPlant("figueiras", "").plant.latin).toBe("Ficus carica");
  expect(matchPlant("Amendoeira", "")).toMatchObject({ how: "portuguese" });
  expect(matchPlant("Persimon", "")).toMatchObject({ how: "suggestion" });
  expect(matchPlant("Moon plant", "")).toEqual({ plant: null, how: "none" });
});

test("quantities are whole numbers or flagged, never guessed", () => {
  expect(parseQty("12")).toEqual({ qty: 12, flag: null });
  expect(parseQty("3-5")).toEqual({ qty: null, flag: "unclear" });
  expect(parseQty("2.5")).toEqual({ qty: null, flag: "unclear" });
  expect(parseQty("")).toEqual({ qty: null, flag: null });
});

test("preview keeps client text, flags duplicates, unmatched plants and legal restrictions", () => {
  const csv = "Plant;Scientific name;Qty;Notes\nFig;;3;by the house\nFigueira;;2;\nMoon plant;;1;\nNasturtium;Tropaeolum majus;5;\nPear;;a few;";
  const pv = buildPreview(csv, { jurisdiction: "PT-mainland" });
  expect(pv.lines).toHaveLength(5);
  const [fig, figueira, moon, nast, pear] = pv.lines;
  expect(fig).toMatchObject({ plantId: "p02", qty: 3, notes: "by the house", origin: "client" });
  expect(fig.clientText).toBe("Fig · 3 · by the house");
  expect(figueira.duplicateOf).toBe(1);
  expect(moon).toMatchObject({ plantId: null, how: "none", customName: "Moon plant" });
  expect(moon.checks).toContain("not-in-catalogue");
  expect(nast.checks).toContain("legal-restricted");
  expect(nast.origin).toBe("experimental");
  expect(pear).toMatchObject({ qty: null, qtyFlag: "unclear" });
  // outside Portugal nothing is called "allowed": the legal check says it did not run
  expect(buildPreview("Fig", { jurisdiction: "unknown" }).lines[0].checks).toContain("legal-not-checked");
});

test("confirming adds to the registry, merges duplicates and keeps every original line", () => {
  const pv = buildPreview("Plant,Qty\nFig,3\nFigueira,2\nMoon plant,1", {});
  let d = addSpecies(emptyDesign(), confirmedEntries(pv));
  expect(d.species.p02).toMatchObject({ requestedQty: 5, origin: "client" });
  expect(d.species.p02.clientText).toEqual(["Fig · 3", "Figueira · 2"]);
  expect(d.species["custom:moon-plant"]).toMatchObject({ plantId: null, customName: "Moon plant", requestedQty: 1 });
  d = addSpecies(d, [{ plantId: "p02", requestedQty: 4, clientText: "Fig 4" }], { mode: "replace" });
  expect(d.species.p02.requestedQty).toBe(4);
  expect(d.species.p02.clientText).toHaveLength(3);
});

test("older projects without a design section get an empty one, untouched otherwise", () => {
  const d = ensureDesign({ canvas: { features: [1] } });
  expect(d).toMatchObject({ version: 1, units: "m", basemaps: [], species: {}, activeScenario: "A" });
  expect(ensureDesign({ design: { species: { p02: {} } } }).species.p02).toEqual({});
});
