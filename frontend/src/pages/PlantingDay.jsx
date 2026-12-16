import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { RowDrawing } from "@/components/RowDrawing";
import { RowSet } from "@/components/RowSet";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { useI18n } from "@/i18n";
import { saveFailKey } from "@/lib/saveErrors";
import { emptyContourRow, establishmentPlan } from "@/rules/contourRow";
import { rowLayout, plantingDaySteps, pegCsv, LAYER_COLOR } from "@/rules/rowLayout";

// Planting day: the row to scale, a peg list measured from one start peg, what to bring and the order of work.
// Ticks are saved with the project (state.plantingDay.done) so a group can share one checklist on the day.

export default function PlantingDay() {
  const { id } = useParams();
  const { t, fmtN } = useI18n();
  const [project, setProject] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); }
    catch { const c = readCache(id); if (c) setProject(c); else { setFailed(true); toast.error(t("rp.loadFail")); } }
  })(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const row = project?.state?.contourRow || emptyContourRow();
  const layout = useMemo(() => rowLayout(row, t), [row, t]);
  const steps = useMemo(() => plantingDaySteps(row, layout, t), [row, layout, t]);
  const plan = useMemo(() => establishmentPlan(row, undefined, t), [row, t]);
  const done = project?.state?.plantingDay?.done || {};

  async function toggle(stepId) {
    const nextDone = { ...done, [stepId]: !done[stepId] };
    const optimistic = { ...project, state: { ...project.state, plantingDay: { done: nextDone, updatedAt: new Date().toISOString() } } };
    setProject(optimistic);
    try { const updated = await updateProject(id, { state: optimistic.state }); setProject(updated); cacheProject(updated); }
    catch (err) { toast.error(t(saveFailKey(err))); }
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([pegCsv(layout)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${(project.name || "row").replace(/[^\w-]+/g, "-").toLowerCase()}-pegs.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (failed) return <div className="min-h-screen"><Nav /><p className="p-6 text-sm" role="alert">{t("rp.loadFail")}</p></div>;
  if (!project) return <div className="min-h-screen"><Nav /><p className="p-6 text-sm" role="status">{t("rp.loading")}</p></div>;

  const lane = (p) => (p.offsetM === 0 ? t("rp.lane.centre") : p.offsetM > 0 ? t("rp.lane.a", { m: fmtN(p.offsetM) }) : t("rp.lane.b", { m: fmtN(-p.offsetM) }));
  const doneCount = steps.filter(s => done[s.id]).length;
  const planting = plan.phases.find(p => p.id === "planting");

  return <div className="min-h-screen botanical-page-wash"><Nav project={project} />
    <main className="max-w-4xl mx-auto px-4 sm:px-5 py-6" data-testid="planting-day">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link to={`/project/${id}/contour-row`} className="underline text-sm min-h-[44px] inline-flex items-center" data-testid="pd-back">{t("rp.back")}</Link>
        <button type="button" onClick={() => window.print()} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid="pd-print">{t("rp.print")}</button>
      </div>
      <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-2">{t("rp.title")}{project.name ? ` · ${project.name}` : ""}</h1>
      <p className="mt-2 text-[color:var(--ink-soft)]">{t("rp.intro")}</p>

      {!row.members?.length ? <p className="mt-6 rounded-xl bg-white/60 p-4 text-sm" data-testid="pd-empty">{t("rp.empty")}</p> : <>
        <section className="mt-6 botanical-card rounded-3xl p-4">
          <h2 className="serif text-2xl">{t("rp.drawing.h")}</h2>
          <p className="text-xs text-[color:var(--ink-soft)]">{layout.lengthLabel}</p>
          <RowDrawing layout={layout} />
        </section>

        <RowSet layout={layout} slopePct={project.state?.intake?.landform?.slope_avg_pct ?? null} />

        {planting && <section className="mt-6"><h2 className="serif text-2xl">{t("rp.when.h")}</h2>
          <ul className="list-disc ml-5 mt-1 text-sm space-y-1">{planting.tasks.slice(0, 2).map(x => <li key={x}>{x}</li>)}</ul></section>}

        <section className="mt-6" data-testid="pd-pegs">
          <h2 className="serif text-2xl">{t("rp.pegs.h")}</h2>
          {layout.illustrative ? <p className="mt-1 text-sm rounded-xl bg-[#fbf1e4] p-3">{t("rp.pegs.none")}</p> : <>
            <p className="mt-1 text-xs text-[color:var(--ink-soft)]">{t("rp.pegs.intro")}</p>
            <div className="mt-2 overflow-x-auto"><table className="w-full text-sm border-collapse">
              <thead><tr className="text-left text-xs border-b border-[color:var(--stone-dark)]">
                <th className="py-1 pr-2">{t("rp.pegs.code")}</th><th className="py-1 pr-2">{t("rp.pegs.plant")}</th><th className="py-1 pr-2">{t("rp.pegs.n")}</th><th className="py-1 pr-2">{t("rp.pegs.where")}</th><th className="py-1">{t("rp.pegs.at")}</th></tr></thead>
              <tbody>{layout.plants.map(p => <tr key={p.plantId} className="align-top border-b border-[color:var(--stone-dark)]/40" data-testid={`pd-peg-${p.plantId}`}>
                <td className="py-2 pr-2"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: LAYER_COLOR[p.layer] }} title={t("rp.colour")}>{p.code}</span></td>
                <td className="py-2 pr-2"><strong>{p.name}</strong> <em className="text-xs text-[color:var(--ink-soft)]">{p.latin}</em></td>
                <td className="py-2 pr-2">{p.positions.length}</td>
                <td className="py-2 pr-2 text-xs">{lane(p)}</td>
                <td className="py-2 text-xs tabular-nums">{p.positions.map(x => fmtN(x)).join(" · ")}</td></tr>)}</tbody>
            </table></div>
            <div className="mt-1 flex flex-wrap items-center gap-3"><p className="text-xs" data-testid="pd-peg-total">{t("rp.pegs.total", { n: layout.pegs })}</p>
              <button type="button" onClick={downloadCsv} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm print:hidden" data-testid="pd-csv">{t("rp.pegs.csv")}</button></div>
          </>}
        </section>

        <section className="mt-6"><h2 className="serif text-2xl">{t("rp.materials.h")}</h2>
          <ul className="list-disc ml-5 mt-1 text-sm space-y-1" data-testid="pd-materials">
            <li>{t("rp.mat.tape")}</li>
            {!layout.illustrative && <li>{t("rp.mat.pegs", { n: layout.pegs })}</li>}
            {plan.materials.map(x => <li key={x}>{x}</li>)}
          </ul></section>

        <section className="mt-6" data-testid="pd-steps"><div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="serif text-2xl">{t("rp.steps.h")}</h2>
          <span className="text-xs" role="status" data-testid="pd-progress">{t("rp.steps.progress", { done: doneCount, total: steps.length })}</span></div>
          <ol className="mt-2 space-y-2">{steps.map((s, i) => <li key={s.id}>
            <label className={`flex items-start gap-3 rounded-xl p-3 min-h-[44px] cursor-pointer ${done[s.id] ? "bg-[#e8f1e3]" : "bg-white/60"}`}>
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={!!done[s.id]} onChange={() => toggle(s.id)} data-testid={`pd-step-${s.id}`} />
              <span className="text-sm"><strong>{i + 1}.</strong> {s.text}</span></label></li>)}</ol>
        </section>
        <p className="mt-6 text-xs text-[color:var(--ink-soft)]">{t("rp.evidence")}</p>
      </>}
    </main>
  </div>;
}
