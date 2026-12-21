import { companionReply, compactContext, missingIds, detectIntent } from "./companion";
import { FIELD_GUIDES, guideSections, guideForText, SECTIONS } from "@/data/fieldGuides";
import { sampleContourRow } from "@/data/contourRowSample";
import { getDict, makeT } from "@/i18n/core";
import "@/i18n/strings";

const sampleProject = () => ({ id: "p", name: "Sample", state: { contourRow: sampleContourRow() } });
const noRawKey = (s) => expect(s).not.toMatch(/\b(co|fg|mentor)\.[a-z]+\.[a-zA-Z_.]+/);

test("every field guide section has its text in English and Portuguese, and sources with links", () => {
  const dict = getDict();
  for (const g of FIELD_GUIDES) {
    for (const k of ["title", "when", "summary"]) for (const lang of ["en", "pt"]) expect([g.id, k, lang, !!dict[lang][`fg.${g.id}.${k}`]]).toEqual([g.id, k, lang, true]);
    for (const s of SECTIONS) {
      expect(g.sections[s]).toBeGreaterThan(0);
      for (let i = 1; i <= g.sections[s]; i++) for (const lang of ["en", "pt"]) expect([`fg.${g.id}.${s}.${i}`, lang, !!dict[lang][`fg.${g.id}.${s}.${i}`]]).toEqual([`fg.${g.id}.${s}.${i}`, lang, true]);
      // no stray extra item beyond the declared count
      expect(dict.en[`fg.${g.id}.${s}.${g.sections[s] + 1}`]).toBeUndefined();
    }
    expect(g.sources.length).toBeGreaterThan(1);
    for (const src of g.sources) expect(src.url).toMatch(/^https:\/\//);
  }
});

test("the rolling-dip spacing table is Keller & Sherar Table 7.1, closer on erodible soil and on steeper grades", () => {
  const roads = FIELD_GUIDES.find(g => g.id === "roads");
  expect(roads.spacing.rows[0]).toEqual({ grade: "0–3", stable: 120, erodible: 75 });
  for (let i = 1; i < roads.spacing.rows.length; i++) expect(roads.spacing.rows[i].stable).toBeLessThan(roads.spacing.rows[i - 1].stable);
  for (const r of roads.spacing.rows) expect(r.erodible).toBeLessThan(r.stable);
  expect(roads.sources.some(s => s.id === "keller")).toBe(true);
});

test("guideSections follows the language", () => {
  const en = guideSections("roads", makeT("en")), pt = guideSections("roads", makeT("pt-PT"));
  expect(en.map(s => s.id)).toEqual(SECTIONS);
  expect(pt[0].title).toBe("Desenho: onde e porquê");
  expect(guideSections("roads", makeT("pt-BR"))[0].title).toBe("Projeto: onde e por quê");
});

test("free text finds the right guide in English and Portuguese", () => {
  expect(guideForText("How far apart should rolling dips be on my track?")).toBe("roads");
  expect(guideForText("A água desce pelo estradão e abre sulcos")).toBe("roads");
  expect(guideForText("Vem aí uma tempestade, o que faço?")).toBe("rain");
  expect(guideForText("heavy rain tomorrow")).toBe("rain");
  expect(guideForText("o que fazer no inverno com geada")).toBe("winter");
  expect(guideForText("which apple variety")).toBeNull();
});

test("starter buttons open their guide whatever the words", () => {
  for (const [intent, guide] of [["rain", "rain"], ["roads", "roads"], ["winterGuide", "winter"]]) {
    const r = companionReply({ project: {}, message: "x", intent, lang: "en" });
    expect(r.guide).toBe(guide);
    expect(r.answer).toBe(makeT("en")(`fg.${guide}.summary`));
  }
});

test("row questions use the row's own facts, and say the answers are a sample", () => {
  const r = companionReply({ project: sampleProject(), message: "", intent: "observe", lang: "en" });
  expect(r.answer).toMatch(/^Before planting, I would observe/);
  expect(r.answer).toMatch(/sample answers/);
  expect(r.mode).toBe("local-rules");
  expect(r.truth_note_id).toBe("truth");
  noRawKey(r.answer);
  const d = companionReply({ project: sampleProject(), message: "", intent: "diversity", lang: "en" });
  expect(d.answer).toMatch(/Fig/);
});

test("winter inside a row: the row's planting window first, then the winter guide", () => {
  const r = companionReply({ project: sampleProject(), message: "What should I do this winter?", lang: "en" });
  expect(r.guide).toBe("winter");
  expect(r.answer).toMatch(/northern Mediterranean climate/);
  expect(r.answer).toMatch(/main planting and growing season/);
});

test("answers in Portuguese with no raw keys, for every intent and language", () => {
  for (const lang of ["en", "pt-PT", "pt-BR"]) for (const intent of ["observe", "diversity", "water", "winter", "assumptions", "next", "rain", "roads", "winterGuide", undefined]) {
    const r = companionReply({ project: sampleProject(), message: "o que fazer?", intent, lang });
    expect(r.answer.length).toBeGreaterThan(40);
    noRawKey(r.answer);
    r.missing.forEach(noRawKey);
  }
  expect(companionReply({ project: sampleProject(), intent: "observe", lang: "pt-PT" }).answer).toMatch(/^Antes de plantar/);
});

test("without a project the Companion still answers and names what it needs", () => {
  const r = companionReply({ project: {}, message: "Where should the pond go?", lang: "en" });
  expect(r.answer).toMatch(/your site/);
  expect(r.guide).toBe("rain");
  expect(r.missing_ids).toEqual(expect.arrayContaining(["where_land", "goal"]));
});

test("only structured facts are read: free-text notes never reach the context", () => {
  const p = sampleProject();
  p.state.contourRow.answers.existing = { ...(p.state.contourRow.answers.existing || {}), access: "SECRET neighbour note" };
  expect(JSON.stringify(compactContext(p))).not.toMatch(/SECRET/);
  expect(missingIds(compactContext(p))).toEqual(expect.any(Array));
  expect(detectIntent("what is the smallest next step?")).toBe("next");
});
