import { useI18n } from "@/i18n";
import { LocalText } from "@/i18n/LocalText";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { computePalette, FIT_META } from "@/rules/palette";
import { companionsFor, buildGuild } from "@/data/companions";
import { PLANT_MAP, STRATA, LIFECYCLES } from "@/data/plants";
import { SYSTEM_FILTERS, FUNCTION_FILTERS, matchesPaletteFilters } from "@/rules/paletteFilters";
import { ABUNDANCE_COLLECTIONS, CLIMATE_BANDS } from "@/data/abundancePlants";
import { PlantInspector } from "@/components/PlantInspector";
import { BotanicalPlantThumb } from "@/components/BotanicalPlantThumb";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { TRUTH_NOTE } from "@/data/evidence";
import { toast } from "sonner";

const COLLECTION_ORDER = ["ALL","BENJI_PICK","MEDITERRANEAN_ABUNDANCE","COLD_MED","WARM_MED","STAPLE_RESILIENCE","COMMUNITY_GARDEN","SOIL_HEALTH","SYNTROPIC","SPECIALTY"];
const COLLECTION_MAP = Object.fromEntries(ABUNDANCE_COLLECTIONS.map(c => [c.id, c]));

function nextPoint(features = []) {
  const n = features.filter(f => f.type === "plant" || f.type === "tree").length;
  return { x: 180 + ((n * 97) % 440), y: 145 + ((n * 61) % 235) };
}
function featureForPlant(plant, x, y) {
  return { id: `palette-${plant.id}-${Date.now()}-${Math.floor(Math.random()*10000)}`, type: "plant", kind: plant.symbol || "shrub", treeKind: plant.treeKind, plantId: plant.id, cx: x, cy: y, label: plant.common };
}
function tempLabel(plant) {
  const n = Number(plant.minTempC);
  if (!Number.isFinite(n)) return "temp not catalogued";
  return `~ ${n > 0 ? "+" : ""}${n}°C`;
}
function climateLabel(plant) {
  return (plant.climateBands || []).slice(0,2).map(id => CLIMATE_BANDS[id]?.short).filter(Boolean).join(" · ");
}

function CompanionRoles({ plant, onInspect }) {
  const roles = companionsFor(plant.id);
  if (!roles.length) return <p className="text-xs text-[color:var(--ink-soft)] italic"><LocalText id="ui.02e59c066d58"/></p>;
  return <div className="mt-3 grid sm:grid-cols-2 gap-2">{roles.map(r => <div key={r.role} className="rounded-xl border border-[color:var(--stone-dark)] bg-white/45 p-2.5"><div className="flex items-start justify-between gap-2"><span className="text-xs font-semibold text-[color:var(--forest-dark)]">{r.label}</span><EvidenceBadge value={r.confidence} compact /></div><div className="mt-2 flex flex-wrap gap-1.5">{r.options.map(p => <button key={p.id} onClick={() => onInspect(p.id)} className="text-[11px] px-2 py-1 rounded-full eden-btn-ghost">{p.common}</button>)}</div></div>)}</div>;
}

function preferredGroupIds(state) {
  const t = state?.quick?.type;
  if (t === "vegetable_beds" || t === "garden") return ["COMMUNITY_GARDEN","STAPLE","HERB","GROUND_COVER","BIOMASS_SUPPORT","PERENNIAL_FOOD"];
  if (t === "syntropic_row") return ["FRUIT_NUT","BIOMASS_SUPPORT","STAPLE","GROUND_COVER","HERB","SHRUB_BERRY"];
  if (t === "orchard_renewal") return ["FRUIT_NUT","BIOMASS_SUPPORT","GROUND_COVER","SHRUB_BERRY","HERB","CLIMBER"];
  return ["FRUIT_NUT","SHRUB_BERRY","PERENNIAL_FOOD","STAPLE","CLIMBER","BIOMASS_SUPPORT"];
}

