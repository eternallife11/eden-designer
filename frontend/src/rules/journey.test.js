import { JOURNEY_STEPS, journeyStatus, setJourneyMark, nextStep, JOURNEY_TOOLS } from "./journey";
import { makeT } from "@/i18n/core";
import "@/i18n/strings";

test("a fresh project starts with every step to do and step 1 next", () => {
  const st = journeyStatus({});
  expect(st.map(s => s.status)).toEqual(Array(8).fill("todo"));
  expect(nextStep(st)).toBe("s1");
});

test("status is read from what the project holds", () => {
  const state = { contourRow: { answers: { place: { frost: "none" }, arrangement: { arrangement: "shrub-based row" } }, members: [{ plantId: "p09", layer: "support" }] },
    canvas: { features: [{ type: "zone" }, { type: "swale" }] }, visualPlan: { underlay: "x" } };
  const by = Object.fromEntries(journeyStatus(state).map(s => [s.id, s.status]));
  expect(by).toMatchObject({ s1: "done", s2: "started", s3: "started", s4: "started", s5: "started", s6: "done", s7: "todo", s8: "todo" });
});

test("a person's mark wins, and can be undone; marks never change other project data", () => {
  const state = { contourRow: { answers: {} }, other: 1 };
  const journey = setJourneyMark(state, "s8", "done");
  const next = { ...state, journey };
  expect(journeyStatus(next).find(s => s.id === "s8")).toMatchObject({ status: "done", auto: "todo", mark: "done" });
  expect(next.other).toBe(1);
  const cleared = { ...next, journey: setJourneyMark(next, "s8", null) };
  expect(journeyStatus(cleared).find(s => s.id === "s8").status).toBe("todo");
  // reopening a step the project reads as done shows it as started, not done
  const auto = { intake: { climate: { x: 1 } } };
  const reopened = { ...auto, journey: setJourneyMark(auto, "s1", "open") };
  expect(journeyStatus(reopened).find(s => s.id === "s1").status).toBe("started");
});

test("every step and tool has text in all three languages and a route", () => {
  for (const lang of ["en", "pt-BR", "pt-PT"]) {
    const t = makeT(lang);
    for (const s of JOURNEY_STEPS) {
      expect(t.has(`journey.${s.id}.title`) && t.has(`journey.${s.id}.why`)).toBe(true);
      for (const tool of s.tools) { expect(t.has(`journey.tool.${tool}`)).toBe(true); expect(JOURNEY_TOOLS[tool]("abc")).toMatch(/^\/project\/abc\//); }
    }
  }
});

test("every tip used in the app has a title and body in all three languages", () => {
  const ids = ["start", "journey", "saving", "unknown", "canvasModes", "mapDraw", "feedback", "ffLayers", "ffSupport", "ffEdge", "ffSpacing", "ffGrow", "wObserve", "wContour", "wSlow", "wSafety", "wMap"];
  for (const lang of ["en", "pt-BR", "pt-PT"]) { const t = makeT(lang); for (const id of ids) expect([id, t.has(`tip.${id}.title`), t.has(`tip.${id}.body`)]).toEqual([id, true, true]); }
});

test("no <Tip> in the code points at a missing text", () => {
  const fs = require("fs"), path = require("path");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const used = new Set();
  for (const f of walk(path.join(__dirname, ".."))) if (/\.jsx?$/.test(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(/<Tip key=\{tipId\}|<Tip id="([A-Za-z]+)"/g)) if (m[1]) used.add(m[1]);
  // tips placed by data (Journey STEP_TIPS)
  for (const m of fs.readFileSync(path.join(__dirname, "../pages/Journey.jsx"), "utf8").matchAll(/\["([A-Za-z]+)", \[/g)) used.add(m[1]);
  expect(used.size).toBeGreaterThan(10);
  for (const lang of ["en", "pt-BR", "pt-PT"]) { const t = makeT(lang); expect([...used].filter(id => !t.has(`tip.${id}.title`) || !t.has(`tip.${id}.body`))).toEqual([]); }
});
