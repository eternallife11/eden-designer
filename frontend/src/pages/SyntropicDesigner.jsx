import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { SYSTEMS } from "@/data/systems";
import { PLANT_MAP } from "@/data/plants";
import { spacingTruth } from "@/data/plantSpacing";
import { calculateSyntropicDesign, seasonalGroups, SYNTHROPIC_DESIGN_SOURCES } from "@/rules/syntropicDesign";
import { toast } from "sonner";

const SYNTHROPIC_TEMPLATES=SYSTEMS.filter(s=>s.family==="syntropic");
const MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DEFAULT_INPUT={lengthM:"",widthM:"",rowSpacingM:4,biomassStripWidthM:0.8,bearingDeg:0,onContour:false,layoutMode:"integrated",templateId:"syntropic_10",includeSupport:true,hemisphere:"north",spacingOverrides:{}};

function n(v){return v===""?"":Number(v);}
function inputClass(){return "mt-1 bg-white/65";}

function Quantity({item}){
  if(item.quantityMode==="area")return <><strong>~{item.areaM2} m²</strong><div className="text-[10px] text-[color:var(--ink-soft)]">row length × effective rows × strip width; area, not seed count</div></>;
  return <><strong>{item.total}</strong><div className="text-[10px] text-[color:var(--ink-soft)]">ceil(row length ÷ spacing) = {item.perRow}/row × {item.effectiveRows} row{item.effectiveRows===1?"":"s"}</div></>;
}

