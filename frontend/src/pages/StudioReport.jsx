import "./DesignStudio.css";
import { LocalText } from "@/i18n/LocalText";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { zoneGuideContent } from "@/design/zoneGuide";
import { MiniPlan } from "@/components/studio/MiniPlan";
import { SectionView } from "@/components/studio/SectionView";
import { SoilView } from "@/components/studio/SoilView";
import { SeasonsView } from "@/components/studio/SeasonsView";
import { getProject, cacheProject, readCache, appVersion } from "@/lib/api";
import { useI18n } from "@/i18n";
import { PLANT_MAP } from "@/data/plants";
import { provenanceSummary } from "@/rules/contourRow";
import { ensureDesign, emptyScenario, ORIGIN_COLOURS } from "@/design/model";
import { assignCodes } from "@/design/codes";
import { plantingSchedule, designWarnings, scheduleCsv } from "@/design/schedule";
import { crossSection } from "@/design/edges";
import { polylineLength } from "@/design/geometry";
import { rowMeasurement } from "@/design/rowBuilder";
import { ELEMENTS, areaOf } from "@/design/elements";
import { STAGES, stageCaption } from "@/design/growth";
import soilChecks from "@/knowledge/methods/soil-checks.json";
import { planExtent } from "@/design/extent";

function H({ n, children }) { return <h2 className="serif text-2xl text-[color:var(--forest-dark)] border-b border-[color:var(--stone-dark)] pb-1 mt-8 print:break-after-avoid" id={`s${n}`}>{n}. {children}</h2>; }

