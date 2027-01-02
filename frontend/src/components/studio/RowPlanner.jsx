import { useId, useMemo, useState } from "react";
import { useI18n } from "@/i18n";
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { PT_NAMES } from "@/data/plantNamesPt";
import { CIRCLES, COVER_GUIDE, GUIDE_BY_KEY, GUIDE_SOURCES, GROUPS, fitReasons, suggestedPicks } from "@/data/coverGuide";
import { BUILT_IN_CUSTOM, PLAN_LIMITS, ROLE_FIT, generateRow, newRow, plannedLayout, plannedRoles } from "@/design/rowBuilder";
import { crossSection } from "@/design/edges";
import { speciesKey } from "@/design/model";
import { legalStatusFor, BLOCKING } from "@/rules/legal";
import { TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol } from "@/components/Botanical";

const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const BUILT_IN = Object.fromEntries(BUILT_IN_CUSTOM.map(c => [c.key, c.customName]));
const KIND = { trees: "tree", shrubs: "shrub", soft: "herb", living: "ground", winter: "herb", summer: "herb" };
const TONE = { trees: "#4F7F55", shrubs: "#6F9460", soft: "#8AA06A", living: "#5E8C6A", winter: "#8E9E5B", summer: "#C79A4B" };
const SHORT = { "Cytisus proliferus": "Tree lucerne", "Helichrysum italicum": "Helichrysum" };
const FRUIT_PT = { "Ficus carica": "Figueira", "Cydonia oblonga": "Marmeleiro", "Prunus dulcis": "Amendoeira", "Malus domestica": "Macieira", "Pyrus communis": "Pereira", "Prunus persica": "Pessegueiro", "Prunus armeniaca": "Damasqueiro", "Prunus domestica": "Ameixeira",
  "Prunus avium": "Cerejeira", "Diospyros kaki": "Diospireiro", "Olea europaea": "Oliveira", "Juglans regia": "Nogueira", "Castanea sativa": "Castanheiro", "Citrus limon": "Limoeiro", "Citrus sinensis": "Laranjeira", "Eriobotrya japonica": "Nespereira", "Ceratonia siliqua": "Alfarrobeira", "Arbutus unedo": "Medronheiro", "Quercus suber": "Sobreiro", "Punica granatum": "Romãzeira" };

function Glyph({ kind, treeKind, tone, size = 34 }) {
  return <svg viewBox="0 0 60 60" width={size} height={size} aria-hidden="true" className="shrink-0">
    {kind === "tree" ? <TreeSymbol cx={30} cy={30} r={22} kind={treeKind || "generic"} /> : kind === "shrub" ? <ShrubSymbol cx={30} cy={30} r={19} tone={tone} />
      : kind === "climber" ? <ClimberSymbol cx={30} cy={30} r={19} /> : kind === "ground" ? <g fill="none" strokeLinecap="round">
        <path d="M6 42 C18 34 40 38 54 32" stroke={tone} strokeWidth="6" opacity="0.4" />
        <path d="M10 41q5-15 10 0M22 39q5-17 10 0M34 38q5-16 10 0M44 36q4-12 8 0" stroke="#3E6B44" strokeWidth="2.2" /></g>
      : <HerbSymbol cx={30} cy={32} r={20} tone={tone} />}
  </svg>;
}

const seg = (on) => `rounded-full px-3 py-2 min-h-[44px] text-sm border ${on ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "bg-white/70 border-[color:var(--stone-dark)]"}`;
const Choice = ({ label, value, options, onPick, id }) => <fieldset className="min-w-0" data-testid={`pl-${id}`}><legend className="text-xs font-semibold mb-1">{label}</legend>
  <div className="flex flex-wrap gap-1">{options.map(([v, text]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)} className={seg(value === v)} data-testid={`pl-${id}-${v}`}>{text}</button>)}</div></fieldset>;

/**
 * Plan food forest rows straight away: the ground, how long, then the plants from two circles (biomass and support;
 * ground covers and green manure), search or a plant of your own. Counts update as you choose.
 * onAdd({ lengthM, count, layout, roles, customSpecies }) puts the rows on the plan in one step.
 */
