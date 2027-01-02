import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { EdenMentor } from "@/components/EdenMentor";
import { Tip } from "@/components/onboarding/Tip";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { useI18n } from "@/i18n";
import { parseDecimal } from "@/i18n/core";
import { saveFailKey } from "@/lib/saveErrors";
import { mapLines } from "@/lib/mapFeatures";
import { PLANT_MAP } from "@/data/plants";
import { RowDrawing } from "@/components/RowDrawing";
import { rowLayout } from "@/rules/rowLayout";
import {
  QUESTION_GROUPS, LAYERS, SAMPLE_ANSWERS, emptyContourRow, rowLength, candidatesFor, quantityFor, layerTotals, layerRole, arrangementOf,
  arrangementExplanation, legalNotice, suggestionsFor, acceptSuggestion, undoLast, establishmentPlan, nextVisitChecklist, provenanceSummary,
  localizeGroups, optionLabel, layerTitle, layerWhy, cautionText,
} from "@/rules/contourRow";

const MENTOR_STARTERS = ["observe", "diversity", "water", "winter", "assumptions", "next"].map(intent => ({ intent, key: `cr.ui.starter.${intent}` }))
  .concat([{ intent: "rain", key: "mentor.s.rain" }, { intent: "roads", key: "mentor.s.roads" }]);
const CONTROL = "mt-1 w-full rounded-xl border border-[color:var(--stone-dark)] bg-white/70 px-3 py-3 text-base";

