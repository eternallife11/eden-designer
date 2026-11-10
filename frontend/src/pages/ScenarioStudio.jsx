import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { VISUAL_LAYERS } from "@/data/visualPlanning";
import { toast } from "sonner";

const W = 1000;
const H = 650;
const PRESETS = [
  { id: "A", name: "Minimal intervention", note: "Keep what already works. Repair access, soil cover and a few high-leverage areas first." },
  { id: "B", name: "Abundant food forest", note: "Explore more perennial food, guilds, habitat and productive edges." },
  { id: "C", name: "Syntropic regeneration", note: "Explore rows, support biomass, succession and active management capacity." },
];

function path(points = []) { return points.map((p,i)=>`${i?"L":"M"}${p[0]},${p[1]}`).join(" "); }
function strokeUnits(points=[]){let total=0;for(let i=1;i<points.length;i++)total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);return total;}
function midPoint(points=[]){if(!points.length)return [0,0];return points[Math.floor(points.length/2)];}
function measuredLabel(points, metersPerUnit){if(!metersPerUnit||!points?.length)return null;return `${(strokeUnits(points)*metersPerUnit).toFixed(1)} m`;}

function MiniPlan({ visual, title }) {
  const strokes = visual?.strokes || [];
  const elements = visual?.elements || [];
  return <div className="rounded-2xl overflow-hidden border border-[color:var(--stone-dark)] bg-[color:var(--parchment-soft)]"><div className="px-3 py-2 text-xs font-semibold border-b border-[color:var(--stone-dark)]">{title}</div><svg viewBox={`0 0 ${W} ${H}`} className="w-full aspect-[10/6.5] bg-[#F4EEDC]">{visual?.underlay?.dataUrl&&<image href={visual.underlay.dataUrl} x="0" y="0" width={W} height={H} preserveAspectRatio="xMidYMid meet" opacity=".35"/>}{strokes.map(s=>{const l=VISUAL_LAYERS.find(x=>x.id===s.layer)||VISUAL_LAYERS[0];return <path key={s.id} d={path(s.points)} fill="none" stroke={l.tone} strokeWidth={Math.max(5,l.width)} strokeLinecap="round" opacity=".9"/>})}{elements.map(el=><g key={el.id}><circle cx={el.x} cy={el.y} r="18" fill="#F4EEDC" stroke="#2F5D3A" strokeWidth="4"/><text x={el.x} y={el.y+4} textAnchor="middle" fontSize="14" fill="#2F5D3A">•</text></g>)}</svg></div>;
}

