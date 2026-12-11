import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { getProject, updateProject, createProject, cacheProject, readCache, diffState, saveDraft, ConflictError } from "@/lib/api";
import { useI18n } from "@/i18n";
import { saveFailKey } from "@/lib/saveErrors";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PLANTS, PLANT_MAP, DEFAULT_SYNTROPIC_ROW, STRATA } from "@/data/plants";
import { DESIGN_KEYS } from "@/data/designKeys";
import { WHISPERS } from "@/data/whispers";
import { MICRO, EDEN_TIPS } from "@/data/microLearning";
import { analyseContext, collectUnknowns, computePriorities, ninetyDayPlan, isWaterEarthworksConcept, contextEmptyMessage } from "@/rules/engine";
import { regenerate } from "@/rules/regenerate";
import { YEAR_STOPS, STAGE_NOTE, growthAt, BASE_R, groundOpacityAt } from "@/rules/succession";
import { makeItRealDeck, typeLabel, goalLabel } from "@/data/quickStart";
import { PLANT_GROUPS, SYSTEM_ITEMS, LAND_ITEMS, OBSERVATION_ITEM } from "@/data/library";
import { DESIGN_MODES, getDesignMode } from "@/data/designModes";
import { Tip } from "@/components/onboarding/Tip";
import { LAND_ELEMENTS } from "@/data/landElements";
import { LandmarkSymbol } from "@/components/LandmarkSymbol";
import { SYSTEM_MAP, instantiateSystem } from "@/data/systems";
import {
  OLIVE_GROVE_COMPANION_ROW, applyOliveGroveCompanionRow, canApplyOliveGroveCompanionRow,
  hasOliveGroveCompanionRow, isOliveGroveCompanionRowAvailable, removeOliveGroveCompanionRow,
} from "@/data/starterPatterns";
import {
  OBS_GROUPS, OBS_TYPES, OBS_TYPE_MAP, OBS_GROUP_COLORS, OBS_GLYPHS, OBS_FILL_GLYPHS,
  OBS_STATUS, OBS_SEASONS, WIND_DIRECTIONS, WIND_ANGLES,
  newObservation, updateObservation, moveObservation, removeObservation, statusLine, todayISO,
} from "@/data/observations";
import { LeafSprig } from "@/components/LeafSprig";
import { PlantInspector } from "@/components/PlantInspector";
import {
  TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol, GroundcoverArea,
  PondConcept, ContourLine, PathLine, BuildingSymbol, CompostSymbol, TankSymbol,
} from "@/components/Botanical";
import { CanvasLabel } from "@/components/CanvasLabel";
import { DemoVision } from "@/components/DemoVision";
import { SiteFrame } from "@/components/SiteFrame";
import { sitePxPerM, rescaleFeatures } from "@/data/syntropicEdenDemo";
import { toast } from "sonner";

// ---- feature geometry helpers --------------------------------------------
function featureAnchor(f) {
  if (f.cx !== undefined) return { x: f.cx, y: f.cy };
  if (f.x1 !== undefined) return { x: f.x1, y: f.y1 };
  return { x: f.x, y: f.y };
}
function moveFeatureTo(f, nx, ny) {
  const a = featureAnchor(f);
  const dx = nx - a.x, dy = ny - a.y;
  const g = { ...f };
  if (f.cx !== undefined) { g.cx = f.cx + dx; g.cy = f.cy + dy; }
  else if (f.x1 !== undefined) { g.x1 = f.x1 + dx; g.y1 = f.y1 + dy; g.x2 = f.x2 + dx; g.y2 = f.y2 + dy; }
  else { g.x = f.x + dx; g.y = f.y + dy; }
  return g;
}
function cloneFeature(f) {
  const g = JSON.parse(JSON.stringify(f));
  g.id = `${(f.type || "f")}-${Date.now()}-${Math.floor(Math.random() * 999)}`;
  if (g.cx !== undefined) { g.cx += 22; g.cy += 22; }
  else if (g.x1 !== undefined) { g.x1 += 22; g.y1 += 22; g.x2 += 22; g.y2 += 22; }
  else { g.x += 22; g.y += 22; }
  return g;
}
const DRAGGABLE = new Set(["plant", "tree", "zone", "groundcoverArea", "waterConcept", "swale", "keyline", "path", "building", "compost", "tank", "landmark"]);
const DEFAULT_TREE_CURVE = [0.7, 0.82, 0.92, 1, 1.12];

function growthForFeature(f, yearIdx) {
  const plant = f.plantId ? PLANT_MAP[f.plantId] : null;
  if (plant) return growthAt(plant, yearIdx);
  return { scale: DEFAULT_TREE_CURVE[Math.max(0, Math.min(4, yearIdx))], opacity: 1 };
}

// ---- micro-learning tip ----------------------------------------------------
function MicroTip({ term }) {
  const m = MICRO[term];
  if (!m) return null;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="ml-1 w-4 h-4 rounded-full text-[10px] leading-none bg-[color:var(--moss)]/20 text-[color:var(--forest-dark)] border border-[color:var(--moss)]/40"
          aria-label={m.term} data-testid={`micro-${term}`}>?</button>
      </PopoverTrigger>
      <PopoverContent className="bg-[color:var(--parchment-soft)] w-72 text-sm">
        <div className="serif text-base text-[color:var(--forest-dark)]">{m.term}</div>
        <p className="mt-1 text-[color:var(--ink-soft)]">{m.body}</p>
      </PopoverContent>
    </Popover>
  );
}

// ---- Palette ---------------------------------------------------------------
const STAMP_MIME = "application/x-eden-element";
const PALETTE_GROUPS = {
  systems: [{ id: "systems", label: "Starter systems", items: SYSTEM_ITEMS, tip: "succession" }],
  observe: [{ id: "observe", label: "Observe", items: [OBSERVATION_ITEM] }],
  plants: PLANT_GROUPS.map(group => ({
    ...group, tip: { ground: "biomass", trees: "stratification" }[group.id],
  })),
  water: [{ id: "water", label: "Water", items: LAND_ITEMS.filter(item =>
    item.collection === "water" || ["pond", "swale", "keyline", "tank"].includes(item.kind)) }],
  animals: [{ id: "animals", label: "Animals", items: LAND_ITEMS.filter(item => item.collection === "animals") }],
  soil: [{ id: "soil", label: "Living soil", items: LAND_ITEMS.filter(item => ["compost", "groundcoverArea"].includes(item.kind)), tip: "living_roots" }],
  land: [{ id: "land", label: "Structures & access", items: LAND_ITEMS.filter(item => ["path", "building", "zone"].includes(item.kind)) }],
};
const PALETTE_ITEMS = new Map(Object.values(PALETTE_GROUPS).flatMap(groups =>
  groups.flatMap(group => group.items.map(item => [item.id, item]))));

