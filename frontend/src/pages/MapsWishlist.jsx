import { useEffect, useRef, useState } from "react";
import { askConfirm } from "@/lib/confirm";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Tip } from "@/components/onboarding/Tip";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { saveFailKey } from "@/lib/saveErrors";
import { useI18n } from "@/i18n";
import { parseDecimal } from "@/i18n/core";
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { jurisdictionOf } from "@/rules/legal";
import { ensureDesign, addSpecies, updateSpecies, removeSpecies, ORIGINS, ORIGIN_COLOURS } from "@/design/model";
import { buildPreview, confirmedEntries } from "@/lib/wishlistCsv";
import { BASEMAP_KINDS, MAX_BASEMAPS, MAX_TOTAL_BYTES, compressImage, dataUrlBytes, totalBytes, scaleFromPoints, sizeInMetres } from "@/lib/basemaps";

const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const SORTED = [...PLANTS].sort((a, b) => a.common.localeCompare(b.common));
const mb = (b) => (b / 1048576).toFixed(1);

function OriginDot({ origin }) { return <span aria-hidden="true" className="inline-block w-3 h-3 rounded-full mr-1 align-middle" style={{ background: ORIGIN_COLOURS[origin] || "#999" }} />; }

/** Two-point scale: tap two points on the image, type the real distance. */
function Calibrate({ map, onSave, onCancel }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const [pts, setPts] = useState([]);
  const [dist, setDist] = useState("");
  const [err, setErr] = useState("");
  function click(e) {
    const r = ref.current.getBoundingClientRect();
    const p = { x: ((e.clientX - r.left) / r.width) * map.w, y: ((e.clientY - r.top) / r.height) * map.h };
    setPts(prev => (prev.length >= 2 ? [p] : [...prev, p]));
  }
  function save() {
    const d = parseDecimal(dist);
    if (!d.ok || d.empty || d.value <= 0) { setErr(d.reason === "ambiguous" ? t("cr.ui.numAmbiguous") : t("cr.ui.numInvalid")); return; }
    const mPerPx = pts.length === 2 ? scaleFromPoints(pts[0], pts[1], d.value) : null;
    if (!mPerPx) return;
    onSave({ mPerPx, source: "calibrated", points: pts, distanceM: d.value, at: new Date().toISOString() });
  }
  return <div className="mt-3 rounded-2xl border border-[color:var(--forest)] p-3 bg-white/70" data-testid="calibrate">
    <p className="text-sm">{t("mw.scale.help")}</p>
    <div className="relative mt-2 select-none" style={{ maxWidth: 720 }}>
      <img ref={ref} src={map.dataUrl} alt={map.name} onClick={click} className="w-full rounded-xl cursor-crosshair" data-testid="calibrate-image" />
      <svg viewBox={`0 0 ${map.w} ${map.h}`} className="absolute inset-0 w-full h-full pointer-events-none">
        {pts.length === 2 && <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke="#C97455" strokeWidth={map.w / 300} />}
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={map.w / 120} fill="#C97455" stroke="white" strokeWidth={map.w / 500} />)}
      </svg>
    </div>
    <p className="text-xs mt-1" data-testid="calibrate-count">{t("mw.scale.points", { n: pts.length })}</p>
    <label className="block text-sm mt-2">{t("mw.scale.distance")}
      <input type="text" inputMode="decimal" value={dist} onChange={e => { setDist(e.target.value); setErr(""); }} data-testid="calibrate-distance"
        className="mt-1 block w-40 rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[44px]" /></label>
    {err && <p role="alert" className="text-xs text-red-800 mt-1">{err}</p>}
    <p className="text-xs mt-2 text-[color:var(--ink-soft)]">{t("mw.scale.warn")}</p>
    <div className="mt-2 flex gap-2">
      <button type="button" disabled={pts.length !== 2 || !dist} onClick={save} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid="calibrate-save">{t("mw.scale.save")}</button>
      <button type="button" onClick={onCancel} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm">{t("mw.scale.cancel")}</button>
    </div>
  </div>;
}

