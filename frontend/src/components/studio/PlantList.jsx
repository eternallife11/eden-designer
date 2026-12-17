import { useMemo, useState } from "react";
import { useI18n } from "@/i18n";
import { STRATA, LIFECYCLES, FUNCTION_BADGES, PLANT_MAP } from "@/data/plants";
import { ORIGIN_COLOURS } from "@/design/model";
import { plantingSchedule, filterSchedule, designWarnings } from "@/design/schedule";

/** Live planting schedule for the scenario: requested, placed, remaining, spacing, where, season and cost. */
export function PlantList({ design, scenario, onSpecies, onSelectPlants }) {
  const { t, fmtN } = useI18n();
  const [f, setF] = useState({ q: "", row: "", fn: "", stratum: "", lifecycle: "" });
  const lines = useMemo(() => plantingSchedule(design, scenario), [design, scenario]);
  const shown = filterSchedule(lines, f);
  const warnings = useMemo(() => designWarnings(scenario), [scenario]);
  const total = shown.reduce((s, l) => s + (l.cost || 0), 0);
  const name = (k) => PLANT_MAP[k]?.common || design.species?.[k]?.customName || k;
  const sel = "rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px] text-xs";
  const qtyInput = (l, field, label) => <input type="text" inputMode="decimal" defaultValue={l[field === "requestedQty" ? "requested" : "unitCost"] ?? ""} aria-label={label} key={`${l.key}-${field}-${l[field === "requestedQty" ? "requested" : "unitCost"]}`}
    onBlur={e => { const v = e.target.value.trim().replace(",", "."); const n = v === "" ? null : Number(v); if (v === "" || (Number.isFinite(n) && n >= 0)) onSpecies(l.key, { [field]: n }); }}
    className="w-16 rounded-lg border border-[color:var(--stone-dark)] px-2 py-1.5 text-xs" />;
  return <section data-testid="studio-plant-list">
    <div className="flex flex-wrap gap-2 items-end">
      <input type="search" value={f.q} onChange={e => setF({ ...f, q: e.target.value })} placeholder={t("st.list.search")} aria-label={t("st.list.search")} className={`${sel} flex-1 min-w-[160px]`} data-testid="studio-list-search" />
      <select value={f.row} onChange={e => setF({ ...f, row: e.target.value })} aria-label={t("st.list.row")} className={sel}><option value="">{t("st.list.allRows")}</option>{(scenario.rows || []).map(r => <option key={r.id} value={r.name || r.id}>{r.name || r.id}</option>)}</select>
      <select value={f.fn} onChange={e => setF({ ...f, fn: e.target.value })} aria-label={t("st.list.function")} className={sel}><option value="">{t("st.list.allFunctions")}</option>{Object.values(FUNCTION_BADGES).map(b => <option key={b.key} value={b.key}>{b.label}</option>)}</select>
      <select value={f.stratum} onChange={e => setF({ ...f, stratum: e.target.value })} aria-label={t("st.list.stratum")} className={sel}><option value="">{t("st.list.allStrata")}</option>{STRATA.map(s => <option key={s}>{s}</option>)}</select>
      <select value={f.lifecycle} onChange={e => setF({ ...f, lifecycle: e.target.value })} aria-label={t("st.list.lifecycle")} className={sel}><option value="">{t("st.list.allLifecycles")}</option>{LIFECYCLES.map(s => <option key={s}>{s}</option>)}</select>
    </div>
    <div className="mt-3 overflow-x-auto rounded-2xl border border-[color:var(--stone-dark)] bg-white/70">
      <table className="w-full text-xs min-w-[720px]">
        <thead className="text-left text-[color:var(--ink-soft)]"><tr>{["code", "plant", "requested", "placed", "remaining", "spacing", "where", "season", "unitCost", "cost"].map(h => <th key={h} className="p-2 font-semibold">{t(`st.list.col.${h}`)}</th>)}</tr></thead>
        <tbody>{shown.map(l => <tr key={l.key} className="border-t border-[color:var(--stone-dark)]/40" data-testid={`list-${l.code || l.key}`}>
          <td className="p-2"><span className="inline-block rounded-full px-2 py-0.5 text-white" style={{ background: ORIGIN_COLOURS[l.origin] }}>{l.code || "—"}</span></td>
          <td className="p-2"><strong>{l.name}</strong> <em className="text-[color:var(--ink-soft)]">{l.latin}</em>{l.custom && " *"}<small className="block">{[l.stratum,l.lifecycle,...l.functions.map(k=>FUNCTION_BADGES[k]?.label||k)].filter(Boolean).join(" · ")}</small></td>
          <td className="p-2">{qtyInput(l, "requestedQty", t("st.list.col.requested"))}</td>
          <td className="p-2" data-testid={`list-placed-${l.code}`}>{l.mode === "area" ? `${fmtN(l.areaM2)} m²` : l.placed}</td>
          <td className={`p-2 ${l.remaining < 0 ? "text-[#7a3620]" : ""}`}>{l.remaining == null ? "—" : l.remaining}</td>
          <td className="p-2">{l.spacingM ? `${fmtN(l.spacingM)} m` : "—"}</td>
          <td className="p-2">{l.rows.join(", ") || t("st.list.notPlaced")}</td>
          <td className="p-2">{l.season || "—"}</td>
          <td className="p-2">{qtyInput(l, "unitCost", t("st.list.col.unitCost"))}</td>
          <td className="p-2">{l.cost == null ? "—" : fmtN(l.cost)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="mt-2 text-xs">{t("st.list.total", { cost: fmtN(total) })} · {t("st.estimate")} {t("st.list.areaNote")}</p>
    {warnings.length > 0 && <div className="mt-3 rounded-2xl bg-[#fbf1e4] p-3 text-xs" data-testid="studio-warnings">
      <strong>{t("st.warn.h")}</strong>
      <ul className="list-disc ml-5 mt-1">{warnings.map((w, i) => <li key={i}>
        {w.type === "crowded" && <button type="button" className="underline text-left" onClick={() => onSelectPlants?.(w.ids)}>{t("st.warn.crowded", { a: name(w.keys[0]), b: name(w.keys[1]), m: fmtN(w.need) })}</button>}
        {w.type === "partner" && t("st.warn.partner", { name: name(w.keys[0]) })}
        {w.type === "water" && t("st.warn.water", { row: scenario.rows.find(r => r.id === w.rowId)?.name || "", names: w.keys.map(name).join(", ") })}
      </li>)}</ul>
      <p className="mt-1 text-[color:var(--ink-soft)]">{t("st.warn.note")}</p>
    </div>}
  </section>;
}
