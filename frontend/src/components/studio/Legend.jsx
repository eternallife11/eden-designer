import { useI18n } from "@/i18n";
import { legendFor } from "@/design/display";
import { ORIGIN_COLOURS } from "@/design/model";

/** Legend generated from what is on the plan now. */
export function Legend({ mode, design, plants }) {
  const { t } = useI18n();
  const { species, groups } = legendFor(mode, design, plants);
  if (!species.length) return null;
  const colourMode = ["function", "strata", "lifecycle"].includes(mode);
  return <section className="mt-3 parchment-card rounded-2xl p-3 text-xs" data-testid="studio-legend" aria-label={t("st.legend")}>
    <strong className="text-sm">{t("st.legend")}</strong>
    {colourMode && <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">{groups.map(g => <span key={g.group}><span aria-hidden="true" className="inline-block w-3 h-3 rounded-full mr-1 align-middle" style={{ background: g.fill }} />{g.group}</span>)}</div>}
    <ul className="mt-2 grid sm:grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-1">
      {species.map(s => <li key={s.key} className="flex items-center gap-2" data-testid={`legend-${s.code || s.key}`}>
        <span className="inline-flex items-center justify-center min-w-[2.6rem] rounded-full text-white text-[10px] px-1.5 py-0.5" style={{ background: s.fill, outline: `2px solid ${ORIGIN_COLOURS[design.species?.[s.key]?.origin] || "transparent"}` }}>{s.code || "—"}</span>
        <span className="truncate">{s.name}</span><span className="ml-auto text-[color:var(--ink-soft)]">×{s.count}</span></li>)}
    </ul>
  </section>;
}
