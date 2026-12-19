import { useI18n } from "@/i18n";
import { PLANT_MAP } from "@/data/plants";
import { seedNeeds, biomassBalance } from "@/design/biomass";
import { cropPlan, familyOf } from "@/design/marketGarden";
import { accessTotals, SURFACE_IDS, SURFACES } from "@/design/access";

const rng = (fmtN, r, unit) => (r ? `${fmtN(r[0])}–${fmtN(r[1])} ${unit}` : "—");

/** Soil, biomass and seed for the active scenario, plus the bed plan of every market row. All figures are ranges. */
export function SoilView({ design, scenario, compact = false }) {
  const { t, fmtN } = useI18n();
  const nameOf = (k) => PLANT_MAP[k]?.common || design.species?.[k]?.customName || k;
  const codeOf = (k) => design.species?.[k]?.code || "";
  const seeds = seedNeeds(scenario);
  const bal = biomassBalance(scenario);
  const market = (scenario.rows || []).filter(r => r.layout?.alley === "market");
  const n = bal.needs;
  const acc = accessTotals(scenario);
  return <div className="grid gap-4 text-sm" data-testid="studio-soil">
    {!compact && <p className="text-xs text-[color:var(--ink-soft)] max-w-3xl">{t("st.soil.intro")}</p>}
    <section className="parchment-card rounded-2xl p-4" data-testid="soil-seed">
      <h3 className="serif text-xl">{t("st.soil.seedH")}</h3>
      {seeds.length ? <table className="w-full text-xs mt-2"><thead><tr className="text-left"><th>{t("st.list.col.code")}</th><th>{t("st.list.col.plant")}</th><th>{t("st.soil.area")}</th><th>{t("st.soil.rate")}</th><th>{t("st.soil.kg")}</th></tr></thead>
        <tbody>{seeds.map(s => <tr key={s.key} className="border-t" data-testid={`soil-seed-${s.key}`}><td className="py-1">{codeOf(s.key)}</td><td>{nameOf(s.key)} <span className="text-[color:var(--ink-soft)]">({s.roles.map(r => t(`st.role.${r}`).toLowerCase()).join(", ")})</span></td>
          <td>{fmtN(s.areaM2)} m²</td><td>{s.rate ? `${s.rate[0]}–${s.rate[1]} kg/ha` : t("st.soil.noRate")}</td><td><strong>{s.kg ? rng(fmtN, s.kg, "kg") : "—"}</strong></td></tr>)}</tbody></table>
        : <p className="text-xs mt-1">{t("st.soil.noSeed")}</p>}
      <p className="text-[11px] mt-2 text-[color:var(--ink-soft)]">{t("st.soil.seedNote")}</p>
    </section>

    <section className="parchment-card rounded-2xl p-4" data-testid="soil-biomass">
      <h3 className="serif text-xl">{t("st.soil.balanceH")}</h3>
      <div className="grid sm:grid-cols-2 gap-3 mt-2">
        <div><h4 className="font-semibold text-xs uppercase tracking-wide">{t("st.soil.gives")}</h4>
          <ul className="list-disc ml-5 text-xs mt-1 grid gap-1">
            <li data-testid="soil-plants-kg">{t("st.soil.plantsKg", { r: rng(fmtN, bal.produced.plantsKg, "kg") })}</li>
            {bal.produced.coverM2 > 0 && <li data-testid="soil-cover-kg">{t("st.soil.coverKg", { a: fmtN(bal.produced.coverM2), r: rng(fmtN, bal.produced.coverKgDM, "kg") })}</li>}
            {(bal.strip.winterM2 > 0 || bal.strip.summerM2 > 0) && <li data-testid="soil-strip">{t("st.soil.strip", { w: fmtN(bal.strip.winterM2), s: fmtN(bal.strip.summerM2) })}{bal.strip.summerM2 > 0 ? ` ${t("st.soil.stripSummer")}` : ""}</li>}
            {bal.produced.pastureM2 > 0 && <li>{t("st.soil.pastureNote", { ha: fmtN(bal.pasture.areaHa) })}</li>}
          </ul></div>
        <div><h4 className="font-semibold text-xs uppercase tracking-wide">{t("st.soil.needs")}</h4>
          <ul className="list-disc ml-5 text-xs mt-1 grid gap-1">
            {n.edgeMulchM3 > 0 && <li>{t("st.soil.edgeMulch", { v: fmtN(n.edgeMulchM3), a: fmtN(bal.areas.edgeArea) })}</li>}
            {n.mulchPathM3 > 0 && <li>{t("st.soil.mulchPath", { v: fmtN(n.mulchPathM3) })}</li>}
            {n.buriedWoodM3 && <li data-testid="soil-buried">{t("st.soil.buried", { r: rng(fmtN, n.buriedWoodM3, "m³") })}</li>}
            {n.marketPathChipM3 && <li data-testid="soil-market-paths">{t("st.soil.marketPaths", { r: rng(fmtN, n.marketPathChipM3, "m³"), a: fmtN(bal.areas.marketPathM2) })}</li>}
            {n.compostM3PerYear && <li data-testid="soil-compost">{t("st.soil.compost", { r: rng(fmtN, n.compostM3PerYear, "m³"), a: fmtN(bal.areas.marketBedsM2) })}</li>}
            {bal.pasture.rows > 0 && <li data-testid="soil-fence">{t("st.soil.fence", { m: fmtN(bal.pasture.fenceM), n: bal.pasture.guards })}</li>}
            {!(n.edgeMulchM3 || n.mulchPathM3 || n.buriedWoodM3 || n.marketPathChipM3 || n.compostM3PerYear || bal.pasture.rows) && <li>{t("st.soil.nothing")}</li>}
          </ul></div>
      </div>
      <p className="text-[11px] mt-2 text-[color:var(--ink-soft)]">{t("st.soil.balanceNote")}</p>
    </section>

    <section className="parchment-card rounded-2xl p-4" data-testid="soil-access">
      <h3 className="serif text-xl">{t("st.access.h")}</h3>
      {acc.empty && !bal.pasture.rows ? <p className="text-xs mt-1">{t("st.access.none")}</p> : <>
        {Object.keys(acc.bySurface).length > 0 && <table className="w-full text-xs mt-2"><thead><tr className="text-left"><th>{t("st.el.surface")}</th><th>{t("st.access.length")}</th><th>{t("st.access.area")}</th><th>{t("st.access.material")}</th></tr></thead>
          <tbody>{SURFACE_IDS.filter(x => acc.bySurface[x]).map(x => { const s = acc.bySurface[x]; return <tr key={x} className="border-t" data-testid={`soil-access-${x}`}><td className="py-1">{t(`st.surface.${x}`)}</td>
            <td>{fmtN(s.lengthM)} m</td><td>{fmtN(s.areaM2)} m²</td><td><strong>{SURFACES[x].material ? `${fmtN(s.volumeM3)} m³` : "—"}</strong></td></tr>; })}</tbody></table>}
        {(acc.fence.lengthM > 0 || bal.pasture.rows > 0) && <p className="text-xs mt-2" data-testid="soil-access-fence">{t("st.access.fence", { m: fmtN(Math.round(acc.fence.lengthM + (bal.pasture.fenceM || 0))), n: acc.fence.posts })}{bal.pasture.rows > 0 ? ` ${t("st.access.fencePasture", { m: fmtN(bal.pasture.fenceM) })}` : ""}</p>}
      </>}
      <p className="text-[11px] mt-2 text-[color:var(--ink-soft)]">{t("st.access.note")}</p>
    </section>

    {market.map(row => { const plan = cropPlan(row); return <section key={row.id} className="parchment-card rounded-2xl p-4" data-testid={`soil-market-${row.id}`}>
      <h3 className="serif text-xl">{t("st.soil.marketH", { row: row.name || row.id })}</h3>
      <p className="text-xs mt-1">{t("st.soil.marketSummary", { n: plan.totalBeds, per: plan.perSide, a: fmtN(plan.bedAreaM2), total: fmtN(plan.bedsAreaM2) })}</p>
      {plan.totalBeds && (plan.cool.length || plan.warm.length) ? <div className="overflow-x-auto"><table className="text-xs mt-2 min-w-full"><thead><tr className="text-left"><th className="pr-2">{t("st.soil.bed")}</th>
        {plan.beds[0].years.map(y => <th key={y.year} className="pr-3">{t("st.soil.year", { y: y.year })}</th>)}</tr></thead>
        <tbody>{plan.beds.map(b => <tr key={b.index} className="border-t align-top"><td className="py-1 pr-2">{b.index}</td>
          {b.years.map(y => <td key={y.year} className="py-1 pr-3"><span className="block">❄ {y.cool ? nameOf(y.cool) : "—"}</span><span className="block">☀ {y.warm ? nameOf(y.warm) : "—"}</span></td>)}</tr>)}</tbody></table></div>
        : <p className="text-xs mt-1">{t("st.soil.marketEmpty")}</p>}
      {plan.warnings.length > 0 && <p className="text-xs mt-2 rounded-lg bg-[#fbf1e4] p-2" data-testid="soil-rotation-warn">{t("st.soil.rotationWarn", { list: plan.warnings.slice(0, 6).map(w => t("st.soil.rotationItem", { bed: w.bed, year: w.year, family: t(`st.family.${w.family}`) })).join("; ") })}</p>}
      <p className="text-[11px] mt-2 text-[color:var(--ink-soft)]">{t("st.soil.marketNote")} {[...new Set([...plan.cool, ...plan.warm].map(familyOf))].map(f => t(`st.family.${f}`)).join(", ")}.</p>
    </section>; })}
  </div>;
}