export default function ScenarioStudio(){
  const { id } = useParams();
  const svgRef = useRef(null);
  const [project,setProject]=useState(null);
  const [state,setState]=useState(null);
  const [scenarios,setScenarios]=useState({});
  const [calibration,setCalibration]=useState(null);
  const [calibrationMode,setCalibrationMode]=useState(false);
  const [calibrationPoints,setCalibrationPoints]=useState([]);
  const [knownMeters,setKnownMeters]=useState("");
  const [busy,setBusy]=useState(false);

  useEffect(()=>{(async()=>{try{const p=await getProject(id);hydrate(p);}catch{const c=readCache(id);if(c)hydrate(c);else toast.error("Could not load project");}})();},[id]);
  function hydrate(p){const s=p.state||{};const v=s.visualPlan||{};setProject(p);setState(s);setScenarios(v.scenarios||{});setCalibration(v.scaleCalibration||null);cacheProject(p);}
  const current=useMemo(()=>state?.visualPlan||{},[state]);
  const metersPerUnit=calibration?.metersPerUnit;

  function pt(e){const svg=svgRef.current;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [Math.max(0,Math.min(W,q.x)),Math.max(0,Math.min(H,q.y))];}
  function onCalibrationClick(e){if(!calibrationMode)return;const p=pt(e);setCalibrationPoints(prev=>prev.length>=2?[p]:[...prev,p]);}
  function applyCalibration(){if(calibrationPoints.length!==2)return toast.error("Tap two points on a known distance first");const m=Number(knownMeters);if(!Number.isFinite(m)||m<=0)return toast.error("Enter the real measured distance in metres");const dx=calibrationPoints[1][0]-calibrationPoints[0][0],dy=calibrationPoints[1][1]-calibrationPoints[0][1];const units=Math.hypot(dx,dy);if(units<5)return toast.error("Choose two points farther apart");const next={points:calibrationPoints,knownMeters:m,metersPerUnit:m/units,createdAt:new Date().toISOString(),status:"user-calibrated"};setCalibration(next);setCalibrationMode(false);toast.success("Scale calibrated from your known measurement");}

  function snapshot(slot){const preset=PRESETS.find(x=>x.id===slot);setScenarios(prev=>({...prev,[slot]:{name:preset.name,note:preset.note,strokes:JSON.parse(JSON.stringify(current.strokes||[])),elements:JSON.parse(JSON.stringify(current.elements||[])),concepts:[...(current.concepts||[])],underlay:current.underlay||null,savedAt:new Date().toISOString()}}));toast.success(`Saved current sketch as Scenario ${slot}`);}
  function loadScenario(slot){const s=scenarios[slot];if(!s)return;const nextVisual={...current,strokes:JSON.parse(JSON.stringify(s.strokes||[])),elements:JSON.parse(JSON.stringify(s.elements||[])),concepts:[...(s.concepts||[])],underlay:s.underlay||current.underlay,scenarios,scaleCalibration:calibration,activeScenario:slot};setState(prev=>({...prev,visualPlan:nextVisual}));toast.message(`Scenario ${slot} loaded locally. Save to make it your current visual plan.`);}
  async function saveAll(){if(!state)return;const visualPlan={...(state.visualPlan||{}),scenarios,scaleCalibration:calibration};const next={...state,visualPlan};setBusy(true);try{const p=await updateProject(id,{state:next});setProject(p);setState(next);cacheProject(p);toast.success("Scenarios + scale saved");}catch{toast.error("Could not save right now");}finally{setBusy(false);}}

  if(!project||!state)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-7xl mx-auto px-4 sm:px-5 py-8">
    <section className="grid lg:grid-cols-[1fr_360px] gap-5 items-start"><div><span className="chip">Scenario Studio · compare before committing</span><h1 className="serif text-5xl text-[color:var(--forest-dark)] mt-2">Three possible futures. One land.</h1><p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Calibrate an uploaded image with one distance you actually know, then keep three editable design directions without losing the original. A 5 m tape measure in the field is enough to turn the sketch into an approximate measured canvas.</p></div><aside className="parchment-card rounded-3xl p-5"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">Current scale</div>{metersPerUnit?<><div className="serif text-2xl mt-2">1 canvas unit ≈ {metersPerUnit.toFixed(3)} m</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">Calibrated from a {calibration.knownMeters} m distance you supplied. Drawn lines below now receive approximate metre labels.</p></>:<><div className="serif text-2xl mt-2">Not calibrated yet</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">Measure one reliable distance on site or from a lawful scale-bearing plan.</p></>}<button onClick={()=>{setCalibrationMode(true);setCalibrationPoints([]);setKnownMeters("5");}} className="eden-btn-ghost rounded-full px-4 py-2 text-xs mt-3">Mark a 5 m reference</button></aside></section>

    <section className="mt-6 parchment-card rounded-3xl p-4"><div className="flex flex-wrap gap-2 items-center mb-3"><span className="chip">Calibration canvas</span>{calibrationMode&&<><span className="text-xs text-[color:var(--terracotta)]">Tap the two ends of your known distance.</span><button onClick={()=>setKnownMeters("5")} className="eden-btn-ghost rounded-full px-3 py-1 text-xs">5 m</button><button onClick={()=>setKnownMeters("10")} className="eden-btn-ghost rounded-full px-3 py-1 text-xs">10 m</button><Input type="number" min="0" step="0.1" value={knownMeters} onChange={e=>setKnownMeters(e.target.value)} placeholder="known metres" className="w-36 h-9 bg-white/70"/><Button onClick={applyCalibration} className="eden-btn-primary rounded-full h-9">Use distance</Button></>}</div><svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} onClick={onCalibrationClick} className="w-full min-h-[320px] sm:min-h-[500px] rounded-2xl border border-[color:var(--stone-dark)] bg-[#F4EEDC]" style={{cursor:calibrationMode?"crosshair":"default"}}>{current.underlay?.dataUrl&&<image href={current.underlay.dataUrl} x="0" y="0" width={W} height={H} preserveAspectRatio="xMidYMid meet" opacity={current.underlay.opacity??.65}/>} {(current.strokes||[]).map(s=>{const l=VISUAL_LAYERS.find(x=>x.id===s.layer)||VISUAL_LAYERS[0];const mid=midPoint(s.points);const label=measuredLabel(s.points,metersPerUnit);return <g key={s.id}><path d={path(s.points)} fill="none" stroke={l.tone} strokeWidth={l.width} opacity=".8"/>{label&&<g><rect x={mid[0]-26} y={mid[1]-23} width="52" height="20" rx="8" fill="#F4EEDC" opacity=".9"/><text x={mid[0]} y={mid[1]-9} textAnchor="middle" fontSize="12" fill="#2F5D3A">{label}</text></g>}</g>})}{calibrationPoints.map((p,i)=><g key={i}><circle cx={p[0]} cy={p[1]} r="12" fill="#C97455"/><text x={p[0]+15} y={p[1]-12} fontSize="18" fill="#7A3620">{i+1}</text></g>)}{calibrationPoints.length===2&&<line x1={calibrationPoints[0][0]} y1={calibrationPoints[0][1]} x2={calibrationPoints[1][0]} y2={calibrationPoints[1][1]} stroke="#C97455" strokeWidth="5" strokeDasharray="9 7"/>}</svg><p className="text-[11px] text-[color:var(--ink-soft)] mt-3">Photo-canvas measurements inherit any distortion in the source image. They are planning estimates. For real coordinates and geographic line lengths, use Map Mode.</p></section>

    <section className="mt-9"><span className="chip">A · B · C</span><h2 className="serif text-4xl text-[color:var(--forest-dark)] mt-2">Save and compare regenerative scenarios</h2><div className="mt-5 grid lg:grid-cols-3 gap-5">{PRESETS.map(p=>{const s=scenarios[p.id];return <article key={p.id} className="botanical-card rounded-3xl p-4"><div className="flex items-start justify-between gap-3"><div><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">Scenario {p.id}</div><div className="serif text-2xl text-[color:var(--forest-dark)] mt-1">{p.name}</div></div><span className="chip">{s?"saved":"empty"}</span></div><p className="text-xs text-[color:var(--ink-soft)] mt-2">{p.note}</p><div className="mt-4">{s?<MiniPlan visual={s} title={`Scenario ${p.id}`}/>:<div className="rounded-2xl border border-dashed border-[color:var(--stone-dark)] p-8 text-center text-xs text-[color:var(--ink-soft)]">Save the current Visual Plan here when this direction feels worth comparing.</div>}</div>{s&&<p className="mt-2 text-xs" data-testid={`scenario-counts-${p.id}`}>{(s.strokes||[]).length} drawn lines · {(s.elements||[]).length} elements · {(s.concepts||[]).length} concepts{current.activeScenario===p.id ? " · selected for editing" : ""}</p>}<div className="mt-3 flex flex-wrap gap-2"><button onClick={()=>snapshot(p.id)} className="eden-btn-ghost rounded-full px-3 py-1.5 text-xs">Save current here</button>{s&&<button onClick={()=>loadScenario(p.id)} className="eden-btn-ghost rounded-full px-3 py-1.5 text-xs">Choose for editing</button>}</div></article>})}</div></section>

    <section className="mt-8 flex flex-wrap gap-3 items-center justify-between"><div className="flex flex-wrap gap-2"><Button onClick={saveAll} disabled={busy} className="eden-btn-primary rounded-full px-5">{busy?"Saving…":"Save scale + scenarios"}</Button><Link to={`/project/${id}/visual-plan`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Back to Visual Planner →</Link><Link to={`/project/${id}/map`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Geographic Map Mode →</Link></div><p className="text-xs text-[color:var(--ink-soft)] max-w-xl">Calibration improves approximate drawing measurements. It does not turn a distorted screenshot, oblique field photo or unverified boundary into survey data.</p></section>
  </main></div>;
}
