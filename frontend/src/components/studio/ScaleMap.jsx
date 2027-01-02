import { useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { parseDecimal } from "@/i18n/core";
import { scaleFromPoints } from "@/lib/basemaps";

/** Two-point scale: tap two points on the image, type the real distance. */
export function Calibrate({ map, onSave, onCancel }) {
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

