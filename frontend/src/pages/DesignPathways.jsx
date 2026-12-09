import { FrameworkGuide } from "@/components/FrameworkGuide";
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
      <span className="chip text-[10px]">{system.stage} · editable starting pattern</span>
      <h2 className="serif text-2xl sm:text-3xl text-[color:var(--forest-dark)] mt-2">{system.simpleTitle||system.title}</h2>
      <p className="text-sm text-[color:var(--ink-soft)] mt-2">{system.description}</p>
      <p className="text-xs mt-3"><strong>Best for:</strong> {system.bestFor}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button disabled={busy||!fireReady} onClick={()=>onAdd(system)} className="eden-btn-primary rounded-full">Add to my design</Button>
        <Button variant="outline" onClick={()=>setOpen(v=>!v)} className="eden-btn-ghost rounded-full">{open?"Hide detail":"How it works"}</Button>
      </div>
      {!fireReady&&<p className="text-[11px] mt-2" style={{color:"#7a5514"}}>One fire-aware planting check is required before Eden drops a dense planting pattern onto the canvas.</p>}
      {open&&<div className="mt-4 border-t border-[color:var(--stone-dark)] pt-4 space-y-3">
        <p className="text-xs italic text-[color:var(--forest)]">{system.truthLabel}</p>
        <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Structure</div><p className="text-xs mt-1">{system.strata}</p></div>
        <ol className="space-y-2">{(system.howToBuild||[]).map(s=><li key={s.step} className="flex gap-3 text-sm"><span className="serif text-lg text-[color:var(--terracotta)]">{s.step}</span><span>{s.text}</span></li>)}</ol>
        <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Check before scaling</div><ul className="mt-1 text-xs text-[color:var(--ink-soft)] list-disc list-inside">{(system.checks||[]).map((c,i)=><li key={i}>{c}</li>)}</ul></div>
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

  if(!project||!state)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-6xl mx-auto px-4 sm:px-5 py-8">
    <section className="max-w-4xl">
      <span className="chip">Design pathways</span>
      <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3">What are you creating?</h1>
      <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Choose one clear starting pattern. Eden gives you a useful structure, not a rigid recipe. Everything can move, change species and evolve after you read the land.</p>
      <div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>setMode("simple")} className={`px-4 py-2 rounded-full text-xs border ${mode==="simple"?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}>Simple design</button><button onClick={()=>setMode("deep")} className={`px-4 py-2 rounded-full text-xs border ${mode==="deep"?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}>Detailed + syntropic</button></div>
    </section>

    <section className="mt-6 parchment-card rounded-2xl p-4">
      <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">What Eden currently knows</div>
      <div className="mt-2 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs"><div><strong>Place</strong><br/>{summary.location}</div><div><strong>Soil</strong><br/>{summary.soil}</div><div><strong>Drainage</strong><br/>{summary.drainage}</div><div><strong>Winter</strong><br/>{summary.winter===""||summary.winter===undefined?summary.climate:`${summary.winter}°C`}</div><div><strong>Goals</strong><br/>{summary.goals}</div></div>
      <div className="mt-3 flex flex-wrap gap-3"><Link to={`/project/${id}/intake`} className="text-xs underline text-[color:var(--forest)]">Improve land context</Link><Link to={`/project/${id}/foundations`} className="text-xs underline text-[color:var(--forest)]">Plan foundations</Link><Link to={`/project/${id}/palette`} className="text-xs underline text-[color:var(--forest)]">Create my plant palette</Link></div>
    </section>

    <section className="mt-5 botanical-card rounded-3xl p-5 grid md:grid-cols-[1fr_auto] gap-4 items-center">
      <div><span className="chip">Before permanent planting</span><h2 className="serif text-2xl text-[color:var(--forest-dark)] mt-2">Water · access · soil · biomass</h2><p className="text-sm text-[color:var(--ink-soft)] mt-1">Food forests become easier to live with when water movement, wheelbarrow/machine access, resource drops, soil preparation and a biomass engine are planned first. Eden never auto-prescribes deep ripping or earthworks from a map.</p>{foundationsStarted&&<p className="text-xs text-[color:var(--forest)] mt-2">✓ Your foundations plan has started and stays attached to this project.</p>}</div>
      <Link to={`/project/${id}/foundations`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">{foundationsStarted?"Review foundations →":"Plan foundations first →"}</Link>
    </section>

    {!fireReady&&<section className="mt-5 rounded-2xl p-4 border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10"><div className="serif text-xl text-[color:var(--forest-dark)]">One check before dense planting</div><p className="text-sm text-[color:var(--ink-soft)] mt-1">Eden keeps planting density behind the existing fire-aware check. It does not claim a generic food forest is automatically fire-safe.</p><Link to={`/project/${id}/workspace`} className="inline-block mt-2 text-xs underline text-[color:var(--forest)]">Open the canvas safety check →</Link></section>}

    {mode==="simple" ? <>
      <section className="mt-8 grid md:grid-cols-2 xl:grid-cols-3 gap-4">{simple.map(s=><PathCard key={s.id} system={s} onAdd={addSystem} busy={busy} fireReady={fireReady}/>)}</section>
      <section className="mt-8 parchment-card rounded-3xl p-5 grid md:grid-cols-[1fr_auto] gap-4 items-center"><div><span className="chip">Recommended pattern</span><h2 className="serif text-2xl text-[color:var(--forest-dark)] mt-2">The Abundant Edge is a great first move when you genuinely have an edge</h2><p className="text-sm text-[color:var(--ink-soft)] mt-1">It concentrates food, herbs, flowers, support plants and care into a strip you can actually observe. Eden recommends it where boundaries, paths or garden edges exist, not as an automatic feature everywhere.</p></div><Button disabled={!fireReady||busy} onClick={()=>addSystem(ABUNDANCE_SYSTEMS.find(s=>s.id==="abundant_edge"))} className="eden-btn-primary rounded-full">Add Abundant Edge</Button></section>
    </> : <section className="mt-8 grid lg:grid-cols-2 gap-5">
      <article className="botanical-card rounded-3xl p-6"><span className="chip">Syntropic Food Forest Designer</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Measure → strata → spacing → quantities</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Go outside, measure the actual row or block, enter its bearing and contour context, then let Eden calculate editable species quantities from the 10 m, 30 m or 50 m learning patterns. Support plants, planting windows, succession and light-management cautions stay visible.</p><Link to={`/project/${id}/syntropic-designer`} className="inline-flex mt-4 eden-btn-primary rounded-full px-4 py-2 text-sm">Measure + size my rows →</Link><Link to={`/project/${id}/templates`} className="inline-flex mt-4 ml-2 eden-btn-ghost rounded-full px-4 py-2 text-sm">Browse templates</Link></article>
      <article className="botanical-card rounded-3xl p-6"><span className="chip">Species architecture</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Strata × succession × function</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Explore the full Mediterranean Abundance library, cold/warm filters, support species, staples and guild roles. This is where the “permaculture nerd layer” opens without making beginners swim through it first.</p><Link to={`/project/${id}/palette`} className="inline-flex mt-4 eden-btn-primary rounded-full px-4 py-2 text-sm">Explore full plant library →</Link></article>
      <article className="botanical-card rounded-3xl p-6"><span className="chip">Orchard regeneration</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Regenerate what is already alive</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Existing olives and orchard trees become anchors. Cover, roots, biomass and additional strata are added only where light, access, water and management allow.</p><Link to={`/project/${id}/templates`} className="inline-flex mt-4 eden-btn-ghost rounded-full px-4 py-2 text-sm">Open orchard patterns →</Link></article>
      <article className="botanical-card rounded-3xl p-6"><span className="chip">Living design loop</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Pattern → palette → canvas → regenerate</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Use a pattern as scaffolding, replace species with site-fit plants, move everything on the canvas, then run Regenerate My Design and succession views.</p><Link to={`/project/${id}/workspace`} className="inline-flex mt-4 eden-btn-ghost rounded-full px-4 py-2 text-sm">Open living canvas →</Link></article>
    </section>}

    <FrameworkGuide projectId={id} />
    <LearningShelf topics={["food_forest","syntropy","agroforestry","mediterranean","teachers","books"]} limit={6}
      title="Go deeper when you want to"
      intro="The simple layer stays simple. When you want more, open the exact teachers, projects, books and syntropic examples that illuminate the system you are designing." />
  </main></div>;
}
