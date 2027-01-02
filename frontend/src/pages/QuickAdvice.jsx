import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { buildQuickAdvice } from "@/rules/quickAdvice";
import { plantTemperatureSummary } from "@/data/plantCatalog";
import { toast } from "sonner";

function PlantCard({ item }){
  const p=item.plant;
  return <article className="botanical-card rounded-2xl p-4">
    <div className="flex items-start justify-between gap-3"><div><div className="serif text-xl text-[color:var(--forest-dark)]">{p.common}</div><div className="text-[10px] italic text-[color:var(--ink-soft)]">{p.latin}</div></div><span className="chip">{p.stratum||p.category||"plant"}</span></div>
    <p className="text-xs text-[color:var(--ink-soft)] mt-2">{p.whyFit||p.notes||"A candidate to verify against the exact site and management plan."}</p>
    <div className="mt-3 flex flex-wrap gap-2 text-[10px]"><span className="chip">{plantTemperatureSummary(p)}</span>{p.water&&<span className="chip">Water: {p.water}</span>}{p.sun&&<span className="chip">{p.sun}</span>}</div>
  </article>;
}

function markedExistingTrees(state){
  return (state?.canvas?.features||[]).filter(f=>f?.type==="observation"&&f?.obsType==="existing_tree"&&f?.status==="seen").length;
}

