import { CompostSymbol } from "@/components/Botanical";
import { LandmarkSymbol } from "@/components/LandmarkSymbol";
import { LAND_ELEMENTS } from "@/data/landElements";
import { saveVisualScenario } from "@/data/visualScenarioSave";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { EdenMentor } from "@/components/EdenMentor";
import { DESIGN_CONCEPTS, ELEMENT_CATEGORIES, VISUAL_LAYERS, VISUAL_PLANNING_TRUTH, findElement } from "@/data/visualPlanning";
import { toast } from "sonner";

const VIEW_W = 1000;
const VIEW_H = 650;
const MAX_DIM = 1800;
const MAX_URL_LEN = 1450 * 1024;

async function loadImage(file) {
  if (window.createImageBitmap) return createImageBitmap(file);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("unsupported")); };
    img.src = url;
  });
}

async function processImage(file) {
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) throw new Error("unsupported");
  const bitmap = await loadImage(file);
  const bw = bitmap.width || bitmap.naturalWidth;
  const bh = bitmap.height || bitmap.naturalHeight;
  const scale = Math.min(1, MAX_DIM / Math.max(bw, bh));
  const w = Math.max(1, Math.round(bw * scale));
  const h = Math.max(1, Math.round(bh * scale));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  c.getContext("2d").drawImage(bitmap, 0, 0, w, h);
  let q = 0.86;
  let dataUrl = c.toDataURL("image/jpeg", q);
  while (dataUrl.length > MAX_URL_LEN && q > 0.38) { q -= 0.08; dataUrl = c.toDataURL("image/jpeg", q); }
  if (dataUrl.length > MAX_URL_LEN) throw new Error("oversized");
  return { name: file.name, dataUrl, visible: true, opacity: 0.72 };
}

function pointsToPath(points = []) {
  if (!points.length) return "";
  if (points.length === 1) return `M${points[0][0]},${points[0][1]} l1,1`;
  return points.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
}

