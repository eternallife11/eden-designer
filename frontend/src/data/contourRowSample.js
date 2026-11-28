// Anonymised, illustrative starter project for the contour-row pilot. It belongs to no real property or person:
// every "Try a sample" creates a NEW project with its own private link, so reviewers never share or overwrite each other's data.
import { SAMPLE_ANSWERS, emptyContourRow } from "@/rules/contourRow";

export function sampleContourRow() {
  return {
    ...emptyContourRow(),
    answers: JSON.parse(JSON.stringify(SAMPLE_ANSWERS)),
    sampleFilled: true,
    members: [
      { plantId: "p02", common: "Fig", layer: "anchor", spacingM: 5, source: "sample" },
      { plantId: "a40", common: "Comfrey", layer: "support", spacingM: 0.7, source: "sample" },
    ],
  };
}

export function sampleProjectPayload(name) {
  return { name, pathway: "contour-row", state: { contourRow: sampleContourRow() } };
}
