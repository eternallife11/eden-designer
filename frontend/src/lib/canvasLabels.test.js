import { fitCanvasLabel } from "./canvasLabels";
const measure = text => Array.from(text).length * 6;

test("wraps full words and truncates without escaping its bounds", () => {
  const lines = fitCanvasLabel("Shade terrace + tools (concept)", 90, 2, measure);
  expect(lines).toEqual(["Shade terrace +", "tools (concept)"]);
  expect(fitCanvasLabel("Clover + vetch living cover strip", 60, 2, measure)).toEqual(["Clover +", "vetch…"]);
  expect(lines.every(line => measure(line) <= 90)).toBe(true);
});

test("contains long unbroken labels and uses a legend reference for tiny areas", () => {
  expect(fitCanvasLabel("ABCDEFGHIJKLMNOPQRSTUVWXYZ", 60, 2, measure)).toEqual(["ABCDEFGHI…"]);
  expect(fitCanvasLabel("Groundcover", 18, 1, measure, "4")).toEqual(["4"]);
  expect(fitCanvasLabel("Groundcover", 0, 2, measure, "4")).toEqual([]);
  expect(fitCanvasLabel("Groundcover", 100, 0, measure, "4")).toEqual([]);
  expect(fitCanvasLabel("", 100, 2, measure)).toEqual([]);
});
