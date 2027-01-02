import { useMemo, useState } from "react";
import { useI18n } from "@/i18n";
import { rowSet, ALLEY_DEFAULT_M } from "@/rules/rowLayout";

// Several parallel rows of the same design, with alleys between them: a plan to scale, the space it takes,
// the drop between rows on the recorded slope, and the plants needed. Straight-row arithmetic, said so on screen.

export function RowSet({ layout, slopePct = null }) {
  const { t, fmtN } = useI18n();
  const [rows, setRows] = useState(3);
  const [alley, setAlley] = useState(ALLEY_DEFAULT_M);
  const set = useMemo(() => rowSet(layout, { rows, alleyM: alley, slopePct }), [layout, rows, alley, slopePct]);
  const L = set.lengthM, W = set.widthM;
  const unit = Math.max(L, W) / 40; // text and margins scale with the drawing
  const pad = unit * 2;

  return <section className="mt-6 botanical-card rounded-3xl p-4" data-testid="row-set" aria-labelledby="row-set-h">
    <h2 id="row-set-h" className="serif text-2xl">{t("rs.h")}</h2>
    <p className="text-sm text-[color:var(--ink-soft)]">{t("rs.intro")}</p>
    <div className="mt-3 flex flex-wrap gap-4 items-end">
      <label className="text-sm flex flex-col">{t("rs.rows")}
        <input type="number" min="1" max="12" step="1" value={rows} onChange={e => setRows(e.target.value)}
          className="mt-1 w-24 rounded-lg border border-[color:var(--stone-dark)] bg-white px-2 py-2 min-h-[44px]" data-testid="rs-rows" /></label>
      <label className="text-sm flex flex-col">{t("rs.alley")}
        <input type="number" min="0.5" max="30" step="0.5" value={alley} onChange={e => setAlley(e.target.value)}
          className="mt-1 w-24 rounded-lg border border-[color:var(--stone-dark)] bg-white px-2 py-2 min-h-[44px]" data-testid="rs-alley" /></label>
    </div>

    <svg viewBox={`${-pad} ${-pad} ${L + 2 * pad} ${W + 2 * pad}`} className="mt-3 w-full max-h-[420px] rounded-2xl border border-[color:var(--stone-dark)] bg-[#f6f1e4]"
      role="img" aria-label={t("rs.alt", { n: set.rows, w: fmtN(W), len: fmtN(L) })} data-testid="rs-plan">
      {Array.from({ length: set.rows }, (_, i) => {
        const y = i * set.pitchM;
        return <g key={i}>
          <rect x={0} y={y} width={L} height={set.bedWidthM} rx={Math.min(set.bedWidthM / 2, unit)} fill="#7fa06b" stroke="#2f5d3a" strokeWidth={unit / 12} />
          {i < set.rows - 1 && <rect x={0} y={y + set.bedWidthM} width={L} height={set.alleyM} fill="#e8dcbc" />}
        </g>;
      })}
      {set.rows > 1 && <text x={L / 2} y={set.bedWidthM + set.alleyM / 2} fontSize={Math.min(unit, set.alleyM * 0.6)} textAnchor="middle" dominantBaseline="middle" fill="#5b4a26" data-testid="rs-alley-label">
        {t("rs.alleyLabel", { a: fmtN(set.alleyM) })}</text>}
      <line x1={-pad / 2} x2={-pad / 2} y1={0} y2={W} stroke="#3c3529" strokeWidth={unit / 12} />
      <text x={-pad * 0.75} y={W / 2} fontSize={unit} textAnchor="middle" fill="#3c3529" transform={`rotate(-90 ${-pad * 0.75} ${W / 2})`} data-testid="rs-width-label">{fmtN(W)} m</text>
      <text x={L / 2} y={W + pad * 0.7} fontSize={unit} textAnchor="middle" fill="#3c3529">{fmtN(L)} m</text>
    </svg>

    <ul className="mt-3 text-sm space-y-1" data-testid="rs-figures">
      <li data-testid="rs-width">{t("rs.width", { w: fmtN(W), n: set.rows, bed: fmtN(set.bedWidthM), a: set.rows - 1, alley: fmtN(set.alleyM) })}</li>
      <li data-testid="rs-area">{t("rs.area", { m2: fmtN(set.areaM2), ha: fmtN(set.areaHa), len: fmtN(L) })}</li>
      {set.dropM != null && <li data-testid="rs-drop">{t("rs.drop", { slope: fmtN(Number(slopePct)), drop: fmtN(set.dropM) })}</li>}
    </ul>
    {set.illustrative && <p className="mt-2 rounded-lg bg-[#fbf1e4] p-2 text-xs" data-testid="rs-illustrative">{t("rs.illustrative")}</p>}

    {set.plants.length > 0 && <>
      <h3 className="serif text-xl mt-4">{t("rs.plants", { n: set.rows })}</h3>
      <ul className="mt-1 text-sm grid sm:grid-cols-2 gap-x-6" data-testid="rs-totals">
        {set.plants.map(p => <li key={p.code}><strong>{p.code}</strong> {p.name}: {fmtN(p.total)} <span className="text-[color:var(--ink-soft)]">({fmtN(p.perRow)} × {set.rows})</span></li>)}
      </ul>
      <p className="mt-1 text-sm font-semibold" data-testid="rs-total">{t("rs.total", { total: fmtN(set.totalPlants) })}</p>
    </>}

    <div className="mt-4 rounded-xl bg-white/60 p-3 text-xs space-y-2">
      <p><span className="inline-block rounded-full bg-[#efe6cc] px-2 py-0.5 mr-1 font-semibold">{t("rs.evidence")}</span>{t("rs.alleyHint")}</p>
      <p data-testid="rs-contour">{t("rs.contour")}</p>
    </div>
  </section>;
}
