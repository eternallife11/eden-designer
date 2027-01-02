import { LocalText } from "@/i18n/LocalText";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { ABUNDANCE_SYSTEMS, instantiateAbundanceSystem } from "@/data/abundanceSystems";
import { SystemPreview } from "@/components/SystemPreview";
import { LearningShelf } from "@/components/LearningShelf";
import { toast } from "sonner";

const SIMPLE_IDS = ["five_row_food_forest","abundant_edge","soil_health_layer","raised_bed_abundance","cool_season_raised_bed"];

function knownSummary(state={}) {
  const intake=state.intake||{}; const quick=state.quick||{};
  return {
    location:intake.locate?.region||quick.location||"not confirmed",
    soil:intake.soil?.texture||"not described",
    drainage:intake.soil?.drainage||"not described",
    winter:intake.climate?.min_winter_temp_c,
    climate:intake.climate?.climate_profile||"not described",
    goals:[...(quick.goals||[]),intake.goals?.ranked_text].filter(Boolean).join(" · ")||"not described",
  };
}

function PathCard({system,onAdd,busy,fireReady}) {
  const [open,setOpen]=useState(false);
  return <article className="botanical-card rounded-3xl overflow-hidden">
    <SystemPreview system={system} className="h-44 border-b border-[color:var(--stone-dark)]" />
    <div className="p-5">
      <span className="chip text-[10px]">{system.stage} <LocalText id="ui.1453ceb509a7"/></span>
      <h2 className="serif text-2xl sm:text-3xl text-[color:var(--forest-dark)] mt-2">{system.simpleTitle||system.title}</h2>
      <p className="text-sm text-[color:var(--ink-soft)] mt-2">{system.description}</p>
      <p className="text-xs mt-3"><strong><LocalText id="ui.0015d5e284a4"/></strong> {system.bestFor}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button disabled={busy||!fireReady} onClick={()=>onAdd(system)} className="eden-btn-primary rounded-full"><LocalText id="ui.1c67289ffbbd"/></Button>
        <Button variant="outline" onClick={()=>setOpen(v=>!v)} className="eden-btn-ghost rounded-full">{open?"Hide detail":"How it works"}</Button>
      </div>
      {!fireReady&&<p className="text-[11px] mt-2" style={{color:"#7a5514"}}><LocalText id="ui.d8770b6a360d"/></p>}
      {open&&<div className="mt-4 border-t border-[color:var(--stone-dark)] pt-4 space-y-3">
        <p className="text-xs italic text-[color:var(--forest)]">{system.truthLabel}</p>
        <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.9482c5d5bfbe"/></div><p className="text-xs mt-1">{system.strata}</p></div>
        <ol className="space-y-2">{(system.howToBuild||[]).map(s=><li key={s.step} className="flex gap-3 text-sm"><span className="serif text-lg text-[color:var(--terracotta)]">{s.step}</span><span>{s.text}</span></li>)}</ol>
        <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.1872868db63b"/></div><ul className="mt-1 text-xs text-[color:var(--ink-soft)] list-disc list-inside">{(system.checks||[]).map((c,i)=><li key={i}>{c}</li>)}</ul></div>
      </div>}
    </div>
  </article>;
}

