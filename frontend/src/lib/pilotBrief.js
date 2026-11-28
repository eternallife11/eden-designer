import { PLANT_MAP } from "@/data/plants";
import { rowLength, quantityFor, provenanceSummary, arrangementOf, optionLabel, layerTitle, legalNotice } from "@/rules/contourRow";

/** True when the project holds only the contour-row pilot (and maybe a map), so the pilot report replaces the long summary. */
export function isPilotOnly(state = {}) {
  const hasContent = (v) => v && typeof v === "object" && (Array.isArray(v) ? v.length : Object.keys(v).length);
  if (!state.contourRow) return false;
  return !state.quick && !state.demo && !state.syntropicRow && !state.visualPlan && !hasContent(state.canvas?.features) && !hasContent(Object.values(state.intake || {}).filter(hasContent));
}

/** Plain-text project brief of a pilot project, in the interface language. Recorded facts only; never turns a task into a measurement. */
export function pilotBrief(project, t) {
  const row = project?.state?.contourRow || {};
  const a = row.answers || {};
  const lines = [t("brief.project", { name: project?.name || t("brief.unnamed") })];
  if (row.sampleFilled) lines.push(t("report.sample"));
  lines.push(t("brief.country", { c: a.place?.country ? optionLabel(t, a.place.country) : t("cr.unknownOption") }));
  lines.push(t("brief.arrangement", { a: arrangementOf(row) ? optionLabel(t, a.arrangement.arrangement) : t("cr.unknownOption") }));
  lines.push(t("brief.line", { l: rowLength(row, t).label }));
  lines.push(t("brief.legal", { n: legalNotice(row, t) }));
  lines.push(t("brief.plants"));
  if (!(row.members || []).length) lines.push(t("brief.none"));
  (row.members || []).forEach(m => { const p = PLANT_MAP[m.plantId]; lines.push(`- ${p?.common} (${p?.latin}), ${layerTitle(t, m.layer).toLowerCase()}: ${quantityFor(m, row, t).text}`); });
  const unknowns = provenanceSummary(row, t).unknowns;
  lines.push(t("brief.unknowns"));
  if (unknowns.length) unknowns.forEach(u => lines.push(`- ${u}`)); else lines.push(t("brief.unknownsNone"));
  lines.push(t("brief.closing"));
  return lines.join("\n");
}
