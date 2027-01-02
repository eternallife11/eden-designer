import { SEED_SUPPLIERS, SEED_BUYING_NOTES, SUPPLIER_KINDS, suppliersFor } from "./seedSuppliers";
import { EVIDENCE_META } from "./evidence";

test("every supplier says honestly what it is, with a known kind and an https link or none", () => {
  const statuses = ["organic only", "organic range", "ask", "not a shop"];
  expect(new Set(SEED_SUPPLIERS.map((s) => s.id)).size).toBe(SEED_SUPPLIERS.length);
  for (const s of SEED_SUPPLIERS) {
    expect(statuses).toContain(s.organic);
    for (const k of s.kinds) expect(SUPPLIER_KINDS[k]).toBeDefined();
    if (s.url) expect(s.url).toMatch(/^https:\/\//);
    expect(s.source.length).toBeGreaterThan(5);
  }
  for (const n of SEED_BUYING_NOTES) expect(EVIDENCE_META[n.evidence]).toBeDefined();
});

test("Portugal sees Portuguese sources first, then Spanish, and the database last", () => {
  const pt = suppliersFor("PT").map((s) => s.countryCode);
  expect(pt.slice(0, 3)).toEqual(["PT", "PT", "PT"]);
  expect(pt.indexOf("ES")).toBeLessThan(pt.indexOf("FR"));
  expect(pt[pt.length - 1]).toBe("EU");
  expect(suppliersFor("ES")[0].countryCode).toBe("ES");
  expect(suppliersFor("GB")).toHaveLength(SEED_SUPPLIERS.length);
});
