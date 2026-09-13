import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { getProject, cacheProject, readCache } from "@/lib/api";
import { PLANT_MAP } from "@/data/plants";
import { ABUNDANCE_GROUPS } from "@/data/abundancePlants";
import { toast } from "sonner";

const GROUP_MAP=Object.fromEntries(ABUNDANCE_GROUPS.map(g=>[g.id,g]));
function temp(p){const n=Number(p?.minTempC);return Number.isFinite(n)?`${n>0?'+':''}${n}°C approx. winter filter`:'temperature not catalogued';}

export default function PlantingList(){
  const {id}=useParams(); const [project,setProject]=useState(null);
  useEffect(()=>{(async()=>{try{const p=await getProject(id);setProject(p);cacheProject(p);}catch{const c=readCache(id);if(c)setProject(c);else toast.error('Could not load project');}})();},[id]);
  const rows=useMemo(()=>{
    const counts=new Map();
    for(const f of project?.state?.canvas?.features||[]){if(f.type!=="plant"&&!f.plantId)continue;if(!f.plantId)continue;counts.set(f.plantId,(counts.get(f.plantId)||0)+1);}
    return [...counts.entries()].map(([plantId,count])=>({plant:PLANT_MAP[plantId],count})).filter(x=>x.plant).sort((a,b)=>(a.plant.category||'').localeCompare(b.plant.category||'')||a.plant.common.localeCompare(b.plant.common));
  },[project]);
  const total=rows.reduce((n,r)=>n+r.count,0);
  if(!project)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-5xl mx-auto px-4 sm:px-5 py-8 print:py-0">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><span className="chip">From design to planting</span><h1 className="serif text-4xl text-[color:var(--forest-dark)] mt-2">Planting + propagation list</h1><p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-2xl">This counts the plant objects currently placed in your design. It is a planning list, not a final nursery order until scale, mature spacing and field layout are confirmed.</p></div><Button onClick={()=>window.print()} variant="outline" className="eden-btn-ghost rounded-full">Print / PDF</Button></div>
    <section className="mt-6 parchment-card rounded-2xl p-4"><div className="grid sm:grid-cols-3 gap-3 text-sm"><div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Plant objects</div><div className="serif text-3xl text-[color:var(--forest-dark)]">{total}</div></div><div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Distinct plants</div><div className="serif text-3xl text-[color:var(--forest-dark)]">{rows.length}</div></div><div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Next truth check</div><div className="text-xs mt-1">Confirm scale, mature size, cultivar/rootstock, source and planting season.</div></div></div></section>
    {rows.length===0?<section className="mt-8 botanical-card rounded-3xl p-6"><h2 className="serif text-2xl text-[color:var(--forest-dark)]">Nothing placed yet</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Start with a regenerative system or choose plants from the Mediterranean Abundance Palette.</p><div className="mt-4 flex gap-2"><Link to={`/project/${id}/pathways`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Start a system</Link><Link to={`/project/${id}/palette`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Choose plants</Link></div></section>:
      <section className="mt-8 overflow-x-auto parchment-card rounded-3xl p-3 sm:p-5"><table className="w-full min-w-[760px] text-sm border-collapse"><thead><tr className="text-left text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><th className="p-2 border-b">Qty</th><th className="p-2 border-b">Plant</th><th className="p-2 border-b">Role</th><th className="p-2 border-b">Water</th><th className="p-2 border-b">Climate note</th><th className="p-2 border-b">Propagation / purchase check</th></tr></thead><tbody>{rows.map(({plant,count})=><tr key={plant.id} className="align-top"><td className="p-2 border-b border-[color:var(--stone)] serif text-xl">{count}</td><td className="p-2 border-b border-[color:var(--stone)]"><strong>{plant.common}</strong><div className="italic text-xs text-[color:var(--ink-soft)]">{plant.latin}</div></td><td className="p-2 border-b border-[color:var(--stone)]">{GROUP_MAP[plant.category]?.short||plant.category}<div className="text-[11px] text-[color:var(--ink-soft)] mt-1">{(plant.functions||[]).slice(0,3).map(x=>x.replaceAll('_',' ')).join(' · ')}</div></td><td className="p-2 border-b border-[color:var(--stone)]">{plant.water||'check'}</td><td className="p-2 border-b border-[color:var(--stone)] text-xs">{temp(plant)}</td><td className="p-2 border-b border-[color:var(--stone)] text-xs">☐ source locally / propagate<br/>☐ verify cultivar + final spacing</td></tr>)}</tbody></table></section>}
    <section className="mt-6 rounded-2xl border border-[color:var(--honey)]/50 bg-[color:var(--honey)]/10 p-4"><strong className="serif text-lg text-[color:var(--forest-dark)]">Quantities become trustworthy after scale does.</strong><p className="text-xs text-[color:var(--ink-soft)] mt-1">Until the image underlay is calibrated and mature spacing is checked, Eden counts what you placed rather than pretending it knows exact purchasing quantities.</p></section>
  </main></div>;
}
