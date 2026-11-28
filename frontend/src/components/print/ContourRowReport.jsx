import { PLANT_MAP } from "@/data/plants";
import { LAYERS, rowLength, quantityFor, establishmentPlan, nextVisitChecklist, provenanceSummary, BLOCKED_IN_PORTUGAL } from "@/rules/contourRow";

/** Printable section for the contour-row pilot: facts, estimates, unknowns, plants, tasks and next visit. */
export function ContourRowReport({ row }) {
  if (!row) return null;
  const len = rowLength(row);
  const plan = establishmentPlan(row);
  const prov = provenanceSummary(row);
  const line = row.answers?.line || {};
  return (
    <div className="text-sm" data-testid="report-contour-row">
      {row.sampleFilled && <p className="font-semibold" style={{ color: "#7a3620" }}>Contains illustrative sample answers, not a real site.</p>}
      <p><strong>Line:</strong> {len.label}. <strong>Contour:</strong> {line.contour_checked || "not recorded"}. Map and photo lines are approximations, never surveys.</p>
      <div className="grid sm:grid-cols-3 gap-3 mt-2 text-xs print:block">
        <div><strong>Recorded</strong><ul className="list-disc ml-4">{prov.facts.map(t => <li key={t}>{t}</li>)}</ul></div>
        <div><strong>Estimates and samples</strong><ul className="list-disc ml-4">{prov.estimates.map(t => <li key={t}>{t}</li>)}</ul></div>
        <div><strong>Unresolved</strong><ul className="list-disc ml-4">{prov.unknowns.map(t => <li key={t}>{t}</li>)}</ul></div>
      </div>
      <h4 className="font-semibold mt-3">Planting candidates and quantity assumptions</h4>
      {(row.members || []).length ? <ul className="list-disc ml-5">{row.members.map(m => { const p = PLANT_MAP[m.plantId]; return <li key={m.plantId}>
        {p?.common} <em>({p?.latin})</em>, {LAYERS.find(l => l.id === m.layer)?.title?.toLowerCase()}: {quantityFor(m, row).text}.{BLOCKED_IN_PORTUGAL[m.plantId] ? ` ${BLOCKED_IN_PORTUGAL[m.plantId]}` : ""}
      </li>; })}</ul> : <p>No plants chosen yet.</p>}
      <p className="text-xs mt-1">Spacing values are planning starting points. Cultivar, rootstock, pruning, water and access change them; confirm final numbers on site.</p>
      {plan.phases.map(ph => <div key={ph.id} className="mt-2 print-avoid-break"><h4 className="font-semibold">{ph.title}</h4><ul className="list-disc ml-5">{ph.tasks.map(t => <li key={t}>{t}</li>)}</ul></div>)}
      <h4 className="font-semibold mt-2">Materials</h4><ul className="list-disc ml-5">{plan.materials.map(t => <li key={t}>{t}</li>)}</ul>
      <h4 className="font-semibold mt-2">Next visit: observe</h4><ul className="list-disc ml-5">{nextVisitChecklist(row).map(t => <li key={t}>{t}</li>)}</ul>
      <p className="text-xs mt-2">Water and earthworks are conceptual. A contour planting row does not automatically need a swale; any water structure needs a field assessment first.</p>
    </div>
  );
}