export default function PlantPalette() {
  const { id } = useParams();
  const { t } = useI18n();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const [foodFocus, setFoodFocus] = useState(false);
  const [inspectId, setInspectId] = useState(null);
  const [companionsId, setCompanionsId] = useState(null);
  const [mode, setMode] = useState("simple");
  const [collection, setCollection] = useState("ALL");
  const [query, setQuery] = useState("");
  const [system, setSystem] = useState("");
  const [plantFunction, setPlantFunction] = useState("");
  const [stratum, setStratum] = useState("");
  const [lifecycle, setLifecycle] = useState("");

  useEffect(() => {
    (async () => {
      try { const p = await getProject(id); setProject(p); setState(p.state || {}); cacheProject(p); }
      catch { const cached = readCache(id); if (cached) { setProject(cached); setState(cached.state || {}); } else toast.error("Could not load this project"); }
    })();
  }, [id]);

  const explore = mode === "explore";
  const palette = useMemo(() => state ? computePalette(state, { foodFocus, collection, explore }) : null, [state, foodFocus, collection, explore]);
  const inspectPlant = inspectId ? PLANT_MAP[inspectId] : null;

  async function persist(nextState) {
    setBusy(true); setState(nextState);
    try { const updated = await updateProject(id, { state: nextState }); setProject(updated); cacheProject(updated); }
    catch { toast.error("Save failed. Your current browser view is still intact."); }
    finally { setBusy(false); }
  }
  async function addPlant(plant) {
    if (!state) return;
    if (plant.fire_role === "fuel_risk" && !state.fireSafetyAck?.acknowledged) { toast.warning("Complete the Fire-resilient planting check in the canvas before adding a higher-fuel plant."); return; }
    const features = state.canvas?.features || []; const { x, y } = nextPoint(features);
    const selections = Array.from(new Set([...(state.plantPaletteSelections || []), plant.id]));
    await persist({ ...state, plantPaletteSelections: selections, canvas: { ...(state.canvas || {}), features: [...features, featureForPlant(plant,x,y)] } });
    toast.success(`${plant.common} added to the living canvas`);
  }
  async function addGuild(plant) {
    if (!state) return;
    if (!state.fireSafetyAck?.acknowledged) { toast.warning("Complete the Fire-resilient planting check first. Guilds increase planting density and must stay site-aware."); return; }
    const features = state.canvas?.features || []; const { x, y } = nextPoint(features); const guild = buildGuild(plant.id,x,y);
    if (!guild.features.length) return;
    await persist({ ...state, plantPaletteSelections: Array.from(new Set([...(state.plantPaletteSelections || []), ...guild.members.map(m=>m.plantId)])), canvas: { ...(state.canvas || {}), features: [...features,...guild.features] } });
    toast.success(`${plant.common} guild added as an editable starting pattern`);
  }

  if (!project || !state || !palette) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm"><LocalText id="ui.33ce417454bf"/></div></div>;
  const region = state.intake?.locate?.region || state.quick?.location || "Location not confirmed";
  const siteMin = state.intake?.climate?.min_winter_temp_c;
  const q = query.trim().toLowerCase();
  const filtering = !!(q || system || plantFunction || stratum || lifecycle);
  let groups = palette.groups.map(g => ({...g,items:g.items.filter(({plant}) => matchesPaletteFilters(plant, { query, system, function: plantFunction, stratum, lifecycle }))})).filter(g=>g.items.length);
  if (!explore && collection === "ALL" && !filtering) {
    const wanted = preferredGroupIds(state);
    groups = wanted.map(k => groups.find(g=>g.id===k)).filter(Boolean);
  }

  return (
    <div className="min-h-screen botanical-page-wash">
      <Nav project={project} />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 py-7">
        <Link to={`/project/${id}/studio`} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] inline-flex items-center mb-4">← {t("st.nav")}</Link>
        <section className="grid lg:grid-cols-[1fr_320px] gap-5 items-start">
          <div>
            <span className="chip"><LocalText id="ui.8f5ef6bbec2f"/></span>
            <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3"><LocalText id="ui.2feabfee0be4"/></h1>
            <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl"><LocalText id="ui.d1714cfa00f5"/></p>
            <div className="mt-4 flex flex-wrap gap-2 items-center">
              <span className="chip">{region}</span>
              {siteMin !== "" && siteMin !== undefined && <span className="chip"><LocalText id="ui.914baec2c239"/> {siteMin}°C</span>}
              <button onClick={() => setFoodFocus(v=>!v)} className={`text-xs px-3 py-1.5 rounded-full border ${foodFocus ? "bg-[color:var(--terracotta)] text-white border-[color:var(--terracotta)]" : "eden-btn-ghost"}`}>{foodFocus ? "Food + staples focus on" : "I want more food + staples"}</button>
              <Link to={`/project/${id}/workspace`} className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost"><LocalText id="ui.5c386622cfa1"/></Link>
            </div>
          </div>
          <aside className="parchment-card rounded-2xl p-4 botanical-edge-card">
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]"><LocalText id="ui.ea8d216352ae"/></div>
            <div className="serif text-xl text-[color:var(--forest-dark)] mt-1"><LocalText id="ui.f59eccd3d511"/></div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2">{TRUTH_NOTE}</p>
            <p className="text-[11px] text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.97c07a5d5392"/></p>
          </aside>
        </section>

        <section className="mt-6 parchment-card rounded-2xl p-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
            <div className="flex gap-2"><button onClick={()=>setMode("simple")} className={`px-4 py-2 rounded-full text-xs border ${mode==="simple"?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}><LocalText id="ui.b8e745bdde11"/></button><button onClick={()=>setMode("explore")} className={`px-4 py-2 rounded-full text-xs border ${mode==="explore"?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}><LocalText id="ui.eeb6deed2fef"/></button></div>
            <Input aria-label="Search common or botanical name" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search common or botanical name…" className="lg:max-w-sm bg-white/65" />
          </div>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            <label className="text-sm"><LocalText id="ui.348c1751cf29"/><select aria-label="System tag" value={system} onChange={e=>setSystem(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border bg-white/70 px-3"><option value="">All systems</option>{SYSTEM_FILTERS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
            <label className="text-sm"><LocalText id="ui.f1e410ad1472"/><select aria-label="Function" value={plantFunction} onChange={e=>setPlantFunction(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border bg-white/70 px-3"><option value="">All functions</option>{FUNCTION_FILTERS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
          </div>
          <details className="mt-3"><summary className="cursor-pointer text-sm text-[color:var(--forest)] py-2"><LocalText id="ui.bf7117ef3cae"/></summary><div className="grid sm:grid-cols-2 gap-3">
            <label className="text-sm"><LocalText id="ui.7d1735effdf6"/><select aria-label="Syntropic stratum" value={stratum} onChange={e=>setStratum(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border bg-white/70 px-3"><option value="">All strata</option>{STRATA.map(x=><option key={x}>{x}</option>)}</select></label>
            <label className="text-sm"><LocalText id="ui.a99d5a73017b"/><select aria-label="Succession group" value={lifecycle} onChange={e=>setLifecycle(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border bg-white/70 px-3"><option value="">All groups</option>{LIFECYCLES.map(x=><option key={x}>{x}</option>)}</select></label>
          </div></details>
          <div className="flex flex-wrap items-center gap-3 mt-3 text-sm"><span role="status" data-testid="palette-result-count">{groups.reduce((n,g)=>n + (explore || filtering || collection !== 'ALL' ? g.items.length : Math.min(4,g.items.length)),0)} <LocalText id="ui.552a9a57db09"/></span><button type="button" className="eden-btn-ghost rounded-full px-4 min-h-[44px]" onClick={()=>{setQuery('');setSystem('');setPlantFunction('');setStratum('');setLifecycle('');setCollection('ALL');setFoodFocus(false);}}><LocalText id="ui.412226715c56"/></button></div>
          {filtering && <p className="text-xs mt-2"><LocalText id="ui.43b6016f24a0"/> {[query && `Search: ${query}`, SYSTEM_FILTERS.find(x=>x[0]===system)?.[1], FUNCTION_FILTERS.find(x=>x[0]===plantFunction)?.[1], stratum, lifecycle].filter(Boolean).join(' · ')}</p>}
          <p className="text-xs mt-2 text-[color:var(--ink-soft)]"><LocalText id="ui.0ab6862290e7"/></p>
          <details className="mt-3"><summary className="cursor-pointer text-sm text-[color:var(--forest)] py-2"><LocalText id="ui.342ba6dcbe71"/>{collection !== "ALL" ? ` · ${COLLECTION_MAP[collection]?.label || collection}` : ""}</summary><div className="flex flex-wrap gap-2">
            {COLLECTION_ORDER.map(cid => { const meta = cid === "ALL" ? {label:"Best for my land"} : COLLECTION_MAP[cid]; if(!meta)return null; return <button key={cid} onClick={()=>setCollection(cid)} className={`text-[11px] px-3 py-1.5 rounded-full border ${collection===cid?"bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]":"eden-btn-ghost"}`}>{meta.label}</button>; })}
          </div></details>
          <p className="text-[11px] text-[color:var(--ink-soft)] mt-3">{mode === "simple" ? "Showing a short, useful set first. Open the full library when you want deeper species choice." : `Exploring ${palette.totalPlants} catalog candidates after current climate/collection filters.`}</p>
        </section>

        {palette.unknownNotes.length > 0 && <section className="mt-5 rounded-2xl p-4 border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10" data-testid="palette-unknowns"><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.70014e76b7e1"/></div><ul className="mt-2 grid md:grid-cols-2 gap-2 text-sm text-[color:var(--ink-soft)] list-disc list-inside">{palette.unknownNotes.slice(0,4).map((n,i)=><li key={i}>{n}</li>)}</ul><Link to={`/project/${id}/intake`} className="inline-block mt-3 text-xs underline text-[color:var(--forest)]"><LocalText id="ui.0b0e897c954d"/></Link></section>}

        <div className="mt-8 space-y-9">
          {!groups.length && <div className="parchment-card rounded-2xl p-5" role="status"><LocalText id="ui.e2b481ccbb85"/></div>}
          {groups.map(group => {
            const items = explore || filtering || collection !== "ALL" ? group.items : group.items.slice(0,4);
            return <section key={group.id} data-testid={`palette-group-${group.id}`}>
              <div className="divider-leaf mb-4"><span className="serif text-xl">{group.label}</span><span className="ml-auto text-[11px] text-[color:var(--ink-soft)]">{group.items.length} <LocalText id="ui.100eedb02ab8"/></span></div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map(({plant,fit,reasons,cautions}) => {
                  const fitMeta=FIT_META[fit],selected=(state.plantPaletteSelections||[]).includes(plant.id),openCompanions=companionsId===plant.id;
                  return <article key={plant.id} className="botanical-card rounded-3xl overflow-hidden" data-testid={`palette-card-${plant.id}`}>
                    <BotanicalPlantThumb plant={plant} className="h-28" />
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3"><div><h2 className="serif text-2xl text-[color:var(--forest-dark)] leading-none">{plant.common}</h2><div className="italic text-xs text-[color:var(--ink-soft)] mt-1">{plant.latin}</div></div><span className="text-[10px] px-2 py-1 rounded-full border whitespace-nowrap" style={{color:fitMeta.tone,borderColor:`${fitMeta.tone}66`,background:`${fitMeta.tone}12`}}>{fitMeta.label}</span></div>
                      <div className="mt-2 flex flex-wrap gap-1.5"><span className="chip text-[10px]">{tempLabel(plant)}</span>{climateLabel(plant)&&<span className="chip text-[10px]">{climateLabel(plant)}</span>}{(plant.collections||[]).includes("BENJI_PICK")&&<span className="chip text-[10px]"><LocalText id="ui.0487f9dbf421"/></span>}</div>
                      <ul className="mt-3 space-y-1 text-xs text-[color:var(--ink-soft)]">{reasons.slice(0, explore?3:2).map((r,i)=><li key={i}>✓ {r}</li>)}</ul>
                      {cautions.length>0&&<p className="text-xs mt-2" style={{color:"#7a5514"}}><LocalText id="ui.695ef898e510"/> {cautions[0]}</p>}
                      {explore&&<div className="mt-2 flex flex-wrap gap-1.5">{(plant.functions||[]).slice(0,5).map(fn=><span key={fn} className="chip text-[10px]">{fn.replaceAll("_"," ")}</span>)}<EvidenceBadge value={plant.evidence} compact /></div>}
                      <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" disabled={busy} onClick={()=>addPlant(plant)} className="eden-btn-primary rounded-full" data-testid={`palette-add-${plant.id}`}>{selected?"Add another":"Add to design"}</Button><Button size="sm" variant="outline" onClick={()=>setInspectId(plant.id)} className="eden-btn-ghost rounded-full"><LocalText id="ui.59842d981c57"/></Button>{explore&&<Button size="sm" variant="outline" onClick={()=>setCompanionsId(openCompanions?null:plant.id)} className="eden-btn-ghost rounded-full">{openCompanions?"Hide guild":"Companions + guild"}</Button>}</div>
                      {openCompanions&&<div className="mt-4 border-t border-[color:var(--stone-dark)] pt-3"><div className="flex items-center justify-between gap-2"><div className="serif text-lg text-[color:var(--forest-dark)]"><LocalText id="ui.003e4fc675f1"/> {plant.common}</div><Button size="sm" disabled={busy} onClick={()=>addGuild(plant)} className="eden-btn-primary rounded-full"><LocalText id="ui.b048e788874c"/></Button></div><p className="text-[11px] text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.6296c0456f8a"/></p><CompanionRoles plant={plant} onInspect={setInspectId}/></div>}
                    </div>
                  </article>;
                })}
              </div>
              {!explore && collection==="ALL" && !q && group.items.length>4 && <button onClick={()=>setMode("explore")} className="mt-3 text-xs underline text-[color:var(--forest)]"><LocalText id="ui.a47b25b96500"/> {group.label.toLowerCase()} →</button>}
            </section>;
          })}
        </div>

        <section className="mt-10 parchment-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><div className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.fcd856c3bb6c"/></div><p className="text-sm text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.8ad8a1fd7e40"/></p></div><div className="flex flex-wrap gap-2"><Link to={`/project/${id}/templates`} className="eden-btn-primary rounded-full px-4 py-2 text-sm"><LocalText id="ui.c6243d2ce751"/></Link><Link to={`/project/${id}/experts`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.e59808ae2796"/></Link></div></section>
      </main>
      <PlantInspector plant={inspectPlant} open={!!inspectPlant} onOpenChange={o=>!o&&setInspectId(null)} inShortlist={(state.shortlist||[]).includes(inspectId)} onSelectAlternative={p=>setInspectId(p.id)} />
    </div>
  );
}