/** Decimal text input: accepts one decimal comma or point, rejects ambiguous text (for example 1.234) instead of guessing. */
function NumberField({ f, id, value, onChange, onValidity }) {
  const { t, fmtN } = useI18n();
  const [raw, setRaw] = useState(() => (value === "" || value === null || value === undefined ? "" : fmtN(value, { maximumFractionDigits: 6 })));
  const [problem, setProblem] = useState("");
  // follow external changes (a map line chosen, sample answers) but never overwrite what the user is typing
  const typing = useRef(false);
  useEffect(() => { if (!typing.current) { setRaw(value === "" || value === null || value === undefined ? "" : fmtN(value, { maximumFractionDigits: 6 })); setProblem(""); onValidity?.(f.k, true); } }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  function change(e) {
    typing.current = true;
    const text = e.target.value; setRaw(text);
    const r = parseDecimal(text);
    if (!r.ok) { setProblem(r.reason === "ambiguous" ? t("cr.ui.numAmbiguous") : t("cr.ui.numInvalid")); onValidity?.(f.k, false); return; }
    setProblem(""); onValidity?.(f.k, true);
    onChange(r.empty ? "" : r.value);
  }
  return <div>
    <label className="block text-sm font-medium" htmlFor={id}>{f.label}</label>
    <input id={id} data-testid={id} type="text" inputMode="decimal" autoComplete="off" value={raw} onChange={change} onBlur={() => { typing.current = false; }}
      aria-invalid={problem ? "true" : undefined} aria-describedby={problem ? `${id}-err` : undefined}
      className={`${CONTROL} ${problem ? "border-red-700" : ""}`} placeholder={t("cr.ph.number")} />
    {problem && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-red-800" data-testid={`${id}-error`}>{problem}</p>}
  </div>;
}

function Field({ f, value, onChange, groupId, onValidity }) {
  const { t } = useI18n();
  const id = `cr-${groupId}-${f.k}`;
  if (f.type === "multi") {
    const v = Array.isArray(value) ? value : [];
    return <fieldset className="mt-1"><legend className="text-sm font-medium">{f.label}</legend><div className="mt-2 flex flex-wrap gap-2">
      {f.options.map(o => <button key={o.value} type="button" aria-pressed={v.includes(o.value)} data-testid={`${id}-${o.value}`} onClick={() => onChange(v.includes(o.value) ? v.filter(x => x !== o.value) : [...v, o.value])}
        className={`rounded-full border px-4 py-2 min-h-[44px] text-sm ${v.includes(o.value) ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{o.label}</button>)}
    </div></fieldset>;
  }
  if (f.type === "number") return <NumberField f={f} id={id} value={value} onChange={onChange} onValidity={onValidity} />;
  return <label className="block text-sm font-medium" htmlFor={id}>{f.label}
    {f.type === "select"
      ? <select id={id} data-testid={id} className={CONTROL} value={value ?? ""} onChange={e => onChange(e.target.value)}>
          <option value="">{t("cr.ui.choose")}</option>
          {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      : <input id={id} data-testid={id} type="text" className={CONTROL} value={value ?? ""} placeholder={f.placeholder || ""} onChange={e => onChange(e.target.value)} />}
  </label>;
}

export default function ContourRow() {
  const { id } = useParams();
  const { t, fmtN } = useI18n();
  const [failKey, setFailKey] = useState("save.failed.memory");
  const [project, setProject] = useState(null);
  const [row, setRow] = useState(null);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("saved");
  const [openLayer, setOpenLayer] = useState("anchor");
  const [invalid, setInvalid] = useState({});
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  const groups = useMemo(() => localizeGroups(t), [t]);
  const STEPS = useMemo(() => [...groups.map(g => ({ id: g.id, title: g.title })), { id: "plants", title: t("cr.ui.step.plants") }, { id: "plan", title: t("cr.ui.step.plan") }], [groups, t]);

  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); setRow(p.state?.contourRow || emptyContourRow()); }
    catch { const c = readCache(id); if (c) { setProject(c); setRow(c.state?.contourRow || emptyContourRow()); setStatus("failed"); setFailKey("save.cacheCopy"); } else toast.error(t("cr.ui.loadFail")); }
  })(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // After moving between steps, put keyboard and screen-reader focus on the new step's heading.
  useEffect(() => { if (firstRender.current) { firstRender.current = false; return; } headingRef.current?.focus?.(); }, [step]);

  async function save(next) {
    setRow(next); setStatus("saving");
    try {
      const updated = await updateProject(id, { state: { ...(project.state || {}), contourRow: next } });
      setProject(updated); cacheProject(updated); setStatus("saved"); return true;
    } catch (err) {
      setStatus("failed"); setFailKey(saveFailKey(err));
      toast.error(t(saveFailKey(err)));
      return false;
    }
  }
  const setAnswer = (groupId, k, v) => setRow(r => ({ ...r, answers: { ...r.answers, [groupId]: { ...(r.answers?.[groupId] || {}), [k]: v } } }));
  const setValidity = (k, ok) => setInvalid(m => (m[k] === !ok ? m : { ...m, [k]: !ok }));

  const lines = useMemo(() => mapLines(project?.state?.mapPlan), [project]);
  const len = row ? rowLength(row, t) : null;
  const suggestions = row ? suggestionsFor(row, t) : [];
  const plan = row ? establishmentPlan(row, undefined, t) : null;

  if (!project || !row) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm" role="status">{t("cr.ui.loading")}</div></div>;
  const current = STEPS[step];
  const group = groups.find(g => g.id === current.id);
  const hasInvalid = Object.values(invalid).some(Boolean);
  const go = async (to) => {
    if (hasInvalid) { toast.error(t("cr.ui.fixNumbers")); return; }
    if (await save(row)) { setStep(to); window.scrollTo({ top: 0 }); }
  };

  function chooseMapLine(line) {
    const next = { ...row, mapLineId: line.id, answers: { ...row.answers, line: { ...(row.answers.line || {}), length_m: line.lengthM, length_source: "map estimate" } } };
    save(next); toast.success(t("cr.ui.mapLineUsed", { n: fmtN(line.lengthM) }));
  }
  const pushHistory = (members) => [...(row.history || []), { members, acceptedId: null, at: new Date().toISOString() }].slice(-10);
  function addMember(c, layer) {
    if (row.members.some(m => m.plantId === c.plant.id)) return;
    save({ ...row, history: pushHistory(row.members), members: [...row.members, { plantId: c.plant.id, common: c.plant.common, layer, spacingM: c.spacing.alongM, source: "user" }] });
  }
  const removeMember = (plantId) => save({ ...row, history: pushHistory(row.members), members: row.members.filter(m => m.plantId !== plantId) });
  const setSpacing = (plantId, v) => setRow(r => ({ ...r, members: r.members.map(m => m.plantId === plantId ? { ...m, spacingM: v } : m) }));
  const prov = provenanceSummary(row, t);
  const unknownCount = prov.unknowns.length;
  const nextText = step < STEPS.length - 1 ? STEPS[step + 1].title : t("cr.ui.nextDone");
  const arrangement = arrangementOf(row);
  const statusText = status === "saving" ? t("save.saving") : status === "failed" ? t(failKey) : t("save.saved");
  const statusStyle = status === "failed" ? "bg-[#fbe6df] text-[#7a3620]" : status === "saving" ? "bg-white/70" : "bg-[#e8f1e3]";
  const askGuidance = () => { const el = document.getElementById("eden-mentor"); el?.scrollIntoView({ behavior: "smooth", block: "start" }); document.getElementById("mentor-question")?.focus({ preventScroll: true }); };
  const lineStatus = (s) => (s === "unmarked" ? t("cr.ui.lineUnmarked") : s === "existing" ? t("cr.ui.lineExisting") : t("cr.ui.lineProposed"));
  const qtyText = (m) => quantityFor(m, row, t).text;

  return <div className="min-h-screen botanical-page-wash"><Nav project={project} />
    <main className="max-w-6xl mx-auto px-4 sm:px-5 py-6">
      <section className="max-w-3xl">
        <span className="chip">{t("cr.ui.chip")}</span>
        <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-2">{t("cr.ui.h1")}</h1>
        <p className="mt-2 text-[color:var(--ink-soft)]">{t("cr.ui.intro")}</p>
        {!Object.keys(row.answers || {}).length && <button type="button" className="mt-3 eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid="cr-sample"
          onClick={() => save({ ...row, answers: JSON.parse(JSON.stringify(SAMPLE_ANSWERS)), sampleFilled: true })}>{t("cr.ui.sampleBtn")}</button>}
        {row.sampleFilled && <p className="mt-2 text-xs rounded-xl bg-[#fbf1e4] p-2" data-testid="cr-sample-note">{t("cr.ui.sampleNote")}</p>}
      </section>

      {/* Where am I, is it saved, what is unknown, what next */}
      <div className="mt-4 grid gap-2 max-w-3xl"><Tip id="saving" /><Tip id="unknown" /></div>
      <section className="mt-5 parchment-card rounded-2xl p-3 sm:p-4" aria-label={t("cr.ui.step", { n: step + 1, total: STEPS.length })} data-testid="cr-summary-strip">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="text-sm"><strong data-testid="cr-progress-text">{t("cr.ui.step", { n: step + 1, total: STEPS.length })}</strong> · <span className="text-[color:var(--ink-soft)]">{t("cr.ui.workingOn")}: {current.title}</span></div>
          <p role="status" aria-live="polite" className={`text-xs rounded-full px-3 py-1 ${statusStyle}`} data-testid="cr-save-status">{statusText}</p>
        </div>
        <div className="mt-2 h-2 rounded-full bg-white/70 overflow-hidden" role="progressbar" aria-label={t("cr.ui.step", { n: step + 1, total: STEPS.length })} aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}><div className="h-full bg-[color:var(--forest)]" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span data-testid="cr-unknown-count">{unknownCount ? t("cr.ui.unknownCount", { n: unknownCount }) : t("cr.ui.noUnknown")}</span>
          <span data-testid="cr-next-action">{t("cr.ui.nextAction")}: {nextText}</span>
          <button type="button" className="underline min-h-[32px]" onClick={askGuidance} data-testid="cr-ask-guidance">{t("cr.ui.askGuidance")}</button>
        </div>
      </section>

      <nav aria-label={t("cr.ui.stepsLabel")} className="mt-3 flex gap-2 overflow-x-auto pb-2" data-testid="cr-steps">
        {STEPS.map((s, i) => <button key={s.id} type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}
          className={`shrink-0 rounded-full px-4 py-2 min-h-[44px] text-sm border ${i === step ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{i + 1}. {s.title}</button>)}
      </nav>

      <div className="mt-2 grid lg:grid-cols-[1fr_360px] gap-5 items-start">
        <section className="parchment-card rounded-3xl p-4 sm:p-6" data-testid={`cr-step-${current.id}`}>
          {group && <>
            <h2 ref={headingRef} tabIndex={-1} className="serif text-2xl text-[color:var(--forest-dark)] outline-none">{group.title}</h2>
            <p className="mt-2 text-sm rounded-xl bg-white/55 p-3" data-testid="cr-why"><strong>{t("cr.ui.whyMatters")}</strong>{group.why}</p>
            {group.id === "line" && <Tip id="wContour" tracks={["water", "food_forest"]} className="mt-4" />}
            {group.id === "line" && <div className="mt-4 rounded-2xl border border-[color:var(--stone-dark)] p-3 text-sm" data-testid="cr-map-lines">
              <strong>{t("cr.ui.mapLines")}</strong>
              {lines.length ? <ul className="mt-2 space-y-2">{lines.map(l => <li key={l.id} className="flex flex-wrap items-center gap-2">
                <span>{t("cr.ui.lineRow", { n: fmtN(l.lengthM), v: l.vertices, status: lineStatus(l.status), inUse: row.mapLineId === l.id ? t("cr.ui.lineInUse") : "" })}</span>
                <button type="button" className="eden-btn-ghost rounded-full px-3 py-1.5 min-h-[40px]" onClick={() => chooseMapLine(l)} data-testid={`cr-use-line-${l.id}`}>{t("cr.ui.useLine")}</button></li>)}</ul>
                : <p className="mt-1 text-[color:var(--ink-soft)]">{t("cr.ui.noLines")}</p>}
              <p className="mt-2 text-xs text-[color:var(--ink-soft)]">{t("cr.ui.mapNote")} <Link className="underline" to={`/project/${id}/map`}>{t("cr.ui.openMap")}</Link></p>
            </div>}
            <div className="mt-4 grid gap-4">
              {group.fields.map(f => <Field key={f.k} f={f} groupId={group.id} value={row.answers?.[group.id]?.[f.k]} onChange={v => setAnswer(group.id, f.k, v)} onValidity={setValidity} />)}
            </div>
            {group.id === "arrangement" && <p className="mt-3 text-sm rounded-xl bg-white/55 p-3" data-testid="cr-arrangement-note">{arrangementExplanation(row, t)}</p>}
            {group.id === "place" && <p className="mt-3 text-xs rounded-xl bg-white/55 p-3" data-testid="cr-legal-notice-place">{legalNotice(row, t)}</p>}
            {group.id === "line" && <p className="mt-3 text-sm" data-testid="cr-length-label"><strong>{t("cr.ui.lengthUsed")}</strong> {len.label}</p>}
            {group.id === "line" && len.value > 300 && <p className="mt-2 text-sm rounded-xl bg-[#fbf1e4] p-2" data-testid="cr-length-warning">{t("cr.ui.lengthLong", { n: fmtN(len.value) })}</p>}
          </>}

          {current.id === "plants" && <>
            <div className="mb-3 grid gap-2"><Tip id="ffLayers" tracks={["food_forest", "general"]} /><Tip id="ffSupport" tracks={["food_forest"]} /><Tip id="ffSpacing" tracks={["food_forest"]} /></div>
            <h2 ref={headingRef} tabIndex={-1} className="serif text-2xl text-[color:var(--forest-dark)] outline-none">{t("cr.ui.plants.h")}</h2>
            <p className="mt-2 text-sm rounded-xl bg-white/55 p-3"><strong>{t("cr.ui.plants.why.label")}</strong>{t("cr.ui.plants.why")}</p>
            <div className="mt-3 text-xs rounded-xl bg-white/55 p-3" data-testid="cr-legal-notice"><strong>{t("cr.ui.legalHeading")}: </strong>{legalNotice(row, t)}</div>
            <div className="mt-2 text-xs rounded-xl bg-white/55 p-3" data-testid="cr-arrangement-assumption"><strong>{t("cr.ui.arrHeading")}: </strong>{arrangementExplanation(row, t)}</div>
            {LAYERS.map(layer => {
              const chosen = row.members.filter(m => m.layer === layer.id);
              const role = arrangement ? layerRole(arrangement, layer.id) : null;
              const { fits, excluded } = openLayer === layer.id ? candidatesFor(layer.id, row, undefined, t) : { fits: [], excluded: [] };
              return <div key={layer.id} className="mt-4 rounded-2xl border border-[color:var(--stone-dark)] bg-white/40 p-3" data-testid={`cr-layer-${layer.id}`}>
                <button type="button" className="w-full text-left min-h-[44px]" aria-expanded={openLayer === layer.id} onClick={() => setOpenLayer(openLayer === layer.id ? "" : layer.id)}>
                  <span className="serif text-xl">{layerTitle(t, layer.id)}</span> <span className="text-xs text-[color:var(--ink-soft)]">· {t("cr.ui.chosen", { n: chosen.length })}{role ? ` · ${t(`cr.ui.role.${role}`)}` : ""}</span>
                  <div className="text-xs text-[color:var(--ink-soft)]">{layerWhy(t, layer.id)}</div></button>
                {chosen.map(m => { const p = PLANT_MAP[m.plantId]; const q = quantityFor(m, row, t); return <div key={m.plantId} className="mt-2 rounded-xl bg-white/70 p-3 text-sm" data-testid={`cr-member-${m.plantId}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2"><span><strong>{p?.common}</strong> <em className="text-[color:var(--ink-soft)]">{p?.latin}</em>{m.source === "suggestion" ? t("cr.ui.fromSuggestion") : ""}</span>
                    <button type="button" className="underline min-h-[40px]" onClick={() => removeMember(m.plantId)}>{t("cr.ui.remove")}</button></div>
                  {q.mode !== "area" && <SpacingInput m={m} q={q} onSet={v => setSpacing(m.plantId, v)} onCommit={() => save(row)} onValidity={setValidity} />}
                  <div className="mt-1 text-xs" data-testid={`cr-qty-${m.plantId}`}>{q.text}</div></div>; })}
                {openLayer === layer.id && <div className="mt-3 grid gap-2">
                  {fits.slice(0, 6).map(c => { const shown = (c.plant.cautions || []).slice(0, 2).map(x => cautionText(t, x)); return <div key={c.plant.id} className="rounded-xl border border-[color:var(--moss)]/30 bg-white/60 p-3 text-sm" data-testid={`cr-candidate-${c.plant.id}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2"><div><strong>{c.plant.common}</strong> <em className="text-[color:var(--ink-soft)]">{c.plant.latin}</em><div className="text-xs">{c.role}</div></div>
                      <button type="button" disabled={row.members.some(m => m.plantId === c.plant.id)} onClick={() => addMember(c, layer.id)} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid={`cr-add-${c.plant.id}`}>{row.members.some(m => m.plantId === c.plant.id) ? t("cr.ui.added") : t("cr.ui.add")}</button></div>
                    {shown.length > 0 && <div className="mt-2 text-xs rounded-lg bg-[#fbf1e4] p-2" data-testid={`cr-caution-${c.plant.id}`}><strong>{t("cr.ui.caution")}</strong> {shown.join(" ")}</div>}
                    <div className="mt-2 text-xs"><strong>{t("cr.ui.whyFits")}</strong> {c.why.length ? c.why.join(" · ") : t("cr.ui.generalFit")}</div>
                    {c.plantNow && <div className="mt-1 text-xs"><strong>{t("cr.ui.window")}</strong> {c.plantNow.label}{c.plantNow.isNow ? t("cr.ui.windowNow") : ""}</div>}
                    <details className="mt-1 text-xs"><summary className="cursor-pointer min-h-[32px]">{t("cr.ui.toCheck", { n: c.check.filter(x => !shown.includes(x)).length })}</summary><ul className="list-disc ml-5 mt-1">{c.check.filter(x => !shown.includes(x)).map(x => <li key={x}>{x}</li>)}</ul></details>
                  </div>; })}
                  {excluded.length > 0 && <details className="text-xs"><summary className="cursor-pointer min-h-[32px]">{t("cr.ui.excluded", { n: excluded.length })}</summary><ul className="list-disc ml-5 mt-1">{excluded.map(e => <li key={e.plant.id}>{e.plant.common} <em>({e.plant.latin})</em>: {e.reason}</li>)}</ul></details>}
                </div>}
              </div>;
            })}
          </>}

          {current.id === "plan" && <div data-testid="cr-plan">
            <h2 ref={headingRef} tabIndex={-1} className="serif text-2xl text-[color:var(--forest-dark)] outline-none">{t("cr.ui.plan.h")}</h2>
            <p className="mt-2 text-sm"><strong>{t("cr.ui.plan.line")}</strong> {len.label} · {row.answers?.line?.contour_checked ? t("cr.ui.plan.contour", { c: optionLabel(t, row.answers.line.contour_checked) }) : t("cr.ui.plan.contourNo")}</p>
            <p className="mt-2 text-xs rounded-xl bg-white/55 p-3" data-testid="cr-plan-arrangement"><strong>{t("cr.ui.arrHeading")}: </strong>{arrangementExplanation(row, t)}</p>
            <p className="mt-2 text-xs rounded-xl bg-white/55 p-3" data-testid="cr-plan-legal"><strong>{t("cr.ui.legalHeading")}: </strong>{legalNotice(row, t)}</p>
            <h3 className="serif text-xl mt-4">{t("cr.ui.plan.list")}</h3>
            {row.members.length ? <ul className="mt-2 space-y-1 text-sm" data-testid="cr-planting-list">{row.members.map(m => { const p = PLANT_MAP[m.plantId]; return <li key={m.plantId}><strong>{p?.common}</strong> ({layerTitle(t, m.layer)}): {qtyText(m)}</li>; })}</ul>
              : <p className="text-sm text-[color:var(--ink-soft)]">{t("cr.ui.plan.empty")}</p>}
            {row.members.length > 0 && <>
              <h4 className="font-semibold text-sm mt-3">{t("cr.ui.plan.totals")}</h4>
              <ul className="mt-1 text-xs space-y-0.5" data-testid="cr-layer-totals">{layerTotals(row, t).filter(l => l.plants).map(l => <li key={l.layer}>{l.count === null
                ? t("cr.ui.plan.totalsNone", { layer: layerTitle(t, l.layer), plants: l.plants, why: t(`cr.ui.noCount.${l.why}`) })
                : t("cr.ui.plan.totalsRow", { layer: layerTitle(t, l.layer), plants: l.plants, min: l.min, max: l.max })}</li>)}</ul>
            </>}
            <p className="mt-2 text-xs text-[color:var(--ink-soft)]">{t("cr.qty.note")}</p>
            {row.members.length > 0 && <div className="mt-4 rounded-2xl border border-[color:var(--stone-dark)] bg-white/40 p-3" data-testid="cr-row-drawing">
              <h3 className="serif text-xl">{t("rp.drawing.h")}</h3>
              <RowDrawing layout={rowLayout(row, t)} />
              <Link to={`/project/${id}/planting-day`} className="mt-3 inline-flex eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="cr-to-planting-day">{t("rp.open")}</Link>
            </div>}
            {plan.phases.map(ph => <div key={ph.id} className="mt-4"><h3 className="serif text-xl">{ph.title}</h3><ul className="list-disc ml-5 mt-1 text-sm space-y-1">{ph.tasks.map(x => <li key={x}>{x}</li>)}</ul></div>)}
            <h3 className="serif text-xl mt-4">{t("cr.ui.plan.materials")}</h3><ul className="list-disc ml-5 mt-1 text-sm">{plan.materials.map(x => <li key={x}>{x}</li>)}</ul>
            <h3 className="serif text-xl mt-4">{t("cr.ui.plan.visit")}</h3><ul className="list-disc ml-5 mt-1 text-sm" data-testid="cr-next-visit">{nextVisitChecklist(row, t).map(x => <li key={x}>{x}</li>)}</ul>
            <details className="mt-4" open>
              <summary className="serif text-xl cursor-pointer min-h-[44px] flex items-center">{t("cr.ui.plan.known")}</summary>
              <div className="mt-1 grid sm:grid-cols-3 gap-3 text-xs" data-testid="cr-provenance">
                <div><strong>{t("cr.ui.plan.recorded")}</strong><ul className="list-disc ml-4">{prov.facts.map(x => <li key={x}>{x}</li>)}</ul></div>
                <div><strong>{t("cr.ui.plan.estimates")}</strong><ul className="list-disc ml-4">{prov.estimates.map(x => <li key={x}>{x}</li>)}</ul></div>
                <div><strong>{t("cr.ui.plan.unknown")}</strong><ul className="list-disc ml-4">{prov.unknowns.map(x => <li key={x}>{x}</li>)}</ul></div>
              </div>
            </details>
            <p className="mt-4 text-xs rounded-xl bg-white/55 p-3">{t("cr.ui.plan.water")}</p>
            <div className="mt-4 flex flex-wrap gap-2"><Link to={`/project/${id}/summary`} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="cr-to-summary">{t("cr.ui.plan.report")}</Link></div>
          </div>}

          {/* Back / Next stays reachable: it sticks to the bottom of the screen on a phone without covering the form */}
          <div className="mt-6 flex justify-between gap-3 sticky bottom-0 sm:static -mx-4 sm:mx-0 px-4 sm:px-0 py-2 sm:py-0 bg-[color:var(--parchment-soft)]/95 sm:bg-transparent border-t sm:border-0 border-[color:var(--stone-dark)]" data-testid="cr-stepper">
            <button type="button" disabled={step === 0} onClick={() => go(step - 1)} className="eden-btn-ghost rounded-full px-5 min-h-[44px] max-h-[44px]">{t("cr.ui.back")}</button>
            {step < STEPS.length - 1 && <button type="button" onClick={() => go(step + 1)} className="eden-btn-primary rounded-full px-5 min-h-[44px] max-h-[44px]" data-testid="cr-next">{t("cr.ui.next")}</button>}
          </div>
        </section>

        <aside className="grid gap-4">
          <section className="botanical-card rounded-3xl p-4" data-testid="cr-suggestions">
            <span className="chip">{t("cr.ui.sugg.chip")}</span>
            <p className="mt-2 text-xs text-[color:var(--ink-soft)]">{t("cr.ui.sugg.intro")}</p>
            {suggestions.length === 0 && <p className="mt-2 text-sm">{t("cr.ui.sugg.none")}</p>}
            {suggestions.map(s => <div key={s.id} className="mt-3 rounded-xl bg-white/60 p-3 text-sm" data-testid={`cr-sugg-${s.id}`}>
              <strong>{s.title}</strong><p className="text-xs mt-1">{s.why}</p><p className="text-[10px] mt-1 text-[color:var(--ink-soft)]">{s.evidence}</p>
              <div className="mt-2 flex gap-2">{s.change && <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-xs" onClick={() => save(acceptSuggestion(row, s))} data-testid={`cr-accept-${s.id}`}>{t("cr.ui.sugg.accept")}</button>}
                <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-xs" onClick={() => save({ ...row, dismissed: [...(row.dismissed || []), s.id] })}>{s.change ? t("cr.ui.sugg.notNow") : t("cr.ui.sugg.noted")}</button></div>
            </div>)}
            {(row.history || []).length > 0 && <button type="button" className="mt-3 underline text-sm min-h-[44px]" onClick={() => save(undoLast(row))} data-testid="cr-undo">{t("cr.ui.sugg.undo")}</button>}
          </section>
          <EdenMentor projectId={id} page="contour-row" compact starters={MENTOR_STARTERS} />
        </aside>
      </div>
    </main>
  </div>;
}

/** Spacing is a decimal too: same strict parsing, only a valid number is kept. */
function SpacingInput({ m, q, onSet, onCommit, onValidity }) {
  const { t, fmtN } = useI18n();
  const [raw, setRaw] = useState(() => fmtN(m.spacingM, { maximumFractionDigits: 6 }));
  const [problem, setProblem] = useState("");
  const typing = useRef(false);
  useEffect(() => { if (!typing.current) setRaw(m.spacingM === "" || m.spacingM == null ? "" : fmtN(m.spacingM, { maximumFractionDigits: 6 })); }, [m.spacingM]); // eslint-disable-line react-hooks/exhaustive-deps
  const key = `spacing-${m.plantId}`;
  function change(e) {
    typing.current = true; const text = e.target.value; setRaw(text);
    const r = parseDecimal(text);
    if (!r.ok || r.empty || r.value <= 0) { setProblem(r.reason === "ambiguous" ? t("cr.ui.numAmbiguous") : t("cr.ui.numInvalid")); onValidity?.(key, false); return; }
    setProblem(""); onValidity?.(key, true); onSet(r.value);
  }
  return <div className="mt-2 text-xs">
    <label htmlFor={`cr-spacing-${m.plantId}`}>{t("cr.ui.spacing", { lo: fmtN(q.range[0]), hi: fmtN(q.range[1]) })}</label>
    <input id={`cr-spacing-${m.plantId}`} type="text" inputMode="decimal" autoComplete="off" value={raw} onChange={change}
      onBlur={() => { typing.current = false; if (!problem) onCommit(); }} aria-invalid={problem ? "true" : undefined}
      className={`mt-1 block w-28 rounded-lg border px-2 py-2 ${problem ? "border-red-700" : "border-[color:var(--stone-dark)]"}`} data-testid={`cr-spacing-${m.plantId}`} />
    {problem && <p role="alert" className="mt-1 text-xs text-red-800">{problem}</p>}
  </div>;
}
