import { useI18n } from "@/i18n";
import { FIRE_RULES_PT, FIRE_SOURCES, FIRE_FRIENDLY_USES } from "@/data/fireRules.pt";

const KIND_STYLE = { law: "bg-[#e7efe0] text-[#2f5d3a]", law_summary: "bg-[#eef0e4] text-[#4d5a2a]", municipal_guidance: "bg-[#f6ecd8] text-[#7a5a1e]", practitioner: "bg-[#efe4f3] text-[#6a3f7a]", not_checked: "bg-[#f3e2df] text-[#8a2f22]" };

/** One rule's origin, e.g. "Law · art. 14.º n.º 1 c)" or "Awakening Eden practice". */
export function KindBadge({ rule }) {
  const { t } = useI18n();
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] ${KIND_STYLE[rule.kind] || ""}`} data-kind={rule.kind}>
    {t(`st.fire.kind.${rule.kind}`)}{rule.ref ? ` · ${rule.ref}` : ""}</span>;
}

/**
 * Fire layer panel: the rules in use (editable, each with its origin), the warnings found on the plan, and the
 * positive side of the law (deciduous species, compatible food uses).
 */
export function FirePanel({ overlay, onConfig, onFocus, NumberInput }) {
  const { t, fmtN } = useI18n();
  const cfg = overlay.config;
  const setRule = (key, v) => onConfig({ ...cfg, settings: { ...cfg.settings, [key]: v } });
  const resetRule = (key) => { const settings = { ...cfg.settings }; delete settings[key]; onConfig({ ...cfg, settings }); };
  const n = (v) => (v == null ? "—" : fmtN(v, { maximumFractionDigits: 1 }));
  const rulesShown = cfg.zoneKind === "agricultural" ? ["agriculturalZoneM"] : ["buildingZoneM"];
  const keys = [...rulesShown, "immediateZoneM", "nearZoneM", "crownSpacingNearM", "crownToBuildingM", "hedgeToBuildingM", "crownSpacingHighM", "openFirebreakM", "greenFirebreakM"];
  const sourceOf = (w) => FIRE_RULES_PT[w.ruleKey];
  return <div className="parchment-card rounded-2xl p-4 text-sm grid gap-3" data-testid="fire-panel">
    <div><strong>{t("st.fire.title")}</strong><p className="text-xs mt-1">{t("st.fire.intro")}</p></div>
    <label className="text-xs">{t("st.fire.zoneKind")}
      <select value={cfg.zoneKind} onChange={e => onConfig({ ...cfg, zoneKind: e.target.value })} data-testid="fire-zone-kind" className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]">
        <option value="forest">{t("st.fire.zone.forest")}</option><option value="agricultural">{t("st.fire.zone.agricultural")}</option></select></label>
    {!overlay.hasBuildings && !overlay.hasEdges && <p className="text-xs rounded-lg bg-[#fbf1e4] p-2" data-testid="fire-empty">{t("st.fire.empty")}</p>}

    <section data-testid="fire-warnings-list">
      <strong className="text-xs">{t("st.fire.warnings", { n: overlay.warnings.filter(w => w.type !== "crown_unknown").length })}</strong>
      {overlay.warnings.length === 0 && (overlay.hasBuildings || overlay.hasEdges) && <p className="text-xs mt-1 text-[#2f5d3a]" data-testid="fire-ok">{t("st.fire.ok")}</p>}
      <ul className="mt-1 grid gap-1">{overlay.warnings.slice(0, 30).map((w, i) => <li key={i}>
        <button type="button" onClick={() => onFocus?.(w.plantIds)} className="w-full text-left rounded-lg border border-[#e7c9c3] bg-white/70 px-2 py-1.5 min-h-[40px] text-xs" data-testid={`fire-w-${w.type}`}>
          {t(`st.fire.w.${w.type}`, { d: n(w.distanceM), limit: n(w.limitM), n: w.plantIds.length })}
          {sourceOf(w) && <> <KindBadge rule={sourceOf(w)} /></>}</button></li>)}</ul>
      {overlay.warnings.length > 30 && <p className="text-xs mt-1">{t("st.fire.more", { n: overlay.warnings.length - 30 })}</p>}
    </section>

    <details data-testid="fire-rules">
      <summary className="cursor-pointer text-xs font-semibold min-h-[32px]">{t("st.fire.rules")}</summary>
      <div className="grid gap-2 mt-2">{keys.map(k => { const r = FIRE_RULES_PT[k]; const changed = cfg.settings[k] != null; return <div key={k} className="grid gap-1 border-b border-[#eadfca] pb-2">
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium">{t(`st.fire.rule.${k}`)}</span><KindBadge rule={r} /></div>
        <div className="flex items-end gap-2"><NumberInput label={t("st.fire.metres")} value={overlay.settings[k]} onCommit={v => v > 0 && setRule(k, v)} testId={`fire-rule-${k}`} />
          {changed && <button type="button" className="underline text-xs min-h-[40px]" onClick={() => resetRule(k)}>{t("st.fire.reset", { v: n(r.value) })}</button>}</div>
      </div>; })}</div>
    </details>

    <p className="text-xs rounded-lg bg-[#f4efe2] p-2" data-testid="fire-check-note">{t("st.fire.check")}</p>
    <details>
      <summary className="cursor-pointer text-xs font-semibold min-h-[32px]">{t("st.fire.abundance")}</summary>
      <p className="text-xs mt-1">{t("st.fire.deciduous")}</p>
      <ul className="list-disc pl-5 text-xs mt-1">{FIRE_FRIENDLY_USES.map((_, i) => <li key={i}>{t(`st.fire.use.${i}`)}</li>)}</ul>
    </details>
    <p className="text-[11px]">{t("st.fire.sources")} {["despacho675", "anepc"].map((k, i) => <span key={k}>{i ? " · " : ""}<a className="underline" href={FIRE_SOURCES[k].url} target="_blank" rel="noopener noreferrer">{FIRE_SOURCES[k].label}</a></span>)}</p>
  </div>;
}
