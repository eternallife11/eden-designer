import { LEARNING_RESOURCES, resourcesFor } from "./learningResources";

describe("Contextual learning resources", () => {
  test("Living Library doorways point to useful rooms", () => {
    const links = Object.fromEntries(LEARNING_RESOURCES.filter(r => r.sourceType === "living-library").map(r => [r.id, r.href]));
    expect(links["library-films"]).toContain("#films");
    expect(links["library-books"]).toContain("#books");
    expect(links["library-voices"]).toContain("#voices");
    expect(links["library-syntropy"]).toContain("#syntropy");
    expect(links["library-tools"]).toContain("#tools");
  });

  test("Andrew Millison uses the official Oregon State doorway", () => {
    const r = LEARNING_RESOURCES.find(x => x.id === "andrew-millison");
    expect(r.href).toContain("oregonstate.edu");
    expect(r.sourceType).toBe("official");
  });

  test("Mediterranean syntropic project references are present", () => {
    expect(LEARNING_RESOURCES.some(r => r.id === "terra-sintropica")).toBe(true);
    expect(LEARNING_RESOURCES.some(r => r.id === "quinta-das-abelhas")).toBe(true);
    expect(LEARNING_RESOURCES.some(r => r.id === "agenda-gotsch")).toBe(true);
  });

  test("topic queries stay curated rather than returning the whole library", () => {
    const results = resourcesFor(["syntropy", "mediterranean"], 4);
    expect(results.length).toBeLessThanOrEqual(4);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some(r => (r.topics || []).includes("syntropy"))).toBe(true);
  });
});
