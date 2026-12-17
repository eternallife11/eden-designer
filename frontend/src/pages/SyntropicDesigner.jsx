import { LocalText } from "@/i18n/LocalText";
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
  if(item.quantityMode==="area")return <><strong>~{item.areaM2} m²</strong><div className="text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.050d7f872a66"/></div></>;
  return <><strong>{item.total}</strong><div className="text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.bb5ed22c97c1"/> {item.perRow}<LocalText id="ui.5f748a738799"/> {item.effectiveRows} <LocalText id="ui.e8cdc05b346a"/>{item.effectiveRows===1?"":"s"}</div></>;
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

  if(!project||!state||!result)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm"><LocalText id="ui.33ce417454bf"/></div></div>;
  const measured=!!result.lengthM;
  const currentMonth=new Date().getMonth();

  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-7xl mx-auto px-4 sm:px-5 py-8 print:py-0">
    <section className="grid lg:grid-cols-[1fr_350px] gap-6 items-start">
      <div><span className="chip"><LocalText id="ui.81e1a6f1359b"/></span><h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3"><LocalText id="ui.fce3a9558a4e"/></h1><p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl"><LocalText id="ui.a73ad382f619"/></p></div>
      <aside className={`rounded-2xl p-4 border ${measured?"border-[color:var(--moss)]/50 bg-[color:var(--moss)]/10":"border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10"}`}><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.0597b131c8be"/></div><div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{measured?"Measured length entered ✓":"Go outside and measure the line"}</div><p className="text-xs text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.525b6d50bc6c"/></p></aside>
    </section>

    <section className="mt-7 parchment-card rounded-3xl p-5">
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div><Label><LocalText id="ui.01610e7f8df2"/></Label><select value={draft.templateId} onChange={e=>set("templateId",e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] bg-white/65 px-3 py-2 text-sm">{SYNTHROPIC_TEMPLATES.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></div>
        <div><Label><LocalText id="ui.1ab7fec09b66"/></Label><Input type="number" min="0" step="0.1" value={draft.lengthM} onChange={e=>set("lengthM",n(e.target.value))} className={inputClass()} placeholder="e.g. 37.5" /></div>
        <div><Label><LocalText id="ui.dcb3b85f45d3"/></Label><Input type="number" min="0" step="0.1" value={draft.widthM} onChange={e=>set("widthM",n(e.target.value))} className={inputClass()} placeholder="blank = one row" /></div>
        <div><Label><LocalText id="ui.33e24b06fe43"/></Label><Input type="number" min="0.8" step="0.1" value={draft.rowSpacingM} onChange={e=>set("rowSpacingM",n(e.target.value))} className={inputClass()} /></div>
        <div><Label><LocalText id="ui.422b45830097"/></Label><Input type="number" min="0" max="179" step="1" value={draft.bearingDeg} onChange={e=>set("bearingDeg",n(e.target.value))} className={inputClass()} /></div>
        <div><Label><LocalText id="ui.3b4148b03795"/></Label><Input type="number" min="0" step="0.5" value={draft.slopePct??""} onChange={e=>set("slopePct",n(e.target.value))} className={inputClass()} /></div>
        <div><Label><LocalText id="ui.1688a6c4f682"/></Label><select value={draft.layoutMode} onChange={e=>set("layoutMode",e.target.value)} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] bg-white/65 px-3 py-2 text-sm"><option value="integrated">Integrated multi-strata rows</option><option value="alternating">Alternate strata between rows</option></select></div>
        <div><Label><LocalText id="ui.2e084e8eb1f1"/></Label><Input type="number" min="0.2" step="0.1" value={draft.biomassStripWidthM} onChange={e=>set("biomassStripWidthM",n(e.target.value))} className={inputClass()} /></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 items-center text-sm"><label className="flex gap-2 items-center"><input type="checkbox" checked={!!draft.onContour} onChange={e=>set("onContour",e.target.checked)}/> <LocalText id="ui.f6a019d013b7"/></label><label className="flex gap-2 items-center"><input type="checkbox" checked={draft.includeSupport!==false} onChange={e=>set("includeSupport",e.target.checked)}/> <LocalText id="ui.e8893557adff"/></label><span className="text-xs text-[color:var(--ink-soft)]">0° = N-S · 90° = E-W</span></div>
    </section>

    <section className="mt-6 grid md:grid-cols-4 gap-3">
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><LocalText id="ui.f8421739489e"/></div><div className="serif text-3xl text-[color:var(--forest-dark)]">{result.lengthM||"?"} m</div></div>
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><LocalText id="ui.87c7cf9a04d4"/></div><div className="serif text-3xl text-[color:var(--forest-dark)]">{result.rowCount}</div></div>
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><LocalText id="ui.0f490cd74892"/></div><div className="serif text-3xl text-[color:var(--forest-dark)]">{result.totalLineM} m</div></div>
      <div className="parchment-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><LocalText id="ui.cc8289c90bcc"/></div><div className="serif text-3xl text-[color:var(--forest-dark)]">~{result.areaM2} m²</div></div>
    </section>

    <section className="mt-7 botanical-card rounded-3xl p-5">
      <div className="grid lg:grid-cols-[300px_1fr] gap-5"><div><span className="chip"><LocalText id="ui.416510233377"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">{result.orientation.title}</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">{result.orientation.body}</p><div className="mt-3 text-[11px] italic text-[color:var(--forest)]">{result.orientation.evidence}</div></div><div><div className="rounded-xl border border-[color:var(--honey)]/50 bg-[color:var(--honey)]/10 p-3"><strong className="text-sm"><LocalText id="ui.b30877df86ec"/></strong><p className="text-xs text-[color:var(--ink-soft)] mt-1">{result.orientation.truth}</p></div>{result.orientation.checks.length>0&&<ul className="mt-3 space-y-1 text-sm list-disc list-inside text-[color:var(--ink-soft)]">{result.orientation.checks.map((x,i)=><li key={i}>{x}</li>)}</ul>}</div></div>
    </section>

    <section className="mt-9">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><span className="chip"><LocalText id="ui.cbdb9a5eccfd"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.b9c67fa409d2"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.07bad157806c"/></p></div><div className="flex gap-2"><Button onClick={save} disabled={busy||!measured} className="eden-btn-primary rounded-full">{busy?"Saving…":"Save measured design"}</Button><Button onClick={()=>window.print()} variant="outline" className="eden-btn-ghost rounded-full"><LocalText id="ui.42fc8dc57457"/></Button></div></div>
      <div className="mt-5 space-y-3 md:hidden" data-testid="mobile-species-matrix">{result.items.map(item => { const plant = PLANT_MAP[item.plantId]; return <details key={item.plantId} className="parchment-card rounded-2xl p-4"><summary className="cursor-pointer"><strong>{item.common}</strong> <span className="italic text-sm">{item.latin}</span><span className="block text-sm mt-1">{item.role} · {item.stratum} · {item.lifecycle}</span><span className="block text-sm mt-1"><Quantity item={item}/></span></summary><div className="mt-3 text-sm space-y-2"><label><LocalText id="ui.1adf969f7a64"/><Input type="number" min="0.1" step="0.1" value={(draft.spacingOverrides||{})[item.plantId]??item.spacingM} onChange={e=>setSpacing(item.plantId,e.target.value)} className="mt-1 w-28 bg-white/65" /></label><p>{item.spacingBasis}. {spacingTruth(plant)}</p><p><LocalText id="ui.92b69b2b716c"/> {item.spacingRange?.[0]}–{item.spacingRange?.[1]} m</p><p><LocalText id="ui.dfa7a475a592"/> {item.window.label}</p>{plant?.management && <p>{plant.management}</p>}</div></details>; })}</div>
      <div className="hidden md:block mt-5 overflow-x-auto parchment-card rounded-3xl p-3"><table className="w-full min-w-[1040px] text-sm border-collapse"><thead><tr className="text-left text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><th className="p-2 border-b"><LocalText id="ui.612687a2ab9b"/></th><th className="p-2 border-b"><LocalText id="ui.c3f104d13657"/></th><th className="p-2 border-b"><LocalText id="ui.e1152409f4a9"/></th><th className="p-2 border-b"><LocalText id="ui.9a20ded5fe2b"/></th><th className="p-2 border-b"><LocalText id="ui.66c608597adc"/></th><th className="p-2 border-b"><LocalText id="ui.1d1bb3c8db5b"/></th><th className="p-2 border-b"><LocalText id="ui.ce47f71e5650"/></th></tr></thead><tbody>{result.items.map(item=>{const plant=PLANT_MAP[item.plantId];return <tr key={item.plantId} className="align-top"><td className="p-2 border-b border-[color:var(--stone)]"><strong>{item.common}</strong><div className="italic text-[11px] text-[color:var(--ink-soft)]">{item.latin}</div></td><td className="p-2 border-b border-[color:var(--stone)] text-xs">{item.role}</td><td className="p-2 border-b border-[color:var(--stone)]">{item.stratum}</td><td className="p-2 border-b border-[color:var(--stone)]">{item.lifecycle}</td><td className="p-2 border-b border-[color:var(--stone)]"><div className="flex items-center gap-2"><Input type="number" min="0.1" step="0.1" value={(draft.spacingOverrides||{})[item.plantId]??item.spacingM} onChange={e=>setSpacing(item.plantId,e.target.value)} className="w-20 h-8 bg-white/65"/><span className="text-xs">m</span></div><div className="text-[10px] text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.4d55af37dbbb"/> {item.spacingRange?.[0]}-{item.spacingRange?.[1]} m</div><div className="text-[10px] text-[color:var(--ink-soft)] mt-1 max-w-[220px]">{item.spacingBasis}. {spacingTruth(plant)}</div>{plant?.management && <details className="mt-2 text-xs"><summary className="cursor-pointer"><LocalText id="ui.c6a00920a2db"/></summary><p className="mt-1 max-w-[220px]">{plant.management}</p></details>}</td><td className="p-2 border-b border-[color:var(--stone)]"><Quantity item={item}/></td><td className="p-2 border-b border-[color:var(--stone)] text-xs"><div className={item.window.isNow?"font-semibold text-[color:var(--forest)]":""}>{item.window.isNow?"NOW · ":""}{item.window.label}</div><div className="text-[10px] text-[color:var(--ink-soft)] mt-1">{item.window.months.map(m=>MONTHS[m-1]).join(" · ")}</div></td></tr>})}</tbody></table></div>
    </section>

    <section className="mt-9 grid lg:grid-cols-[300px_1fr] gap-5"><div><span className="chip"><LocalText id="ui.fd862dff47e4"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.6c144ebc069b"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.9a931834cbbb"/></p></div><div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3">{Object.entries(grouped).map(([stratum,items])=><article key={stratum} className="parchment-card rounded-2xl p-3"><div className="serif text-xl text-[color:var(--forest-dark)]">{stratum}</div><div className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)] mt-1">{items.length} <LocalText id="ui.035294d01dde"/></div><div className="mt-2 space-y-1 text-xs">{items.slice(0,6).map(x=><div key={x.plantId}>{x.common}</div>)}{!items.length&&<div className="italic text-[color:var(--ink-soft)]"><LocalText id="ui.f2a9c2ee8e8a"/></div>}</div></article>)}</div></section>

    <section className="mt-9 botanical-card rounded-3xl p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><span className="chip"><LocalText id="ui.ae771c803080"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.d62954e4497e"/></h2></div><div className="chip"><LocalText id="ui.3d5553209809"/> {MONTHS[currentMonth]}</div></div><div className="mt-5 grid md:grid-cols-3 gap-4"><article className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.30dd108ff797"/></div><p className="text-xs text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.579ef1919619"/></p><div className="mt-3 text-sm space-y-1">{seasons.now.length?seasons.now.map(x=><div key={x.plantId}>• {x.common}</div>):<div className="italic text-[color:var(--ink-soft)]"><LocalText id="ui.eaf7819e4335"/></div>}</div></article><article className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.599b41cd0ad1"/></div><p className="text-xs text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.416769ad5f19"/></p><div className="mt-3 text-sm space-y-1">{seasons.cool.slice(0,12).map(x=><div key={x.plantId}>• {x.common}</div>)}</div></article><article className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.633125040c49"/></div><p className="text-xs text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.7aaf877bcaa8"/></p><div className="mt-3 text-sm space-y-1">{seasons.warm.slice(0,12).map(x=><div key={x.plantId}>• {x.common}</div>)}</div></article></div><div className="mt-4 rounded-xl border border-[color:var(--honey)]/50 bg-[color:var(--honey)]/10 p-3 text-xs text-[color:var(--ink-soft)]"><LocalText id="ui.4935537ab944"/></div></section>

    {result.warnings.length>0&&<section className="mt-7 rounded-2xl border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10 p-4"><div className="serif text-xl text-[color:var(--forest-dark)]"><LocalText id="ui.f01cd35b08ca"/></div><ul className="mt-2 text-sm text-[color:var(--ink-soft)] list-disc list-inside space-y-1">{result.warnings.map((w,i)=><li key={i}>{w}</li>)}</ul></section>}

    <section className="mt-9 parchment-card rounded-3xl p-5"><div className="grid lg:grid-cols-[280px_1fr] gap-5"><div><span className="chip"><LocalText id="ui.4a2eb8422189"/></span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2"><LocalText id="ui.5d1678b0ecb4"/></h2><p className="text-sm text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.332cd062fb2c"/></p></div><div className="grid md:grid-cols-2 gap-3">{SYNTHROPIC_DESIGN_SOURCES.map(s=><a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="botanical-card rounded-2xl p-4 block"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{s.evidence}</div><div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{s.title}</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">{s.note}</p></a>)}</div></div></section>

    <section className="mt-8 flex flex-wrap gap-3"><Link to={`/project/${id}/templates`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.3d33432776b7"/></Link><Link to={`/project/${id}/palette`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm"><LocalText id="ui.df96ee96cdd9"/></Link><Link to={`/project/${id}/workspace`} className="eden-btn-primary rounded-full px-4 py-2 text-sm"><LocalText id="ui.e3a4abe80818"/></Link></section>
  </main></div>;
}