function uid(prefix) { return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`; }

function Symbol({ item, x, y, selected }) {
  const stroke = selected ? "#C97455" : "#2F5D3A";
  const fill = selected ? "rgba(201,116,85,.12)" : "rgba(245,239,221,.88)";
  const label = item?.label || item?.type || "Element";
  const s = item?.symbol || item?.type;

  if (s === "pond") return <g><ellipse cx={x} cy={y} rx="54" ry="34" fill="rgba(59,123,126,.26)" stroke="#3B7B7E" strokeWidth={selected ? 4 : 2}/><text x={x} y={y+4} textAnchor="middle" fontSize="14" fill="#23545a">pond concept</text></g>;
  if (s === "halfmoon") return <g><path d={`M${x-55},${y+15} Q${x},${y-55} ${x+55},${y+15}`} fill="none" stroke="#3B7B7E" strokeWidth={selected ? 6 : 4}/><circle cx={x} cy={y-2} r="9" fill="#6B8F5A"/><text x={x} y={y+34} textAnchor="middle" fontSize="12">half-moon</text></g>;
  if (s === "island" || s === "tree_guild") return <g><circle cx={x} cy={y} r="54" fill="rgba(107,143,90,.17)" stroke={stroke} strokeWidth={selected ? 4 : 2} strokeDasharray="7 5"/><circle cx={x} cy={y} r="17" fill="#5C8A55"/><circle cx={x-28} cy={y+18} r="9" fill="#9DBE7E"/><circle cx={x+30} cy={y+15} r="8" fill="#8AA277"/><text x={x} y={y+78} textAnchor="middle" fontSize="13">tree guild / island</text></g>;
  if (s === "bed" || s === "raised_bed") return <g><rect x={x-58} y={y-30} width="116" height="60" rx="10" fill="rgba(157,190,126,.26)" stroke={stroke} strokeWidth={selected ? 4 : 2}/><path d={`M${x-42},${y-12} H${x+42} M${x-42},${y+8} H${x+42}`} stroke="#6B8F5A" strokeWidth="2"/><text x={x} y={y+49} textAnchor="middle" fontSize="12">raised bed</text></g>;
  if (LAND_ELEMENTS[item.type]?.kind === "landmark") return <g>
    <LandmarkSymbol elementId={item.type} x={x} y={y} selected={selected} scale={2} />
    <text x={x} y={y+57} textAnchor="middle" fontSize="13">{label}</text>
  </g>;
  if (s === "duck" || s === "building" || s === "shed" || s === "greenhouse" || s === "nursery") return <g><rect x={x-52} y={y-34} width="104" height="68" rx="9" fill={fill} stroke={stroke} strokeWidth={selected ? 4 : 2}/><path d={`M${x-56},${y-34} L${x},${y-65} L${x+56},${y-34}`} fill="none" stroke="#8A6B3F" strokeWidth="3"/><text x={x} y={y+5} textAnchor="middle" fontSize="13">{label}</text></g>;
  if (s === "tank") return <g><circle cx={x} cy={y} r="40" fill="rgba(59,123,126,.12)" stroke="#3B7B7E" strokeWidth={selected ? 4 : 2}/><circle cx={x} cy={y} r="30" fill="none" stroke="#3B7B7E"/><text x={x} y={y+4} textAnchor="middle" fontSize="12">tank</text></g>;
  if (s === "gate") return <g><line x1={x-50} y1={y} x2={x-8} y2={y} stroke="#6D5A45" strokeWidth="5"/><line x1={x+8} y1={y} x2={x+50} y2={y} stroke="#6D5A45" strokeWidth="5"/><path d={`M${x-8},${y} Q${x+8},${y-32} ${x+30},${y-28}`} fill="none" stroke={stroke} strokeWidth="3"/><text x={x} y={y+25} textAnchor="middle" fontSize="11">gate</text></g>;
  if (s === "compost") return <g><g transform={`translate(${x} ${y}) scale(2.5)`}><CompostSymbol cx={0} cy={0} selected={selected}/></g><text x={x} y={y+50} textAnchor="middle" fontSize="12">{label}</text></g>;
  if (s === "worms" || s === "biomass") return <g><path d={`M${x-45},${y+25} Q${x},${y-45} ${x+45},${y+25} Z`} fill="rgba(138,107,63,.25)" stroke={stroke} strokeWidth={selected ? 4 : 2}/><text x={x} y={y+48} textAnchor="middle" fontSize="12">{label}</text></g>;
  if (s === "flowers" || s === "wild" || s === "hedge" || s === "windbreak") return <g><ellipse cx={x} cy={y} rx="58" ry="34" fill="rgba(107,143,90,.19)" stroke={stroke} strokeWidth={selected ? 4 : 2} strokeDasharray="5 4"/><circle cx={x-24} cy={y} r="9" fill="#C88BA0"/><circle cx={x+4} cy={y-10} r="8" fill="#D6B65A"/><circle cx={x+28} cy={y+8} r="8" fill="#8B6D9A"/><text x={x} y={y+54} textAnchor="middle" fontSize="12">{label}</text></g>;
  return <g><rect x={x-56} y={y-28} width="112" height="56" rx="14" fill={fill} stroke={stroke} strokeWidth={selected ? 4 : 2}/><text x={x} y={y+4} textAnchor="middle" fontSize="12">{label}</text></g>;
}

export default function VisualPlanner() {
  const { id } = useParams();
  const svgRef = useRef(null);
  const drawing = useRef(null);
  const dragging = useRef(null);
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [strokes, setStrokes] = useState([]);
  const [elements, setElements] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [underlay, setUnderlay] = useState(null);
  const [layerId, setLayerId] = useState("food_row");
  const [elementTool, setElementTool] = useState(null);
  const [selectedStroke, setSelectedStroke] = useState(null);
  const [selectedElement, setSelectedElement] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id); hydrate(p);
      } catch {
        const c = readCache(id); if (c) hydrate(c); else toast.error("Could not load project");
      }
    })();
  }, [id]);

  function hydrate(p) {
    const s = p.state || {};
    const v = s.visualPlan || {};
    setProject(p); setState(s); setStrokes(v.strokes || []); setElements(v.elements || []); setConcepts(v.concepts || []);
    setUnderlay(v.underlay || s.canvas?.underlay || null); cacheProject(p);
  }

  const currentLayer = useMemo(() => VISUAL_LAYERS.find(x => x.id === layerId) || VISUAL_LAYERS[0], [layerId]);

  function point(e) {
    const svg = svgRef.current;
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [Math.max(0, Math.min(VIEW_W, q.x)), Math.max(0, Math.min(VIEW_H, q.y))];
  }

  function down(e) {
    const [x, y] = point(e);
    if (elementTool) {
      const meta = findElement(elementTool);
      const item = { id: uid("el"), type: elementTool, symbol: meta?.symbol || elementTool, label: meta?.label || elementTool, x, y, createdAt: Date.now() };
      setElements(prev => [...prev, item]); setSelectedElement(item.id); setSelectedStroke(null);
      return;
    }
    setSelectedElement(null); setSelectedStroke(null);
    drawing.current = { id: uid("stroke"), layer: layerId, points: [[x, y]], createdAt: Date.now() };
    try { svgRef.current.setPointerCapture(e.pointerId); } catch {}
  }

  function move(e) {
    if (dragging.current) {
      const [x, y] = point(e);
      const d = dragging.current;
      setElements(prev => prev.map(el => el.id === d.id ? { ...el, x: x - d.dx, y: y - d.dy } : el));
      return;
    }
    if (!drawing.current) return;
    const p = point(e);
    const pts = drawing.current.points;
    const last = pts[pts.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 5) return;
    drawing.current = { ...drawing.current, points: [...pts, p] };
    setStrokes(prev => {
      const rest = prev.filter(x => x.id !== drawing.current.id);
      return [...rest, drawing.current];
    });
  }

  function up(e) {
    if (drawing.current) {
      if (drawing.current.points.length < 2) setStrokes(prev => prev.filter(x => x.id !== drawing.current.id));
      drawing.current = null;
    }
    dragging.current = null;
    try { svgRef.current.releasePointerCapture(e.pointerId); } catch {}
  }

  function startElementDrag(e, el) {
    if (elementTool) return;
    e.stopPropagation();
    const [x, y] = point(e);
    dragging.current = { id: el.id, dx: x - el.x, dy: y - el.y };
    setSelectedElement(el.id); setSelectedStroke(null);
    try { svgRef.current.setPointerCapture(e.pointerId); } catch {}
  }

  function addConcept(concept) {
    const newStrokes = (concept.marks || []).map(m => ({ id: uid("concept-stroke"), layer: m.layer, points: m.points, createdAt: Date.now() }));
    const newEls = (concept.elements || []).map(el => {
      const meta = findElement(el.type);
      return { id: uid("concept-el"), type: el.type, symbol: meta?.symbol || el.type, label: meta?.label || el.type, x: el.x, y: el.y, createdAt: Date.now() };
    });
    setStrokes(prev => [...prev, ...newStrokes]); setElements(prev => [...prev, ...newEls]);
    setConcepts(prev => Array.from(new Set([...prev, concept.id]))); toast.success(`${concept.title} added as editable concept`);
  }

  function deleteSelected() {
    if (selectedStroke) setStrokes(prev => prev.filter(x => x.id !== selectedStroke));
    if (selectedElement) setElements(prev => prev.filter(x => x.id !== selectedElement));
    setSelectedStroke(null); setSelectedElement(null);
  }

  function undoLast() {
    const lastStroke = [...strokes].sort((a,b) => (b.createdAt||0)-(a.createdAt||0))[0];
    const lastEl = [...elements].sort((a,b) => (b.createdAt||0)-(a.createdAt||0))[0];
    if (!lastStroke && !lastEl) return;
    if ((lastEl?.createdAt || 0) >= (lastStroke?.createdAt || 0)) setElements(prev => prev.filter(x => x.id !== lastEl.id));
    else setStrokes(prev => prev.filter(x => x.id !== lastStroke.id));
  }

  async function onImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    try { const img = await processImage(file); setUnderlay(img); toast.success("Base image ready for sketching"); }
    catch (err) { e.target.value = ""; toast.error(err.message === "unsupported" ? "Choose PNG, JPG or WebP" : "Image is still too large after resizing"); }
  }

  async function savePlan() {
    if (!state) return;
    const visualPlan = saveVisualScenario(state.visualPlan, { strokes, elements, concepts, underlay }, new Date().toISOString());
    const next = { ...state, visualPlan, canvas: { ...(state.canvas || {}), underlay: underlay || state.canvas?.underlay } };
    setBusy(true); setState(next);
    try { const p = await updateProject(id, { state: next }); setProject(p); cacheProject(p); toast.success("Visual plan saved"); }
    catch { toast.error("Could not save visual plan right now"); }
    finally { setBusy(false); }
  }

  function downloadSvg() {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${project?.name || "eden-plan"}-visual-plan.svg`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  if (!project || !state) return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;

  return <div className="min-h-screen botanical-page-wash">
    <Nav project={project}/>
    <main className="max-w-7xl mx-auto px-4 sm:px-5 py-7">
      <section className="grid lg:grid-cols-[1fr_360px] gap-5 items-start">
        <div>
          <span className="chip">Visual Planner · field sketch</span>
          <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-2">Photograph it. Draw it. Explore possibilities before you build.</h1>
          <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Use a drone photo, aerial, survey image, topographic plan, hand sketch or ordinary field photo as a base. Draw rows with your finger, trace contour ideas, drop guilds and infrastructure, and compare regenerative patterns without pretending the picture knows the whole land.</p>
        </div>
        <aside className="parchment-card rounded-2xl p-4">
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">Base-image truth</div>
          <p className="text-xs text-[color:var(--ink-soft)] mt-2">Use imagery you own or are licensed to use. For third-party map or satellite imagery, follow that provider's terms and keep required attribution. Eden treats every image as an approximate visual reference until scale and field conditions are confirmed.</p>
          <input type="file" accept="image/png,image/jpeg,image/webp" capture="environment" onChange={onImage} className="mt-3 text-xs block w-full" data-testid="visual-image-upload"/>
          {underlay?.name && <div className="chip mt-2">Base: {underlay.name}</div>}
        </aside>
      </section>

      <section className="mt-6 parchment-card rounded-3xl p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[color:var(--stone-dark)]">
          <span className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)] mr-1">Draw</span>
          {VISUAL_LAYERS.map(layer => <button key={layer.id} onClick={() => { setLayerId(layer.id); setElementTool(null); }} className={`rounded-full px-3 py-1.5 text-[11px] border ${!elementTool && layerId===layer.id ? "text-white border-transparent" : "eden-btn-ghost"}`} style={!elementTool && layerId===layer.id ? { background: layer.tone } : {}}>{layer.label}</button>)}
          <button onClick={undoLast} className="eden-btn-ghost rounded-full px-3 py-1.5 text-[11px]">Undo</button>
          <button onClick={deleteSelected} disabled={!selectedStroke&&!selectedElement} className="eden-btn-ghost rounded-full px-3 py-1.5 text-[11px] disabled:opacity-40">Delete selected</button>
          <button onClick={() => { if(window.confirm("Clear this visual sketch?")){setStrokes([]);setElements([]);setConcepts([]);} }} className="eden-btn-ghost rounded-full px-3 py-1.5 text-[11px]">Clear</button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
          <span className="chip">finger / mouse sketch</span>
          <span className="text-[color:var(--ink-soft)]">Selected tool: {elementTool ? (findElement(elementTool)?.label || elementTool) : currentLayer.label}</span>
          {underlay && <label className="flex items-center gap-2">image opacity <input type="range" min="0.15" max="1" step="0.05" value={underlay.opacity ?? .72} onChange={e => setUnderlay(v => ({...v,opacity:Number(e.target.value)}))}/></label>}
        </div>

        {LAND_ELEMENTS[elementTool]?.guidance && <p className="mt-2 text-sm">{LAND_ELEMENTS[elementTool].guidance} Sketch symbols represent locations and layouts only.</p>}
        <div className="mt-3 rounded-2xl overflow-hidden border border-[color:var(--stone-dark)] bg-[color:var(--parchment)] shadow-inner">
          <svg ref={svgRef} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full min-h-[360px] sm:min-h-[520px]" style={{ touchAction:"none", cursor:elementTool?"crosshair":"crosshair" }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} data-testid="visual-sketch-canvas">
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="#F4EEDC"/>
            {underlay?.dataUrl && underlay.visible !== false && <image href={underlay.dataUrl} x="0" y="0" width={VIEW_W} height={VIEW_H} preserveAspectRatio="xMidYMid meet" opacity={underlay.opacity ?? .72}/>} 
            <g opacity=".25" stroke="#9A8E78" strokeWidth="1">{[130,260,390,520].map(y=><line key={y} x1="0" y1={y} x2={VIEW_W} y2={y} strokeDasharray="5 8"/>)}</g>
            {strokes.map(s => { const layer=VISUAL_LAYERS.find(x=>x.id===s.layer)||VISUAL_LAYERS[0]; return <path key={s.id} d={pointsToPath(s.points)} fill="none" stroke={layer.tone} strokeWidth={selectedStroke===s.id ? layer.width+5 : layer.width} strokeLinecap="round" strokeLinejoin="round" opacity={selectedStroke===s.id ? 1 : .88} onPointerDown={e=>{e.stopPropagation();setSelectedStroke(s.id);setSelectedElement(null);}}/>; })}
            {elements.map(el => <g key={el.id} onPointerDown={e=>startElementDrag(e,el)}><Symbol item={el} x={el.x} y={el.y} selected={selectedElement===el.id}/></g>)}
            {!underlay && strokes.length===0 && elements.length===0 && <text x="500" y="320" textAnchor="middle" fontSize="24" fill="#6B665B">Upload an image, choose a concept, or simply begin drawing</text>}
          </svg>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 justify-between items-center">
          <div className="flex flex-wrap gap-2"><Button onClick={savePlan} disabled={busy} className="eden-btn-primary rounded-full px-5">{busy?"Saving…":"Save visual plan"}</Button><Button onClick={downloadSvg} variant="outline" className="eden-btn-ghost rounded-full">Export SVG</Button></div>
          <div className="flex gap-2"><Link to={`/project/${id}/workspace`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Living Canvas →</Link><Link to={`/project/${id}/syntropic`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Measured syntropic design →</Link></div>
        </div>
      </section>

      <section className="mt-9">
        <span className="chip">Explore before committing</span>
        <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Try a design pattern</h2>
        <p className="text-sm text-[color:var(--ink-soft)] mt-1 max-w-3xl">These are thinking patterns, not prescriptions. Add one, move it, redraw it, delete it, then walk the land again.</p>
        <div className="mt-4 grid md:grid-cols-2 xl:grid-cols-3 gap-3">{DESIGN_CONCEPTS.map(c => <article key={c.id} className="botanical-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]">{c.title}</div><div className="text-xs text-[color:var(--moss)] mt-1">{c.subtitle}</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">{c.truth}</p><Button onClick={()=>addConcept(c)} variant="outline" className="eden-btn-ghost rounded-full mt-3 text-xs">Add editable concept</Button></article>)}</div>
      </section>

      <section className="mt-9">
        <span className="chip">Design element library</span>
        <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Food, water, animals, access and habitat belong on the same picture</h2>
        <div className="mt-4 grid md:grid-cols-2 xl:grid-cols-3 gap-4">{ELEMENT_CATEGORIES.map(cat => <article key={cat.id} className="parchment-card rounded-2xl p-4"><div className="serif text-xl text-[color:var(--forest-dark)]">{cat.label}</div>{cat.caution&&<p className="text-[10px] text-[color:var(--terracotta)] mt-1">{cat.caution}</p>}<div className="mt-3 flex flex-wrap gap-2">{cat.items.map(item => <button key={item.id} onClick={()=>{setElementTool(item.id);setSelectedElement(null);}} className={`rounded-full px-3 py-1.5 text-[11px] border ${elementTool===item.id?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}>{item.label}{item.movable?" ↔":""}</button>)}</div></article>)}</div>
      </section>

      <section className="mt-9 grid lg:grid-cols-[1fr_1fr] gap-5 items-start">
        <article className="parchment-card rounded-3xl p-5"><span className="chip">Truth before beauty</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">What the sketch cannot know</h2><ul className="mt-3 space-y-2 text-sm text-[color:var(--ink-soft)] list-disc list-inside">{VISUAL_PLANNING_TRUTH.map(x=><li key={x}>{x}</li>)}</ul></article>
        <EdenMentor projectId={id} page="visual-planner" compact />
      </section>
    </main>
  </div>;
}
