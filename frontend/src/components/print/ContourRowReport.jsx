import { PLANT_MAP } from "@/data/plants";
import { useI18n } from "@/i18n";
import { rowLength, quantityFor, establishmentPlan, nextVisitChecklist, provenanceSummary, layerTitle, optionLabel, legalNotice, arrangementExplanation } from "@/rules/contourRow";
import { legalStatusFor, jurisdictionOf, BLOCKING } from "@/rules/legal";

/** Printable section for the contour-row pilot: facts, estimates, unknowns, plants, tasks and next visit. Follows the interface language. */
export function ContourRowReport({ row }) {
  const { t } = useI18n();
  if (!row) return null;
  const len = rowLength(row, t);
  const plan = establishmentPlan(row, undefined, t);
  const prov = provenanceSummary(row, t);
  const line = row.answers?.line || {};
  const jurisdiction = jurisdictionOf(row);
  return (
    <div className="text-sm" data-testid="report-contour-row">
      {row.sampleFilled && <p className="font-semibold" style={{ color: "#7a3620" }}>{t("report.sample")}</p>}
      <p><strong>{t("report.line")}</strong> {len.label}. <strong>{t("report.contour")}</strong> {line.contour_checked ? optionLabel(t, line.contour_checked) : t("report.notRecorded")}. {t("report.approx")}</p>
      <p className="mt-1"><strong>{t("report.arrangement")}</strong> {arrangementExplanation(row, t)}</p>
      <div className="grid sm:grid-cols-3 gap-3 mt-2 text-xs print:block">
        <div><strong>{t("report.recorded")}</strong><ul className="list-disc ml-4">{prov.facts.map(x => <li key={x}>{x}</li>)}</ul></div>
        <div><strong>{t("report.estimates")}</strong><ul className="list-disc ml-4">{prov.estimates.map(x => <li key={x}>{x}</li>)}</ul></div>
        <div><strong>{t("report.unresolved")}</strong><ul className="list-disc ml-4">{prov.unknowns.map(x => <li key={x}>{x}</li>)}</ul></div>
      </div>
      <h4 className="font-semibold mt-3">{t("report.legalHeading")}</h4>
      <p className="text-xs" data-testid="report-legal">{legalNotice(row, t)}</p>
      <h4 className="font-semibold mt-3">{t("report.candidates")}</h4>
      {(row.members || []).length ? <ul className="list-disc ml-5">{row.members.map(m => { const p = PLANT_MAP[m.plantId]; const legal = legalStatusFor(p, jurisdiction);
        return <li key={m.plantId}>
          {t("report.layerLine", { common: p?.common, latin: p?.latin, layer: layerTitle(t, m.layer).toLowerCase(), qty: quantityFor(m, row, t).text })}
          {BLOCKING.has(legal.status) ? ` ${t("report.legalTag")} ${t(legal.status === "synonym_unconfirmed" ? "cr.ui.legalTag.unconfirmed" : "cr.ui.legalTag.restricted")}.` : ""}
        </li>; })}</ul> : <p>{t("report.noPlants")}</p>}
      <p className="text-xs mt-1">{t("cr.qty.note")}</p>
      <p className="text-xs mt-1">{t("report.spacingNote")}</p>
      {plan.phases.map(ph => <div key={ph.id} className="mt-2 print-avoid-break"><h4 className="font-semibold">{ph.title}</h4><ul className="list-disc ml-5">{ph.tasks.map(x => <li key={x}>{x}</li>)}</ul></div>)}
      <h4 className="font-semibold mt-2">{t("report.materials")}</h4><ul className="list-disc ml-5">{plan.materials.map(x => <li key={x}>{x}</li>)}</ul>
      <h4 className="font-semibold mt-2">{t("report.visit")}</h4><ul className="list-disc ml-5">{nextVisitChecklist(row, t).map(x => <li key={x}>{x}</li>)}</ul>
      <p className="text-xs mt-2">{t("report.water")}</p>
    </div>
  );
}