export default function QuickAdvice(){
  const { id }=useParams();
  const [project,setProject]=useState(null);
  const [state,setState]=useState(null);
  const [trees,setTrees]=useState("");
  const [area,setArea]=useState("");
  const [month,setMonth]=useState(new Date().getMonth()+1);
  const [busy,setBusy]=useState(false);

  useEffect(()=>{(async()=>{try{const p=await getProject(id);hydrate(p);}catch{const c=readCache(id);if(c)hydrate(c);else toast.error("Could not load project");}})();},[id]);
  function hydrate(p){const s=p.state||{};const q=s.quickAdviceInputs||{};const marked=markedExistingTrees(s);setProject(p);setState(s);setTrees(q.existingTrees??(marked||""));setArea(q.areaM2??"");setMonth(q.month||new Date().getMonth()+1);cacheProject(p);}
  const markedTrees=useMemo(()=>markedExistingTrees(state),[state]);
  const designedPlants=useMemo(()=>(state?.canvas?.features||[]).filter(f=>f?.type==="plant").length,[state]);
  const advice=useMemo(()=>state?buildQuickAdvice(state,{existingTrees:trees,areaM2:area,month}):null,[state,trees,area,month]);
  const underlay=state?.visualPlan?.underlay||state?.canvas?.underlay;
  async function save(){if(!project||!state)return;const next={...state,quickAdviceInputs:{existingTrees:trees===""?null:Number(trees),areaM2:area===""?null:Number(area),month}};setBusy(true);try{const p=await updateProject(id,{state:next});setProject(p);setState(next);cacheProject(p);toast.success("Quick-start context saved");}catch{toast.error("Could not save right now");}finally{setBusy(false);}}

  if(!project||!state||!advice)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-6xl mx-auto px-4 sm:px-5 py-8">
    <section className="grid lg:grid-cols-[1fr_360px] gap-5 items-start">
      <div><span className="chip">Quick Start · what can I do now?</span><h1 className="serif text-5xl text-[color:var(--forest-dark)] mt-2">A small regenerative next move, without needing to understand the whole app.</h1><p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Tell Eden roughly how many established trees are already in the area and, if you know it, the planting area. Eden uses the climate, soil and goals you have already recorded to suggest a calm next planting window and soil-care priorities.</p>{(markedTrees>0||designedPlants>0)&&<div className="mt-3 flex flex-wrap gap-2"><span className="chip">{markedTrees} existing tree{markedTrees===1?"":"s"} marked Seen on site</span><span className="chip">{designedPlants} plant object{designedPlants===1?"":"s"} already in Living Canvas</span></div>}</div>
      <aside className="parchment-card rounded-3xl p-5"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">Photo / map context</div>{underlay?.dataUrl?<><img src={underlay.dataUrl} alt="Project visual reference" className="mt-3 w-full h-40 object-cover rounded-2xl border border-[color:var(--stone-dark)]"/><p className="text-xs text-[color:var(--ink-soft)] mt-2">{advice.photoNote}</p></>:<p className="text-xs text-[color:var(--ink-soft)] mt-2">{advice.photoNote}</p>}<Link to={`/project/${id}/visual-plan`} className="eden-btn-ghost rounded-full px-4 py-2 text-xs inline-flex mt-3">Add / sketch a photo →</Link></aside>
    </section>

    <section className="mt-7 parchment-card rounded-3xl p-5"><div className="grid sm:grid-cols-3 gap-4"><label className="text-xs">Existing established trees<Input type="number" min="0" value={trees} onChange={e=>setTrees(e.target.value)} placeholder="e.g. 6" className="mt-1 bg-white/70"/>{markedTrees>0&&<button type="button" onClick={()=>setTrees(markedTrees)} className="mt-1 underline text-[10px] text-[color:var(--forest)]">Use {markedTrees} field-marked tree{markedTrees===1?"":"s"}</button>}</label><label className="text-xs">Area you want to work on (m²)<Input type="number" min="0" value={area} onChange={e=>setArea(e.target.value)} placeholder="optional" className="mt-1 bg-white/70"/></label><label className="text-xs">Planning month<select value={month} onChange={e=>setMonth(Number(e.target.value))} className="mt-1 w-full border border-[color:var(--stone-dark)] bg-white/70 rounded-lg px-3 py-2 text-sm">{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label></div><div className="mt-4 flex flex-wrap items-center gap-3"><Button onClick={save} disabled={busy} className="eden-btn-primary rounded-full px-5">{busy?"Saving…":"Save quick-start context"}</Button><span className="chip">{advice.season} · {advice.climateBand}</span></div></section>

    <section className="mt-8"><span className="chip">Simple recommendation</span><h2 className="serif text-4xl text-[color:var(--forest-dark)] mt-2">{advice.headline}</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">For Mediterranean sites, “plant now” means the seasonal window is plausible. Soil moisture, frost/heat, irrigation capacity and the actual field condition still decide the day.</p><div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-4">{advice.now.slice(0,9).map(x=><PlantCard key={x.plant.id} item={x}/>)}</div>{!advice.now.length&&<div className="mt-4 botanical-card rounded-2xl p-5 text-sm">No strong “plant now” shortlist yet. Add a realistic winter minimum and site goals, or use the next-window list below.</div>}</section>

    <section className="mt-9 grid lg:grid-cols-[1.05fr_.95fr] gap-5 items-start"><article className="parchment-card rounded-3xl p-5"><span className="chip">Prepare next</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Plants to prepare, propagate or source</h2><div className="mt-4 space-y-3">{advice.next.map(x=><div key={x.plant.id} className="rounded-2xl border border-[color:var(--stone-dark)] bg-white/35 p-3"><div className="font-semibold">{x.plant.common}</div><div className="text-xs text-[color:var(--ink-soft)]">{x.window.replaceAll("-"," ")} · {plantTemperatureSummary(x.plant)}</div></div>)}</div></article><article className="botanical-card rounded-3xl p-5"><span className="chip">Soil + amendments</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Feed the system, not an amendment shopping list</h2><div className="mt-4 space-y-3">{advice.soilCare.map(x=><div key={x.id} className="rounded-2xl bg-white/45 border border-[color:var(--stone-dark)] p-3"><div className="flex justify-between gap-3"><strong className="text-sm">{x.title}</strong><span className="text-[10px] text-[color:var(--moss)]">{x.status}</span></div><p className="text-xs text-[color:var(--ink-soft)] mt-1">{x.text}</p></div>)}</div></article></section>

    <section className="mt-8 botanical-card rounded-3xl p-5"><span className="chip">Put it on the land</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">From advice to a measured picture</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Upload or photograph the place, sketch the planting, then calibrate the image from one known distance. A simple 5 m tape measurement is perfect: mark the same two points on the image and enter 5 m. For geographic boundaries and real coordinates, use Map Mode.</p><div className="mt-4 flex flex-wrap gap-2"><Link to={`/project/${id}/visual-plan`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Photo / Canvas →</Link><Link to={`/project/${id}/scenarios`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Mark 5 m + compare A/B/C →</Link><Link to={`/project/${id}/map`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">MapLibre Map Mode →</Link><Link to={`/project/${id}/palette`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Explore full Plant Palette →</Link></div></section>

    <section className="mt-7 parchment-card rounded-3xl p-5"><div className="text-[10px] uppercase tracking-widest text-[color:var(--terracotta)]">Truth boundary</div><ul className="mt-3 list-disc list-inside space-y-2 text-xs text-[color:var(--ink-soft)]">{advice.truth.map(x=><li key={x}>{x}</li>)}</ul></section>
  </main></div>;
}