export default function DesignPathways(){
  const {id}=useParams(); const [project,setProject]=useState(null); const [state,setState]=useState(null); const [busy,setBusy]=useState(false); const [mode,setMode]=useState("simple");
  useEffect(()=>{(async()=>{try{const p=await getProject(id);setProject(p);setState(p.state||{});cacheProject(p);}catch{const c=readCache(id);if(c){setProject(c);setState(c.state||{});}else toast.error("Could not load project");}})();},[id]);
  const summary=useMemo(()=>knownSummary(state||{}),[state]);
  const simple=ABUNDANCE_SYSTEMS.filter(s=>SIMPLE_IDS.includes(s.id));
  const fireReady=!!state?.fireSafetyAck?.acknowledged;
  const foundationsStarted=!!state?.foundations?.accessMode||!!state?.foundations?.soilPrep||(state?.foundations?.biomassMixes||[]).length>0;

  async function addSystem(system){
    if(!state||!fireReady)return;
    const current=state.canvas?.features||[]; const n=current.filter(f=>f.system).length; const x=395+((n*61)%100)-50,y=245+((n*43)%80)-40;
    const additions=instantiateAbundanceSystem(system.id,x,y); const next={...state,canvas:{...(state.canvas||{}),features:[...current,...additions]},templateHistory:[...(state.templateHistory||[]),{systemId:system.id,addedAt:new Date().toISOString(),truthLabel:system.truthLabel}].slice(-40)};
    setBusy(true);setState(next);
    try{const updated=await updateProject(id,{state:next});setProject(updated);cacheProject(updated);toast.success(`${system.title} added. Every plant and zone remains editable.`);}
    catch{toast.error("Could not save this pattern right now.");}finally{setBusy(false);}
  }

  if(!project||!state)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm"><LocalText id="ui.33ce417454bf"/></div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-6xl mx-auto px-4 sm:px-5 py-8">
    <section className="max-w-4xl">
      <span className="chip"><LocalText id="ui.5b7b33652096"/></span>
      <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3"><LocalText id="ui.f2d5e2587582"/></h1>
      <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl"><LocalText id="ui.1bf655be945b"/></p>
      <div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>setMode("simple")} className={`px-4 py-2 rounded-full text-xs border ${mode==="simple"?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}><LocalText id="ui.6ddd5fe8955f"/></button><button onClick={()=>setMode("deep")} className={`px-4 py-2 rounded-full text-xs border ${mode==="deep"?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}><LocalText id="ui.1dd86f1db97c"/></button></div>
    </section>

    <section className="mt-6 parchment-card rounded-2xl p-4">
      <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]"><LocalText id="ui.88fc1a97050f"/></div>
      <div className="mt-2 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs"><div><strong><LocalText id="ui.c32a0147f2e4"/></strong><br/>{summary.location}</div><div><strong><LocalText id="ui.981c95e1014a"/></strong><br/>{summary.soil}</div><div><strong><LocalText id="ui.74a64b194372"/></strong><br/>{summary.drainage}</div><div><strong><LocalText id="ui.24615d93d230"/></strong><br/>{summary.winter===""||summary.winter===undefined?summary.climate:`${summary.winter}°C`}</div><div><strong><LocalText id="ui.48d8c627be3c"/></strong><br/>{summary.goals}</div></div>
      <div className="mt-3 flex flex-wrap gap-3"><Link to={`/project/${id}/intake`} className="text-xs underline text-[color:var(--forest)]"><LocalText id="ui.594d27b72211"/></Link><Link to={`/project/${id}/foundations`} className="text-xs underline text-[color:var(--forest)]"><LocalText id="ui.ef59d3ecc412"/></Link><Link to={`/project/${id}/palette`} className="text-xs underline text-[color:var(--forest)]"><LocalText id="ui.470a31574c90"/></Link></div>
    </section>

    <section className="mt-5 botanical-card rounded-3xl p-5 grid md:grid-cols-[1fr_auto] gap-4 items-center">
      <div><span className="chip"><LocalText id="ui.fb0865c5f56e"/></span><h2 className="serif text-2xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.244db28a4f78"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.2dd1c3fa3875"/></p>{foundationsStarted&&<p className="text-xs text-[color:var(--forest)] mt-2"><LocalText id="ui.9c06ee420268"/></p>}</div>
      <Link to={`/project/${id}/foundations`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">{foundationsStarted?"Review foundations →":"Plan foundations first →"}</Link>
    </section>

    {!fireReady&&<section className="mt-5 rounded-2xl p-4 border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10"><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.410381824030"/></div><p className="text-sm text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.88776e64ebeb"/></p><Link to={`/project/${id}/workspace`} className="inline-block mt-2 text-xs underline text-[color:var(--forest)]"><LocalText id="ui.9dfb1c8034e6"/></Link></section>}

    {mode==="simple" ? <>
      <section className="mt-8 grid md:grid-cols-2 xl:grid-cols-3 gap-4">{simple.map(s=><PathCard key={s.id} system={s} onAdd={addSystem} busy={busy} fireReady={fireReady}/>)}</section>
      <section className="mt-8 parchment-card rounded-3xl p-5 grid md:grid-cols-[1fr_auto] gap-4 items-center"><div><span className="chip"><LocalText id="ui.94b417336fa7"/></span><h2 className="serif text-2xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.17d741aedb81"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.f0424563f238"/></p></div><Button disabled={!fireReady||busy} onClick={()=>addSystem(ABUNDANCE_SYSTEMS.find(s=>s.id==="abundant_edge"))} className="eden-btn-primary rounded-full"><LocalText id="ui.686d2adb37e8"/></Button></section>
    </> : <section className="mt-8 grid lg:grid-cols-2 gap-5">
      <article className="botanical-card rounded-3xl p-6"><span className="chip"><LocalText id="ui.81e1a6f1359b"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.f5eccd197fd5"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.c299aab52ba1"/></p><Link to={`/project/${id}/syntropic-designer`} className="inline-flex mt-4 eden-btn-primary rounded-full px-4 py-2 text-sm"><LocalText id="ui.2cd8c3026c6d"/></Link><Link to={`/project/${id}/templates`} className="inline-flex mt-4 ml-2 eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.6d9e4bc8d6ab"/></Link></article>
      <article className="botanical-card rounded-3xl p-6"><span className="chip"><LocalText id="ui.81a1d6d9ac0e"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.59e00ba56039"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.772d73918638"/></p><Link to={`/project/${id}/palette`} className="inline-flex mt-4 eden-btn-primary rounded-full px-4 py-2 text-sm"><LocalText id="ui.e65cc8b39f6f"/></Link></article>
      <article className="botanical-card rounded-3xl p-6"><span className="chip"><LocalText id="ui.0b52c2236721"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.36c2df215282"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.9d9832029c48"/></p><Link to={`/project/${id}/templates`} className="inline-flex mt-4 eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.328de7fd51bc"/></Link></article>
      <article className="botanical-card rounded-3xl p-6"><span className="chip"><LocalText id="ui.4944dcead758"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.a01e3193158c"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.fb3be26093ce"/></p><Link to={`/project/${id}/workspace`} className="inline-flex mt-4 eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.5c386622cfa1"/></Link></article>
    </section>}

    <LearningShelf topics={["food_forest","syntropy","agroforestry","mediterranean","teachers","books"]} limit={6}
      title="Go deeper when you want to"
      intro="The simple layer stays simple. When you want more, open the exact teachers, projects, books and syntropic examples that illuminate the system you are designing." />
  </main></div>;
}