function Palette({ stamp, mode, onPick, fireAck, waterAck, onHowTo, draggable = false }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const groups = mode.groups.flatMap(id => PALETTE_GROUPS[id]).map(group => ({
    ...group, items: group.items.filter(item => `${group.label} ${item.label}`.toLowerCase().includes(search)),
  })).filter(group => group.items.length);
  return (
    <section className="parchment-card rounded-2xl p-3 overflow-y-auto" aria-label="Design library"
      data-testid="design-palette" style={{ maxHeight: draggable ? 620 : undefined }}>
      {draggable && <h2 className="serif text-xl text-[color:var(--forest-dark)]">Design library</h2>}
      {draggable && <p className="mt-1 text-xs text-[color:var(--ink-soft)]">
        Drag an element onto the plan, or select it and enter a position.
      </p>}
      <label className="block text-xs mt-2">Search elements
        <Input type="search" value={query} onChange={event => setQuery(event.target.value)} className="mt-1 bg-white/70" />
      </label>
      {groups.length === 0 && <p className="mt-3 text-sm" role="status">No matching elements.</p>}
      {groups.map(group => (
        <div key={group.id} className="mt-4" data-testid={`palette-group-${group.id}`}>
          <h3 className="text-xs font-semibold text-[color:var(--ink-soft)]">{group.label}{group.tip && <MicroTip term={group.tip} />}</h3>
          <div className="mt-1 flex flex-wrap gap-1">
            {group.items.map(item => {
              const locked = (item.gate === "fire" && !fireAck) || (item.gate === "water" && !waterAck);
              const active = stamp?.id === item.id;
              return <div key={item.id} className="flex items-center gap-1">
                <button type="button" data-testid={`palette-${item.id}`} aria-pressed={active}
                  draggable={draggable} onDragStart={draggable ? event => {
                    event.dataTransfer.effectAllowed = "copy";
                    event.dataTransfer.setData(STAMP_MIME, item.id);
                  } : undefined}
                  onClick={() => onPick(item)}
                  className={`text-left text-xs min-h-[44px] px-2.5 py-1.5 rounded-lg border ${active ? "bg-[color:var(--forest)] text-white" : "eden-btn-ghost"}`}>
                  {item.label}{locked && <span aria-label="Safety check required"> 🔒</span>}
                </button>
                {item.systemId && <button type="button" onClick={() => onHowTo(item.systemId)}
                  aria-label={`How to use ${item.label}`} data-testid={`howto-${item.systemId}`}
                  className="min-h-[44px] px-1 text-xs underline text-[color:var(--forest)]">How?</button>}
              </div>;
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

const PLAN_WIDTH = 800;
const PLAN_HEIGHT = 500;

function CanvasPosition({ x, y, action, onSubmit, placing }) {
  return <form data-placement={placing || undefined} className="my-2 flex flex-wrap items-end gap-2" onSubmit={event => {
    event.preventDefault();
    const { planX, planY } = event.currentTarget.elements;
    onSubmit(planX.valueAsNumber, planY.valueAsNumber);
  }}>
    <label className="text-xs">Plan X
      <Input data-plan-x name="planX" type="number" min={0} max={PLAN_WIDTH} step="any" required defaultValue={x} className="w-24 min-h-[44px] bg-white/70" />
    </label>
    <label className="text-xs">Plan Y
      <Input name="planY" type="number" min={0} max={PLAN_HEIGHT} step="any" required defaultValue={y} className="w-24 min-h-[44px] bg-white/70" />
    </label>
    <button type="submit" className="eden-btn-ghost min-h-[44px]">{action}</button>
    <p className="basis-full text-xs text-[color:var(--ink-soft)]">Plan units from the upper-left corner. X runs across and Y runs down.</p>
  </form>;
}

// ---- Canvas ---------------------------------------------------------------
function Canvas({
  features, onChange, safetyAck, fireAck, onNeedFireAck, onNeedWaterAck, underlay, onUnderlay,
  onPlaceObs, onEditObs, moveObsId, onMoveDone, stamp, onClearStamp, onPlaceSystem, onInspect,
  yearIdx, highlight, site, onOpenLibrary,
}) {
  const svgRef = useRef(null);
  const drag = useRef(null);
  const [selected, setSelected] = useState(null);
  const [live, setLive] = useState(null); // features during drag
  const [labelSize, setLabelSize] = useState(12);
  const [detailsOpen, setDetailsOpen] = useState(() => window.innerWidth >= 1024);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setLabelSize(Math.max(12, 12 * 800 / Math.max(1, entry.contentRect.width)));
    });
    observer.observe(svgRef.current);
    return () => observer.disconnect();
  }, []);

  const view = live || features;

  function toSvg(e) {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  function placeStamp(x, y, item = stamp) {
    if (!item) { setSelected(null); return; }
    if (item.kind === "observation") { onPlaceObs({ cx: x, cy: y }); onClearStamp(); return; }
    if (item.kind === "system") {
      if (!fireAck) { onNeedFireAck(); return; }
      onPlaceSystem(item.systemId, x, y); return;
    }
    const gate = item.gate;
    if (gate === "fire" && !fireAck) { onNeedFireAck(); return; }
    if (gate === "water" && !safetyAck) { onNeedWaterAck(); return; }
    let f = null;
    const k = item.kind;
    if (["tree", "shrub", "herb", "climber", "ground"].includes(k)) {
      const p = PLANT_MAP[item.plantId];
      f = { id: `plant-${Date.now()}`, type: "plant", kind: k, treeKind: p?.treeKind, plantId: item.plantId, cx: x, cy: y, label: p?.common, fireChecked: true };
    } else if (k === "zone") f = { id: `z-${Date.now()}`, type: "zone", label: "Zone", x: x - 70, y: y - 45, w: 140, h: 90, fireChecked: true };
    else if (k === "groundcoverArea") f = { id: `gc-${Date.now()}`, type: "groundcoverArea", label: "Ground cover", x: x - 70, y: y - 30, w: 140, h: 60 };
    else if (k === "pond") f = { id: `w-${Date.now()}`, type: "waterConcept", label: "Water concept", cx: x, cy: y, r: 42, conceptState: "concept" };
    else if (k === "swale") f = { id: `sw-${Date.now()}`, type: "swale", x1: x - 70, y1: y, x2: x + 70, y2: y };
    else if (k === "keyline") f = { id: `kl-${Date.now()}`, type: "keyline", x1: x - 80, y1: y, x2: x + 80, y2: y };
    else if (k === "path") f = { id: `pa-${Date.now()}`, type: "path", x1: x - 60, y1: y, x2: x + 60, y2: y };
    else if (k === "tank") f = { id: `tk-${Date.now()}`, type: "tank", cx: x, cy: y };
    else if (k === "compost") f = { id: `co-${Date.now()}`, type: "compost", cx: x, cy: y };
    else if (k === "building") f = { id: `bu-${Date.now()}`, type: "building", label: "Structure", x: x - 35, y: y - 30, w: 70, h: 60 };
    else if (k === "landmark") f = { id: `landmark-${Date.now()}`, type: k, elementId: item.elementId, label: item.label, cx: x, cy: y };
    if (f) { onChange([...features, f]); setSelected(f.id); onClearStamp(); }
  }

  function onSvgClick(e) {
    const { x, y } = toSvg(e);
    if (moveObsId) { onMoveDone(x, y); return; }
    // A pointer interaction on a feature just occurred (select/drag) — don't place or deselect.
    if (drag.current) return;
    placeStamp(x, y);
  }

  function onSvgDrop(event) {
    const item = PALETTE_ITEMS.get(event.dataTransfer.getData(STAMP_MIME));
    if (!item) return;
    event.preventDefault();
    const { x, y } = toSvg(event);
    if (x >= 0 && x <= PLAN_WIDTH && y >= 0 && y <= PLAN_HEIGHT) placeStamp(x, y, item);
  }

  function onFeatureDown(e, f) {
    if (stamp || moveObsId) return; // placing mode: let the click place
    e.stopPropagation();
    const { x, y } = toSvg(e);
    const a = featureAnchor(f);
    drag.current = { id: f.id, dx: x - a.x, dy: y - a.y, moved: false };
    setSelected(f.id);
    try { svgRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  }
  function onSvgMove(e) {
    if (!drag.current) return;
    const { x, y } = toSvg(e);
    drag.current.moved = true;
    const nx = x - drag.current.dx, ny = y - drag.current.dy;
    setLive(features.map(f => f.id === drag.current.id ? moveFeatureTo(f, nx, ny) : f));
  }
  function onSvgUp(e) {
    if (!drag.current) return;
    const { id, dx, dy, moved } = drag.current;
    if (moved) {
      const { x, y } = toSvg(e);
      onChange(features.map(f => f.id === id ? moveFeatureTo(f, x - dx, y - dy) : f));
    }
    try { svgRef.current.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    setLive(null);
    setTimeout(() => { drag.current = null; }, 0);
  }

  const sel = view.find(f => f.id === selected);
  const selPlantId = sel?.plantId;
  const entries = view.filter(f => DRAGGABLE.has(f.type));
  const nameOf = f => f.label || PLANT_MAP[f.plantId]?.common || LAND_ELEMENTS[f.elementId]?.label || ({
    groundcoverArea: "Living cover", waterConcept: "Water concept", tree: "Tree",
    compost: "Compost", tank: "Rain tank", path: "Path", swale: "Swale concept",
    keyline: "Keyline concept", building: "Structure", zone: "Zone",
  }[f.type] || f.type);
  function selectFeature(f) { setSelected(f.id); setDetailsOpen(true); onClearStamp(); }

  function remove(id) { onChange(features.filter(f => f.id !== id)); setSelected(null); }
  function duplicate(id) {
    const f = features.find(ff => ff.id === id); if (!f) return;
    const c = cloneFeature(f); onChange([...features, c]); setSelected(c.id);
  }

  function renderFeature(f) {
    const isSel = selected === f.id;
    if (f.type === "ridge" || f.type === "valley") return <path key={f.id} className="contour" d={f.d} />;

    const dragProps = DRAGGABLE.has(f.type) ? {
      onPointerDown: (e) => onFeatureDown(e, f),
      style: { cursor: stamp ? "crosshair" : "grab" },
      role: "button", tabIndex: 0, "aria-label": nameOf(f), "aria-pressed": isSel,
      "data-testid": `feature-${f.id}`,
      onClick: e => { if (!stamp && !moveObsId) { e.stopPropagation(); setSelected(f.id); } },
      onKeyDown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectFeature(f); } },
    } : {};

    if (f.type === "zone") return (
      <g key={f.id} {...dragProps}>
        <rect className="zone" x={f.x} y={f.y} width={f.w} height={f.h} rx="10" stroke={isSel ? "#C97455" : undefined} strokeWidth={isSel ? 2 : undefined} />
        <title>{nameOf(f)}</title>
        <CanvasLabel x={f.x + 6} y={f.y + 4} width={f.w - 12} height={f.h - 8}
          text={nameOf(f)} fontSize={labelSize} reference={entries.indexOf(f) + 1} />
      </g>
    );
    if (f.type === "groundcoverArea") return (
      <g key={f.id} {...dragProps}><GroundcoverArea x={f.x} y={f.y} w={f.w} h={f.h} opacity={groundOpacityAt(yearIdx)} selected={isSel} label={null} /><title>{nameOf(f)}</title><CanvasLabel x={f.x + 6} y={f.y + 4} width={f.w - 12} height={f.h - 8} text={nameOf(f)} fontSize={labelSize} reference={entries.indexOf(f) + 1} /></g>
    );
    if (f.type === "waterConcept") return (
      <g key={f.id} {...dragProps}><PondConcept cx={f.cx} cy={f.cy} r={f.r || 40} selected={isSel} stateLabel={f.conceptState || "concept"} hideLabels={labelSize > 14} /></g>
    );
    if (f.type === "swale" || f.type === "keyline") return (
      <g key={f.id} {...dragProps}><ContourLine x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} kind={f.type} selected={isSel} /></g>
    );
    if (f.type === "path") return (<g key={f.id} {...dragProps}><PathLine x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} selected={isSel} /></g>);
    if (f.type === "building") return (<g key={f.id} {...dragProps}><BuildingSymbol x={f.x} y={f.y} w={f.w} h={f.h} selected={isSel} label={null} /><title>{nameOf(f)}</title><CanvasLabel x={f.x} y={f.y + f.h + 4} width={Math.max(f.w, 100)} height={labelSize * 2.5} text={nameOf(f)} fontSize={labelSize} /></g>);
    if (f.type === "compost") return (<g key={f.id} {...dragProps}><CompostSymbol cx={f.cx} cy={f.cy} selected={isSel} /></g>);
    if (f.type === "landmark") return <g key={f.id} {...dragProps}>
      <title>{nameOf(f)}</title>
      <LandmarkSymbol elementId={f.elementId} x={f.cx} y={f.cy} selected={isSel} />
    </g>;
    if (f.type === "tank") return (<g key={f.id} {...dragProps}><TankSymbol cx={f.cx} cy={f.cy} selected={isSel} /></g>);

    if (f.type === "tree" || f.type === "plant") {
      const g = growthForFeature(f, yearIdx);
      const kind = f.kind === "shrub" ? "shrub" : f.kind === "herb" ? "herb" : f.kind === "climber" ? "climber" : f.kind === "ground" ? "ground" : "tree";
      const treeKind = f.treeKind || f.kind || "generic";
      let sym = null;
      if (kind === "tree") sym = <TreeSymbol cx={f.cx} cy={f.cy} r={BASE_R.tree * g.scale} kind={treeKind} selected={isSel} opacity={g.opacity} />;
      else if (kind === "shrub") sym = <ShrubSymbol cx={f.cx} cy={f.cy} r={BASE_R.shrub * g.scale} selected={isSel} opacity={g.opacity} />;
      else if (kind === "herb") sym = <HerbSymbol cx={f.cx} cy={f.cy} r={BASE_R.herb * g.scale} selected={isSel} opacity={g.opacity} />;
      else if (kind === "climber") sym = <ClimberSymbol cx={f.cx} cy={f.cy} r={BASE_R.climber * g.scale} selected={isSel} opacity={g.opacity} />;
      else sym = <ShrubSymbol cx={f.cx} cy={f.cy} r={9 * g.scale} tone="#9DBE7E" selected={isSel} opacity={g.opacity} />;
      return (
        <g key={f.id} {...dragProps} data-testid={`feature-${f.id}`}>
          {sym}
          {isSel && f.label && (
            <CanvasLabel x={Math.max(4, Math.min(616, f.cx - 90))} y={Math.min(500 - labelSize * 2.5, f.cy + BASE_R.tree * g.scale + 6)}
              width={180} height={labelSize * 2.5} text={f.label} fontSize={labelSize} />
          )}
        </g>
      );
    }

    if (f.type === "observation") {
      const meta = OBS_TYPE_MAP[f.obsType]; if (!meta) return null;
      const color = OBS_GROUP_COLORS[meta.category];
      const glyphs = OBS_GLYPHS[f.obsType] || [];
      const checking = f.status === "needs_checking";
      const filled = OBS_FILL_GLYPHS.includes(f.obsType);
      return (
        <g key={f.id} style={{ cursor: "pointer" }} role="button" tabIndex={0}
          aria-label={`${meta.label} observation — ${statusLine(f)}`} data-testid={`obs-marker-${f.id}`}
          onClick={(e) => { e.stopPropagation(); onEditObs(f); }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onEditObs(f); } }}>
          <circle cx={f.cx} cy={f.cy} r="24" fill="transparent" />
          <circle cx={f.cx} cy={f.cy} r="13" fill="rgba(251,247,236,0.9)" stroke={color} strokeWidth="1.6" strokeDasharray={checking ? "3 3" : undefined} />
          <g transform={`translate(${f.cx},${f.cy})`} stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round">
            {glyphs.map((d, i) => <path key={i} d={d} fill={filled ? color : "none"} stroke={filled ? "none" : color} />)}
          </g>
          {f.windDir && WIND_ANGLES[f.windDir] !== undefined && (
            <g transform={`rotate(${WIND_ANGLES[f.windDir]} ${f.cx} ${f.cy})`}>
              <line x1={f.cx} y1={f.cy - 23} x2={f.cx} y2={f.cy - 15.5} stroke={color} strokeWidth="1.5" />
              <path d={`M${f.cx - 3.2},${f.cy - 18} L${f.cx},${f.cy - 14} L${f.cx + 3.2},${f.cy - 18} Z`} fill={color} />
            </g>
          )}
          <CanvasLabel x={Math.max(4, Math.min(616, f.cx - 90))} y={Math.min(500 - labelSize * 2.5, f.cy + 27)}
            width={180} height={labelSize * 2.5} text={`${meta.label}${checking ? " — check" : ""}`} fontSize={labelSize} />
        </g>
      );
    }
    return null;
  }

  return (
    <div>
      <div className="canvas-tool-row flex flex-wrap items-center gap-2 mb-3">
        <button type="button" onClick={onClearStamp} data-testid="canvas-tool-select-btn"
          className={`text-xs px-3 py-1.5 rounded-full border ${!stamp ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>Select / move</button>
        <button type="button" className="eden-btn-primary rounded-full px-4 min-h-[44px] xl:hidden" data-testid="canvas-library-btn" onClick={onOpenLibrary}>+ Add elements</button>
        {stamp && <span className="chip" role="status">Placing {stamp.label}. Tap the plan or enter a position.</span>}

      </div>

      {stamp && <CanvasPosition key={stamp.id} x={PLAN_WIDTH / 2} y={PLAN_HEIGHT / 2} placing action="Place at position" onSubmit={placeStamp} />}

      {underlay?.dataUrl && (
        <div className="flex flex-wrap items-center gap-3 mb-2 text-xs">
          <span className="chip chip-warn" data-testid="underlay-label">Private approximate visual reference — not surveyed</span>
          <button onClick={() => onUnderlay({ visible: !(underlay.visible !== false) })} data-testid="underlay-toggle-btn" className="underline text-[color:var(--forest)]">
            {underlay.visible !== false ? "Hide" : "Show"}
          </button>
          <label className="flex items-center gap-2">opacity
            <input type="range" min="0.15" max="0.9" step="0.05" value={underlay.opacity ?? 0.6}
              onChange={e => onUnderlay({ opacity: Number(e.target.value) })} data-testid="underlay-opacity" aria-label="Underlay opacity" />
          </label>
        </div>
      )}

      <div className="design-drawing-grid">
      <div className="min-w-0">
      <svg ref={svgRef} viewBox={`0 0 ${PLAN_WIDTH} ${PLAN_HEIGHT}`} className="plan-svg w-full" onClick={onSvgClick}
        onDragOver={event => {
          if (event.dataTransfer.types.includes(STAMP_MIME)) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
          }
        }} onDrop={onSvgDrop}
        onPointerMove={onSvgMove} onPointerUp={onSvgUp} onPointerCancel={() => { drag.current = null; setLive(null); }}
        role="group" aria-label="Editable 2D land plan" data-testid="canvas-svg"
        style={{ touchAction: "none", userSelect: "none", WebkitUserSelect: "none", cursor: stamp ? "crosshair" : "default" }}>
        {underlay?.dataUrl && underlay.visible !== false && (
          <image href={underlay.dataUrl} x="0" y="0" width="800" height="500" opacity={underlay.opacity ?? 0.6} preserveAspectRatio="xMidYMid meet" data-testid="underlay-image" />
        )}
        {site ? <SiteFrame site={site} labelSize={labelSize} /> : (
          <>
            <path className="contour" d="M20,90 C 200,60 420,120 780,90" />
            <path className="contour" d="M20,220 C 220,190 460,250 780,215" />
            <path className="contour" d="M20,360 C 240,330 480,400 780,350" />
          </>
        )}
        {view.map(renderFeature)}
        {highlight && (
          <rect x={highlight.x} y={highlight.y} width={highlight.w} height={highlight.h} rx="14"
            fill="rgba(229,166,76,0.14)" stroke="#E5A64C" strokeWidth="2.5" strokeDasharray="7 5" data-testid="regen-highlight">
            <animate attributeName="opacity" values="0.5;1;0.5" dur="1.6s" repeatCount="indefinite" />
          </rect>
        )}
      </svg>
      <p className="text-sm text-[color:var(--ink-soft)] mt-3">
        Tap an item to select · drag to move · full names in Labels & details.
      </p>
      {sel && <button type="button" className="selection-bar" onClick={() => setDetailsOpen(o => !o)} data-testid="canvas-selection-btn">
        <span className="break-words min-w-0">{nameOf(sel)}</span><span className="shrink-0">Details →</span>
      </button>}
      </div>
      <aside className="canvas-details" aria-label="Plan labels and selection">
        <button type="button" className="details-toggle" aria-expanded={detailsOpen} aria-controls="canvas-details-content"
          onClick={() => setDetailsOpen(o => !o)} data-testid="canvas-details-toggle">Labels & details <span>{entries.length} {detailsOpen ? "−" : "+"}</span></button>
        {detailsOpen && <div id="canvas-details-content" data-testid="canvas-details-content">
          {sel ? <div className="canvas-selection" data-testid="canvas-selection">
            <p className="text-xs uppercase tracking-widest mb-2">Selected · concept</p>
            <label className="text-sm">Full label
              <Input key={`${sel.id}-${sel.label}`} defaultValue={nameOf(sel)} data-testid="canvas-label-input" className="mt-1 bg-white/70"
                onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
                onBlur={e => { const label = e.target.value.trim() || nameOf(sel); if (label !== nameOf(sel)) onChange(features.map(f => f.id === sel.id ? { ...f, label } : f)); }} />
            </label>
            <p className="mt-2 text-sm break-words" data-testid="canvas-full-label">{nameOf(sel)}</p>
            {(sel.type === "waterConcept" || sel.type === "swale" || sel.type === "keyline") && <p className="mt-2 text-sm" data-testid="canvas-water-review">State: {sel.conceptState || "concept"} · Qualified professional review and local permission checks are needed before earthworks.</p>}
            {LAND_ELEMENTS[sel.elementId]?.guidance && <p className="mt-2 text-sm">{LAND_ELEMENTS[sel.elementId].guidance} The symbol marks a location on the plan.</p>}
            {entries.includes(sel) && (() => {
              const { x, y } = featureAnchor(sel);
              return <CanvasPosition key={`${sel.id}-${x}-${y}`} x={x} y={y} action="Move to position"
                onSubmit={(nx, ny) => {
                  if (nx !== x || ny !== y) onChange(features.map(f => f.id === sel.id ? moveFeatureTo(f, nx, ny) : f));
                }} />;
            })()}
            {selPlantId && <button type="button" onClick={() => onInspect(selPlantId)} data-testid="canvas-inspect-btn" className="eden-btn-ghost">Inspect plant</button>}
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => duplicate(sel.id)} data-testid="canvas-duplicate-btn" className="eden-btn-ghost">Duplicate</button>
              <button type="button" onClick={() => remove(sel.id)} data-testid="canvas-delete-btn" className="eden-btn-ghost">Delete</button>
            </div>
          </div> : <p className="text-sm p-3 text-[color:var(--ink-soft)]">Select a symbol or a name below to edit its label or inspect it.</p>}
          <ol className="canvas-legend" aria-label="Full plan labels">
            {entries.map((f, i) => <li key={f.id}><button type="button" onClick={() => selectFeature(f)} aria-pressed={selected === f.id}
              data-testid={`legend-${f.id}`}><span className="legend-number">{i + 1}</span><span>{nameOf(f)}</span></button></li>)}
          </ol>
        </div>}
      </aside>
      </div>
      <details className="mt-4 rounded-xl border border-[color:var(--stone-dark)] bg-white/45 p-4" data-testid="conceptual-strata-view">
        <summary className="cursor-pointer text-[color:var(--forest-dark)] font-semibold">Conceptual strata view</summary>
        <p className="text-sm mt-2">Educational visualization, not a growth prediction or surveyed cross-section. Light strata are managed roles, not exact mature heights. Symbols are grouped by recorded stratum; plants without a catalog match stay unknown.</p>
        <p className="text-sm mt-2">Shared time: <strong>{YEAR_STOPS[yearIdx].label}</strong></p>
        <div className="mt-3 space-y-2">{[...STRATA, "Unknown"].map(layer => {
          const plants = view.filter(f => (f.type === "plant" || f.type === "tree") && ((STRATA.includes(PLANT_MAP[f.plantId]?.stratum) ? PLANT_MAP[f.plantId].stratum : "Unknown") === layer));
          if (!plants.length) return null;
          return <div key={layer} className="rounded-lg bg-white/65 p-3"><strong className="text-sm">{layer}</strong><div className="flex flex-wrap gap-2 mt-2">{plants.map(f => { const known = PLANT_MAP[f.plantId]; const growth = known ? growthForFeature(f, yearIdx) : null; return <button type="button" key={f.id} data-testid={`strata-${f.id}`} aria-pressed={selected === f.id} onClick={() => selectFeature(f)} className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm text-left ${selected === f.id ? "bg-[color:var(--forest)] text-white" : "eden-btn-ghost"}`}><span aria-hidden="true" className="inline-block rounded-full bg-[color:var(--moss)] mr-2" style={{width: growth ? `${Math.max(7,Math.min(16,12 * growth.scale))}px` : '9px', height: growth ? `${Math.max(7,Math.min(16,12 * growth.scale))}px` : '9px', opacity: growth?.opacity ?? 1}} />{nameOf(f)}</button>; })}</div></div>;
        })}</div>
      </details>
      <p className="text-xs text-[color:var(--ink-soft)] mt-3">Illustrative concept · not surveyed · nothing here authorises construction.</p>
    </div>
  );
}

