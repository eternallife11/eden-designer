import { useI18n } from "@/i18n";
import { SCENARIO_IDS, scenarioMetrics } from "@/design/scenarios";
import { emptyScenario } from "@/design/model";
import { MiniPlan } from "./MiniPlan";

/** Side-by-side comparison of the scenarios on this property. */
export function CompareView({ design, extent, onOpen }) {
  const { t, fmtN } = useI18n();
  const cols = SCENARIO_IDS.map(sid => ({ sid, sc: design.scenarios?.[sid] })).filter(c => c.sc && ((c.sc.rows || []).length || (c.sc.elements || []).length));
  if (!cols.length) return <p className="text-sm" data-testid="studio-compare-empty">{t("st.cmp.empty")}</p>;
  const m = cols.map(c => scenarioMetrics(design, c.sc || emptyScenario(c.sid)));
  const rowsDef = [
    ["rows", (x) => `${x.rows} · ${fmtN(x.rowLengthM)} m`], ["plants", (x) => `${x.plants} (${x.species} ${t("st.cmp.species")})`],
    ["trees", (x) => x.byRole.main], ["support", (x) => x.byRole.support + x.byRole.nfix], ["area", (x) => `${fmtN(x.areaPlantingM2)} m²`],
    ["beds", (x) => x.raisedBeds], ["market", (x) => (x.marketRowsM2 ? `${fmtN(x.marketRowsM2)} m²` : "—")], ["islands", (x) => x.islands],
    ["edges", (x) => `${fmtN(x.edgeLengthM)} m`], ["cost", (x) => (x.cost ? `${fmtN(x.cost)}${x.unpricedSpecies ? ` + ${t("st.cmp.unpriced", { n: x.unpricedSpecies })}` : ""}` : t("st.cmp.noPrices"))],
    ["care", (x) => t("st.cmp.hours", { a: x.careHours[0], b: x.careHours[1] })], ["canopy", (x) => `${fmtN(x.canopyM2At5y)} m²`],
    ["shade", (x) => (x.bedShadeAt5y == null ? "—" : `${x.bedShadeAt5y}%`)],
  ];
  return <section data-testid="studio-compare">
    <div className="overflow-x-auto">
      <table className="w-full text-xs min-w-[640px] border-separate border-spacing-2">
        <thead><tr><th />{cols.map(c => <th key={c.sid} className="text-left align-top">
          <div className="serif text-lg text-[color:var(--forest-dark)]">{t("st.scenario", { s: c.sid })}</div><div className="font-normal">{c.sc.name}</div>
          <div className="mt-1"><MiniPlan scenario={c.sc} extent={extent} testId={`compare-plan-${c.sid}`} /></div>
          <div className="mt-1"><MiniPlan scenario={c.sc} extent={extent} stageIdx={5} /></div><div className="font-normal text-[10px]">{t("st.cmp.at5")}</div>
          <button type="button" className="mt-1 eden-btn-ghost rounded-full px-3 py-1.5 min-h-[36px]" onClick={() => onOpen(c.sid)}>{t("st.cmp.open")}</button></th>)}</tr></thead>
        <tbody>{rowsDef.map(([k, f]) => <tr key={k}><th className="text-left font-semibold align-top">{t(`st.cmp.${k}`)}</th>{m.map((x, i) => <td key={i} className="align-top" data-testid={`cmp-${k}-${cols[i].sid}`}>{f(x)}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p className="text-xs text-[color:var(--ink-soft)] mt-2">{t("st.cmp.note")}</p>
  </section>;
}