export default function MapsWishlist() {
  const { id } = useParams();
  const { t, fmtN } = useI18n();
  const [project, setProject] = useState(null);
  const [busy, setBusy] = useState(false);
  const [calibrating, setCalibrating] = useState(null);
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState(null);
  const [mode, setMode] = useState("add");

  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); }
    catch { const c = readCache(id); if (c) setProject(c); else toast.error(t("cr.ui.loadFail")); }
  })(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!project) return <div className="min-h-screen"><Nav /><p className="p-6 text-sm" role="status">{t("cr.ui.loading")}</p></div>;
  const state = project.state || {};
  const design = ensureDesign(state);
  const maps = design.basemaps;
  const used = totalBytes(maps);
  const context = { jurisdiction: jurisdictionOf(state.contourRow), frost: state.contourRow?.answers?.place?.frost };

  async function saveDesign(next, okMsg) {
    setBusy(true);
    try {
      const updated = await updateProject(id, { state: { ...state, design: next } });
      setProject(updated); cacheProject(updated); if (okMsg) toast.success(okMsg); return true;
    } catch (err) { toast.error(t(saveFailKey(err))); return false; }
    finally { setBusy(false); }
  }

  async function addImages(files) {
    const list = [...files];
    if (!list.length) return;
    if (maps.length + list.length > MAX_BASEMAPS) { toast.error(t("mw.maps.full")); return; }
    const added = [];
    for (const f of list) {
      try { const img = await compressImage(f); added.push({ id: uid("map"), name: f.name.replace(/\.[^.]+$/, ""), kind: /photo|img_|dsc/i.test(f.name) ? "photo" : "plan", area: "whole", areaName: "", ...img, scale: null, addedAt: new Date().toISOString() }); }
      catch { toast.error(t("mw.maps.badType")); }
    }
    if (used + totalBytes(added) > MAX_TOTAL_BYTES) { toast.error(t("mw.maps.tooBig")); return; }
    if (added.length) await saveDesign({ ...design, basemaps: [...maps, ...added] });
  }
  const patchMap = (mapId, patch) => saveDesign({ ...design, basemaps: maps.map(m => (m.id === mapId ? { ...m, ...patch } : m)) });
  const removeMap = (mapId) => { askConfirm(t("mw.maps.removeConfirm")).then(ok => ok && saveDesign({ ...design, basemaps: maps.filter(m => m.id !== mapId) })); };

  function readFile(e) { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setCsvText(String(r.result)); setPreview(buildPreview(String(r.result), context)); }; r.readAsText(f); e.target.value = ""; }
  const setLine = (n, patch) => setPreview(p => ({ ...p, lines: p.lines.map(l => (l.n === n ? { ...l, ...patch } : l)) }));
  async function confirmImport() {
    const entries = confirmedEntries(preview);
    if (await saveDesign(addSpecies(design, entries, { mode }), t("mw.wish.done", { n: entries.length }))) { setPreview(null); setCsvText(""); }
  }
  const species = Object.values(design.species || {});

  return <div className="min-h-screen botanical-page-wash"><Nav project={project} />
    <main className="max-w-5xl mx-auto px-4 sm:px-5 py-6 grid gap-5">
      <section>
        <span className="chip">{t("mw.chip")}</span>
        <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-2">{t("mw.h1")}</h1>
        <p className="mt-2 text-[color:var(--ink-soft)] max-w-3xl">{t("mw.intro")}</p>
        <Tip id="wMap" tracks={["water", "general"]} className="mt-3 max-w-2xl" />
      </section>

      <section className="parchment-card rounded-3xl p-4 sm:p-6" data-testid="mw-maps">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{t("mw.maps.h")}</h2>
          <label className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-sm cursor-pointer inline-flex items-center">
            {t("mw.maps.add")}<input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" disabled={busy} onChange={e => { addImages(e.target.files); e.target.value = ""; }} data-testid="mw-add-images" />
          </label>
        </div>
        <p className="text-xs mt-1 text-[color:var(--ink-soft)]" data-testid="mw-usage">{t("mw.maps.limit", { n: maps.length, max: MAX_BASEMAPS, mb: mb(used), maxMb: mb(MAX_TOTAL_BYTES) })} · {t("mw.maps.privacy")}</p>
        {!maps.length && <p className="mt-3 text-sm">{t("mw.maps.none")}</p>}
        <ul className="mt-3 grid gap-3">
          {maps.map(m => { const size = sizeInMetres(m); return <li key={m.id} className="rounded-2xl bg-white/60 p-3" data-testid={`mw-map-${m.id}`}>
            <div className="grid sm:grid-cols-[160px_1fr] gap-3">
              <img src={m.dataUrl} alt={m.name} className="w-full sm:w-40 h-28 object-cover rounded-xl border border-[color:var(--stone-dark)]" />
              <div className="grid gap-2 text-sm">
                <label>{t("mw.name")}<input defaultValue={m.name} onBlur={e => e.target.value !== m.name && patchMap(m.id, { name: e.target.value })} className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[44px]" /></label>
                <div className="flex flex-wrap gap-2">
                  <select value={m.kind} onChange={e => patchMap(m.id, { kind: e.target.value })} aria-label={t("mw.kind.plan")} className="rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[44px]">
                    {BASEMAP_KINDS.map(k => <option key={k} value={k}>{t(`mw.kind.${k}`)}</option>)}</select>
                  <select value={m.area} onChange={e => patchMap(m.id, { area: e.target.value })} aria-label={t("mw.area")} className="rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[44px]">
                    <option value="whole">{t("mw.area")}: {t("mw.area.whole")}</option><option value="zone">{t("mw.area")}: {t("mw.area.zone")}</option></select>
                  {m.area === "zone" && <input defaultValue={m.areaName} placeholder={t("mw.areaName")} aria-label={t("mw.areaName")} onBlur={e => patchMap(m.id, { areaName: e.target.value })} className="rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[44px]" />}
                </div>
                <p className="text-xs" data-testid={`mw-scale-${m.id}`}>{m.scale?.mPerPx
                  ? t("mw.scale.ok", { mpp: fmtN(m.scale.mPerPx, { maximumFractionDigits: 3 }), w: fmtN(size.w, { maximumFractionDigits: 0 }), h: fmtN(size.h, { maximumFractionDigits: 0 }), how: t("mw.scale.how.calibrated") })
                  : t("mw.scale.none")}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setCalibrating(m.id)} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-xs" data-testid={`mw-calibrate-${m.id}`}>{t("mw.scale.set")}</button>
                  {m.scale && <button type="button" onClick={() => patchMap(m.id, { scale: null })} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-xs">{t("mw.scale.clear")}</button>}
                  <button type="button" onClick={() => removeMap(m.id)} className="underline text-xs min-h-[44px]">{t("mw.remove")}</button>
                  <span className="text-[10px] self-center text-[color:var(--ink-soft)]">{mb(dataUrlBytes(m.dataUrl))} MB</span>
                </div>
              </div>
            </div>
            {calibrating === m.id && <Calibrate map={m} onCancel={() => setCalibrating(null)} onSave={async (scale) => { if (await patchMap(m.id, { scale })) setCalibrating(null); }} />}
          </li>; })}
        </ul>
        <p className="mt-3 text-xs text-[color:var(--ink-soft)]">{t("mw.zip")}</p>
      </section>

      <section className="parchment-card rounded-3xl p-4 sm:p-6" data-testid="mw-wishlist">
        <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{t("mw.wish.h")}</h2>
        <p className="text-sm mt-1">{t("mw.wish.intro")}</p>
        {!preview && <div className="mt-3 grid gap-2">
          <label className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm cursor-pointer inline-flex items-center w-fit">{t("mw.wish.file")}
            <input type="file" accept=".csv,text/csv,text/plain" className="sr-only" onChange={readFile} data-testid="mw-csv-file" /></label>
          <label className="text-sm">{t("mw.wish.paste")}
            <textarea rows={5} value={csvText} onChange={e => setCsvText(e.target.value)} placeholder={t("mw.wish.example")} data-testid="mw-csv-text"
              className="mt-1 block w-full rounded-xl border border-[color:var(--stone-dark)] bg-white/70 p-3 text-sm font-mono" /></label>
          <button type="button" disabled={!csvText.trim()} onClick={() => setPreview(buildPreview(csvText, context))} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px] text-sm w-fit" data-testid="mw-preview">{t("mw.wish.preview")}</button>
        </div>}
        {preview && <div className="mt-3" data-testid="mw-preview-table">
          <p className="text-sm">{t("mw.wish.rows", { n: preview.lines.length })}</p>
          <p className="text-xs mt-1"><OriginDot origin="client" /><OriginDot origin="consultant" /><OriginDot origin="experimental" /> {t("mw.origin.legend")}</p>
          <div className="mt-2 grid gap-2">
            {preview.lines.map(l => <div key={l.n} className={`rounded-xl bg-white/70 p-3 text-sm ${l.include ? "" : "opacity-60"}`} data-testid={`mw-line-${l.n}`}>
              <div className="flex flex-wrap items-start gap-2 justify-between">
                <label className="flex items-center gap-2 min-h-[40px]"><input type="checkbox" checked={l.include} onChange={e => setLine(l.n, { include: e.target.checked })} />
                  <span><span className="text-xs text-[color:var(--ink-soft)]">{t("mw.wish.col.client")}:</span> <strong>{l.clientText}</strong></span></label>
                <span className="text-[11px] rounded-full bg-[#f3f7ec] px-2 py-1">{t(`mw.how.${l.how}`)}</span>
              </div>
              <div className="mt-2 grid sm:grid-cols-[1fr_110px_210px] gap-2">
                <select value={l.plantId || ""} onChange={e => setLine(l.n, { plantId: e.target.value || null, how: e.target.value ? "latin" : "none" })} aria-label={t("mw.wish.col.plant")} data-testid={`mw-line-${l.n}-plant`}
                  className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[44px]">
                  <option value="">{l.customName ? t("mw.wish.keepName", { name: l.customName }) : t("mw.wish.choose")}</option>
                  {SORTED.map(p => <option key={p.id} value={p.id}>{p.common} — {p.latin}</option>)}
                </select>
                <input type="text" inputMode="numeric" value={l.qty ?? ""} onChange={e => setLine(l.n, { qty: /^\d{1,5}$/.test(e.target.value) ? Number(e.target.value) : e.target.value === "" ? null : l.qty, qtyFlag: null })}
                  aria-label={t("mw.wish.col.qty")} placeholder={t("mw.wish.col.qty")} className="rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[44px]" data-testid={`mw-line-${l.n}-qty`} />
                <select value={l.origin} onChange={e => setLine(l.n, { origin: e.target.value })} aria-label={t("mw.wish.col.origin")} className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[44px]" style={{ borderLeft: `6px solid ${ORIGIN_COLOURS[l.origin]}` }}>
                  {ORIGINS.map(o => <option key={o} value={o}>{t(`origin.${o}`)}</option>)}</select>
              </div>
              {l.qtyFlag && <p className="text-xs mt-1 text-[#7a5520]">{t("mw.wish.qtyUnclear")}</p>}
              {l.duplicateOf && <p className="text-xs mt-1 text-[#7a5520]">{t("mw.wish.dup", { n: l.duplicateOf })}</p>}
              {l.checks.length > 0 && <ul className="mt-1 text-xs list-disc ml-5">{l.checks.map(c => <li key={c}>{t.has(`mw.check.${c}`) ? t(`mw.check.${c}`) : c}</li>)}</ul>}
            </div>)}
          </div>
          <fieldset className="mt-3 text-sm"><legend>{t("mw.wish.mode")}</legend>
            {["add", "replace"].map(m => <label key={m} className="mr-4 inline-flex items-center gap-2 min-h-[40px]"><input type="radio" name="mw-mode" checked={mode === m} onChange={() => setMode(m)} />{t(`mw.wish.mode.${m}`)}</label>)}
          </fieldset>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={busy || !preview.lines.some(l => l.include)} onClick={confirmImport} className="eden-btn-primary rounded-full px-5 py-3 min-h-[44px]" data-testid="mw-confirm">{t("mw.wish.confirm", { n: preview.lines.filter(l => l.include).length })}</button>
            <button type="button" onClick={() => setPreview(null)} className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px]">{t("mw.wish.cancel")}</button>
          </div>
        </div>}
      </section>

      <section className="parchment-card rounded-3xl p-4 sm:p-6" data-testid="mw-species">
        <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{t("mw.list.h")}</h2>
        <p className="text-xs mt-1"><OriginDot origin="client" /><OriginDot origin="consultant" /><OriginDot origin="experimental" /> {t("mw.origin.legend")}</p>
        {!species.length && <p className="mt-2 text-sm">{t("mw.list.none")}</p>}
        <ul className="mt-2 grid gap-2">
          {species.map(s => { const p = PLANT_MAP[s.plantId]; return <li key={s.key} className="rounded-xl bg-white/70 p-3 text-sm flex flex-wrap items-center gap-3" style={{ borderLeft: `6px solid ${ORIGIN_COLOURS[s.origin]}` }} data-testid={`mw-species-${s.key}`}>
            <span className="flex-1 min-w-[180px]"><strong>{p ? p.common : s.customName}</strong> {p && <em className="text-[color:var(--ink-soft)]">{p.latin}</em>}
              {s.clientText?.length > 0 && <span className="block text-xs text-[color:var(--ink-soft)]">{t("mw.list.from", { text: s.clientText.join(" | ") })}</span>}</span>
            <label className="text-xs">{t("mw.list.qty")}<input type="text" inputMode="numeric" defaultValue={s.requestedQty ?? ""} onBlur={e => { const v = e.target.value.trim(); const q = /^\d{1,5}$/.test(v) ? Number(v) : v === "" ? null : s.requestedQty; if (q !== s.requestedQty) saveDesign(updateSpecies(design, s.key, { requestedQty: q })); }}
              className="ml-2 w-20 rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]" /></label>
            <select value={s.origin} onChange={e => saveDesign(updateSpecies(design, s.key, { origin: e.target.value }))} aria-label={t("mw.wish.col.origin")} className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px] text-xs">
              {ORIGINS.map(o => <option key={o} value={o}>{t(`origin.${o}`)}</option>)}</select>
            <button type="button" onClick={() => saveDesign(removeSpecies(design, s.key))} className="underline text-xs min-h-[40px]">{t("mw.list.remove")}</button>
          </li>; })}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2"><Link to={`/project/${id}/journey`} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm">← {t("journey.nav")}</Link></div>
      </section>
    </main>
  </div>;
}