export default function SyntropicDesigner(){
  const {id}=useParams();
  const [project,setProject]=useState(null); const [state,setState]=useState(null); const [busy,setBusy]=useState(false); const [draft,setDraft]=useState(DEFAULT_INPUT);

  useEffect(()=>{(async()=>{try{const p=await getProject(id);setProject(p);setState(p.state||{});cacheProject(p);setDraft({...DEFAULT_INPUT,...(p.state?.syntropicDesign?.input||{}),slopePct:p.state?.syntropicDesign?.input?.slopePct??p.state?.intake?.landform?.slope_avg_pct??""});}catch{const c=readCache(id);if(c){setProject(c);setState(c.state||{});setDraft({...DEFAULT_INPUT,...(c.state?.syntropicDesign?.input||{}),slopePct:c.state?.syntropicDesign?.input?.slopePct??c.state?.intake?.landform?.slope_avg_pct??""});}else toast.error("Could not load project");}})();},[id]);

  const result=useMemo(()=>state?calculateSyntropicDesign(draft,state):null,[draft,state]);
  const seasons=useMemo(()=>result?seasonalGroups(result):null,[result]);
  const grouped=useMemo(()=>{
    const m={Emergent:[],High:[],Medium:[],Low:[],Ground:[]};
    for(const item of result?.items||[]) (m[item.stratum]||(m[item.stratum]=[])).push(item);
    return m;
  },[result]);

  function set(k,v){setDraft(d=>({...d,[k]:v}));}
  function setSpacing(plantId,v){setDraft(d=>({...d,spacingOverrides:{...(d.spacingOverrides||{}),[plantId]:v===""?"":Number(v)}}));}
  async function save(){
    if(!state||!result)return;
    if(!result.lengthM){toast.warning("Measure and enter the actual length first.");return;}
    const next={...state,syntropicDesign:{input:draft,result,savedAt:new Date().toISOString()}}; setBusy(true);setState(next);
    try{const updated=await updateProject(id,{state:next});setProject(updated);cacheProject(updated);toast.success("Measured syntropic design saved");}
    catch{toast.error("Could not save the measured design right now");}finally{setBusy(false);}
  }

  if(!project||!state||!result)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;
  const measured=!!result.lengthM;
  const currentMonth=new Date().getMonth();

  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-7xl mx-auto px-4 sm:px-5 py-8 print:py-0">
    <section className="grid lg:grid-cols-[1fr_350px] gap-6 items-start">
      <div><span className="chip">Syntropic Food Forest Designer</span><h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3">Measure first. Then let the pattern become a real planting plan.</h1><p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Choose an Eden syntropic template, enter the actual measured length and width, then calculate rows, strata, planning spacing, support species, establishment quantities and seasonal timing. Dense syntropic planting is designed to be managed through pruning, selection and succession, not frozen forever.</p></div>
      <aside className={`rounded-2xl p-4 border ${measured?"border-[color:var(--moss)]/50 bg-[color:var(--moss)]/10":"border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10"}`}><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Measurement gate</div><div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{measured?"Measured length entered ✓":"Go outside and measure the line"}</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">Eden will not invent exact plant quantities from a sketch or aerial image. Measure the row with a tape, wheel, GPS track or survey-quality source appropriate to the project.</p></aside>
    </section>

    <section className="mt-7 parchment-card rounded-3xl p-5">
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div><Label>Pattern base</Label><select value={draft.templateId} onChange={e=>set("templateId",e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] bg-white/65 px-3 py-2 text-sm">{SYNTHROPIC_TEMPLATES.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></div>
        <div><Label>Measured length (m)</Label><Input type="number" min="0" step="0.1" value={draft.lengthM} onChange={e=>set("lengthM",n(e.target.value))} className={inputClass()} placeholder="e.g. 37.5" /></div>
        <div><Label>Measured block width (m)</Label><Input type="number" min="0" step="0.1" value={draft.widthM} onChange={e=>set("widthM",n(e.target.value))} className={inputClass()} placeholder="blank = one row" /></div>
        <div><Label>Row-to-row spacing (m)</Label><Input type="number" min="0.8" step="0.1" value={draft.rowSpacingM} onChange={e=>set("rowSpacingM",n(e.target.value))} className={inputClass()} /></div>
        <div><Label>Row bearing from north (0-179°)</Label><Input type="number" min="0" max="179" step="1" value={draft.bearingDeg} onChange={e=>set("bearingDeg",n(e.target.value))} className={inputClass()} /></div>
        <div><Label>Average slope (%)</Label><Input type="number" min="0" step="0.5" value={draft.slopePct??""} onChange={e=>set("slopePct",n(e.target.value))} className={inputClass()} /></div>
        <div><Label>Strata arrangement</Label><select value={draft.layoutMode} onChange={e=>set("layoutMode",e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] bg-white/65 px-3 py-2 text-sm"><option value="integrated">Integrated multi-strata rows</option><option value="alternating">Alternate strata between rows</option></select></div>
        <div><Label>Biomass strip width used for area planning (m)</Label><Input type="number" min="0.2" step="0.1" value={draft.biomassStripWidthM} onChange={e=>set("biomassStripWidthM",n(e.target.value))} className={inputClass()} /></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 items-center text-sm"><label className="flex gap-2 items-center"><input type="checkbox" checked={!!draft.onContour} onChange={e=>set("onContour",e.target.checked)}/> This row follows contour</label><label className="flex gap-2 items-center"><input type="checkbox" checked={draft.includeSupport!==false} onChange={e=>set("includeSupport",e.target.checked)}/> Include regenerative biomass/support palette</label><span className="text-xs text-[color:var(--ink-soft)]">0° = N-S · 90° = E-W</span></div>
    </section>

    <section className="mt-6 grid md:grid-cols-4 gap-3">
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]">Measured length</div><div className="serif text-3xl text-[color:var(--forest-dark)]">{result.lengthM||"?"} m</div></div>
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]">Calculated rows</div><div className="serif text-3xl text-[color:var(--forest-dark)]">{result.rowCount}</div></div>
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]">Total planting-line length</div><div className="serif text-3xl text-[color:var(--forest-dark)]">{result.totalLineM} m</div></div>
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]">Block area</div><div className="serif text-3xl text-[color:var(--forest-dark)]">~{result.areaM2} m²</div></div>
    </section>

    <section className="mt-7 botanical-card rounded-3xl p-5">
      <div className="grid lg:grid-cols-[300px_1fr] gap-5"><div><span className="chip">Sun + contour</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">{result.orientation.title}</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">{result.orientation.body}</p><div className="mt-3 text-[11px] italic text-[color:var(--forest)]">{result.orientation.evidence}</div></div><div><div className="rounded-xl border border-[color:var(--honey)]/50 bg-[color:var(--honey)]/10 p-3"><strong className="text-sm">The important correction</strong><p className="text-xs text-[color:var(--ink-soft)] mt-1">{result.orientation.truth}</p></div>{result.orientation.checks.length>0&&<ul className="mt-3 space-y-1 text-sm list-disc list-inside text-[color:var(--ink-soft)]">{result.orientation.checks.map((x,i)=><li key={i}>{x}</li>)}</ul>}</div></div>
    </section>

    <section className="mt-9">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><span className="chip">Strata × succession × spacing</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Species + quantities</h2><p className="text-sm text-[color:var(--ink-soft)] mt-1">Use these as starting estimates: verify access, setbacks, existing trees and field geometry before ordering. Light strata describe the role in a managed system and differ from physical garden layers.</p></div><div className="flex gap-2"><Button onClick={save} disabled={busy||!measured} className="eden-btn-primary rounded-full">{busy?"Saving…":"Save measured design"}</Button><Button onClick={()=>window.print()} variant="outline" className="eden-btn-ghost rounded-full">Print / PDF</Button></div></div>
      <div className="mt-5 space-y-3 md:hidden" data-testid="mobile-species-matrix">{result.items.map(item => { const plant = PLANT_MAP[item.plantId]; return <details key={item.plantId} className="parchment-card rounded-2xl p-4"><summary className="cursor-pointer"><strong>{item.common}</strong> <span className="italic text-sm">{item.latin}</span><span className="block text-sm mt-1">{item.role} · {item.stratum} · {item.lifecycle}</span><span className="block text-sm mt-1"><Quantity item={item}/></span></summary><div className="mt-3 text-sm space-y-2"><label>Planning spacing (m)<Input type="number" min="0.1" step="0.1" value={(draft.spacingOverrides||{})[item.plantId]??item.spacingM} onChange={e=>setSpacing(item.plantId,e.target.value)} className="mt-1 w-28 bg-white/65" /></label><p>{item.spacingBasis}. {spacingTruth(plant)}</p><p>Range: {item.spacingRange?.[0]}–{item.spacingRange?.[1]} m</p><p>Planting window: {item.window.label}</p>{plant?.management && <p>{plant.management}</p>}</div></details>; })}</div>
      <div className="hidden md:block mt-5 overflow-x-auto parchment-card rounded-3xl p-3"><table className="w-full min-w-[1040px] text-sm border-collapse"><thead><tr className="text-left text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><th className="p-2 border-b">Plant</th><th className="p-2 border-b">Role</th><th className="p-2 border-b">Light stratum</th><th className="p-2 border-b">Succession</th><th className="p-2 border-b">Planning spacing</th><th className="p-2 border-b">Estimated quantity</th><th className="p-2 border-b">Planting window</th></tr></thead><tbody>{result.items.map(item=>{const plant=PLANT_MAP[item.plantId];return <tr key={item.plantId} className="align-top"><td className="p-2 border-b border-[color:var(--stone)]"><strong>{item.common}</strong><div className="italic text-[11px] text-[color:var(--ink-soft)]">{item.latin}</div></td><td className="p-2 border-b border-[color:var(--stone)] text-xs">{item.role}</td><td className="p-2 border-b border-[color:var(--stone)]">{item.stratum}</td><td className="p-2 border-b border-[color:var(--stone)]">{item.lifecycle}</td><td className="p-2 border-b border-[color:var(--stone)]"><div className="flex items-center gap-2"><Input type="number" min="0.1" step="0.1" value={(draft.spacingOverrides||{})[item.plantId]??item.spacingM} onChange={e=>setSpacing(item.plantId,e.target.value)} className="w-20 h-8 bg-white/65"/><span className="text-xs">m</span></div><div className="text-[10px] text-[color:var(--ink-soft)] mt-1">range {item.spacingRange?.[0]}-{item.spacingRange?.[1]} m</div><div className="text-[10px] text-[color:var(--ink-soft)] mt-1 max-w-[220px]">{item.spacingBasis}. {spacingTruth(plant)}</div>{plant?.management && <details className="mt-2 text-xs"><summary className="cursor-pointer">Management notes</summary><p className="mt-1 max-w-[220px]">{plant.management}</p></details>}</td><td className="p-2 border-b border-[color:var(--stone)]"><Quantity item={item}/></td><td className="p-2 border-b border-[color:var(--stone)] text-xs"><div className={item.window.isNow?"font-semibold text-[color:var(--forest)]":""}>{item.window.isNow?"NOW · ":""}{item.window.label}</div><div className="text-[10px] text-[color:var(--ink-soft)] mt-1">{item.window.months.map(m=>MONTHS[m-1]).join(" · ")}</div></td></tr>})}</tbody></table></div>
    </section>

    <section className="mt-9 grid lg:grid-cols-[300px_1fr] gap-5"><div><span className="chip">Syntropic check</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Are all the strata actually present?</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Syntropic design is not just a tree list. It composes plants through time and vertical space, then manages light with pruning and succession.</p></div><div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3">{Object.entries(grouped).map(([stratum,items])=><article key={stratum} className="parchment-card rounded-2xl p-3"><div className="serif text-xl text-[color:var(--forest-dark)]">{stratum}</div><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)] mt-1">{items.length} species</div><div className="mt-2 space-y-1 text-xs">{items.slice(0,6).map(x=><div key={x.plantId}>{x.common}</div>)}{!items.length&&<div className="italic text-[color:var(--ink-soft)]">open niche</div>}</div></article>)}</div></section>

    <section className="mt-9 botanical-card rounded-3xl p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><span className="chip">Plant through time</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Seasonal establishment rhythm</h2></div><div className="chip">Today · {MONTHS[currentMonth]}</div></div><div className="mt-5 grid md:grid-cols-3 gap-4"><article className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]">Now / current window</div><p className="text-xs text-[color:var(--ink-soft)] mt-1">Use moisture and frost conditions, not the calendar alone.</p><div className="mt-3 text-sm space-y-1">{seasons.now.length?seasons.now.map(x=><div key={x.plantId}>• {x.common}</div>):<div className="italic text-[color:var(--ink-soft)]">No selected species has its main establishment window this month.</div>}</div></article><article className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]">Cool season</div><p className="text-xs text-[color:var(--ink-soft)] mt-1">Winter roots, cereals, legumes, flowering covers and many woody perennials.</p><div className="mt-3 text-sm space-y-1">{seasons.cool.slice(0,12).map(x=><div key={x.plantId}>• {x.common}</div>)}</div></article><article className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]">After frost / warm soil</div><p className="text-xs text-[color:var(--ink-soft)] mt-1">Warm biomass engines and frost-sensitive support crops.</p><div className="mt-3 text-sm space-y-1">{seasons.warm.slice(0,12).map(x=><div key={x.plantId}>• {x.common}</div>)}</div></article></div><div className="mt-4 rounded-xl border border-[color:var(--honey)]/50 bg-[color:var(--honey)]/10 p-3 text-xs text-[color:var(--ink-soft)]">For a colder inland Mediterranean site, September is often preparation / first-rain territory: measure, prepare access, protect soil and have cool-season seed ready. Cowpea, pigeon pea, sunn hemp and sorghum-sudangrass belong after frost when soil is warm and establishment moisture is available. Tree lucerne/tagasaste can move to late winter/spring on harder-frost sites rather than being treated as a universal spring crop.</div></section>

    {result.warnings.length>0&&<section className="mt-7 rounded-2xl border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10 p-4"><div className="serif text-xl text-[color:var(--forest-dark)]">Before ordering plants</div><ul className="mt-2 text-sm text-[color:var(--ink-soft)] list-disc list-inside space-y-1">{result.warnings.map((w,i)=><li key={i}>{w}</li>)}</ul></section>}

    <section className="mt-9 parchment-card rounded-3xl p-5"><div className="grid lg:grid-cols-[280px_1fr] gap-5"><div><span className="chip">Expert basis</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Learn from systems, not recipes</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">These sources inform Eden's principles. Third-party diagrams are not copied. Site-specific practitioner examples stay examples.</p></div><div className="grid md:grid-cols-2 gap-3">{SYNTHROPIC_DESIGN_SOURCES.map(s=><a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="botanical-card rounded-2xl p-4 block"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{s.evidence}</div><div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{s.title}</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">{s.note}</p></a>)}</div></div></section>

    <section className="mt-8 flex flex-wrap gap-3"><Link to={`/project/${id}/templates`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">← Template Studio</Link><Link to={`/project/${id}/palette`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Adjust species in Plant Palette</Link><Link to={`/project/${id}/workspace`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Open Living Canvas →</Link></section>
  </main></div>;
}