export default function StudioReport() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { t, fmtN, fmtD, lang } = useI18n();
  const [project, setProject] = useState(null);
  const [version, setVersion] = useState(null);
  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); } catch { const c = readCache(id); if (c) setProject(c); else toast.error(t("cr.ui.loadFail")); }
    appVersion().then(setVersion).catch(() => {});
  })(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!project) return <div className="min-h-screen"><Nav /><p className="p-6 text-sm" role="status">{t("st.loading")}</p></div>;

  const design = assignCodes(ensureDesign(project.state));
  const sid = params.get("s") || design.activeScenario || "A";
  const sc = design.scenarios[sid] || emptyScenario(sid);
  const plan = planExtent(design, sc);
  const lines = plantingSchedule(design, sc);
  const warnings = designWarnings(sc);
  const prov = provenanceSummary(project.state?.contourRow || {}, t);
  const wishes = Object.values(design.species || {}).filter(s => s.origin === "client");
  const zones = (sc.elements || []).filter(e => e.type === "zone").sort((a, b) => (a.number || 0) - (b.number || 0));
  const others = (sc.elements || []).filter(e => e.type !== "zone");
  const name = (k) => PLANT_MAP[k]?.common || design.species?.[k]?.customName || k;
  const rowLen = (sc.rows || []).reduce((s, r) => s + polylineLength(r.points), 0);
  const edges = (sc.rows || []).flatMap(r => crossSection(r.layout).filter(b => b.kind === "edge").map(b => ({ len: polylineLength(r.points), w: b.widthM, style: b.style })));
  const edgeArea = edges.reduce((s, e) => s + e.len * e.w, 0);
  const nestArea = (sc.rows || []).reduce((s, r) => s + polylineLength(r.points) * r.layout.rowWidthM, 0);
  const woody = (sc.plants || []).filter(p => ["main", "support", "nfix", "companion"].includes(p.role)).length;
  const estimates = (sc.rows || []).filter(r => rowMeasurement(r, plan.basemap).source !== "scaled");
  const downloadCsv = () => { const blob = new Blob([`﻿${scheduleCsv(lines)}`], { type: "text/csv;charset=utf-8" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${(project.name || "eden").replace(/[^\w-]+/g, "-")}-${sid}-plant-list.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

  return <div className="min-h-screen bg-white"><Nav project={project} />
    <main className="max-w-4xl mx-auto px-5 py-6 text-sm print:px-0 print:py-0 print:max-w-none" data-testid="studio-report">
      <div className="print:hidden flex flex-wrap gap-2 mb-4">
        <button type="button" onClick={() => window.print()} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="report-print">{t("rp.print")}</button>
        <button type="button" onClick={downloadCsv} className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]" data-testid="report-csv">{t("rp.csv")}</button>
        <Link to={`/project/${id}/studio`} className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]">{t("rp.back")}</Link>
      </div>

      <div className="border-b-2 border-[color:var(--forest)] pb-3" data-testid="report-cover">
        <div className="text-xs uppercase tracking-widest text-[color:var(--moss)]"><LocalText id="ui.38754660882b"/></div>
        <h1 className="serif text-4xl text-[color:var(--forest-dark)] mt-1">{project.name}</h1>
        <p className="mt-1">{t("st.scenario", { s: sid })}{sc.name ? ` · ${sc.name}` : ""}</p>
        <p className="text-xs text-[color:var(--ink-soft)] mt-1">{t("rp.generated", { date: fmtD(new Date()) })}{version ? ` · ${version.version} (${version.commit})` : ""} · <strong>{t("rp.concept")}</strong></p>
        <p className="text-xs mt-1" data-testid="report-scale">{plan.source === "scaled" ? t("st.basemap.scaled", { mpp: fmtN(plan.mpp, { maximumFractionDigits: 3 }) }) : plan.source === "unscaled" ? t("st.basemap.unscaled", { w: fmtN(plan.extent.w, { maximumFractionDigits: 0 }) }) : t("st.blank", { w: plan.extent.w, h: plan.extent.h })}</p>
      </div>

      <nav className="print:hidden mt-3 text-xs flex flex-wrap gap-x-3 gap-y-1">{Array.from({ length: 13 }, (_, i) => <a key={i} href={`#s${i + 1}`} className="underline">{i + 1}. {t(`rp.s${i + 1}`)}</a>)}</nav>

      <H n={1}>{t("rp.s1")}</H>
      <div className="grid sm:grid-cols-2 gap-4 mt-3" data-testid="report-separation">
        <div className="rounded-xl border p-3"><strong>{t("rp.observed")}</strong><ul className="list-disc ml-5 mt-1 text-xs">{prov.facts.map(x => <li key={x}>{x}</li>)}
          {(design.basemaps || []).map(m => <li key={m.id}>{m.name} {m.geo?.credit} · {m.scale?.mPerPx ? t("rp.mapScaled", { d: fmtN(m.scale.distanceM) }) : t("rp.mapUnscaled")}</li>)}
          {!prov.facts.length && !(design.basemaps || []).length && <li>{t("rp.none")}</li>}</ul></div>
        <div className="rounded-xl border p-3" style={{ borderLeft: `6px solid ${ORIGIN_COLOURS.client}` }}><strong>{t("rp.wishes")}</strong><ul className="list-disc ml-5 mt-1 text-xs">{wishes.length ? wishes.map(w => <li key={w.key}>{w.code} {name(w.key)}{w.requestedQty != null ? ` × ${w.requestedQty}` : ""}{w.clientText?.length ? ` — “${w.clientText.join(" | ")}”` : ""}</li>) : <li>{t("rp.none")}</li>}</ul></div>
        <div className="rounded-xl border p-3"><strong>{t("rp.proposed")}</strong><ul className="list-disc ml-5 mt-1 text-xs">
          <li>{t("rp.rowsSummary", { n: (sc.rows || []).length, m: fmtN(Math.round(rowLen)) })}</li><li>{t("rp.plantsSummary", { n: (sc.plants || []).length, s: lines.filter(l => l.placed).length })}</li>
          {others.length > 0 && <li>{others.map(e => e.name || t(`st.el.${e.type}`)).join(", ")}</li>}</ul></div>
        <div className="rounded-xl border p-3 bg-[#fbf1e4]"><strong>{t("rp.unknown")}</strong><ul className="list-disc ml-5 mt-1 text-xs">
          {estimates.map(r => <li key={r.id}>{t("rp.rowEstimate", { row: r.name, m: fmtN(Math.round(polylineLength(r.points) * 10) / 10) })}</li>)}
          {(design.basemaps || []).filter(m => !m.scale).map(m => <li key={m.id}>{t("rp.mapUnscaledItem", { name: m.name })}</li>)}
          {prov.estimates.map(x => <li key={x}>{x}</li>)}
          {prov.unknowns.map(x => <li key={x}>{x}</li>)}</ul></div>
      </div>

      <H n={2}>{t("rp.s2")}</H>
      <div className="mt-3"><MiniPlan scenario={sc} extent={plan.extent} labels design={design} testId="report-overview" /></div>

      <H n={3}>{t("rp.s3")}</H>
      {zones.length ? <table className="w-full text-xs mt-2" data-testid="report-zones"><thead><tr className="text-left"><th>#</th><th>{t("st.el.name")}</th><th>{t("rp.area")}</th><th>{t("st.el.status")}</th><th>{t("st.el.notes")}</th></tr></thead>
        <tbody>{zones.map(z => <tr key={z.id} className="border-t"><td className="py-1 font-bold">{z.number}</td><td>{z.name || "—"}</td><td>{fmtN(Math.round(areaOf(z)))} m²</td><td>{t(`st.el.status.${z.status || "proposed"}`)}</td><td>{z.notes}</td></tr>)}</tbody></table>
        : <p className="mt-2">{t("rp.noZones")}</p>}

      {[...zones,...others].map(z => { const { w, g, fields, checklist } = zoneGuideContent(z, lang); return g && <section key={z.id} className="mt-3 print-avoid-break" data-testid={`report-zone-guide-${z.id}`}><h3 className="font-semibold">{z.number ? z.number+". " : ""}{z.name || t("st.el."+z.type)} {areaOf(z)!=null && fmtN(areaOf(z))+" m²"}{z.bedHeightCm>0 && " · "+t("st.el.bedHeight")+" "+fmtN(z.bedHeightCm)} · {w[0]}</h3>{fields.map((value, i) => <p key={i}><strong>{w[i + 2]}:</strong> {value}</p>)}<p><strong>{w[7]}:</strong></p><ul>{checklist.map((item, i) => <li key={i}>{item.done ? "☑" : "☐"} {item.text}</li>)}</ul></section>; })}

      <H n={4}>{t("rp.s4")}</H>
      {(sc.rows || []).map(r => { const m = rowMeasurement(r, plan.basemap); const seq = (sc.plants || []).filter(p => p.rowId === r.id && ["main", "support", "nfix", "companion"].includes(p.role)).sort((a, b) => a.s - b.s);
        return <div key={r.id} className="mt-3 print-avoid-break" data-testid={`report-row-${r.id}`}>
          <h3 className="font-semibold">{r.name} · {fmtN(m.lengthM)} m ({m.source === "scaled" ? t("rp.measured") : t("rp.estimate")}){m.bearing ? ` · ${m.bearing.axis}` : ""}</h3>
          <p className="text-xs">{t("rp.layout", { row: fmtN(r.layout.rowWidthM), edge: fmtN(r.layout.edgeWidthM), bed: fmtN(r.layout.bedWidthM), style: t(`st.style.${r.layout.style}`) })}</p>
          <p className="text-xs mt-1 font-mono break-words">{seq.map(p => `${design.species?.[p.speciesKey]?.code || "?"}@${fmtN(p.s)}m`).join(" · ")}</p>
        </div>; })}

      <H n={5}>{t("rp.s5")}</H>
      <table className="w-full text-xs mt-2" data-testid="report-legend"><thead><tr className="text-left"><th>{t("st.list.col.code")}</th><th>{t("st.list.col.plant")}</th><th>{t("rp.latin")}</th><th>{t("rp.role")}</th><th>{t("st.list.col.placed")}</th></tr></thead>
        <tbody>{lines.filter(l => l.placed || l.areaM2).map(l => <tr key={l.key} className="border-t"><td className="py-1"><span className="inline-block rounded-full px-2 text-white" style={{ background: ORIGIN_COLOURS[l.origin] }}>{l.code}</span></td><td>{l.name}{l.custom ? " *" : ""}</td><td><em>{l.latin}</em></td><td>{l.roles.map(r => t(`st.role.${r}`)).join(", ")}</td><td>{l.mode === "area" ? `${fmtN(l.areaM2)} m²` : l.placed}</td></tr>)}</tbody></table>
      <p className="text-xs mt-1">{t("mw.origin.legend")} {t("rp.custom")}</p>

      <H n={6}>{t("rp.s6")}</H>
      {(sc.rows || []).map(r => <div key={r.id} className="mt-3 grid sm:grid-cols-2 gap-3 print-avoid-break"><div><p className="text-xs font-semibold">{r.name} · {t("st.stage.now")}</p><SectionView row={r} plants={sc.plants || []} nameOf={(p) => name(p.speciesKey)} stageIdx={0} management={sc.management} /></div>
        <div><p className="text-xs font-semibold">{r.name} · {t("st.stage.y5")}</p><SectionView row={r} plants={sc.plants || []} nameOf={(p) => name(p.speciesKey)} stageIdx={5} management={sc.management} /></div></div>)}
      <p className="text-xs mt-1">{t("st.section.illustrative")}</p>

      <H n={7}>{t("rp.s7")}</H>
      <div className="grid sm:grid-cols-2 gap-3 mt-2">{[0, 3, 5, 7].map(i => <figure key={i} className="print-avoid-break"><MiniPlan scenario={sc} extent={plan.extent} stageIdx={i} testId={`report-growth-${STAGES[i].id}`} />
        <figcaption className="text-xs mt-1"><strong>{t(`st.stage.${STAGES[i].id}`)}</strong> — {stageCaption(STAGES[i].id)}</figcaption></figure>)}</div>
      <p className="text-xs mt-1">{t("st.growth.disclaimer")}</p>

      <H n={8}>{t("rp.s8")}</H>
      <table className="w-full text-xs mt-2" data-testid="report-quantities"><thead><tr className="text-left">{["code", "plant", "requested", "placed", "remaining", "spacing", "season", "cost"].map(h => <th key={h}>{t(`st.list.col.${h}`)}</th>)}</tr></thead>
        <tbody>{lines.map(l => <tr key={l.key} className="border-t"><td className="py-1">{l.code}</td><td>{l.name}</td><td>{l.requested ?? "—"}</td><td>{l.mode === "area" ? `${fmtN(l.areaM2)} m²` : l.placed}</td><td>{l.remaining ?? "—"}</td><td>{l.spacingM ? `${fmtN(l.spacingM)} m` : "—"}</td><td>{l.season || "—"}</td><td>{l.cost == null ? "—" : fmtN(l.cost)}</td></tr>)}</tbody></table>
      <p className="text-xs mt-1">{t("st.estimate")} {t("st.list.areaNote")}</p>
      {warnings.length > 0 && <p className="text-xs mt-1">{t("rp.warnings", { n: warnings.length })}</p>}

      <H n={9}>{t("rp.s9")}</H>
      <ul className="list-disc ml-5 mt-2 text-xs" data-testid="report-materials">
        <li>{t("rp.mat.edges", { a: fmtN(Math.round(edgeArea)), v: fmtN(Math.round(edgeArea * 0.1 * 10) / 10) })}</li>
        <li>{t("rp.mat.nest", { a: fmtN(Math.round(nestArea)), v: fmtN(Math.round(nestArea * 0.1 * 10) / 10) })}</li>
        <li>{t("rp.mat.guards", { n: woody })}</li>
        <li>{t("rp.mat.seed", { a: fmtN(Math.round((sc.seedAreas || []).reduce((s, a) => s + a.areaM2, 0))) })}</li>
        <li>{t("rp.mat.biomass")}</li>
      </ul>
      <div className="mt-3"><SoilView design={design} scenario={sc} compact /></div>

      <H n={10}>{t("rp.s10")}</H>
      <div className="mt-2"><SeasonsView design={design} scenario={sc} hemisphere={project.state?.contourRow?.answers?.place?.hemisphere === "south" ? "south" : "north"} climateKnown={String(project.state?.contourRow?.answers?.place?.climate_type || "").startsWith("mediterranean")} /></div>

      <H n={11}>{t("rp.s11")}</H>
      <ul className="mt-2 text-xs grid gap-1" data-testid="report-checklist">
        {["measure", "contour", "frost", "water", "legal", "access", "neighbours"].map(k => <li key={k}>☐ {t(`rp.check.${k}`)}</li>)}
        {soilChecks.checks.map(c => <li key={c.n}>☐ {c.name}: {c.how} <em className="text-[color:var(--ink-soft)]">({c.label})</em></li>)}
      </ul>

      <H n={12}>{t("rp.s12")}</H>
      <ol className="list-decimal ml-5 mt-2 text-xs grid gap-1" data-testid="report-phases">{[1, 2, 3, 4, 5, 6].map(n => <li key={n}><strong>{t(`rp.phase${n}.t`)}</strong> — {t(`rp.phase${n}.d`)}</li>)}</ol>

      <H n={13}>{t("rp.s13")}</H>
      <p className="mt-2 text-xs">{t("rp.disclaimer")}</p>
      <p className="mt-6 text-xs text-[color:var(--ink-soft)]"><LocalText id="ui.669bfac2c8b2"/></p>
    </main>
  </div>;
}
