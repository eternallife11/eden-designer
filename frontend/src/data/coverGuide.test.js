import { PLANT_MAP } from "@/data/plants";
import { COVER_GUIDE, CIRCLES, GROUPS, GUIDE_SOURCES, GUIDE_BY_KEY, fitReasons, suggestedPicks } from "./coverGuide";
import { BUILT_IN_CUSTOM } from "@/design/rowBuilder";
import { legalStatusFor, BLOCKING } from "@/rules/legal";

const named = BUILT_IN_CUSTOM.map(c => c.key);
test("every guide plant exists, once, with a note in both languages and a source", () => {
  expect(new Set(COVER_GUIDE.map(g => g.key)).size).toBe(COVER_GUIDE.length);
  for (const g of COVER_GUIDE) {
    expect([g.note.en, !!PLANT_MAP[g.key] || named.includes(g.key)]).toEqual([g.note.en, true]);
    expect(g.note.pt.length).toBeGreaterThan(20); expect(g.zones).toMatch(/^[DMW]+$/); expect(GROUPS).toContain(g.group);
    expect(g.sources.length).toBeGreaterThan(0); for (const s of g.sources) expect(GUIDE_SOURCES[s]).toBeTruthy();
  }
});
test("no plant in the circles is blocked by Portugal's invasive list", () => {
  for (const g of COVER_GUIDE) { const p = PLANT_MAP[g.key]; if (p) expect([p.latin, BLOCKING.has(legalStatusFor(p, "PT-mainland").status)]).toEqual([p.latin, false]); }
});
test("each petal holds 7 to 9 plants, so it stays readable on a phone", () => {
  for (const c of CIRCLES) for (const g of c.groups) { const n = COVER_GUIDE.filter(x => x.group === g).length; expect([g, n >= 7 && n <= 9]).toEqual([g, true]); }
});
test("suggestions fit their own ground and frost", () => {
  for (const ground of ["D", "M", "W"]) for (const frost of ["light", "hard"]) {
    const s = suggestedPicks(ground, frost); expect(s.fruit).toBeTruthy();
    for (const g of ["trees", "shrubs", "living", "winter"]) expect([ground, frost, g, s.picks[g].length > 0]).toEqual([ground, frost, g, true]);
    for (const [g, keys] of Object.entries(s.picks)) for (const k of keys) if (GUIDE_BY_KEY[k] && g !== "winter") expect([k, ground, frost, fitReasons(GUIDE_BY_KEY[k], ground, frost)]).toEqual([k, ground, frost, []]);
  }
});
