import { useMemo, useState } from "react";
import { useI18n } from "@/i18n";
import { LAYER_COLOR, LANE, segments, STAGES, heightAtStage } from "@/rules/rowLayout";
import { layerTitle } from "@/rules/contourRow";

// The Contour Row to scale, in metres: a top view (bed, lanes, canopy rings, a spacing dimension) and a side view
// (indicative mature heights). Long rows are shown one 20 m stretch at a time so each mark stays readable on a phone.
// Pure SVG, no library: it prints, scales, and needs nothing beyond React.

const FONT = 0.34;

function Ruler({ a, b, y }) {
  const ticks = [];
  for (let m = Math.ceil(a); m <= b + 1e-9; m += 1) {
    const major = m % 5 === 0;
    ticks.push(<g key={m}><line x1={m} x2={m} y1={y} y2={y + (major ? 0.35 : 0.18)} stroke="#6b6250" strokeWidth="0.03" />
      {major && <text x={m} y={y + 0.75} fontSize={FONT} textAnchor="middle" fill="#4a4336">{m}</text>}</g>);
  }
  return <g data-testid="rd-ruler"><line x1={a} x2={b} y1={y} y2={y} stroke="#6b6250" strokeWidth="0.04" />{ticks}</g>;
}

function crownFor(p) {
  // Canopy ring in the top view: half the chosen spacing (neighbours just touch at maturity), within sensible bounds.
  return Math.max(0.2, Math.min(p.spacing / 2, p.height / 2, 4));
}

