import { useState } from "react";
import { useI18n } from "@/i18n";
import { PLANT_MAP, FUNCTION_BADGES } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { sourceNotesFor } from "@/data/plantCatalog";
import { plantingWindowFor, roleForPlant } from "@/rules/syntropicDesign";
import { legalStatusFor } from "@/rules/legal";
import { legalReason, cautionText } from "@/rules/contourRow";
import { candidatesForRole } from "@/design/rowBuilder";
import { polylineLength } from "@/design/geometry";
import { TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol } from "@/components/Botanical";

const HEIGHT_BY_LAYER = { Emergent: "over 12 m", High: "8–12 m", Medium: "4–8 m", Low: "1–4 m", Ground: "under 0.5 m" };

function Illustration({ plant }) {
  const S = { tree: TreeSymbol, shrub: ShrubSymbol, herb: HerbSymbol, climber: ClimberSymbol }[plant?.symbol] || ShrubSymbol;
  return <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0 rounded-xl bg-[#f3f7ec]" aria-hidden="true"><S cx={32} cy={32} r={plant?.symbol === "tree" ? 24 : 18} kind={plant?.treeKind} /></svg>;
}
const Row = ({ label, children }) => (children ? <div className="grid grid-cols-[110px_1fr] gap-2 py-1 border-b border-[color:var(--stone-dark)]/40"><dt className="text-[color:var(--ink-soft)]">{label}</dt><dd>{children}</dd></div> : null);

/** Everything about one plant in the design, and the simple actions on it. */
export function PlantPanel({ plant, row, design, jurisdiction, onReplace, onReplaceAll, onDuplicate, onRemove, onNudge, onRoleSpacing, onRoleCount, onUnlock, onOffset, NumberInput }) {
  const { t, fmtN } = useI18n();
  const [replaceWith, setReplaceWith] = useState("");
  const p = PLANT_MAP[plant.speciesKey];
  const reg = design.species?.[plant.speciesKey] || {};
  const name = p?.common || reg.customName || plant.speciesKey;
  const sp = p ? spacingForPlant(p) : null;
  const legal = p ? legalStatusFor(p, jurisdiction) : null;
  const win = p ? plantingWindowFor(p, {}, new Date().getMonth() + 1) : null;
  const cfg = row?.roles?.[plant.role] || {};
  const inRow = row ? (cfg.species || []).length : 0;
  const L = row ? polylineLength(row.points) : 0;
  const roleCount = row ? Math.max(0, Math.floor((L - 0.25 - (cfg.firstAtM ?? 0)) / (cfg.everyM || 1)) + 1) : 0;
  const options = candidatesForRole(plant.role, jurisdiction).filter(c => c.plant.id !== plant.speciesKey);
  const clients = Object.values(design.species || {}).filter(s => s.key !== plant.speciesKey);
  return <div className="parchment-card rounded-2xl p-4 text-sm" data-testid="studio-plant-panel">
    <div className="flex gap-3">
      <Illustration plant={p} />
      <div className="min-w-0"><div className="text-xs text-[color:var(--ink-soft)]">{reg.code || ""} · {t(`st.role.${plant.role}`)}{plant.locked ? ` · ${t("st.plant.locked")}` : ""}</div>
        <strong className="text-base block">{name}</strong>{p && <em className="text-[color:var(--ink-soft)]">{p.latin}</em>}</div>
    </div>
    {!p && <p className="mt-2 text-xs rounded-lg bg-[#fbf1e4] p-2">{t("st.role.custom")}</p>}
    {p && <dl className="mt-3 text-xs" data-testid="studio-plant-facts">
      <Row label={t("st.plant.layer")}>{p.stratum} · {p.lifecycle} · {roleForPlant(p)}</Row>
      <Row label={t("st.plant.functions")}>{(p.functions || []).map(f => FUNCTION_BADGES[f]?.label || f).join(", ")}</Row>
      <Row label={t("st.plant.height")}>{t("st.plant.heightValue", { h: HEIGHT_BY_LAYER[p.stratum] || "—" })}</Row>
      <Row label={t("st.plant.spacing")}>{t("st.plant.spacingValue", { m: fmtN(sp.alongM), lo: fmtN(sp.range[0]), hi: fmtN(sp.range[1]) })} <span className="block text-[color:var(--ink-soft)]">{sp.basis}</span></Row>
      <Row label={t("st.plant.water")}>{[p.water, p.sun, Number.isFinite(p.minTempC) ? t("st.plant.minTemp", { c: fmtN(p.minTempC) }) : null].filter(Boolean).join(" · ")}</Row>
      <Row label={t("st.plant.season")}>{win?.label}</Row>
      <Row label={t("st.plant.care")}>{p.management || p.establishment}</Row>
      <Row label={t("st.plant.cautions")}>{(p.cautions || []).map(c => cautionText(t, c)).join(" ") || null}</Row>
      <Row label={t("st.plant.legal")}>{legal.status === "not_checked" ? t("st.plant.legalNotChecked") : legal.status === "not_in_list" ? t("st.plant.legalNotListed") : legalReason(t, legal)}</Row>
      <Row label={t("st.plant.sources")}>{[p.evidence, ...sourceNotesFor(p).map(s => s.title || s.label || s)].filter(Boolean).join(" · ")}</Row>
    </dl>}
    {reg.clientText?.length > 0 && <p className="mt-2 text-xs">{t("mw.list.from", { text: reg.clientText.join(" | ") })}</p>}

    <div className="mt-3 grid gap-2" data-testid="studio-plant-actions">
      <div className="flex flex-wrap gap-2 items-center">
        <select value={replaceWith} onChange={e => setReplaceWith(e.target.value)} aria-label={t("st.plant.replaceWith")} data-testid="studio-plant-replace-select"
          className="flex-1 min-w-[160px] rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px] text-xs">
          <option value="">{t("st.plant.replaceWith")}</option>
          {clients.map(s => <option key={s.key} value={s.key}>★ {PLANT_MAP[s.key]?.common || s.customName}</option>)}
          {options.map(c => <option key={c.plant.id} value={c.plant.id}>{c.plant.common} — {c.plant.latin}</option>)}
        </select>
        <button type="button" disabled={!replaceWith} onClick={() => { onReplace(replaceWith); setReplaceWith(""); }} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-plant-replace">{t("st.plant.replace")}</button>
      </div>
      {replaceWith && <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { onReplaceAll(replaceWith, "row"); setReplaceWith(""); }} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-plant-replace-row">{t("st.plant.replaceAllRow", { name })}</button>
        <button type="button" onClick={() => { onReplaceAll(replaceWith, "all"); setReplaceWith(""); }} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-plant-replace-all">{t("st.plant.replaceAllDesign", { name })}</button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onNudge(0.25)} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs">{t("st.plant.left")}</button>
        <button type="button" onClick={() => onNudge(-0.25)} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs">{t("st.plant.right")}</button>
        <button type="button" onClick={onDuplicate} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-plant-duplicate">{t("st.plant.duplicate")}</button>
        <button type="button" onClick={onRemove} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-plant-remove">{t("cr.ui.remove")}</button>
        {plant.locked && <button type="button" onClick={onUnlock} className="underline text-xs min-h-[40px]">{t("st.plant.unlock")}</button>}
      </div>
      {onOffset && <NumberInput label={t("st.plant.offset")} value={Math.round((plant.offset || 0) * 100) / 100} onCommit={onOffset} testId="studio-plant-offset" allowNegative />}
      <p className="text-[11px] text-[color:var(--ink-soft)]">{t("st.plant.moveHelp")}</p>
      {row && !["understory", "ground"].includes(plant.role) && <div className="flex flex-wrap gap-3 rounded-xl bg-white/60 p-2">
        <NumberInput label={t("st.plant.roleSpacing")} value={cfg.everyM} onCommit={v => v > 0.1 && onRoleSpacing(v)} testId="studio-plant-spacing" />
        <NumberInput label={t("st.plant.roleCount", { n: inRow })} value={roleCount} onCommit={v => v >= 1 && onRoleCount(Math.round(v))} testId="studio-plant-count" />
      </div>}
    </div>
  </div>;
}
