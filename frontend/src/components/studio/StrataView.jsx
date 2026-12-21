import { useI18n } from "@/i18n";
import { PLANT_MAP, STRATA } from "@/data/plants";
import { STRATA_COLOURS } from "@/design/display";
import { plantAt } from "@/design/growth";

/** Vertical layers of the design at the chosen growth stage: which species fill each layer, and how tall they are now. */
export function StrataView({ design, plants, stageIdx, management }) {
  const { t, fmtN } = useI18n();
  const groups = STRATA.map(layer => {
    const items = new Map();
    for (const p of plants) {
      const pl = PLANT_MAP[p.speciesKey]; const st = pl?.stratum || "—";
      if (st !== layer) continue;
      const g = plantAt(p, stageIdx, management);
      const e = items.get(p.speciesKey) || { key: p.speciesKey, code: design.species?.[p.speciesKey]?.code || "", name: pl.common, n: 0, h: 0, removed: 0 };
      e.n++; if (g.state === "removed") e.removed++; else e.h = Math.max(e.h, g.h); items.set(p.speciesKey, e);
    }
    return { layer, items: [...items.values()] };
  });
  const custom = plants.filter(p => !PLANT_MAP[p.speciesKey]);
  return <section data-testid="studio-strata" className="grid gap-2">
    {groups.map(g => <div key={g.layer} className="rounded-2xl border border-[color:var(--stone-dark)] bg-white/60 p-3 grid sm:grid-cols-[130px_1fr] gap-2" style={{ borderLeft: `8px solid ${STRATA_COLOURS[g.layer]}` }} data-testid={`strata-${g.layer}`}>
      <div><strong>{t(`st.layer.${g.layer}`)}</strong><div className="text-[11px] text-[color:var(--ink-soft)]">{t(`st.layerHint.${g.layer}`)}</div></div>
      <div className="flex flex-wrap gap-2">{g.items.length ? g.items.map(i => <span key={i.key} className="rounded-full bg-white px-3 py-1 text-xs border border-[color:var(--stone-dark)]">
        <strong>{i.code}</strong> {i.name} ×{i.n} · {i.removed === i.n ? t("st.strata.removed") : t("st.strata.height", { h: fmtN(i.h, { maximumFractionDigits: 1 }) })}</span>)
        : <span className="text-xs text-[color:var(--ink-soft)]">{t("st.strata.empty")}</span>}</div>
    </div>)}
    {custom.length > 0 && <p className="text-xs text-[color:var(--ink-soft)]">{t("st.strata.custom", { n: custom.length })}</p>}
    <p className="text-xs text-[color:var(--ink-soft)]">{t("st.growth.disclaimer")}</p>
  </section>;
}