export function RowDrawing({ layout, compact = false }) {
  const { t, fmtN } = useI18n();
  const stretches = useMemo(() => segments(layout.lengthM, layout.lengthM > 24 ? 20 : layout.lengthM), [layout.lengthM]);
  const [si, setSi] = useState(0);
  const [stage, setStage] = useState(null);
  const [a, b] = stretches[Math.min(si, stretches.length - 1)];
  const half = layout.bedWidthM / 2;
  const maxCrown = Math.max(half, ...layout.plants.map(crownFor));
  const pad = 0.6;
  const top = -(maxCrown + 0.3), planH = 2 * (maxCrown + 0.3);
  const laneY = (layer) => -(LANE[layer] ?? 0) * half; // side A drawn above the centre line
  const inView = (x) => x >= a - 1e-9 && x <= b + 1e-9;
  const dim = layout.plants.find(p => p.positions.filter(inView).length >= 2);
  const dimXs = dim ? dim.positions.filter(inView).slice(0, 2) : null;
  const maxH = Math.max(2, ...layout.plants.map(p => p.height), ...layout.bands.map(p => p.height));
  const n = layout.plants.reduce((s, p) => s + p.positions.length, 0);

  return <figure className="mt-3" data-testid="row-drawing">
    {stretches.length > 1 && <div className="flex flex-wrap items-center gap-2 text-xs" role="group" aria-label={t("rp.drawing.stretches")} data-testid="rd-stretches">
      <span>{t("rp.drawing.stretches")}:</span>
      {stretches.map(([x0, x1], i) => <button key={i} type="button" aria-pressed={i === si} onClick={() => setSi(i)}
        className={`rounded-full border px-3 py-1 min-h-[36px] ${i === si ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{t("rp.drawing.stretch", { a: fmtN(x0), b: fmtN(x1) })}</button>)}
    </div>}
    <div className="mt-2 text-xs font-semibold">{t("rp.drawing.plan")}</div>
    <svg viewBox={`${a - pad} ${top} ${b - a + 2 * pad} ${planH + 1.2}`} className="w-full rounded-2xl border border-[color:var(--stone-dark)] bg-[#f6f1e4]" role="img"
      aria-label={t("rp.drawing.alt", { len: fmtN(layout.lengthM), n })} data-testid="rd-plan">
      <rect x={a} y={-half} width={b - a} height={layout.bedWidthM} fill={layout.bands.length ? "#e6dcbc" : "#ece3cb"} stroke="#c9b37e" strokeWidth="0.03" />
      {layout.bands.length > 0 && Array.from({ length: Math.ceil((b - a) / 0.5) }, (_, k) => <circle key={k} cx={a + 0.25 + k * 0.5} cy={((k % 3) - 1) * half * 0.6} r="0.05" fill={LAYER_COLOR.ground} />)}
      <line x1={a} x2={b} y1={0} y2={0} stroke="#8c7b55" strokeWidth="0.03" strokeDasharray="0.25 0.15" />
      {a === 0 && <g data-testid="rd-start"><rect x={-0.08} y={-0.45} width={0.16} height={0.9} fill="#7a3620" /><text x={0.15} y={-half - 0.12} fontSize={FONT * 0.8} fill="#7a3620">{t("rp.drawing.start")}</text></g>}
      {layout.plants.flatMap(p => p.positions.filter(inView).map(x => <circle key={`${p.plantId}-c-${x}`} cx={x} cy={laneY(p.layer)} r={crownFor(p)} fill={LAYER_COLOR[p.layer]} fillOpacity="0.12" stroke={LAYER_COLOR[p.layer]} strokeOpacity="0.35" strokeWidth="0.02" />))}
      {layout.plants.flatMap(p => p.positions.filter(inView).map(x => <g key={`${p.plantId}-${x}`} data-testid={`rd-mark-${p.plantId}`}>
        <circle cx={x} cy={laneY(p.layer)} r={p.layer === "anchor" ? 0.26 : 0.17} fill={LAYER_COLOR[p.layer]} stroke="#fff" strokeWidth="0.03"><title>{`${p.name} · ${fmtN(x)} m`}</title></circle>
        {!compact && <text x={x} y={laneY(p.layer) + 0.1} fontSize={p.layer === "anchor" ? 0.3 : 0.22} textAnchor="middle" fill="#fff" fontWeight="700">{p.code}</text>}
      </g>))}
      {dimXs && <g data-testid="rd-dimension"><line x1={dimXs[0]} x2={dimXs[1]} y1={top + 0.35} y2={top + 0.35} stroke="#3c3529" strokeWidth="0.03" />
        <line x1={dimXs[0]} x2={dimXs[0]} y1={top + 0.2} y2={top + 0.5} stroke="#3c3529" strokeWidth="0.03" /><line x1={dimXs[1]} x2={dimXs[1]} y1={top + 0.2} y2={top + 0.5} stroke="#3c3529" strokeWidth="0.03" />
        <text x={(dimXs[0] + dimXs[1]) / 2} y={top + 0.25} fontSize={FONT * 0.85} textAnchor="middle" fill="#3c3529">{fmtN(Math.round((dimXs[1] - dimXs[0]) * 10) / 10)} m · {dim.code}</text></g>}
      <Ruler a={a} b={b} y={planH + top + 0.1} />
    </svg>

    {!compact && <>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs"><span className="font-semibold">{t("rp.drawing.side")}</span>
        <span role="group" aria-label={t("rp.stage.label")} className="flex flex-wrap gap-1" data-testid="rd-stages">{STAGES.map(y => <button key={String(y)} type="button" aria-pressed={stage === y} onClick={() => setStage(y)}
          className={`rounded-full border px-3 py-1 min-h-[32px] ${stage === y ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`} data-testid={`rd-stage-${y ?? "mature"}`}>{y == null ? t("rp.stage.mature") : t("rp.stage.year", { n: y })}</button>)}</span></div>
      {stage != null && <p className="text-[11px] text-[color:var(--ink-soft)]" data-testid="rd-stage-note">{t("rp.stage.note")}</p>}
      <svg viewBox={`${a - pad} ${-(maxH + 0.6)} ${b - a + 2 * pad} ${maxH + 1.4}`} className="w-full rounded-2xl border border-[color:var(--stone-dark)] bg-[#eef3f6]" role="img"
        aria-label={t("rp.drawing.side")} data-testid="rd-side">
        <rect x={a - pad} y={0} width={b - a + 2 * pad} height={0.8} fill="#cdb48a" />
        {layout.bands.length > 0 && <rect x={a} y={-0.25} width={b - a} height={0.25} fill={LAYER_COLOR.ground} fillOpacity="0.7" />}
        {[...layout.plants].sort((p, q) => heightAtStage(q, stage) - heightAtStage(p, stage)).flatMap(p => p.positions.filter(inView).map(x => {
          const h = heightAtStage(p, stage), w = Math.max(0.2, crownFor(p) * Math.min(1, h / p.height));
          const c = LAYER_COLOR[p.layer];
          if (h < 1.3 || p.form === "herb" || p.form === "ground") return <ellipse key={`${p.plantId}-s-${x}`} cx={x} cy={-h / 2} rx={Math.min(w, 0.5)} ry={h / 2} fill={c} fillOpacity="0.85" />;
          return <g key={`${p.plantId}-s-${x}`}><line x1={x} x2={x} y1={0} y2={-h * 0.45} stroke="#5a4632" strokeWidth={p.layer === "anchor" ? 0.14 : 0.08} />
            <ellipse cx={x} cy={-h * 0.68} rx={w} ry={h * 0.32} fill={c} fillOpacity="0.8" /></g>;
        }))}
        {[2, 4, 6, 8, 10, 12].filter(m => m <= maxH).map(m => <g key={m}><line x1={a - pad} x2={a - pad + 0.25} y1={-m} y2={-m} stroke="#6b6250" strokeWidth="0.03" /><text x={a - pad + 0.3} y={-m + 0.1} fontSize={FONT * 0.8} fill="#4a4336">{m} m</text></g>)}
      </svg>
    </>}

    <figcaption className="mt-2 text-xs space-y-1">
      {layout.illustrative && <p className="rounded-lg bg-[#fbf1e4] p-2" data-testid="rd-illustrative">{t("rp.drawing.illustrative")}</p>}
      {!layout.bedGiven && <p className="text-[color:var(--ink-soft)]">{t("rp.drawing.bedDefault")}</p>}
      <ul className="space-y-1" data-testid="rd-legend">
        {layout.plants.map(p => <li key={p.plantId} className="flex items-start gap-2"><span aria-hidden="true" className="mt-0.5 inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: LAYER_COLOR[p.layer] }} />
          <span>{t("rp.legend.count", { code: p.code, name: p.name, n: p.count, s: fmtN(p.groundSpacing) })} {t("rp.legend.range", { c: fmtN(p.spacing), lo: fmtN(p.range[0]), hi: fmtN(p.range[1]) })}
            {" · "}{layerTitle(t, p.layer)}{p.later ? ` · ${t("rp.legend.later")}` : ""}</span></li>)}
        {layout.bands.map(p => <li key={p.plantId} className="flex items-start gap-2"><span aria-hidden="true" className="mt-0.5 inline-block h-3 w-3 shrink-0 rounded-sm" style={{ background: LAYER_COLOR.ground }} />
          <span>{t("rp.legend.band", { name: p.name })}</span></li>)}
      </ul>
      {layout.plants.length > 1 && <p className="text-[color:var(--ink-soft)]">{t("rp.drawing.lanes")}</p>}
      {layout.moved > 0 && <p data-testid="rd-moved">{t("rp.moved", { n: layout.moved })}</p>}
      {layout.gaveWay > 0 && <p className="text-[#7a3620]" data-testid="rd-gaveway">{t("rp.gaveWay", { n: layout.gaveWay })}</p>}
    </figcaption>
  </figure>;
}

export default RowDrawing;
