import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { EdenMentor } from "@/components/EdenMentor";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { useI18n } from "@/i18n";
import { saveFailKey } from "@/lib/saveErrors";
import { mapLines } from "@/lib/mapFeatures";
import { PLANT_MAP } from "@/data/plants";
import {
  QUESTION_GROUPS, LAYERS, UNKNOWN, SAMPLE_ANSWERS, emptyContourRow, rowLength, candidatesFor, quantityFor,
  suggestionsFor, acceptSuggestion, undoLast, establishmentPlan, nextVisitChecklist, provenanceSummary,
} from "@/rules/contourRow";

const STEPS = [...QUESTION_GROUPS.map(g => ({ id: g.id, title: g.title })), { id: "plants", title: "Choose plants" }, { id: "plan", title: "Plan and care" }];
const MENTOR_STARTERS = [
  "What should I observe before planting here?",
  "How can I improve this row's diversity and biomass?",
  "What changes if I have little summer irrigation?",
  "What can I establish this winter?",
  "Which assumptions could change this design?",
  "What is the smallest useful next step?",
];

function Field({ f, value, onChange, groupId }) {
  const id = `cr-${groupId}-${f.k}`;
  const base = "mt-1 w-full rounded-xl border border-[color:var(--stone-dark)] bg-white/70 px-3 py-3 text-base";
  if (f.type === "multi") {
    const v = Array.isArray(value) ? value : [];
    return <fieldset className="mt-1"><legend className="text-sm font-medium">{f.label}</legend><div className="mt-2 flex flex-wrap gap-2">
      {f.options.map(o => <button key={o} type="button" aria-pressed={v.includes(o)} data-testid={`${id}-${o}`} onClick={() => onChange(v.includes(o) ? v.filter(x => x !== o) : [...v, o])}
        className={`rounded-full border px-4 py-2 min-h-[44px] text-sm ${v.includes(o) ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{o}</button>)}
    </div></fieldset>;
  }
  return <label className="block text-sm font-medium" htmlFor={id}>{f.label}
    {f.type === "select"
      ? <select id={id} data-testid={id} className={base} value={value ?? ""} onChange={e => onChange(e.target.value)}>
          <option value="">— choose, or leave for later —</option>
          {f.options.map(o => <option key={o} value={o}>{o === UNKNOWN ? "I don't know yet" : o}</option>)}
        </select>
      : <input id={id} data-testid={id} type={f.type === "number" ? "number" : "text"} inputMode={f.type === "number" ? "decimal" : undefined} min={f.type === "number" ? 0 : undefined}
          className={base} value={value ?? ""} placeholder={f.placeholder || (f.type === "number" ? "leave blank if not known" : "")}
          onChange={e => onChange(f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} />}
  </label>;
}

export default function ContourRow() {
  const { id } = useParams();
  const { t: tr } = useI18n();
  const [failKey, setFailKey] = useState("save.failed.memory");
  const [project, setProject] = useState(null);
  const [row, setRow] = useState(null);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("saved");
  const [openLayer, setOpenLayer] = useState("anchor");

  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); setRow(p.state?.contourRow || emptyContourRow()); }
    catch { const c = readCache(id); if (c) { setProject(c); setRow(c.state?.contourRow || emptyContourRow()); setStatus("failed"); setFailKey("save.cacheCopy"); } else toast.error("Could not load this project on this device."); }
  })(); }, [id]);

  async function save(next) {
    setRow(next); setStatus("saving");
    try {
      const updated = await updateProject(id, { state: { ...(project.state || {}), contourRow: next } });
      setProject(updated); cacheProject(updated); setStatus("saved"); return true;
    } catch (err) {
      setStatus("failed"); setFailKey(saveFailKey(err));
      toast.error(tr(saveFailKey(err)));
      return false;
    }
  }
  const setAnswer = (groupId, k, v) => setRow(r => ({ ...r, answers: { ...r.answers, [groupId]: { ...(r.answers?.[groupId] || {}), [k]: v } } }));

  const lines = useMemo(() => mapLines(project?.state?.mapPlan), [project]);
  const len = row ? rowLength(row) : null;
  const suggestions = row ? suggestionsFor(row) : [];
  const plan = row ? establishmentPlan(row) : null;

  if (!project || !row) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;
  const current = STEPS[step];
  const group = QUESTION_GROUPS.find(g => g.id === current.id);
  const go = async (to) => { if (await save(row)) { setStep(to); window.scrollTo({ top: 0 }); } };

  function chooseMapLine(line) {
    const next = { ...row, mapLineId: line.id, answers: { ...row.answers, line: { ...(row.answers.line || {}), length_m: line.lengthM, length_source: "map estimate" } } };
    save(next); toast.success(`Using the ${line.lengthM} m map line (approximate, not surveyed).`);
  }
  function addMember(c, layer) {
    if (row.members.some(m => m.plantId === c.plant.id)) return;
    save({ ...row, history: [...(row.history || []), { members: row.members, acceptedId: null, at: new Date().toISOString() }].slice(-10), members: [...row.members, { plantId: c.plant.id, common: c.plant.common, layer, spacingM: c.spacing.alongM, source: "user" }] });
  }
  const removeMember = (plantId) => save({ ...row, history: [...(row.history || []), { members: row.members, acceptedId: null, at: new Date().toISOString() }].slice(-10), members: row.members.filter(m => m.plantId !== plantId) });
  const setSpacing = (plantId, v) => setRow(r => ({ ...r, members: r.members.map(m => m.plantId === plantId ? { ...m, spacingM: v } : m) }));
  const prov = provenanceSummary(row);

  return <div className="min-h-screen botanical-page-wash"><Nav project={project} />
    <main className="max-w-6xl mx-auto px-4 sm:px-5 py-6">
      <section className="max-w-3xl">
        <span className="chip">Guided pilot · one contour food-forest row</span>
        <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-2">Design one living row, step by step</h1>
        <p className="mt-2 text-[color:var(--ink-soft)]">Answer what you know; choose “I don't know yet” for the rest and come back later. Eden never fills a measurement in for you.</p>
        {!Object.keys(row.answers || {}).length && <button type="button" className="mt-3 eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid="cr-sample"
          onClick={() => save({ ...row, answers: SAMPLE_ANSWERS, sampleFilled: true })}>Try it with anonymised sample answers</button>}
        {row.sampleFilled && <p className="mt-2 text-xs rounded-xl bg-[#fbf1e4] p-2" data-testid="cr-sample-note">These are illustrative sample answers, not your land. Replace them with your own as you go; they are marked as samples in the plan.</p>}
      </section>

      <nav aria-label="Pilot steps" className="mt-5 flex gap-2 overflow-x-auto pb-2" data-testid="cr-steps">
        {STEPS.map((s, i) => <button key={s.id} type="button" onClick={() => go(i)} aria-current={i === step ? "step" : undefined}
          className={`shrink-0 rounded-full px-4 py-2 min-h-[44px] text-sm border ${i === step ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{i + 1}. {s.title}</button>)}
      </nav>
      <p role="status" className="text-xs text-[color:var(--ink-soft)]" data-testid="cr-save-status">{status === "saving" ? tr("save.saving") : status === "failed" ? tr(failKey) : tr("save.saved")}</p>

      <div className="mt-4 grid lg:grid-cols-[1fr_360px] gap-5 items-start">
        <section className="parchment-card rounded-3xl p-4 sm:p-6" data-testid={`cr-step-${current.id}`}>
          {group && <>
            <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{group.title}</h2>
            <p className="mt-2 text-sm rounded-xl bg-white/55 p-3" data-testid="cr-why"><strong>Why this matters: </strong>{group.why}</p>
            {group.id === "line" && <div className="mt-4 rounded-2xl border border-[color:var(--stone-dark)] p-3 text-sm" data-testid="cr-map-lines">
              <strong>Use a line drawn in Map Mode</strong>
              {lines.length ? <ul className="mt-2 space-y-2">{lines.map(l => <li key={l.id} className="flex flex-wrap items-center gap-2">
                <span>≈ {l.lengthM} m · {l.vertices} points · {l.status === "unmarked" ? "not marked existing/proposed" : l.status}{row.mapLineId === l.id ? " · in use" : ""}</span>
                <button type="button" className="eden-btn-ghost rounded-full px-3 py-1.5 min-h-[40px]" onClick={() => chooseMapLine(l)} data-testid={`cr-use-line-${l.id}`}>Use this line</button></li>)}</ul>
                : <p className="mt-1 text-[color:var(--ink-soft)]">No lines drawn yet.</p>}
              <p className="mt-2 text-xs text-[color:var(--ink-soft)]">Map lengths follow the bends you draw but come from the basemap: an approximation, not a survey, and not proof of contour. The Living Canvas cannot yet measure a curved row. <Link className="underline" to={`/project/${id}/map`}>Draw or mark the row in Map Mode →</Link></p>
            </div>}
            <div className="mt-4 grid gap-4">
              {group.fields.map(f => <Field key={f.k} f={f} groupId={group.id} value={row.answers?.[group.id]?.[f.k]} onChange={v => setAnswer(group.id, f.k, v)} />)}
            </div>
            {group.id === "line" && <p className="mt-3 text-sm" data-testid="cr-length-label"><strong>Length used for planning:</strong> {len.label}</p>}
            {group.id === "line" && len.value > 300 && <p className="mt-2 text-sm rounded-xl bg-[#fbf1e4] p-2" data-testid="cr-length-warning">That is a long row ({len.value} m). If it came from the map, check that you zoomed in and drew only this row; a first pilot row is usually 10–100 m.</p>}
          </>}

          {current.id === "plants" && <>
            <h2 className="serif text-2xl text-[color:var(--forest-dark)]">Choose plants, layer by layer</h2>
            <p className="mt-2 text-sm rounded-xl bg-white/55 p-3"><strong>Why layers: </strong>A food-forest row works like a young woodland: anchors for the long term, fast support plants that are cut to feed the soil, and low plants that keep it covered. Support plants are thinned as the anchors grow; that is succession, planned in from the start.</p>
            {LAYERS.map(layer => {
              const chosen = row.members.filter(m => m.layer === layer.id);
              const { fits, excluded } = openLayer === layer.id ? candidatesFor(layer.id, row) : { fits: [], excluded: [] };
              return <div key={layer.id} className="mt-4 rounded-2xl border border-[color:var(--stone-dark)] bg-white/40 p-3" data-testid={`cr-layer-${layer.id}`}>
                <button type="button" className="w-full text-left min-h-[44px]" aria-expanded={openLayer === layer.id} onClick={() => setOpenLayer(openLayer === layer.id ? "" : layer.id)}>
                  <span className="serif text-xl">{layer.title}</span> <span className="text-xs text-[color:var(--ink-soft)]">· {chosen.length} chosen</span>
                  <div className="text-xs text-[color:var(--ink-soft)]">{layer.why}</div></button>
                {chosen.map(m => { const p = PLANT_MAP[m.plantId]; const q = quantityFor(m, row); return <div key={m.plantId} className="mt-2 rounded-xl bg-white/70 p-3 text-sm" data-testid={`cr-member-${m.plantId}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2"><span><strong>{p?.common}</strong> <em className="text-[color:var(--ink-soft)]">{p?.latin}</em>{m.source === "suggestion" ? " · from a suggestion you accepted" : ""}</span>
                    <button type="button" className="underline min-h-[40px]" onClick={() => removeMember(m.plantId)}>Remove</button></div>
                  {q.mode !== "area" && <label className="mt-2 block text-xs">Spacing along the row (m), planning range {q.range[0]}–{q.range[1]} m
                    <input type="number" inputMode="decimal" min="0.1" step="0.1" value={m.spacingM ?? ""} onChange={e => setSpacing(m.plantId, e.target.value === "" ? "" : Number(e.target.value))} onBlur={() => save(row)}
                      className="mt-1 w-28 rounded-lg border border-[color:var(--stone-dark)] px-2 py-2" data-testid={`cr-spacing-${m.plantId}`} /></label>}
                  <div className="mt-1 text-xs" data-testid={`cr-qty-${m.plantId}`}>{q.text}</div></div>; })}
                {openLayer === layer.id && <div className="mt-3 grid gap-2">
                  {fits.slice(0, 6).map(c => <div key={c.plant.id} className="rounded-xl border border-[color:var(--moss)]/30 bg-white/60 p-3 text-sm" data-testid={`cr-candidate-${c.plant.id}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2"><div><strong>{c.plant.common}</strong> <em className="text-[color:var(--ink-soft)]">{c.plant.latin}</em><div className="text-xs">{c.role}</div></div>
                      <button type="button" disabled={row.members.some(m => m.plantId === c.plant.id)} onClick={() => addMember(c, layer.id)} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid={`cr-add-${c.plant.id}`}>{row.members.some(m => m.plantId === c.plant.id) ? "Added" : "Add"}</button></div>
                    <div className="mt-2 text-xs"><strong>Why it fits:</strong> {c.why.length ? c.why.join(" · ") : "General fit for this layer"}</div>
                    {c.plantNow && <div className="mt-1 text-xs"><strong>Planting window:</strong> {c.plantNow.label}{c.plantNow.isNow ? " (now, if the soil is moist and no hard frost is forecast)" : ""}</div>}
                    <details className="mt-1 text-xs"><summary className="cursor-pointer min-h-[32px]">What to check ({c.check.length})</summary><ul className="list-disc ml-5 mt-1">{c.check.map(x => <li key={x}>{x}</li>)}</ul></details>
                  </div>)}
                  {excluded.length > 0 && <details className="text-xs"><summary className="cursor-pointer">{excluded.length} plant(s) left out for your conditions</summary><ul className="list-disc ml-5 mt-1">{excluded.map(e => <li key={e.plant.id}>{e.plant.common}: {e.reason}</li>)}</ul></details>}
                </div>}
              </div>;
            })}
          </>}

          {current.id === "plan" && <div data-testid="cr-plan">
            <h2 className="serif text-2xl text-[color:var(--forest-dark)]">Your row: plan and care</h2>
            <p className="mt-2 text-sm"><strong>Line:</strong> {len.label}{row.answers?.line?.contour_checked ? ` · contour: ${row.answers.line.contour_checked}` : " · contour not checked"}</p>
            <h3 className="serif text-xl mt-4">Planting list</h3>
            {row.members.length ? <ul className="mt-2 space-y-1 text-sm" data-testid="cr-planting-list">{row.members.map(m => { const p = PLANT_MAP[m.plantId]; return <li key={m.plantId}><strong>{p?.common}</strong> ({LAYERS.find(l => l.id === m.layer)?.title}): {quantityFor(m, row).text}</li>; })}</ul>
              : <p className="text-sm text-[color:var(--ink-soft)]">No plants chosen yet. Go to “Choose plants”.</p>}
            <p className="mt-2 text-xs text-[color:var(--ink-soft)]">Quantities are planning estimates from the line length and spacing shown. Bends, gaps, existing trees and nursery stock change real numbers.</p>
            {plan.phases.map(ph => <div key={ph.id} className="mt-4"><h3 className="serif text-xl">{ph.title}</h3><ul className="list-disc ml-5 mt-1 text-sm space-y-1">{ph.tasks.map(t => <li key={t}>{t}</li>)}</ul></div>)}
            <h3 className="serif text-xl mt-4">Materials</h3><ul className="list-disc ml-5 mt-1 text-sm">{plan.materials.map(t => <li key={t}>{t}</li>)}</ul>
            <h3 className="serif text-xl mt-4">Next visit: observe</h3><ul className="list-disc ml-5 mt-1 text-sm" data-testid="cr-next-visit">{nextVisitChecklist(row).map(t => <li key={t}>{t}</li>)}</ul>
            <h3 className="serif text-xl mt-4">What is known, estimated and still open</h3>
            <div className="mt-1 grid sm:grid-cols-3 gap-3 text-xs" data-testid="cr-provenance">
              <div><strong>Recorded</strong><ul className="list-disc ml-4">{prov.facts.map(t => <li key={t}>{t}</li>)}</ul></div>
              <div><strong>Estimates and samples</strong><ul className="list-disc ml-4">{prov.estimates.map(t => <li key={t}>{t}</li>)}</ul></div>
              <div><strong>Still unknown</strong><ul className="list-disc ml-4">{prov.unknowns.map(t => <li key={t}>{t}</li>)}</ul></div>
            </div>
            <p className="mt-4 text-xs rounded-xl bg-white/55 p-3">Water and earthworks stay conceptual here. A contour planting row does not automatically need a swale; any water structure needs a field assessment first.</p>
            <div className="mt-4 flex flex-wrap gap-2"><Link to={`/project/${id}/summary`} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="cr-to-summary">Printable report and export →</Link></div>
          </div>}

          <div className="mt-6 flex justify-between gap-3">
            <button type="button" disabled={step === 0} onClick={() => go(step - 1)} className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]">← Back</button>
            {step < STEPS.length - 1 && <button type="button" onClick={() => go(step + 1)} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="cr-next">Save and continue →</button>}
          </div>
        </section>

        <aside className="grid gap-4">
          <section className="botanical-card rounded-3xl p-4" data-testid="cr-suggestions">
            <span className="chip">Suggestions for this row</span>
            <p className="mt-2 text-xs text-[color:var(--ink-soft)]">Rule-based ideas from your answers. Nothing changes until you accept, and you can undo.</p>
            {suggestions.length === 0 && <p className="mt-2 text-sm">No suggestions right now.</p>}
            {suggestions.map(s => <div key={s.id} className="mt-3 rounded-xl bg-white/60 p-3 text-sm" data-testid={`cr-sugg-${s.id}`}>
              <strong>{s.title}</strong><p className="text-xs mt-1">{s.why}</p><p className="text-[10px] mt-1 text-[color:var(--ink-soft)]">{s.evidence}</p>
              <div className="mt-2 flex gap-2">{s.change && <button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-xs" onClick={() => save(acceptSuggestion(row, s))} data-testid={`cr-accept-${s.id}`}>Accept</button>}
                <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-xs" onClick={() => save({ ...row, dismissed: [...(row.dismissed || []), s.id] })}>{s.change ? "Not now" : "Noted"}</button></div>
            </div>)}
            {(row.history || []).length > 0 && <button type="button" className="mt-3 underline text-sm min-h-[44px]" onClick={() => save(undoLast(row))} data-testid="cr-undo">Undo last plant change</button>}
          </section>
          <EdenMentor projectId={id} page="contour-row" compact starters={MENTOR_STARTERS} />
        </aside>
      </div>
    </main>
  </div>;
}
