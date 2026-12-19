import { useI18n } from "@/i18n";
import { SECTOR_KINDS, SECTOR_COLOUR, sunArc, compassName } from "@/design/sectors";
import { WIND_SOURCES } from "@/rules/wind";

/**
 * Sectors: the sun computed from latitude, and the directions wind, fire and cold air come from, which only the person
 * can say. Windbreaks show their shelter for each wind that is set.
 */
export function SectorPanel({ cfg, shelters, onChange, NumberInput }) {
  const { t, fmtN } = useI18n();
  const setItem = (k, patch) => onChange({ lat: cfg.latSource === "entered" ? cfg.lat : undefined, items: { ...cfg.items, [k]: { ...cfg.items[k], ...patch } } });
  const n = (v) => fmtN(v, { maximumFractionDigits: 0 });
  return <div className="parchment-card rounded-2xl p-4 text-sm grid gap-3" data-testid="sector-panel">
    <div><strong>{t("st.sec.title")}</strong><p className="text-xs mt-1">{t("st.sec.intro")}</p></div>
    <div className="flex items-end gap-2 flex-wrap">
      <NumberInput label={t("st.sec.lat")} value={cfg.lat} allowNegative onCommit={v => Math.abs(v) <= 66 && onChange({ lat: v, items: cfg.items })} testId="sector-lat" />
      <span className="text-xs pb-2" data-testid="sector-lat-source">{t(`st.sec.latSource.${cfg.latSource}`)}</span>
    </div>
    <ul className="grid gap-2">{SECTOR_KINDS.map(k => { const it = cfg.items[k]; const sun = k.startsWith("sun_") ? sunArc(cfg.lat, k === "sun_summer" ? "summer" : "winter") : null;
      return <li key={k} className="grid gap-1 border-b border-[#eadfca] pb-2">
        <label className="flex items-center gap-2 min-h-[36px]"><input type="checkbox" checked={!!it.on} onChange={e => setItem(k, { on: e.target.checked })} data-testid={`sector-on-${k}`} />
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: SECTOR_COLOUR[k] }} />{t(`st.sec.k.${k}`)}</label>
        {sun && <p className="text-xs pl-6" data-testid={`sector-sun-${k}`}>{t("st.sec.sun", { rise: compassName(sun.riseDeg), riseDeg: n(sun.riseDeg), set: compassName(sun.setDeg), setDeg: n(sun.setDeg), alt: n(sun.noonAltDeg) })}</p>}
        {!sun && it.on && <div className="flex items-end gap-2 pl-6 flex-wrap">
          <NumberInput label={t("st.sec.from")} value={it.fromDeg} onCommit={v => setItem(k, { fromDeg: ((v % 360) + 360) % 360 })} testId={`sector-from-${k}`} />
          <NumberInput label={t("st.sec.spread")} value={it.spreadDeg} onCommit={v => v > 0 && setItem(k, { spreadDeg: Math.min(180, v) })} />
          <span className="text-xs pb-2">{Number.isFinite(it.fromDeg) ? t("st.sec.fromName", { name: compassName(it.fromDeg) }) : t("st.sec.unset")}</span>
        </div>}
      </li>; })}</ul>
    {shelters.length > 0 && <div className="text-xs grid gap-1" data-testid="sector-shelters">
      <strong>{t("st.sec.shelter")}</strong>
      {shelters.map(s => <p key={`${s.id}-${s.wind}`}>{s.side ? t("st.sec.shelterLine", { wind: t(`st.sec.k.${s.wind}`), h: n(s.heightM), useful: n(s.heightM * 10), a: n(s.heightM * 2), b: n(s.heightM * 5) }) : t("st.sec.along", { wind: t(`st.sec.k.${s.wind}`) })}
        {s.densityNote && <span className="block text-[#8a2f22]">{t(`st.sec.density.${s.densityNote}`)}</span>}</p>)}
    </div>}
    <p className="text-xs rounded-lg bg-[#f4efe2] p-2">{t("st.sec.note")}</p>
    <p className="text-[11px]">{t("st.fire.sources")} {WIND_SOURCES.map((s, i) => <span key={s.url}>{i ? " · " : ""}<a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}</p>
  </div>;
}