export function RowPlanner({ jurisdiction = "unknown", onAdd }) {
  const { t, lang } = useI18n();
  const uid = useId();
  const pt = String(t.lang || lang || "").startsWith("pt");
  const [ground, setGround] = useState("D");
  const [frost, setFrost] = useState("light");
  const [length, setLength] = useState("10");
  const [count, setCount] = useState("1");
  const [density, setDensity] = useState("starter");
  const [edge, setEdge] = useState("low");
  const first = useMemo(() => suggestedPicks("D", "light"), []);
  const [fruit, setFruit] = useState(first.fruit);
  const [picks, setPicks] = useState(first.picks);
  const [touched, setTouched] = useState(false);
  const [customs, setCustoms] = useState({});            // key -> name, plants the person typed
  const [circle, setCircle] = useState("support");
  const [group, setGroup] = useState("trees");
  const [info, setInfo] = useState(null);
  const [q, setQ] = useState("");
  const [blocked, setBlocked] = useState("");

  const nameOf = (key) => {
    const p = PLANT_MAP[key], g = GUIDE_BY_KEY[key];
    if (pt && (g?.pt || FRUIT_PT[p?.latin])) return g?.pt || FRUIT_PT[p.latin];
    return SHORT[p?.latin] || p?.common || customs[key] || BUILT_IN[key] || key;
  };
  const shortOf = (key) => nameOf(key).split(/ \(| \/ /)[0];
  const suggest = (gr, fr) => { const s = suggestedPicks(gr, fr); setFruit(s.fruit); setPicks(s.picks); setTouched(false); };
  const chooseGround = (gr) => { setGround(gr); if (!touched) suggest(gr, frost); };
  const chooseFrost = (fr) => { setFrost(fr); if (!touched) suggest(ground, fr); };
  const has = (g, key) => picks[g].includes(key);
  const toggle = (g, key) => { setTouched(true); setInfo(key); setPicks(p => ({ ...p, [g]: p[g].includes(key) ? p[g].filter(x => x !== key) : [...p[g], key] })); };
  const openCircle = (id) => { setCircle(id); setGroup(CIRCLES.find(c => c.id === id).groups[0]); setInfo(null); };

  const num = (v) => Number(String(v).replace(",", "."));
  const L = num(length), n = num(count);
  const sizeOk = L >= PLAN_LIMITS.lengthM[0] && L <= PLAN_LIMITS.lengthM[1] && Number.isInteger(n) && n >= PLAN_LIMITS.rows[0] && n <= PLAN_LIMITS.rows[1] && L * n <= PLAN_LIMITS.totalM;
  const layout = useMemo(() => plannedLayout(edge), [edge]);
  const roles = useMemo(() => plannedRoles({ fruit, picks, density }), [fruit, picks, density]);
  const made = useMemo(() => (sizeOk ? generateRow({ ...newRow("plan", [[0, 0], [L, 0]], { presetId: "empty" }), layout, roles }) : null), [sizeOk, L, layout, roles]);
  const counts = useMemo(() => { const m = new Map(); (made?.plants || []).forEach(p => m.set(p.speciesKey, (m.get(p.speciesKey) || 0) + n)); return [...m]; }, [made, n]);
  const area = (role, season) => Math.round((made?.areas || []).filter(a => a.role === role && (!season || (season === "warm") === (a.season === "warm"))).reduce((s, a) => s + a.areaM2, 0) * n);
  const width = Math.round(crossSection(layout).reduce((s, b) => s + b.widthM, 0) * 10) / 10;
  const chosen = GROUPS.reduce((s, g) => s + picks[g].length, 0);
  const noCover = !picks.winter.length && !picks.summer.length, noSupport = !picks.trees.length;

  const petals = COVER_GUIDE.filter(g => g.group === group);
  const active = info && (GUIDE_BY_KEY[info] || PLANT_MAP[info] || customs[info]) ? info : null;
  const fruits = useMemo(() => PLANTS.filter(ROLE_FIT.main).sort((a, b) => a.common.localeCompare(b.common)), []);

  const juris = jurisdiction === "other" ? "other" : "PT-mainland";
  const found = useMemo(() => {
    const f = fold(q); if (f.length < 2) return [];
    const hit = (p) => [p.common, p.latin, ...(PT_NAMES[p.latin] || []), GUIDE_BY_KEY[p.id]?.pt].some(x => fold(x).includes(f));
    const own = BUILT_IN_CUSTOM.filter(c => fold(c.customName).includes(f)).map(c => c.key);
    return [...own, ...PLANTS.filter(p => hit(p) && !BLOCKING.has(legalStatusFor(p, juris).status)).map(p => p.id)].slice(0, 6);
  }, [q, juris]);
  const addOwn = () => {
    const name = q.trim(); if (name.length < 2) return;
    const s = legalStatusFor({ latin: name }, juris).status;
    if (s === "restricted" || s === "genus_partial") { setBlocked(name); return; }
    const key = speciesKey(null, name);
    setCustoms(c => ({ ...c, [key]: name })); if (!has(group, key)) toggle(group, key); setQ(""); setBlocked("");
  };
  const add = () => {
    const used = new Set(Object.values(roles).flatMap(r => r.species));
    onAdd({ lengthM: L, count: n, layout, roles, customSpecies: [...used].filter(k => customs[k] || BUILT_IN[k]).map(k => ({ key: k, customName: customs[k] || BUILT_IN[k] })) });
  };

  const box = "mt-1 block w-24 rounded-lg border border-[color:var(--stone-dark)] bg-white px-3 py-2 min-h-[44px]";

  return <section className="w-full rounded-3xl parchment-card p-3 sm:p-5 text-sm" aria-labelledby={`${uid}-h`} data-testid="row-planner">
    <h2 id={`${uid}-h`} className="serif text-2xl text-[color:var(--forest-dark)]">{t("st.pl.h")}</h2>
    <p className="mt-1 max-w-2xl">{t("st.pl.intro")}</p>

    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 items-end">
      <label className="text-xs font-semibold">{t("st.pl.length")}<input inputMode="decimal" value={length} onChange={e => setLength(e.target.value)} className={box} data-testid="pl-length" /></label>
      <label className="text-xs font-semibold">{t("st.pl.rows")}<input inputMode="numeric" value={count} onChange={e => setCount(e.target.value)} className={box} data-testid="pl-rows" /></label>
      <Choice id="ground" label={t("st.pl.ground")} value={ground} onPick={chooseGround} options={["D", "M", "W"].map(z => [z, t(`st.pl.ground.${z}`)])} />
      <Choice id="frost" label={t("st.pl.frost")} value={frost} onPick={chooseFrost} options={["light", "hard"].map(z => [z, t(`st.pl.frost.${z}`)])} />
    </div>

    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] items-start">
      <div className="min-w-0">
        <div className="flex gap-2 justify-center" role="group" aria-label={t("st.pl.circles")}>
          {CIRCLES.map(c => <button key={c.id} type="button" aria-pressed={circle === c.id} onClick={() => openCircle(c.id)} data-testid={`pl-circle-${c.id}`}
            className={`flex-1 rounded-2xl px-3 py-2 min-h-[48px] font-semibold border ${circle === c.id ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "bg-white/70 border-[color:var(--stone-dark)]"}`}>{t(`st.pl.circle.${c.id}`)}</button>)}
        </div>
        <div className="mt-2 flex flex-wrap gap-1 justify-center">
          {CIRCLES.find(c => c.id === circle).groups.map(g => <button key={g} type="button" aria-pressed={group === g} onClick={() => { setGroup(g); setInfo(null); }} className={seg(group === g)} data-testid={`pl-group-${g}`}>
            {t(`st.pl.g.${g}`)}{picks[g].length ? ` · ${picks[g].length}` : ""}</button>)}
        </div>

        <div className="eden-flower mt-3 mx-auto" data-testid="pl-wheel" key={group}>
          <div className="eden-flower-centre"><Glyph kind={KIND[group]} tone={TONE[group]} size={40} /><strong className="serif text-base leading-tight">{t(`st.pl.g.${group}`)}</strong><span className="text-xs">{t(`st.pl.gHelp.${group}`)}</span></div>
          {petals.map((g, i) => { const a = (i / petals.length) * 2 * Math.PI - Math.PI / 2, on = has(group, g.key), why = fitReasons(g, ground, frost), p = PLANT_MAP[g.key];
            return <button key={g.key} type="button" aria-pressed={on} onClick={() => toggle(group, g.key)} data-testid={`pl-plant-${p ? p.id : g.key.replace("custom:", "")}`} data-fit={why.length ? "0" : "1"}
              className={`eden-petal ${on ? "is-on" : ""} ${why.length ? "is-off" : ""}`} style={{ left: `${50 + 38.5 * Math.cos(a)}%`, top: `${50 + 38.5 * Math.sin(a)}%`, animationDelay: `${i * 35}ms` }}>
              <Glyph kind={p?.symbol || KIND[group]} treeKind={p?.treeKind} tone={TONE[group]} size={30} /><span>{shortOf(g.key)}</span>{on && <span className="eden-petal-tick" aria-hidden="true">✓</span>}
              {why.length > 0 && <span className="sr-only"> · {t("st.pl.lessFit")}</span>}
            </button>; })}
        </div>
        <p className="text-xs text-center text-[color:var(--ink-soft)]">{t("st.pl.faded")}</p>
      </div>

      <div className="min-w-0 grid gap-3">
        <div className="rounded-2xl bg-white/70 p-3 min-h-[7.5rem]" aria-live="polite" data-testid="pl-note">
          {active ? (() => { const g = GUIDE_BY_KEY[active], p = PLANT_MAP[active], why = fitReasons(g, ground, frost); return <>
            <strong className="serif text-lg text-[color:var(--forest-dark)]">{nameOf(active)}</strong>{p && <em className="ml-2 text-xs">{p.latin}</em>}
            {g ? <><p className="mt-1">{g.note[pt ? "pt" : "en"]}</p>
              <p className="mt-1 text-xs"><b>{t("st.pl.bestOn")}</b> {[...g.zones].map(z => t(`st.pl.ground.${z}`)).join(", ")} · {t(g.hardFrost ? (g.group === "summer" ? "st.pl.fr.summer" : "st.pl.fr.ok") : "st.pl.fr.light")}{g.summerWater ? ` · ${t("st.pl.summerWater")}` : ""}</p>
              {why.length > 0 && <p className="mt-1 text-xs rounded-lg bg-[#fbf1e4] p-2" data-testid="pl-warn">{why.map(w => t(`st.pl.why.${w}`)).join(" ")}</p>}
              <p className="mt-1 text-xs text-[color:var(--ink-soft)]">{t(`st.pl.ev.${g.evidence}`)} {g.sources.map((s, i) => <span key={s}>{i ? " · " : ""}{GUIDE_SOURCES[s].url ? <a className="underline" href={GUIDE_SOURCES[s].url} target="_blank" rel="noreferrer">{GUIDE_SOURCES[s].title}</a> : GUIDE_SOURCES[s].title}</span>)}</p></>
              : <p className="mt-1">{t("st.pl.noNote")}</p>}</>; })() : <p>{t("st.pl.tap")}</p>}
        </div>

        <div>
          <label className="text-xs font-semibold" htmlFor={`${uid}-q`}>{t("st.pl.search", { g: t(`st.pl.g.${group}`) })}</label>
          <input id={`${uid}-q`} type="search" value={q} onChange={e => { setQ(e.target.value); setBlocked(""); }} placeholder={t("st.pl.searchHint")} autoComplete="off"
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); if (found.length) { if (!has(group, found[0])) toggle(group, found[0]); setQ(""); } else addOwn(); } }}
            className="mt-1 block w-full rounded-full border border-[color:var(--stone-dark)] bg-white px-4 py-2 min-h-[44px]" data-testid="pl-search" />
          {q.trim().length > 1 && <ul className="mt-1 rounded-2xl bg-white border border-[color:var(--stone)] overflow-hidden" data-testid="pl-results">
            {found.map(key => <li key={key}><button type="button" className="w-full text-left px-4 py-2 min-h-[44px] hover:bg-[#ecf1df]" onClick={() => { if (!has(group, key)) toggle(group, key); else setInfo(key); setQ(""); }}>{nameOf(key)} {PLANT_MAP[key] && <em className="text-xs">{PLANT_MAP[key].latin}</em>}</button></li>)}
            <li><button type="button" onClick={addOwn} className="w-full text-left px-4 py-2 min-h-[44px] font-semibold text-[color:var(--forest)] hover:bg-[#ecf1df]" data-testid="pl-own">+ {t("st.pl.own", { name: q.trim() })}</button></li>
          </ul>}
          {blocked && <p role="alert" className="mt-1 text-xs rounded-lg bg-[#fbe6df] p-2" data-testid="pl-blocked">{t("st.pl.blocked", { name: blocked })}</p>}
        </div>

        <div className="rounded-2xl bg-[#eef3e6] p-3" data-testid="pl-summary">
          <strong className="serif text-lg text-[color:var(--forest-dark)]">{t("st.pl.your")}</strong>
          <div className="mt-2 grid gap-1">{GROUPS.filter(g => picks[g].length).map(g => <div key={g} className="flex flex-wrap items-center gap-1"><span className="text-xs w-full sm:w-36">{t(`st.pl.g.${g}`)}</span>
            {picks[g].map(key => <button key={key} type="button" onClick={() => toggle(g, key)} aria-label={t("st.pl.remove", { name: nameOf(key) })} className={`rounded-full border bg-white px-3 min-h-[36px] text-xs ${fitReasons(GUIDE_BY_KEY[key], ground, frost).length ? "border-[color:var(--terracotta)]" : "border-[color:var(--moss)]"}`}>{shortOf(key)} ×</button>)}</div>)}</div>
          {touched && <button type="button" onClick={() => suggest(ground, frost)} className="mt-2 underline text-xs min-h-[36px]" data-testid="pl-reset">{t("st.pl.reset")}</button>}
          <label className="mt-2 block text-xs font-semibold">{t("st.pl.fruit")}<select value={fruit || ""} onChange={e => { setTouched(true); setFruit(e.target.value || null); }} className="mt-1 block w-full max-w-xs rounded-lg border border-[color:var(--stone-dark)] bg-white px-3 py-2 min-h-[44px]" data-testid="pl-fruit">
            <option value="">{t("st.pl.noFruit")}</option>{fruits.map(p => <option key={p.id} value={p.id}>{nameOf(p.id)}</option>)}</select></label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Choice id="density" label={t("st.pl.density")} value={density} onPick={setDensity} options={["starter", "mixed"].map(v => [v, t(`st.pl.density.${v}`)])} />
            <Choice id="edge" label={t("st.pl.edge")} value={edge} onPick={setEdge} options={["low", "high"].map(v => [v, t(`st.pl.edge.${v}`)])} />
          </div>
          {sizeOk ? <p className="mt-3" data-testid="pl-counts"><b>{t("st.pl.total", { n, m: L })}</b> {counts.map(([key, c]) => `${c} ${shortOf(key)}`).join(", ")}
            {area("ground") > 0 && `${counts.length ? "; " : ""}${t("st.pl.m2Ground", { m: area("ground") })}`}{area("strip", "cool") > 0 && `; ${t("st.pl.m2Winter", { m: area("strip", "cool") })}`}{area("strip", "warm") > 0 && `; ${t("st.pl.m2Summer", { m: area("strip", "warm") })}`}. {t("st.pl.width", { w: width })}</p>
            : <p role="alert" className="mt-3 rounded-lg bg-[#fbf1e4] p-2" data-testid="pl-size">{t("st.pl.size")}</p>}
          {(noCover || noSupport || !picks.living.length) && <p className="mt-2 rounded-lg bg-[#fbf1e4] p-2" data-testid="pl-more"><b>{t("st.pl.more")}</b> {noSupport && t("st.pl.more.support")} {!picks.living.length && t("st.pl.more.living")} {noCover && t("st.pl.more.cover")}</p>}
          <button type="button" disabled={!sizeOk || !(chosen || fruit)} onClick={add} className="eden-btn-primary rounded-full px-6 py-3 min-h-[48px] mt-3 text-base disabled:opacity-50" data-testid="pl-add">{t(n > 1 ? "st.pl.addMany" : "st.pl.add")}</button>
        </div>
      </div>
    </div>
  </section>;
}