// ---- Regenerate panel ------------------------------------------------------
function RegeneratePanel({ findings, onAdd, onWhy, onAlternative, onFocus, onLearn }) {
  return (
    <div className="parchment-card rounded-2xl p-4 mt-4" data-testid="regenerate-panel">
      <div className="serif text-xl text-[color:var(--forest-dark)] flex items-center gap-2">🌱 Regenerate my design</div>
      <p className="text-xs text-[color:var(--ink-soft)] mt-1">Read from your own design using regenerative logic — soil cover, living roots, biomass, diversity, stratification, water, fire. Not a random redesign.</p>
      {findings.length === 0 ? (
        <p className="mt-3 text-sm text-[color:var(--ink-soft)] italic">This design already covers the basics we check for. Keep observing and adapting.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {findings.map(f => (
            <div key={f.id} className="bg-white/60 border border-[color:var(--stone-dark)] rounded-xl p-3" data-testid={`regen-finding-${f.id}`}
              onMouseEnter={() => onFocus(f)} onMouseLeave={() => onFocus(null)}>
              <div className="serif text-base text-[color:var(--forest-dark)]">{f.title}</div>
              <p className="text-sm text-[color:var(--ink-soft)] mt-0.5">{f.observation}</p>
              <p className="text-sm mt-1"><span className="uppercase tracking-widest text-xs text-[color:var(--moss)]">suggestion · </span>{f.suggestion}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {f.add && <button onClick={() => onAdd(f)} data-testid={`regen-add-${f.id}`} className="text-xs px-3 py-1.5 rounded-full eden-btn-primary">Add to design</button>}
                <button onClick={() => onWhy(f)} data-testid={`regen-why-${f.id}`} className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost">Why?</button>
                <button onClick={() => onAlternative(f)} data-testid={`regen-alt-${f.id}`} className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost">Alternative</button>
                {f.learning && <button onClick={() => onLearn(f.learning)} className="text-xs underline text-[color:var(--forest)]">learn</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- How do I build this? --------------------------------------------------
function HowToBuildDialog({ systemId, open, onOpenChange, onLearn }) {
  const s = systemId ? SYSTEM_MAP[systemId] : null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[color:var(--parchment-soft)] max-w-lg max-h-[85vh] overflow-y-auto" data-testid="howto-dialog">
        {s && (
          <>
            <DialogHeader>
              <DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]">How do I build this?</DialogTitle>
              <DialogDescription className="text-[color:var(--ink-soft)]">{s.title} — real-world phases. Immediately actionable, not a full course.</DialogDescription>
            </DialogHeader>
            <div className="mt-2">
              <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Strata &amp; succession</div>
              <p className="text-sm mt-0.5">{s.strata}</p>
            </div>
            <ol className="mt-3 space-y-2">
              {s.howToBuild.map(p => (
                <li key={p.step} className="flex gap-3 text-sm">
                  <span className="serif text-xl text-[color:var(--terracotta)] leading-none">{p.step}</span>
                  <span>{p.text}</span>
                </li>
              ))}
            </ol>
            <div className="mt-3 flex flex-wrap gap-2">
              {(s.learning || []).map(k => MICRO[k] && (
                <button key={k} onClick={() => onLearn(k)} className="text-xs underline text-[color:var(--forest)]">{MICRO[k].term}</button>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---- Micro learn drawer (design keys) -------------------------------------
function LearningDrawer({ keyId, microId, open, onOpenChange }) {
  const key = keyId ? DESIGN_KEYS[keyId] : null;
  const micro = microId ? MICRO[microId] : null;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[min(100vw,480px)] bg-[color:var(--parchment-soft)] overflow-y-auto" data-testid="learning-drawer">
        {key && (
          <>
            <SheetHeader>
              <SheetTitle className="serif text-2xl text-[color:var(--forest-dark)]">{key.title}</SheetTitle>
              <SheetDescription className="text-[color:var(--ink-soft)]">{key.family} · evidence: {key.evidence}</SheetDescription>
            </SheetHeader>
            <div className="mt-4 space-y-4 text-sm">
              <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Principle</div><div>{key.principle}</div></div>
              <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Why it matters</div><div>{key.why}</div></div>
              <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Example</div><div>{key.example}</div></div>
              <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Common misapplication</div><div>{key.misapplication}</div></div>
              <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Observe now</div><div className="hand text-lg text-[color:var(--forest)]">{key.observe}</div></div>
              <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Try small</div><div>{key.trySmall}</div></div>
            </div>
          </>
        )}
        {!key && micro && (
          <>
            <SheetHeader><SheetTitle className="serif text-2xl text-[color:var(--forest-dark)]">{micro.term}</SheetTitle></SheetHeader>
            <p className="mt-4 text-sm text-[color:var(--ink-soft)]">{micro.body}</p>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ---- Water safety gate ----------------------------------------------------
function SafetyGate({ open, onOpenChange, onConfirm }) {
  const [c1, setC1] = useState(false); const [c2, setC2] = useState(false); const [c3, setC3] = useState(false);
  const ok = c1 && c2 && c3;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="safety-gate-dialog" className="bg-[color:var(--parchment-soft)]">
        <DialogHeader>
          <DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]">Water &amp; earthworks check</DialogTitle>
          <DialogDescription className="text-[color:var(--ink-soft)]">
            Water flow and changes to the ground depend on real slope, soil, seasonal conditions, neighbouring land,
            local rules and qualified review. Eden can help you explore a concept, but it does not authorise construction.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <label className="flex items-start gap-3"><Checkbox data-testid="safety-check-1" checked={c1} onCheckedChange={setC1} />
            <span>I understand this unlocks <strong>concept sketching only</strong> — it is not approval to dig, dam, divert water or build earthworks.</span></label>
          <label className="flex items-start gap-3"><Checkbox data-testid="safety-check-2" checked={c2} onCheckedChange={setC2} />
            <span>I will consult a qualified civil / hydrological / geotechnical professional before any construction.</span></label>
          <label className="flex items-start gap-3"><Checkbox data-testid="safety-check-3" checked={c3} onCheckedChange={setC3} />
            <span>I will check local water-rights and permitting rules before storing, diverting, or abstracting water.</span></label>
        </div>
        <DialogFooter>
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onOpenChange(false)} data-testid="safety-cancel-btn">Not now</Button>
          <Button className="eden-btn-primary rounded-full" disabled={!ok} onClick={onConfirm} data-testid="safety-confirm-btn">I understand — enable concept sketching</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Fire safety gate -----------------------------------------------------
function FireSafetyGate({ open, onOpenChange, onConfirm, currentAck }) {
  const [c1, setC1] = useState(false); const [c2, setC2] = useState(false); const [c3, setC3] = useState(false);
  const [obs1, setObs1] = useState(""); const [obs2, setObs2] = useState(""); const [obs3, setObs3] = useState("");
  const [notes, setNotes] = useState("");
  const ok = c1 && c2 && c3;
  const retardant = PLANTS.filter(p => p.fire_role === "retardant").slice(0, 6);
  const firebreak = PLANTS.filter(p => p.fire_role === "firebreak");
  const fuelRisk = PLANTS.filter(p => p.fire_role === "fuel_risk");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="fire-safety-gate-dialog" className="bg-[color:var(--parchment-soft)] max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]">Fire-resilient planting check</DialogTitle>
          <DialogDescription className="text-[color:var(--ink-soft)]">
            Before dense planting, consider buildings, access, prevailing wind, fuel continuity, spacing, maintenance
            and current local fire guidance. This check supports safer planning; it is not a fire-safety certification.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <label className="flex items-start gap-3"><Checkbox data-testid="fire-check-1" checked={c1} onCheckedChange={setC1} />
            <span>I will check local Portuguese fire rules and emergency guidance for this site.</span></label>
          <label className="flex items-start gap-3"><Checkbox data-testid="fire-check-2" checked={c2} onCheckedChange={setC2} />
            <span>I understand that vegetation spacing, access, maintenance and fuel management need site-specific assessment.</span></label>
          <label className="flex items-start gap-3"><Checkbox data-testid="fire-check-3" checked={c3} onCheckedChange={setC3} />
            <span>I will seek qualified local advice before relying on this plan for fire safety decisions.</span></label>
        </div>
        <div className="mt-4 parchment-card rounded-xl p-3">
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Observation prompts — non-prescriptive</div>
          <div className="mt-2 space-y-3 text-sm">
            <div><Label className="text-xs">Where could a fire vehicle or people safely access and turn?</Label>
              <Textarea data-testid="fire-obs-1" value={obs1} onChange={e => setObs1(e.target.value)} rows={2} className="mt-1 bg-white/60" /></div>
            <div><Label className="text-xs">Which areas become driest, windiest or most fuel-heavy in summer?</Label>
              <Textarea data-testid="fire-obs-2" value={obs2} onChange={e => setObs2(e.target.value)} rows={2} className="mt-1 bg-white/60" /></div>
            <div><Label className="text-xs">Where are the buildings, neighbours, evacuation routes, water points and maintained edges?</Label>
              <Textarea data-testid="fire-obs-3" value={obs3} onChange={e => setObs3(e.target.value)} rows={2} className="mt-1 bg-white/60" /></div>
          </div>
        </div>
        <div className="mt-4 parchment-card rounded-xl p-3">
          <div className="flex items-center justify-between">
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Fire-retardant &amp; firebreak plants — regenerative guidance</div>
            <span className="chip chip-warn">not a substitute for local assessment</span>
          </div>
          <p className="text-xs text-[color:var(--ink-soft)] mt-2">
            Traditional Iberian regenerative practice uses a layered edge: kept-green ground → dense retardant band → living firebreak hedge on the windward side. Volatile-oil scrub (rosemary, lavender, cistus) sits away from structures.
          </p>
          <div className="grid sm:grid-cols-3 gap-2 mt-3 text-xs">
            <div><div className="chip">Retardant (near structures)</div>
              <ul className="mt-1 space-y-0.5">{retardant.map(p => <li key={p.id}>{p.common} <em className="text-[color:var(--ink-soft)]">({p.latin.split(" ")[0]})</em></li>)}</ul></div>
            <div><div className="chip">Living firebreak hedge</div>
              <ul className="mt-1 space-y-0.5">{firebreak.map(p => <li key={p.id}>{p.common}</li>)}</ul>
              <div className="text-[color:var(--ink-soft)] italic mt-1">Windward, dense, kept moist/green.</div></div>
            <div><div className="chip chip-danger">Fuel-load risk — place away from homes</div>
              <ul className="mt-1 space-y-0.5">{fuelRisk.map(p => <li key={p.id}>{p.common}</li>)}</ul></div>
          </div>
          <p className="text-[10px] text-[color:var(--ink-soft)] mt-2">Evidence: Practitioner Observation from regenerative/syntropic/permaculture Mediterranean literature. Not engineering, not legal, not emergency advice.</p>
        </div>
        <div className="mt-4"><Label className="text-xs">Optional notes for the record</Label>
          <Textarea data-testid="fire-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="mt-1 bg-white/60" /></div>
        {currentAck?.acknowledged && (
          <div className="mt-2 text-[10px] text-[color:var(--ink-soft)]">Previously acknowledged {new Date(currentAck.at).toLocaleString()}. Confirming again will update the timestamp.</div>
        )}
        <DialogFooter>
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onOpenChange(false)} data-testid="fire-cancel-btn">Not now</Button>
          <Button className="eden-btn-primary rounded-full" disabled={!ok} data-testid="fire-confirm-btn"
            onClick={() => onConfirm({ acknowledged: true, at: new Date().toISOString(), notes, observations: { access: obs1, dry_windy: obs2, buildings_routes: obs3 } })}>
            I acknowledge — record fire check
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Plant library (with inspector) ---------------------------------------
function PlantLibrary({ selected, onToggle, onInspect }) {
  const [filter, setFilter] = useState("");
  const filtered = PLANTS.filter(p =>
    !filter || p.common.toLowerCase().includes(filter.toLowerCase()) ||
    p.latin.toLowerCase().includes(filter.toLowerCase()) || p.stratum.toLowerCase().includes(filter.toLowerCase()));
  return (
    <div>
      <input data-testid="plant-search-input" value={filter} onChange={e => setFilter(e.target.value)}
        placeholder="Search plants (18 curated demo records)" className="w-full bg-white/60 border border-[color:var(--stone-dark)] rounded-lg px-3 py-2 text-sm mb-3" />
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map(p => {
          const isSel = selected?.includes(p.id);
          return (
            <div key={p.id} className="parchment-card rounded-2xl p-4" data-testid={`plant-card-${p.id}`}>
              <div className="flex items-start justify-between">
                <div><div className="serif text-lg text-[color:var(--forest-dark)]">{p.common}</div>
                  <div className="italic text-xs text-[color:var(--ink-soft)]">{p.latin}</div></div>
                {p.protected && <span className="chip chip-warn">protected</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                <span className="chip">{p.stratum}</span><span className="chip">{p.lifecycle}</span>
                <span className="chip">water: {p.water}</span><span className="chip">{p.evidence}</span>
              </div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">{p.notes}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant={isSel ? "default" : "outline"} className={isSel ? "eden-btn-primary rounded-full" : "eden-btn-ghost rounded-full"}
                  onClick={() => onToggle(p.id)} data-testid={`plant-toggle-${p.id}`}>{isSel ? "In my shortlist" : "Add to shortlist"}</Button>
                <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onInspect(p.id)} data-testid={`plant-inspect-${p.id}`}>Inspect</Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---- Syntropic planner ----------------------------------------------------
function SyntropicPlanner({ row, onChange }) {
  const r = row || DEFAULT_SYNTROPIC_ROW;
  function removeMember(idx) { onChange({ ...r, members: r.members.filter((_, i) => i !== idx) }); }
  function updateMember(idx, patch) { onChange({ ...r, members: r.members.map((m, i) => i === idx ? { ...m, ...patch } : m) }); }
  function addMember() { onChange({ ...r, members: [...r.members, { plantId: PLANTS[0].id, role: "New role", spacing: 2, note: "" }] }); }
  const byStratum = STRATA.map(s => ({ stratum: s, members: r.members.filter(m => PLANT_MAP[m.plantId]?.stratum === s) }));
  return (
    <div>
      <div className="parchment-card rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div><div className="serif text-xl text-[color:var(--forest-dark)]">{r.name}</div>
            <div className="text-xs text-[color:var(--ink-soft)]">{r.length_m ? `Length ${r.length_m} m · ` : ""}{r.spacing_m ? `avg spacing ${r.spacing_m} m · ` : ""}edit the one demo row below</div></div>
          <Button size="sm" onClick={addMember} className="eden-btn-primary rounded-full" data-testid="syntropic-add-member-btn">+ Add member</Button>
        </div>
        <div className="mt-4 grid sm:grid-cols-5 gap-2 text-xs">
          {byStratum.map(b => (
            <div key={b.stratum} className="bg-white/60 rounded-lg p-2 border border-[color:var(--stone-dark)]">
              <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">{b.stratum}</div>
              <div className="mt-1 space-y-1">
                {b.members.length === 0 && <div className="text-[color:var(--ink-soft)] italic">—</div>}
                {b.members.map((m, i) => <div key={i} className="text-[color:var(--forest-dark)]">{PLANT_MAP[m.plantId]?.common}</div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {r.members.map((m, i) => (
          <div key={i} className="parchment-card rounded-xl p-3 grid sm:grid-cols-5 gap-2 items-center" data-testid={`syntropic-member-${i}`}>
            <select value={m.plantId} onChange={e => updateMember(i, { plantId: e.target.value })} className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm">
              {PLANTS.map(pp => <option key={pp.id} value={pp.id}>{pp.common} — {pp.stratum}</option>)}
            </select>
            <input value={m.role} onChange={e => updateMember(i, { role: e.target.value })} className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm" />
            <input type="number" value={m.spacing ?? ""} onChange={e => updateMember(i, { spacing: e.target.value === "" ? undefined : Number(e.target.value) })} className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm" placeholder="spacing m" />
            <input value={m.note || ""} onChange={e => updateMember(i, { note: e.target.value })} className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm" placeholder="note" />
            <button onClick={() => removeMember(i)} className="text-xs text-[color:var(--terracotta)] underline">remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Timeline (bar diagram, complements the canvas succession) ------------
function Timeline() {
  const years = [0, 1, 3, 5, 10];
  const descriptions = {
    0: "Prepared ground, pioneers sown, water tracks marked. Structure not built.",
    1: "Ground cover established, first pioneers stabilising soil. Some pruning already.",
    3: "Medium canopy shrubs contributing yield. Water concept reviewed by engineer if being built.",
    5: "Row is filling in. Emergent long-cycle trees establishing. Biomass loops maturing.",
    10: "Row behaves as a young forest garden. Yields diversified. Design keeps evolving.",
  };
  return (
    <div className="grid sm:grid-cols-5 gap-3">
      {years.map(y => (
        <div key={y} className="parchment-card rounded-2xl p-4" data-testid={`timeline-year-${y}`}>
          <div className="serif text-3xl text-[color:var(--forest-dark)]">Year {y}</div>
          <svg viewBox="0 0 120 80" className="w-full mt-2">
            <line x1="0" y1="72" x2="120" y2="72" stroke="#8a7f65" />
            {Array.from({ length: 5 }).map((_, i) => {
              const growth = Math.min(1, (y + 1) / 11) * (0.6 + i * 0.08);
              const h = 8 + growth * 55;
              return <rect key={i} x={10 + i * 22} y={72 - h} width="10" height={h} fill={["#6B8F5A", "#3B7B7E", "#C97455", "#E5A64C", "#C88BA0"][i]} opacity="0.8" rx="2" />;
            })}
          </svg>
          <p className="text-xs text-[color:var(--ink-soft)] mt-2">{descriptions[y]}</p>
        </div>
      ))}
    </div>
  );
}

// ---- Make it real deck ----------------------------------------------------
function DeckCard({ card, st, onStatus, onLearn }) {
  const [note, setNote] = useState(st?.note || "");
  const timer = useRef(null);
  const latest = useRef({ note, onStatus, id: card.id });
  latest.current = { note, onStatus, id: card.id };
  useEffect(() => () => { if (timer.current) { clearTimeout(timer.current); const { note: n, onStatus: fn, id } = latest.current; fn(id, { note: n }); } }, []);
  const status = st?.status;
  function onNoteChange(v) { setNote(v); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => onStatus(card.id, { note: v }), 700); }
  function onNoteBlur() { if (timer.current) { clearTimeout(timer.current); timer.current = null; } onStatus(card.id, { note }); }
  return (
    <div className="bg-white/60 border border-[color:var(--stone-dark)] rounded-xl p-3" data-testid={`deck-card-${card.id}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="serif text-base text-[color:var(--forest-dark)]">{card.title}</div>
        <div className="flex gap-1 flex-shrink-0 flex-wrap justify-end">
          {card.blocked && <span className="chip chip-danger">blocked</span>}
          {!card.blocked && status === "done" && <span className="chip">done</span>}
          {!card.blocked && status === "postponed" && <span className="chip chip-warn">postponed</span>}
        </div>
      </div>
      <p className="text-sm text-[color:var(--ink-soft)] mt-1">{card.why}</p>
      <p className="text-sm mt-2"><span className="uppercase tracking-widest text-xs text-[color:var(--moss)]">next · </span>{card.action}</p>
      {card.fieldNote && <p className="hand text-base text-[color:var(--forest)] mt-2">{card.fieldNote}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="chip">{card.evidence}</span>
        {card.designKey && <button onClick={() => onLearn(card.designKey)} className="text-xs underline text-[color:var(--forest)] tap" data-testid={`deck-learn-${card.id}`}>Design Key →</button>}
      </div>
      {card.blocked && <p className="text-sm mt-2" style={{ color: "#7a3620" }}>{card.blockReason}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button disabled={card.blocked} onClick={() => onStatus(card.id, { status: status === "done" ? null : "done" })} className="text-xs px-3.5 py-2 rounded-full eden-btn-ghost disabled:opacity-40" data-testid={`deck-done-${card.id}`}>Done</button>
        <button disabled={card.blocked} onClick={() => onStatus(card.id, { status: status === "postponed" ? null : "postponed" })} className="text-xs px-3.5 py-2 rounded-full eden-btn-ghost disabled:opacity-40" data-testid={`deck-postpone-${card.id}`}>Postpone</button>
        <input value={note} placeholder="optional note" onChange={e => onNoteChange(e.target.value)} onBlur={onNoteBlur} className="flex-1 min-w-[120px] bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-xs" data-testid={`deck-note-${card.id}`} />
      </div>
    </div>
  );
}
function MakeItRealDeck({ sections, deckState, onStatus, onLearn }) {
  const [open, setOpen] = useState(true);
  const blocked = sections.flatMap(s => s.cards).filter(c => c.blocked);
  return (
    <div id="calm-next-steps" className="parchment-card rounded-2xl p-4 mt-4 scroll-anchor" data-testid="make-it-real-deck">
      <div className="flex items-center justify-between gap-3">
        <div><div className="serif text-xl text-[color:var(--forest-dark)] flex items-center gap-2">Calm next steps <LeafSprig /></div>
          <div className="text-xs text-[color:var(--ink-soft)]">Suggested actions are grouped by phase. Read the reason and prerequisites before acting; completion does not confirm a measurement or professional review. Blocked safety warnings stay visible when folded.</div></div>
        <button onClick={() => setOpen(o => !o)} data-testid="deck-toggle-btn" className="text-xs underline text-[color:var(--forest)] flex-shrink-0" aria-expanded={open}>{open ? "Fold away" : "Open deck"}</button>
      </div>
      {blocked.length > 0 && (
        <div className="mt-3 space-y-1" data-testid="deck-blocked-strip">
          {blocked.map(c => <div key={c.id} className="text-xs flex gap-2 items-start" style={{ color: "#7a3620" }}><span className="chip chip-danger flex-shrink-0">blocked</span><span>{c.title} — {c.blockReason}</span></div>)}
        </div>
      )}
      {open && sections.map(s => (
        <div key={s.id} className="mt-4" data-testid={`deck-section-${s.id}`}>
          <div className="divider-leaf mb-2"><span className="text-xs uppercase tracking-widest">{s.label}</span></div>
          <div className="grid md:grid-cols-2 gap-3">{s.cards.map(c => <DeckCard key={c.id} card={c} st={deckState?.[c.id]} onStatus={onStatus} onLearn={onLearn} />)}</div>
        </div>
      ))}
    </div>
  );
}

// ---- Read the land — field observation panel ------------------------------
function ReadTheLandPanel({ panel, onClose, onSave, onDelete, onArmMove }) {
  const [draft, setDraft] = useState(panel?.draft || null);
  useEffect(() => { setDraft(panel?.draft || null); }, [panel]);
  if (!panel || !draft) return null;
  const meta = OBS_TYPE_MAP[draft.obsType];
  return (
    <Dialog open={!!panel} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="bg-[color:var(--parchment-soft)] max-w-2xl max-h-[85vh] overflow-y-auto" data-testid="obs-panel">
        <DialogHeader>
          <DialogTitle className="serif text-2xl text-[color:var(--forest-dark)] flex items-center gap-2">Read the land <LeafSprig /></DialogTitle>
          <DialogDescription className="text-[color:var(--ink-soft)]">Mark what you notice. A living landscape changes through the day and seasons, so observations can be updated whenever you return.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {OBS_GROUPS.map(g => (
            <div key={g.id}>
              <div className="divider-leaf mb-2"><span className="text-xs uppercase tracking-widest flex items-center gap-2">{g.label} <LeafSprig /></span></div>
              <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label={g.label}>
                {OBS_TYPES.filter(t => t.category === g.id).map(t => (
                  <button key={t.key} onClick={() => setDraft({ ...draft, obsType: t.key })} aria-pressed={draft.obsType === t.key} data-testid={`obs-type-${t.key}-btn`}
                    className={`text-left px-3 py-2 rounded-xl border transition-colors ${draft.obsType === t.key ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>
                    <div className="text-sm font-medium">{t.label}</div>
                    <div className={`text-xs mt-0.5 ${draft.obsType === t.key ? "text-white/80" : "text-[color:var(--ink-soft)]"}`}>{t.explanation}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div>
            <Label className="text-sm">Observation status</Label>
            <div className="flex gap-2 mt-1">
              {OBS_STATUS.map(s => (
                <button key={s.id} onClick={() => setDraft({ ...draft, status: s.id })} aria-pressed={draft.status === s.id} data-testid={`obs-status-${s.id}-btn`}
                  className={`text-sm px-4 py-2 rounded-full border ${draft.status === s.id ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>{s.label}</button>
              ))}
            </div>
            {draft.status === "needs_checking" && <p className="text-xs text-[color:var(--ink-soft)] mt-1">Kept as something to verify — never treated as confirmed site knowledge.</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label htmlFor="obs-season" className="text-sm">Season</Label>
              <select id="obs-season" data-testid="obs-season-select" value={draft.season} onChange={e => setDraft({ ...draft, season: e.target.value })} className="mt-1 w-full bg-white/60 border border-[color:var(--stone-dark)] rounded-lg px-3 py-2 text-sm">
                {OBS_SEASONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select></div>
            <div><Label htmlFor="obs-date" className="text-sm">Observation date</Label>
              <Input id="obs-date" type="date" data-testid="obs-date-input" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} className="mt-1 bg-white/60" /></div>
          </div>
          {meta?.hasWindDir && (
            <div><Label className="text-sm">Wind usually comes from:</Label>
              <div className="flex flex-wrap gap-1.5 mt-1" role="radiogroup" aria-label="Wind direction">
                {WIND_DIRECTIONS.map(d => (
                  <button key={d} onClick={() => setDraft({ ...draft, windDir: d })} aria-pressed={(draft.windDir || "Unknown") === d} data-testid={`obs-wind-${d}-btn`}
                    className={`text-xs px-3 py-2 rounded-full border ${(draft.windDir || "Unknown") === d ? "bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]" : "eden-btn-ghost"}`}>{d}</button>
                ))}
              </div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">Wind can change with weather, season, slope and vegetation. Record the pattern you actually notice.</p></div>
          )}
          <div><Label htmlFor="obs-note" className="text-sm">Short note <span className="text-[color:var(--ink-soft)]">(optional)</span></Label>
            <Textarea id="obs-note" data-testid="obs-note-input" rows={2} value={draft.note} onChange={e => setDraft({ ...draft, note: e.target.value })} className="mt-1 bg-white/60" /></div>
          <p className="text-xs text-[color:var(--ink-soft)]">An observation is something you recorded. It is not a survey result, professional assessment or automatic conclusion.</p>
        </div>
        <DialogFooter className="flex-wrap gap-2">
          {panel.mode === "edit" && (
            <>
              <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onArmMove(draft.id)} data-testid="obs-move-btn">Move marker</Button>
              <Button variant="outline" className="rounded-full border-[color:var(--terracotta)] text-[color:var(--terracotta)]" onClick={() => onDelete(draft.id)} data-testid="obs-delete-btn">Delete</Button>
            </>
          )}
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={onClose} data-testid="obs-cancel-btn">Cancel</Button>
          <Button className="eden-btn-primary rounded-full" onClick={() => onSave(draft)} data-testid="obs-save-btn">{panel.mode === "edit" ? "Save changes" : "Save observation"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Workspace top-level --------------------------------------------------
export default function Workspace() {
  const { id } = useParams();
  return <ProjectWorkspace key={id} id={id} />;
}

function ProjectWorkspace({ id }) {
  const navigate = useNavigate();
  const { t: tr } = useI18n();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [saveStatus, setSaveStatus] = useState("saved");
  const [saveFail, setSaveFail] = useState(null);
  const [copying, setCopying] = useState(false);
  const latestState = useRef(null);
  const loaded = useRef(null);
  const pendingSections = useRef(new Map());
  const saveQueue = useRef(Promise.resolve());
  const saveVersion = useRef(0);
  const [gateOpen, setGateOpen] = useState(false);
  const [fireGateOpen, setFireGateOpen] = useState(false);
  const [obsPanel, setObsPanel] = useState(null);
  const [moveObsId, setMoveObsId] = useState(null);
  const [learningKey, setLearningKey] = useState(null);
  const [microKey, setMicroKey] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [whisperIdx, setWhisperIdx] = useState(0);
  const [tipIdx, setTipIdx] = useState(0);
  const [t0] = useState(Date.now());
  // canvas interaction
  const [stamp, setStamp] = useState(null);
  const [yearIdx, setYearIdx] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);
  const [activeFinding, setActiveFinding] = useState(null);
  const [inspectId, setInspectId] = useState(null);
  const [howtoSystem, setHowtoSystem] = useState(null);
  // undo/redo
  const undoStack = useRef([]);
  const redoStack = useRef([]);
  const [, setHistTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    function hydrate(p, fromCache) {
      if (cancelled) return;
      setProject(p);
      if (!fromCache) cacheProject(p);
      loaded.current = { loadedProject: p, verified: !fromCache };
      latestState.current = p.state || {};
      setState(latestState.current);
      setSaveStatus(fromCache ? "failed" : "saved");
      setSaveFail(fromCache ? "save.cacheCopy" : null);
    }
    (async () => {
      try { hydrate(await getProject(id), false); }
      catch {
        const cached = readCache(id);
        if (cached) hydrate(cached, true);
        else if (!cancelled) toast.error("Could not load");
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => { const t = setInterval(() => setWhisperIdx(i => (i + 1) % WHISPERS.length), 12000); return () => clearInterval(t); }, []);
  useEffect(() => { const t = setInterval(() => setTipIdx(i => (i + 1) % EDEN_TIPS.length), 9000); return () => clearInterval(t); }, []);

  const persist = useCallback((patch) => {
    const version = ++saveVersion.current;
    for (const [key, value] of Object.entries(patch)) {
      const conflictRevision = pendingSections.current.get(key)?.conflictRevision;
      pendingSections.current.set(key, { value, version, conflictRevision });
    }
    latestState.current = { ...latestState.current, ...patch };
    setState(latestState.current);
    setSaveStatus("saving");

    const overlay = (base, pending) => ({
      ...base,
      ...Object.fromEntries([...pending].map(([key, entry]) => [key, entry.value])),
    });
    const task = saveQueue.current.catch(() => {}).then(async () => {
      const pending = new Map(pendingSections.current);
      try {
        const base = loaded.current.loadedProject;
        const expected = overlay(base.state, pending);
        const changes = diffState(base.state, expected);
        const conflicts = [...pending].filter(([key, entry]) =>
          entry.conflictRevision !== undefined && Object.hasOwn(changes.set, key));
        if (conflicts.length) {
          const sections = conflicts.map(([key]) => key);
          const baseRevision = Math.min(...conflicts.map(([, entry]) => entry.conflictRevision));
          const where = saveDraft(id, { ...changes, baseRevision, reason: "conflict", sections });
          throw new ConflictError(sections, base.revision, where);
        }

        const updated = await updateProject(id, { state: expected }, loaded.current);
        loaded.current = { loadedProject: updated, verified: true };
        const serverChanges = diffState(expected, updated.state);
        for (const [key, entry] of pendingSections.current) {
          if (pending.get(key)?.version === entry.version) {
            pendingSections.current.delete(key);
          } else if (Object.hasOwn(serverChanges.set, key) || serverChanges.unset.includes(key)) {
            // The queued edit was made before this newer section became visible.
            entry.conflictRevision ??= base.revision;
          }
        }
        latestState.current = overlay(updated.state, pendingSections.current);
        setState(latestState.current);
        setProject(updated);
        cacheProject(updated);
        if (version === saveVersion.current) { setSaveStatus("saved"); setSaveFail(null); }
      } catch (err) {
        if (version === saveVersion.current) { setSaveStatus("failed"); setSaveFail(saveFailKey(err)); }
      }
    });
    saveQueue.current = task;
    return task;
  }, [id]);

  async function makeMine() {
    if (saveStatus !== "saved" || copying) return;
    setCopying(true);
    try {
      const copy = { ...JSON.parse(JSON.stringify(latestState.current)), demo: false,
        templateOrigin: { name: project.name, reviewRequired: true },
        waterSafetyAck: false, fireSafetyAck: null };
      const created = await createProject({ name: "My land — from demo", pathway: project.pathway, state: copy });
      cacheProject(created);
      navigate(`/project/${created.id}/workspace`);
    } catch { toast.error("Could not create your copy. Try again."); setCopying(false); }
  }

  const canvasFeatures = state?.canvas?.features || [];

  const commitFeatures = useCallback((next) => {
    undoStack.current.push(state?.canvas?.features || []);
    if (undoStack.current.length > 60) undoStack.current.shift();
    redoStack.current = [];
    setHistTick(t => t + 1);
    persist({ canvas: { ...(state?.canvas || {}), features: next } });
  }, [state, persist]);

  const undo = useCallback(() => {
    const prev = undoStack.current.pop();
    if (prev === undefined) return;
    redoStack.current.push(state?.canvas?.features || []);
    setHistTick(t => t + 1);
    persist({ canvas: { ...(state?.canvas || {}), features: prev } });
  }, [state, persist]);

  const redo = useCallback(() => {
    const nx = redoStack.current.pop();
    if (nx === undefined) return;
    undoStack.current.push(state?.canvas?.features || []);
    setHistTick(t => t + 1);
    persist({ canvas: { ...(state?.canvas || {}), features: nx } });
  }, [state, persist]);

  const context = useMemo(() => state ? analyseContext(state) : null, [state]);
  const unknowns = useMemo(() => state ? collectUnknowns(state.intake || {}) : [], [state]);
  const priorities = useMemo(() => state ? computePriorities(state) : [], [state]);
  const plan = useMemo(() => state ? ninetyDayPlan(state) : [], [state]);
  const findings = useMemo(() => state ? regenerate(state) : [], [state]);
  const gateSatisfied = !!state?.waterSafetyAck;
  const fireAck = !!state?.fireSafetyAck?.acknowledged;
  const showOliveStarter = isOliveGroveCompanionRowAvailable(state);
  const oliveStarterApplied = hasOliveGroveCompanionRow(state);
  const deckSections = useMemo(() => state ? makeItRealDeck(state) : [], [state]);
  const hasIntakeAnswers = useMemo(() => Object.values(state?.intake || {}).some(v => v && typeof v === "object" && Object.keys(v).length > 0), [state]);
  const inspectPlant = inspectId ? PLANT_MAP[inspectId] : null;

  function openLearning(k) { setLearningKey(k); setMicroKey(null); setDrawerOpen(true); }
  function openMicro(k) { setMicroKey(k); setLearningKey(null); setDrawerOpen(true); }

  function toggleShortlist(pid) {
    const cur = state?.shortlist || [];
    const nx = cur.includes(pid) ? cur.filter(x => x !== pid) : [...cur, pid];
    persist({ shortlist: nx });
  }
  function applyOliveStarter() {
    if (!canApplyOliveGroveCompanionRow(state)) { toast.warning("Complete the Fire-resilient planting check before applying this planting pilot."); setFireGateOpen(true); return; }
    persist(applyOliveGroveCompanionRow(state)); toast.success("Olive-grove companion-row starter applied");
  }
  function removeOliveStarter() { persist(removeOliveGroveCompanionRow(state)); toast.message("Starter pattern removed; unrelated edits were kept"); }

  function placeSystem(sysId, x, y) {
    commitFeatures([...canvasFeatures, ...instantiateSystem(sysId, x, y)]);
    setStamp(null);
    toast.success(`${SYSTEM_MAP[sysId]?.title} added — adapt it to your land`);
  }
  function updateSite(patch) {
    const site = { ...state.site, ...patch };
    const k = sitePxPerM(site) / sitePxPerM(state.site);
    const m2 = Math.round(site.width_m * site.depth_m);
    const intake = state.intake || {};
    persist({
      site, canvas: { ...(state.canvas || {}), features: rescaleFeatures(canvasFeatures, k) },
      intake: { ...intake, locate: { ...(intake.locate || {}), area_m2: m2, area_ha: Math.round(m2 / 100) / 100 } },
    });
  }
  function addFinding(f) {
    if (!f.add) return;
    commitFeatures([...canvasFeatures, ...f.add()]);
    toast.success("Added to your design");
  }

  if (!project || !state) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  const yearStop = YEAR_STOPS[yearIdx];
  const mode = getDesignMode(state.canvas?.designMode);

  return (
    <div className="min-h-screen">
      <Nav project={project} right={
        <div className="flex items-center gap-2 text-xs text-[color:var(--ink-soft)]">
          <span role="status" data-testid="workspace-save-status">{saveStatus === "saving" ? tr("save.saving") : saveStatus === "failed" ? tr(saveFail || "save.failed.memory") : tr("save.saved")}</span>
          {saveStatus === "failed" && <button type="button" className="underline min-h-[32px]" onClick={() => persist({})} data-testid="workspace-retry-save">{tr("save.retry")}</button>}
          <Link to={`/project/${id}/summary`} className="eden-btn-primary rounded-full px-3 py-1.5 text-xs" data-testid="workspace-open-summary">Regeneration plan →</Link>
        </div>
      }/>
      <section className="design-workspace mx-auto px-4 sm:px-6 py-5">
        {state.demo && <div className="parchment-card rounded-2xl p-4 mb-4 flex flex-wrap items-center justify-between gap-3" data-testid="demo-copy-panel"><div><strong>Explore this demonstration</strong><p className="text-sm">Start your own independent copy and review its sample assumptions.</p></div><Button className="eden-btn-primary rounded-full" disabled={copying || saveStatus !== "saved"} onClick={makeMine} data-testid="make-this-mine">{copying ? "Creating…" : "Make this mine"}</Button></div>}
        {state.templateOrigin?.reviewRequired && <div className="rounded-2xl p-4 mb-4 border border-[color:var(--honey)] bg-white/50" data-testid="template-assumptions"><strong>Demo assumptions need your review</strong><p className="text-sm mt-1">This independent project started from {state.templateOrigin.name}. Its site details, dimensions and design are illustrative assumptions until you check them for your land; none are measured by this copy.</p><Link className="inline-flex mt-3 underline text-[color:var(--forest)] min-h-[44px] items-center" to={`/project/${id}/intake`}>Review your land details →</Link></div>}
        <div className="mb-4"><p className="text-xs uppercase tracking-widest text-[color:var(--forest)]">Awakening Eden · Design table</p><h1 className="serif text-2xl sm:text-3xl mt-1 break-words" data-testid="workspace-project-title">{project.name}</h1><p className="text-sm mt-1 text-[color:var(--ink-soft)]">{state.site ? `${state.site.width_m} × ${state.site.depth_m} m · illustrative plot` : "Illustrative land concept · dimensions not surveyed"}</p></div>


        {state.quick && (
          <div className="flex flex-wrap gap-2 mb-4" data-testid="quick-project-chip">
            <span className="chip">Quick start · {typeLabel(state.quick.type)}</span>
            {(state.quick.goals || []).map(g => <span key={g} className="chip chip-water">{goalLabel(g)}</span>)}
          </div>
        )}

        <div className="mb-3 grid gap-2 max-w-3xl"><Tip id="canvasModes" /><Tip id="wSafety" tracks={["water"]} /></div>
        <fieldset className="mb-5" data-testid="design-modes">
          <legend className="serif text-xl text-[color:var(--forest-dark)]">What would you like to design?</legend>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            {DESIGN_MODES.map(option => <label key={option.id} className={`flex items-start gap-2 rounded-xl border p-3 cursor-pointer ${mode.id === option.id ? "border-[color:var(--forest)] bg-[color:var(--moss)]/15" : "border-[color:var(--stone-dark)] bg-white/50"}`}>
              <input type="radio" className="mt-1 accent-[color:var(--forest)]" name="designMode" value={option.id}
                checked={mode.id === option.id} onChange={() => persist({ canvas: { ...latestState.current.canvas, designMode: option.id } })} />
              <span><strong className="block text-sm text-[color:var(--forest-dark)]">{option.label}</strong>
                <span className="block mt-1 text-xs text-[color:var(--ink-soft)]">{option.description}</span></span>
            </label>)}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4">
            {mode.links.map(([route, label]) => <Link key={route} className="inline-flex items-center min-h-[44px] text-sm underline text-[color:var(--forest)]"
              to={`/project/${id}/${route}`}>{label}</Link>)}
          </div>
        </fieldset>

        <Tabs defaultValue="canvas" className="tabs-eden">
          <TabsList className="workspace-tabs bg-[color:var(--stone)] flex gap-1 p-1 rounded-full">
            {[["canvas", "Canvas"], ["context", "Context"], ["plants", "Plants"], ["syntropic", "Syntropic row"], ["timeline", "Timeline"], ["priorities", "Priorities"], ["plan", "90-day plan"]].map(([v, l]) =>
              <TabsTrigger key={v} value={v} data-testid={`workspace-tab-${v}`} className="rounded-full px-4 text-xs">{l}</TabsTrigger>)}
          </TabsList>

          <TabsContent value="canvas" className="mt-5">
            <div className="parchment-card design-table rounded-2xl p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="serif text-xl text-[color:var(--forest-dark)] flex items-center gap-2">Living canvas <LeafSprig /></div>
                  <a href="#calm-next-steps" data-testid="see-calm-next-steps-link" className="text-xs underline text-[color:var(--forest)] tap">calm next steps ↓</a>
                </div>
                <details className="safety-tools"><summary>Safety checks · {gateSatisfied && fireAck ? "acknowledged" : "review needed"}</summary>
                <div className="flex items-center gap-2 text-xs flex-wrap mt-2">
                  <span className={`chip ${gateSatisfied ? "" : "chip-warn"}`} data-testid="canvas-safety-status">Water/earthworks: {gateSatisfied ? "acknowledged" : "not acknowledged"}</span>
                  <span className={`chip ${fireAck ? "chip-warn" : "chip-danger"}`} data-testid="canvas-fire-status" style={fireAck ? { background: "rgba(229,166,76,0.22)", color: "#7a5514", borderColor: "rgba(229,166,76,0.6)" } : {}}>🜂 Fire check: {fireAck ? `completed ${new Date(state.fireSafetyAck.at).toLocaleDateString()}` : "not completed"}</span>
                  <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setGateOpen(true)} data-testid="open-safety-gate-btn">{gateSatisfied ? "Review water check" : "Water & earthworks check"}</Button>
                  <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setFireGateOpen(true)} data-testid="open-fire-gate-btn">{fireAck ? "Review fire check" : "Fire-resilient planting check"}</Button>
                </div></details>
              </div>

              {/* Succession slider + tools */}
              <div className="table-controls flex flex-wrap items-center justify-between gap-3 mb-3">
                <Tip id="ffGrow" tracks={["food_forest"]} className="w-full" />
                <div className="flex items-center gap-2 flex-wrap" data-testid="succession-slider">
                  <span className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)] flex items-center">See it grow <MicroTip term="succession" /></span>
                  <select className="mobile-stage-select" aria-label="See it grow" value={yearIdx} onChange={e => setYearIdx(Number(e.target.value))}>
                    {YEAR_STOPS.map(s => <option key={s.key} value={s.idx}>{s.label}</option>)}
                  </select>
                  <div className="stage-buttons flex gap-2">{YEAR_STOPS.map(s => (
                    <button key={s.key} onClick={() => setYearIdx(s.idx)} data-testid={`year-${s.key}-btn`}
                      className={`text-xs px-3 py-1.5 rounded-full border ${yearIdx === s.idx ? "bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]" : "eden-btn-ghost"}`}>{s.label}</button>
                  ))}</div>
                </div>
                <div className="flex items-center gap-2">
                  {stamp?.kind === "system" && (
                    <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setHowtoSystem(stamp.systemId)} data-testid="howto-active-btn">How do I build this?</Button>
                  )}
                  <button type="button" onClick={undo} disabled={undoStack.current.length === 0} data-testid="canvas-undo-btn" className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost disabled:opacity-40">↶ Undo</button>
                  <button type="button" onClick={redo} disabled={redoStack.current.length === 0} data-testid="canvas-redo-btn" className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost disabled:opacity-40">Redo ↷</button>
                  <Button size="sm" className="eden-btn-primary rounded-full" onClick={() => setRegenOpen(o => !o)} data-testid="regenerate-btn">🌱 Regenerate my design</Button>
                </div>
              </div>
              <p className="text-[11px] text-[color:var(--ink-soft)] -mt-1 mb-2">Showing <strong>{yearStop.label}</strong> — {STAGE_NOTE[yearIdx]} <span className="italic">Educational visualisation, not a prediction.</span></p>


              <Sheet open={paletteOpen} onOpenChange={setPaletteOpen}>
                <SheetContent side="bottom" className="max-h-[75dvh] rounded-t-2xl bg-[color:var(--parchment-soft)] overflow-y-auto"
                  onCloseAutoFocus={event => {
                    event.preventDefault();
                    const target = stamp
                      ? document.querySelector("[data-placement] [data-plan-x]")
                      : document.querySelector('[data-testid="canvas-library-btn"]');
                    target?.focus({ preventScroll: true });
                  }}>
                  <SheetHeader><SheetTitle className="serif text-2xl">Design library</SheetTitle><SheetDescription>Choose an element, then tap the plan or enter a position.</SheetDescription></SheetHeader>
                  <Palette stamp={stamp} mode={mode} onPick={it => { setStamp(it); setPaletteOpen(false); }} fireAck={fireAck} waterAck={gateSatisfied} onHowTo={setHowtoSystem} />
                </SheetContent>
              </Sheet>
              <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)] items-start">
                <aside className="hidden xl:block">
                  <Palette stamp={stamp} mode={mode} onPick={setStamp} fireAck={fireAck} waterAck={gateSatisfied} onHowTo={setHowtoSystem} draggable />
                </aside>
                <div className="min-w-0"><Canvas features={canvasFeatures} safetyAck={gateSatisfied} fireAck={fireAck}
                  underlay={state.canvas?.underlay}
                  onUnderlay={(patch) => persist({ canvas: { ...(state.canvas || {}), features: canvasFeatures, underlay: { ...(state.canvas?.underlay || {}), ...patch } } })}
                  onNeedFireAck={() => { toast.warning("Complete the Fire-resilient planting check before adding this element."); setFireGateOpen(true); }}
                  onNeedWaterAck={() => { toast.warning("Water/earthworks safety acknowledgement required before adding water concepts."); setGateOpen(true); }}
                  onPlaceObs={({ cx, cy }) => setObsPanel({ mode: "new", draft: { obsType: "morning_sun", status: "seen", season: "not_recorded", date: todayISO(), note: "", windDir: "Unknown", cx, cy } })}
                  onEditObs={(f) => setObsPanel({ mode: "edit", draft: { ...f, windDir: f.windDir || "Unknown" } })}
                  moveObsId={moveObsId}
                  onMoveDone={(x, y) => { commitFeatures(moveObservation(canvasFeatures, moveObsId, x, y)); setMoveObsId(null); toast.success("Observation moved"); }}
                  onChange={commitFeatures}
                  stamp={stamp} onClearStamp={() => setStamp(null)} onPlaceSystem={placeSystem}
                  onInspect={(pid) => setInspectId(pid)}
                  onOpenLibrary={() => setPaletteOpen(true)} yearIdx={yearIdx} highlight={activeFinding?.target} site={state.site} /></div>
              </div>
            </div>

            {regenOpen && (
              <RegeneratePanel findings={findings} onAdd={addFinding} onFocus={setActiveFinding}
                onWhy={(f) => toast.message(f.why)} onAlternative={(f) => toast.message(f.alternative)} onLearn={openMicro} />
            )}

            {state.site && (
              <DemoVision art={state.demoArt} site={state.site}
                onSave={(art) => { persist({ demoArt: art }); toast.success("Labels saved"); }}
                onSite={updateSite} />
            )}
            {/* Eden Tip */}
            <div className="rounded-2xl px-4 py-2.5 mb-3 flex items-center gap-3" style={{ background: "rgba(107,143,90,0.12)", border: "1px solid rgba(107,143,90,0.3)" }} data-testid="eden-tip">
              <span className="uppercase tracking-widest text-[10px] text-[color:var(--moss)] flex-shrink-0">Eden Tip</span>
              <span className="hand text-lg text-[color:var(--forest-dark)]">{EDEN_TIPS[tipIdx]}</span>
            </div>


              {showOliveStarter && (
                <div className="mb-3 rounded-xl border border-[color:var(--stone-dark)] bg-white/50 p-3" data-testid="olive-starter-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-[200px] flex-1">
                      <div className="serif text-lg text-[color:var(--forest-dark)]">{OLIVE_GROVE_COMPANION_ROW.title}</div>
                      <p className="mt-1 text-xs text-[color:var(--ink-soft)]"><strong>{OLIVE_GROVE_COMPANION_ROW.truthLabel}</strong> {OLIVE_GROVE_COMPANION_ROW.description}</p>
                    </div>
                    {oliveStarterApplied
                      ? <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={removeOliveStarter} data-testid="remove-olive-starter-btn">Remove starter</Button>
                      : <Button size="sm" className="eden-btn-primary rounded-full" onClick={applyOliveStarter} data-testid="apply-olive-starter-btn">Apply planting pilot</Button>}
                  </div>
                  {!fireAck && <p className="mt-2 text-xs" style={{ color: "#7a3620" }}>Complete the Fire-resilient planting check before applying this pilot.</p>}
                </div>
              )}
        <div className="parchment-card rounded-2xl px-4 py-3 mb-4 flex items-start justify-between gap-4" data-testid="eden-whisper">
          <div>
            <div className="uppercase tracking-widest text-xs text-[color:var(--moss)]">Eden Whisper — {WHISPERS[whisperIdx].kind}</div>
            <div className="hand text-lg text-[color:var(--forest-dark)] mt-1">{WHISPERS[whisperIdx].text}</div>
          </div>
          <button onClick={() => setWhisperIdx(i => (i + 1) % WHISPERS.length)} className="text-xs underline text-[color:var(--ink-soft)] tap" data-testid="whisper-next-btn">next</button>
        </div>

            <MakeItRealDeck sections={deckSections} deckState={state.deck}
              onStatus={(cid, patch) => persist({ deck: { ...(state.deck || {}), [cid]: { ...(state.deck?.[cid] || {}), ...patch } } })} onLearn={openLearning} />
          </TabsContent>

          <TabsContent value="context" className="mt-5">
            <div className="grid md:grid-cols-3 gap-4">
              {[["Opportunities", context.opportunities, "chip"], ["Constraints", context.constraints, "chip-warn"], ["Conflicts", context.conflicts, "chip-danger"]].map(([t, arr, cls]) => (
                <div key={t} className="parchment-card rounded-2xl p-4">
                  <div className="serif text-xl text-[color:var(--forest-dark)]">{t}</div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {arr.length === 0 ? <li className="text-[color:var(--ink-soft)] italic">{contextEmptyMessage(state)}</li> :
                      arr.map((x, i) => <li key={i} className="flex gap-2"><span className={`chip ${cls}`}>·</span><span>{x}</span></li>)}
                  </ul>
                </div>
              ))}
            </div>
            <div className="parchment-card rounded-2xl p-4 mt-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">Important unknowns</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-1">These are not gaps to fear — they are your first observation tasks. Unknown information stays unknown; we never invent it.</p>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2 text-sm" data-testid="context-unknowns">
                {unknowns.length === 0 && !hasIntakeAnswers && <li className="text-[color:var(--ink-soft)] italic">No intake answers yet — treat every site condition as unknown. Start with the observation tasks in the {"\u201CCalm next steps\u201D"} deck beneath the canvas.</li>}
                {unknowns.length === 0 && hasIntakeAnswers && <li className="text-[color:var(--ink-soft)] italic">You have answered enough for a first plan.</li>}
                {unknowns.map((u, i) => <li key={i} className="text-[color:var(--ink)]"><span className="chip chip-warn mr-2">{u.section}</span>{u.item}</li>)}
              </ul>
              <button onClick={() => openLearning("observation")} className="text-xs underline mt-3 text-[color:var(--forest)]" data-testid="learn-observation">Read the Design Key: Observation before prescription →</button>
            </div>
          </TabsContent>

          <TabsContent value="plants" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div><div className="serif text-xl text-[color:var(--forest-dark)]">Curated plant set</div>
                  <div className="text-xs text-[color:var(--ink-soft)]">18 demonstration records for Central Portugal. Not a complete database.</div></div>
                <span className="chip">Shortlist: {(state.shortlist || []).length}</span>
              </div>
              <PlantLibrary selected={state.shortlist || []} onToggle={toggleShortlist} onInspect={(pid) => setInspectId(pid)} />
            </div>
          </TabsContent>

          <TabsContent value="syntropic" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="flex items-start justify-between">
                <div><div className="serif text-xl text-[color:var(--forest-dark)] flex items-center">Strata × life-cycle row <MicroTip term="stratification" /></div>
                  <div className="text-xs text-[color:var(--ink-soft)]">One editable demo row. A row is a mini forest in time.</div></div>
                <button onClick={() => openLearning("syntropic_strata")} className="text-xs underline text-[color:var(--forest)]" data-testid="learn-syntropic">Design Key →</button>
              </div>
              <div className="mt-3"><SyntropicPlanner row={state.syntropicRow || DEFAULT_SYNTROPIC_ROW} onChange={(r) => persist({ syntropicRow: r })} /></div>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)] flex items-center">Conceptual succession — Years 0, 1, 3, 5, 10 <MicroTip term="succession" /></div>
              <div className="text-xs text-[color:var(--ink-soft)] mb-3">Diagrammatic only. Real outcomes depend on the site, the year, and the care. Use the “See it grow” slider on the canvas to watch your own design develop.</div>
              <Timeline />
            </div>
          </TabsContent>

          <TabsContent value="priorities" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)] flex items-center gap-2">Exactly three priorities <LeafSprig /></div>
              <div className="text-xs text-[color:var(--ink-soft)] mb-3">Deterministic and grounded in your intake. Nothing invented.</div>
              <ol className="space-y-3">
                {priorities.map((p, i) => (
                  <li key={i} className="parchment-card rounded-xl p-4" data-testid={`priority-${i}`}>
                    <div className="flex items-start gap-3">
                      <div className="serif text-3xl text-[color:var(--terracotta)] leading-none">{i + 1}</div>
                      <div className="flex-1">
                        <div className="serif text-lg text-[color:var(--forest-dark)]">{p.title}</div>
                        <div className="text-sm text-[color:var(--ink-soft)] mt-1">{p.rationale}</div>
                        <div className="text-sm mt-2"><span className="chip mr-2">next action</span>{p.action}</div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button onClick={() => openLearning(p.key)} className="text-xs underline text-[color:var(--forest)]" data-testid={`priority-learn-${i}`}>Design Key →</button>
                          {p.requiresSafetyGate && !gateSatisfied && <button onClick={() => setGateOpen(true)} data-testid={`priority-open-gate-${i}`} className="text-xs underline text-[color:var(--terracotta)]">Open the Water &amp; earthworks check →</button>}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </TabsContent>

          <TabsContent value="plan" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">90-day action plan</div>
              <div className="text-xs text-[color:var(--ink-soft)] mb-3">Small, safe, doable. Come back and edit as you observe.</div>
              <div className="grid md:grid-cols-3 gap-4">
                {plan.map((phase, i) => (
                  <div key={i} className="parchment-card rounded-xl p-4" data-testid={`plan-phase-${i}`}>
                    <div className="serif text-lg text-[color:var(--forest-dark)]">{phase.window}</div>
                    <ul className="mt-2 space-y-2 text-sm">{phase.items.map((it, j) => <li key={j} className="flex gap-2"><span className="text-[color:var(--moss)]">✦</span>{it}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <SafetyGate open={gateOpen} onOpenChange={setGateOpen} onConfirm={() => { persist({ waterSafetyAck: true }); setGateOpen(false); toast.success("Safety acknowledgement recorded"); }} />
      <FireSafetyGate open={fireGateOpen} onOpenChange={setFireGateOpen} currentAck={state?.fireSafetyAck}
        onConfirm={(ack) => { persist({ fireSafetyAck: ack }); setFireGateOpen(false); toast.success("Fire-resilient planting check recorded"); }} />
      <ReadTheLandPanel panel={obsPanel} onClose={() => setObsPanel(null)}
        onSave={(draft) => {
          const feats = obsPanel.mode === "edit" ? updateObservation(canvasFeatures, draft.id, draft) : [...canvasFeatures, newObservation(draft)];
          commitFeatures(feats); setObsPanel(null); toast.success(obsPanel.mode === "edit" ? "Observation updated" : "Observation recorded");
        }}
        onDelete={(oid) => { commitFeatures(removeObservation(canvasFeatures, oid)); setObsPanel(null); toast.success("Observation removed"); }}
        onArmMove={(oid) => { setMoveObsId(oid); setObsPanel(null); toast.message("Tap the canvas where this observation belongs"); }}
      />
      <LearningDrawer keyId={learningKey} microId={microKey} open={drawerOpen} onOpenChange={setDrawerOpen} />
      <HowToBuildDialog systemId={howtoSystem} open={!!howtoSystem} onOpenChange={(o) => { if (!o) setHowtoSystem(null); }} onLearn={openMicro} />
      <PlantInspector plant={inspectPlant} open={!!inspectPlant} onOpenChange={(o) => { if (!o) setInspectId(null); }}
        inShortlist={(state.shortlist || []).includes(inspectId)} onToggleShortlist={toggleShortlist}
        onSelectAlternative={(alt) => setInspectId(alt.id)} />
      <div className="hidden" data-testid="workspace-t0" data-t0={t0} />
    </div>
  );
}
