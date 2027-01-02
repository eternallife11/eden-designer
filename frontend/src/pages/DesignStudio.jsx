import { wickingReservoirLitres, daysOfWater, ollasForArea, OLLA_REACH_M, WICKING_DEFAULTS } from "@/rules/gardenWater";
import { GardenArt } from "@/components/studio/GardenArt";
import ZoneGuide from "@/components/studio/ZoneGuide";
import MeasuredRows from "@/components/studio/MeasuredRows";
import "./DesignStudio.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { askConfirm } from "@/lib/confirm";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Tip } from "@/components/onboarding/Tip";
import { useTips } from "@/components/onboarding/TipsContext";
import { QuickStartGuide } from "@/components/studio/QuickStartGuide";
import { Calibrate } from "@/components/studio/ScaleMap";
import { SiteLayers } from "@/components/studio/SiteLayers";
import { SiteAerial } from "@/components/studio/SiteAerial";
import { ScaleMethods, QualityBadge, methodQuality } from "@/components/studio/ScaleMethods";
import { quickStartStatus } from "@/design/quickStart";
import { useWide } from "@/hooks/useWide";
import { SKETCH_TYPES, fromFreehand, straighten, addBendPoint } from "@/design/sketch";
import { MAX_BASEMAPS, MAX_TOTAL_BYTES, compressImage, dataUrlBytes, totalBytes, importErrorKey, roomForImage } from "@/lib/basemaps";
import { PlanView } from "@/components/studio/PlanView";
import { SectionView } from "@/components/studio/SectionView";
import { PlantPanel } from "@/components/studio/PlantPanel";
import { Legend } from "@/components/studio/Legend";
import { PlantList } from "@/components/studio/PlantList";
import { StrataView } from "@/components/studio/StrataView";
import { SeasonsView } from "@/components/studio/SeasonsView";
import { CompareView } from "@/components/studio/CompareView";
import { SoilView } from "@/components/studio/SoilView";
import { FirePanel } from "@/components/studio/FirePanel";
import { fireOverlay } from "@/design/fireLayer";
import { SectorPanel } from "@/components/studio/SectorPanel";
import { sectorConfig, sectorWedges, windbreakShelters } from "@/design/sectors";
import { SCENARIO_IDS, copyScenario, applyTemplate, renameScenario, TEMPLATES } from "@/design/scenarios";
import { STAGES, plantAt, groundCover, bedLight, stageCaption, DEFAULT_MANAGEMENT } from "@/design/growth";
import { ELEMENTS, ELEMENT_CATEGORIES, newElement, nextZoneNumber, bboxOf, areaOf, needsWaterGate, inZone, duplicateElement, repeatElement } from "@/design/elements";
import { NorthPicker } from "@/components/studio/NorthPicker";
import { TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol } from "@/components/Botanical";
import { assignCodes } from "@/design/codes";
import { appearance, DISPLAY_MODES, shortName } from "@/design/display";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { saveFailKey } from "@/lib/saveErrors";
import { useI18n } from "@/i18n";
import { NumberInput } from "@/components/studio/NumberInput";
import { PLANT_MAP } from "@/data/plants";
import { jurisdictionOf } from "@/rules/legal";
import { ensureDesign, emptyScenario, addSpecies, updateSpecies, ORIGIN_COLOURS } from "@/design/model";
import { newRow, regenerateRow, generateRow, candidatesForRole, rowMeasurement, roleApplies, ROLES, AREA_ROLES, PRESETS } from "@/design/rowBuilder";
import { defaultLayout, EDGE_STYLES, ALLEYS, edgeSuitability, totalWidth, footprint, marketBeds, SUGGESTED } from "@/design/edges";
import { offsetPoint, locateOn, polylineLength } from "@/design/geometry";
import { planExtent, BLANK } from "@/design/extent";
import { SURFACE_IDS, SURFACES, PATH_TYPES, FENCE_TYPES, DEFAULT_POST_SPACING_M, surfaceOf, depthOf, pathQuantities, fenceQuantities, lineLength, perimeterOf } from "@/design/access";

const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
// What the plan shows: everything, only water and access (with zones), only the planting, or only zones and structures.
const FILTERS = { all: { plants: true, rows: true, cats: null }, water: { plants: false, rows: false, cats: ["water", "access", "zones", "sketch"] },
  planting: { plants: true, rows: true, cats: ["growing", "zones"] }, zones: { plants: false, rows: true, cats: ["zones", "structures", "animals", "habitat", "sketch"] } };

/** Locked plants follow their row when its line changes (they keep their distance along it and their side offset). */
function relocate(scenario, row) {
  return { ...scenario, plants: scenario.plants.map(p => { if (p.rowId !== row.id) return p; const q = offsetPoint(row.points, p.s, p.offset || 0); return { ...p, x: q.x, y: q.y }; }) };
}

const OLLA_BEDS = ["raised_bed"]; // narrow beds where ollas are used; larger footprints include paths



const NEXT_WORDS = {
 en: ["Your next steps", "Read the land first, then shape your design. You can return to any step.", "1 · Add your land", "Use the aerial image or import a photo above.", "2 · Place your design", "Draw a row", "Add a zone or element", "3 · Choose plants", "Species wish list", "Explore the plant library", "4 · Refine and grow", "Row and path sizes", "See it grow", "Choose an element on the plan for its implementation guidance. Plant suggestions depend on the information recorded for your land.", "Start with a planting row, then choose its species, roles and spacing.", "Start with zones, access and water, then add gardens and planting rows."],
 pt: ["Próximos passos", "Observe o terreno primeiro e depois crie o seu desenho. Pode voltar a qualquer passo.", "1 · Adicione o terreno", "Use a imagem aérea ou importe uma fotografia acima.", "2 · Desenhe no plano", "Desenhar uma linha", "Adicionar zona ou elemento", "3 · Escolha plantas", "Lista de plantas desejadas", "Explorar a biblioteca de plantas", "4 · Ajustar e crescer", "Medidas de linhas e caminhos", "Ver crescer", "Selecione um elemento no plano para ver orientações de implementação. As sugestões dependem das informações registadas sobre o terreno.", "Comece por uma linha de plantação e escolha espécies, funções e espaçamentos.", "Comece por zonas, acesso e água e depois adicione hortas e linhas de plantação."],
 de: ["Ihre nächsten Schritte", "Beobachten Sie zuerst das Gelände und gestalten Sie dann Ihren Plan. Jeder Schritt bleibt zugänglich.", "1 · Gelände hinzufügen", "Nutzen Sie das Luftbild oder laden Sie oben ein Foto hoch.", "2 · Plan gestalten", "Pflanzreihe zeichnen", "Zone oder Element hinzufügen", "3 · Pflanzen auswählen", "Pflanzenwunschliste", "Pflanzenbibliothek erkunden", "4 · Verfeinern und wachsen", "Reihen- und Wegmaße", "Wachstum ansehen", "Wählen Sie ein Element im Plan für Umsetzungshinweise. Pflanzenvorschläge hängen von den Angaben zum Gelände ab.", "Beginnen Sie mit einer Pflanzreihe und wählen Sie Arten, Funktionen und Abstände.", "Beginnen Sie mit Zonen, Zugang und Wasser und ergänzen Sie Gärten und Pflanzreihen."],
 es: ["Próximos pasos", "Observe primero el terreno y después diseñe. Puede volver a cualquier paso.", "1 · Añada su terreno", "Use la imagen aérea o importe una foto arriba.", "2 · Dibuje su diseño", "Dibujar una línea", "Añadir zona o elemento", "3 · Elija plantas", "Lista de plantas deseadas", "Explorar la biblioteca de plantas", "4 · Ajustar y crecer", "Medidas de líneas y caminos", "Ver crecer", "Seleccione un elemento del plano para ver orientación de implementación. Las sugerencias dependen de los datos registrados del terreno.", "Empiece con una línea de plantación y elija especies, funciones y distancias.", "Empiece por zonas, acceso y agua y después añada huertos y líneas de plantación."]
};
function DesignNextSteps({lang, focus, id, onDraw, onElement, onMeasured, onGrow}) {
 const w = NEXT_WORDS[lang] || (lang?.startsWith("pt") ? NEXT_WORDS.pt : NEXT_WORDS.en);
 const action = "eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm inline-flex items-center";
 return <details className="studio-next mt-3" data-testid="studio-next">
  <summary>{w[0]}</summary><div className="p-3 grid gap-3">
   <p className="text-sm">{w[1]}</p><p className="text-sm">{focus === "syntropic" ? w[14] : w[15]}</p>
   <div><strong>{w[2]}</strong><p className="text-sm">{w[3]}</p></div>
   <div><strong>{w[4]}</strong><div className="flex flex-wrap gap-2 mt-1"><button className={action} type="button" onClick={onDraw}>{w[5]}</button><button className={action} type="button" onClick={onElement}>{w[6]}</button></div></div>
   <div><strong>{w[7]}</strong><div className="flex flex-wrap gap-2 mt-1"><Link className={action} to={`/project/${id}/maps`}>{w[8]}</Link><Link className={action} to={`/project/${id}/palette`}>{w[9]}</Link></div></div>
   <div><strong>{w[10]}</strong><div className="flex flex-wrap gap-2 mt-1"><button className={action} type="button" onClick={onMeasured}>{w[11]}</button><button className={action} type="button" onClick={onGrow}>{w[12]}</button></div></div>
   <p className="text-sm">{w[13]}</p>
  </div>
 </details>;
}

export default function DesignStudio() {
  const { id } = useParams();
  const { t, fmtN, lang } = useI18n();
  // Snap guides are on unless this person switched them off on this device.
  const [snap, setSnap] = useState(() => { try { return localStorage.getItem("eden.snap") !== "off"; } catch { return true; } });
  const toggleSnap = () => setSnap(on => { try { localStorage.setItem("eden.snap", on ? "off" : "on"); } catch { /* private mode */ } return !on; });
  const [project, setProject] = useState(null);
  const [design, setDesign] = useState(null);
  const [status, setStatus] = useState("saved");
  const [tool, setTool] = useState("select");
  const [draft, setDraft] = useState([]);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("plan");
  const [stageIdx, setStageIdx] = useState(0);
  // Watch your Eden grow: steps through the growth stages of THIS design (plan, section and layers all follow).
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return undefined;
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setStageIdx(i => { if (i >= STAGES.length - 1) { setPlaying(false); return i; } return i + 1; }), reduce ? 2600 : 1500);
    return () => clearInterval(id);
  }, [playing]);
  const [viewFilter, setViewFilter] = useState("all");
  const [presentation, setPresentation] = useState(false);
  const [elementType, setElementType] = useState("");
  const [drawer, setDrawer] = useState("");
  const [preview, setPreview] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [gate, setGate] = useState(null);
  const [mode, setMode] = useState("codes");
  const [highlightIds, setHighlightIds] = useState(null);
  const [fireOn, setFireOn] = useState(false);
  const [sectorsOn, setSectorsOn] = useState(false);
  const tips = useTips();
  const [search, setSearch] = useSearchParams();
  const [mobileQsOpen, setMobileQsOpen] = useState(false);
  const [showQs, setShowQs] = useState(() => search.get("qs") === "1" || (tips.enabled && !tips.isSeen("studio-quickstart")));
  const [scalingId, setScalingId] = useState(null);
  const [aerialOpen,setAerialOpen]=useState(false);
  const [scaleMethod, setScaleMethod] = useState("land");
  const [freehand, setFreehand] = useState(false);
  const fileRef = useRef(null);
  const scaleRef = useRef(null);
  const wide = useWide(1024);
  useEffect(() => { if (scalingId) scaleRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [scalingId]);
  const hist = useRef({ past: [], future: [] });
  const saveTimer = useRef(null);
  const latest = useRef({ project: null, design: null });
  const planRef = useRef(null);
  const dragOrigin = useRef(null);

  useEffect(() => { (async () => {
    try { const p = await getProject(id); setProject(p); cacheProject(p); setDesign(assignCodes(ensureDesign(p.state))); }
    catch { const c = readCache(id); if (c) { setProject(c); setDesign(assignCodes(ensureDesign(c.state))); setStatus("failed"); } else toast.error(t("cr.ui.loadFail")); }
  })(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  latest.current = { project, design };
  // ?scale=1 (just imported) opens the scale tool; ?qs=1 opened the quick start. Both are read once, then cleared,
  // so a reload respects "Don't show this again".
  useEffect(() => {
    if (!design || (!search.has("scale") && !search.has("qs"))) return;
    const sc = design.scenarios[design.activeScenario || "A"];
    if (search.get("scale") === "1" && sc?.basemapId) setScalingId(sc.basemapId);
    const next = new URLSearchParams(search); next.delete("scale"); next.delete("qs"); setSearch(next, { replace: true });
  }, [design]); // eslint-disable-line react-hooks/exhaustive-deps

  const persist = useCallback(async () => {
    const { project: p, design: d } = latest.current; if (!p || !d) return;
    saveTimer.current = null; setStatus("saving");
    try { const updated = await updateProject(id, { state: { ...(p.state || {}), design: d } }); setProject(updated); cacheProject(updated); setStatus("saved"); }
    catch (err) { setStatus("failed"); toast.error(t(saveFailKey(err))); }
  }, [id, t]);
  /** Every committed change goes into undo history and is saved shortly after. Drags pass commit:false until released. */
  const change = useCallback((fn, { commit = true, before } = {}) => {
    setDesign(prev => {
      const raw = fn(prev);
      if (raw === prev) return prev;
      const next = assignCodes(raw);   // every species in the design always has its property code
      if (commit) { hist.current.past.push(before || prev); if (hist.current.past.length > 80) hist.current.past.shift(); hist.current.future = []; }
      return next;
    });
    if (commit) { setStatus("saving"); clearTimeout(saveTimer.current); saveTimer.current = setTimeout(persist, 700); }
  }, [persist]);
  const undo = () => { const prev = hist.current.past.pop(); if (!prev) return; hist.current.future.push(design); setDesign(prev); clearTimeout(saveTimer.current); saveTimer.current = setTimeout(persist, 700); };
  const redo = () => { const next = hist.current.future.pop(); if (!next) return; hist.current.past.push(design); setDesign(next); clearTimeout(saveTimer.current); saveTimer.current = setTimeout(persist, 700); };
  useEffect(() => () => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); persist(); }
  }, [persist]);
  useEffect(() => {
    const key = (e) => { if (e.target.closest?.("input,textarea,select,[contenteditable]")) return;
      // Delete or Backspace removes the selected element (never a locked one); Ctrl/Cmd+D copies it.
      if (!(e.metaKey || e.ctrlKey)) { if ((e.key === "Delete" || e.key === "Backspace") && selEl && !selEl.locked) { e.preventDefault(); removeEl(selEl.id); } return; }
      if (e.key === "d" && selEl) { e.preventDefault(); copyEl(selEl); return; }
      if (e.key === "z" && !e.shiftKey) { e.preventDefault(); undo(); } if ((e.key === "z" && e.shiftKey) || e.key === "y") { e.preventDefault(); redo(); } };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  });

  const sid = design?.activeScenario || "A";
  const scenario = design ? (design.scenarios[sid] || emptyScenario(sid)) : null;
  const setScenario = (fn, opts) => change(d => ({ ...d, scenarios: { ...d.scenarios, [sid]: fn(d.scenarios[sid] || emptyScenario(sid)) } }), opts);
  const plan = useMemo(() => (design ? planExtent(design, scenario) : null), [design, scenario]);
  const sectorCfg = useMemo(() => (design && sectorsOn ? sectorConfig(scenario, project?.state?.contourRow?.answers?.place?.latitude) : null), [design, scenario, sectorsOn, project]);
  const sectors = useMemo(() => (sectorCfg ? { wedges: sectorWedges(sectorCfg), shelters: windbreakShelters(scenario.elements, sectorCfg), label: (k) => t(`st.sec.k.${k}`) } : null), [sectorCfg, scenario, t]);
  const fire = useMemo(() => (design && fireOn ? fireOverlay(design, scenario, { management: scenario.management }) : null), [design, scenario, fireOn]);
  const jurisdiction = jurisdictionOf(project?.state?.contourRow);
  const site = project?.state?.contourRow?.answers?.line || {};

  if (!project || !design) return <div className="min-h-screen"><Nav /><p className="p-6 text-sm" role="status">{t("st.loading")}</p></div>;
  const rows = scenario.rows || [];
  const selRow = selected?.kind === "row" ? rows.find(r => r.id === selected.id) : selected?.kind === "plant" ? rows.find(r => r.id === scenario.plants.find(p => p.id === selected.id)?.rowId) : null;
  const selPlant = selected?.kind === "plant" ? scenario.plants.find(p => p.id === selected.id) : null;
  const nameOf = (key) => (PLANT_MAP[key]?.common || design.species?.[key]?.customName || key);

  function addBatch(lines, source) {
    const batch = lines.map((points,i) => {
      const id = uid("r"), name = t("st.row.title", {n:rows.length+i+1});
      return source ? {...source, id, points, name, followContour:false} :
        {...newRow(id, points, {name}), basemapId:plan.basemap?.id || null};
    });
    change(d => {
      const custom = PRESETS[batch[0].presetId]?.customSpecies || [];
      const next = addSpecies(d,custom.filter(c=>!d.species?.[c.key]).map(c=>({customName:c.customName,origin:"consultant",requestedQty:null,source:"pattern"})),{mode:"add"});
      const sc=next.scenarios[sid] || emptyScenario(sid);
      const updated=batch.reduce((acc,row)=>regenerateRow({...acc,rows:[...acc.rows,row]},row),sc);
      return {...next,scenarios:{...next.scenarios,[sid]:updated}};
    });
    setViewFilter("all"); setSelected({kind:"row",id:batch[0].id});
    setDrawer(""); setTool("select"); setDraft([]);
  }
  function finishRow() {
    if (draft.length < 2) return;
    const rid = uid("r");
    const row = { ...newRow(rid, draft, { name: t("st.row.title", { n: rows.length + 1 }) }), basemapId: plan.basemap?.id || null };
    change(d => {
      const withCustom = addSpecies(d, (PRESETS[row.presetId]?.customSpecies || []).filter(c => !d.species?.[c.key]).map(c => ({ customName: c.customName, origin: "consultant", requestedQty: null, source: "pattern" })), { mode: "add" });
      const sc = withCustom.scenarios[sid] || emptyScenario(sid);
      return { ...withCustom, scenarios: { ...withCustom.scenarios, [sid]: regenerateRow({ ...sc, rows: [...(sc.rows || []), row] }, row) } };
    });
    setDraft([]); setTool("select"); setSelected({ kind: "row", id: rid });
  }
  const updateRow = (rowId, patch, { regenerate = true, commit = true } = {}) => setScenario(sc => {
    const rowsNext = sc.rows.map(r => (r.id === rowId ? { ...r, ...patch } : r));
    const row = rowsNext.find(r => r.id === rowId);
    let next = { ...sc, rows: rowsNext };
    if (regenerate) next = regenerateRow(relocate(next, row), row);
    return next;
  }, { commit });
  const deleteRow = async (rowId) => { if (!(await askConfirm(t("st.row.deleteConfirm")))) return; setScenario(sc => ({ ...sc, rows: sc.rows.filter(r => r.id !== rowId), plants: sc.plants.filter(p => p.rowId !== rowId), seedAreas: (sc.seedAreas || []).filter(a => a.rowId !== rowId) })); setSelected(null); };
  /** Start a row from a preset: its plants, its layout (alley type, widths) and any named plants it brings. */
  function applyPreset(row, presetId) {
    const preset = PRESETS[presetId] || PRESETS.empty; const fresh = newRow(row.id, row.points, { presetId });
    change(d => {
      const withCustom = addSpecies(d, (preset.customSpecies || []).filter(c => !d.species?.[c.key]).map(c => ({ customName: c.customName, origin: "consultant", requestedQty: null, source: "pattern" })), { mode: "add" });
      const sc = withCustom.scenarios[sid] || emptyScenario(sid);
      // The preset decides what lies beside the row: alley type, fence, path and strip are reset unless it sets them.
      const d0 = defaultLayout(); const reset = { alley: d0.alley, fenceStrip: d0.fenceStrip, pathWidthM: d0.pathWidthM, stripWidthM: d0.stripWidthM };
      const next = { ...row, presetId, roles: fresh.roles, layout: { ...row.layout, ...reset, ...preset.layout } };
      const keep = { ...sc, rows: sc.rows.map(r => (r.id === row.id ? next : r)), plants: sc.plants.filter(p => p.rowId !== row.id || p.locked) };
      return { ...withCustom, scenarios: { ...withCustom.scenarios, [sid]: regenerateRow(relocate(keep, next), next) } };
    });
  }
  const setLayout = (row, patch) => updateRow(row.id, { layout: { ...row.layout, ...patch } });
  const setRole = (row, role, patch) => updateRow(row.id, { roles: { ...row.roles, [role]: { ...(row.roles?.[role] || { species: [] }), ...patch } } });

  function dragVertex(rowId, index, pt, done) {
    const row = rows.find(r => r.id === rowId); if (!row || row.locked) return;
    const points = row.points.map((p, i) => (i === index ? pt : p));
    updateRow(rowId, { points }, { regenerate: true, commit: done });
  }
  function dragPlant(plantId, pt, done) {
    setScenario(sc => {
      const p = sc.plants.find(x => x.id === plantId); const row = sc.rows.find(r => r.id === p?.rowId); if (!p || !row) return sc;
      // A plant can be moved anywhere across its row's footprint: along the row and sideways into an edge, bed or alley.
      const at = locateOn(row.points, pt); const [lo, hi] = footprint(row.layout);
      const offset = Math.round(Math.max(lo, Math.min(hi, at.offset)) * 100) / 100; const q = offsetPoint(row.points, at.s, offset);
      return { ...sc, plants: sc.plants.map(x => (x.id === plantId ? { ...x, s: Math.round(at.s * 100) / 100, offset, x: q.x, y: q.y, locked: true } : x)) };
    }, { commit: done });
  }
  /** Change one plant: it becomes "edited by hand" (locked) so regenerating keeps it. Position follows its row. */
  const editPlant = (plantId, fn) => setScenario(sc => ({ ...sc, plants: sc.plants.map(p => { if (p.id !== plantId) return p; const row = sc.rows.find(r => r.id === p.rowId); const next = { ...p, ...fn(p, row), locked: true };
    if (row) { const q = offsetPoint(row.points, next.s, next.offset || 0); next.x = q.x; next.y = q.y; } return next; }) }));
  function duplicatePlant(p) {
    const nid = uid("pl");
    setScenario(sc => { const row = sc.rows.find(r => r.id === p.rowId); const s2 = Math.min(polylineLength(row.points), p.s + 0.5); const q = offsetPoint(row.points, s2, p.offset || 0);
      return { ...sc, plants: [...sc.plants, { ...p, id: nid, s: s2, x: q.x, y: q.y, locked: true }] }; });
    setSelected({ kind: "plant", id: nid });
  }
  /** Replace every plant of one species in a row (or the whole design), after confirming how many. The row recipes follow. */
  async function replaceAll(fromKey, toKey, rowId) {
    const hits = scenario.plants.filter(p => p.speciesKey === fromKey && (!rowId || p.rowId === rowId));
    if (!(await askConfirm(t("st.plant.replaceConfirm", { n: hits.length, from: nameOf(fromKey), to: nameOf(toKey) })))) return;
    setScenario(sc => ({ ...sc,
      rows: sc.rows.map(r => (rowId && r.id !== rowId ? r : { ...r, roles: Object.fromEntries(Object.entries(r.roles || {}).map(([k, c]) => [k, { ...c, species: [...new Set((c.species || []).map(x => (x === fromKey ? toKey : x)))] }])) })),
      plants: sc.plants.map(p => (p.speciesKey === fromKey && (!rowId || p.rowId === rowId) ? { ...p, speciesKey: toKey } : p)),
      seedAreas: (sc.seedAreas || []).map(a => (!rowId || a.rowId === rowId ? { ...a, species: a.species.map(x => (x === fromKey ? toKey : x)) } : a)) }));
  }
  const removePlant = (plantId) => { setScenario(sc => ({ ...sc, plants: sc.plants.filter(p => p.id !== plantId) })); setSelected(null); };
  const unlockPlant = (plantId) => setScenario(sc => { const p = sc.plants.find(x => x.id === plantId); const row = sc.rows.find(r => r.id === p?.rowId); const next = { ...sc, plants: sc.plants.filter(x => x.id !== plantId) }; return row ? regenerateRow(next, row) : next; });

  const management = { ...DEFAULT_MANAGEMENT, ...(scenario.management || {}) };
  const light = selRow ? bedLight(selRow, scenario.plants || [], stageIdx, management) : null;
  const selEl = selected?.kind === "element" ? (scenario.elements || []).find(e => e.id === selected.id) : null;
  // Paths, roads and fences are drawn point by point; water lines keep single-tap placement behind the water acknowledgement.
  const isLineType = (type) => PATH_TYPES.has(type) || FENCE_TYPES.has(type) || SKETCH_TYPES.has(type) || type === "fire_hazard_edge" || type === "windbreak";
  function placeElement(type, pt, points, extra) {
    const place = () => { const el = { ...newElement(type, pt, { zoneNumber: nextZoneNumber(scenario.elements), points }), ...(extra || {}) }; setScenario(sc => ({ ...sc, elements: [...(sc.elements || []), el] })); setSelected({ kind: "element", id: el.id }); setTool("select"); };
    if (needsWaterGate(type) && !project.state?.waterSafetyAck) { setGate({ place }); return; }
    place();
  }
  /** Paths, roads and fences are drawn point by point, like rows. */
  function finishLine() { if (draft.length < 2 || !elementType) return; placeElement(elementType, draft[0], draft); setDraft([]); }
  // A locked element only accepts unlocking: no move, reshape, resize or removal until it is unlocked on purpose.
  const removeEl = (eid) => { setScenario(sc => ({ ...sc, elements: sc.elements.filter(e => e.id !== eid || e.locked) })); setSelected(null); };
  const copyEl = (el) => { const c = duplicateElement(el, { zoneNumber: nextZoneNumber(scenario.elements) }); setScenario(sc => ({ ...sc, elements: [...(sc.elements || []), c] })); setSelected({ kind: "element", id: c.id }); toast.success(t("st.el.copied")); };
  const setNorth = (mapId, deg) => change(d => ({ ...d, basemaps: d.basemaps.map(m => (m.id === mapId && !m.locked && !m.geo ? { ...m, northDeg: deg } : m)) }));
  const patchEl = (eid, patch) => setScenario(sc => ({ ...sc, elements: sc.elements.map(e => (e.id === eid && (!e.locked || Object.keys(patch).every(k => k === "locked")) ? { ...e, ...patch } : e)) }));
  function dragElement(eid, [dx, dy], done) {
    const el = (scenario.elements || []).find(e => e.id === eid); if (!el || el.locked) return;
    if (!dragOrigin.current || dragOrigin.current.id !== eid) dragOrigin.current = { id: eid, el, design };
    const o = dragOrigin.current.el;
    const moved = o.points ? { points: o.points.map(p => [p[0] + dx, p[1] + dy]) } : { x: o.x + dx, y: o.y + dy };
    setScenario(sc => ({ ...sc, elements: sc.elements.map(e => (e.id === eid ? { ...e, ...moved } : e)) }), { commit: done, before: dragOrigin.current.design });
    if (done) dragOrigin.current = null;
  }
  /** Move one point of a line element (paths, fences, sketch lines). */
  /** Turn a bed: from the rotate handle, two fingers, or the ±45°/90° buttons. One undo step per gesture. */
  function rotateElement(eid, deg, done) {
    const el = (scenario.elements || []).find(e => e.id === eid); if (!el || el.locked) return;
    if (!dragOrigin.current || dragOrigin.current.id !== `turn:${eid}`) dragOrigin.current = { id: `turn:${eid}`, design };
    const r = ((Math.round(deg) % 360) + 360) % 360;
    setScenario(sc => ({ ...sc, elements: sc.elements.map(e => (e.id === eid ? { ...e, rotation: r } : e)) }), { commit: done, before: dragOrigin.current.design });
    if (done) dragOrigin.current = null;
  }
  function dragElementVertex(eid, index, pt, done) {
    const el = (scenario.elements || []).find(e => e.id === eid); if (!el?.points || el.locked) return;
    if (!dragOrigin.current || dragOrigin.current.id !== `${eid}:${index}`) dragOrigin.current = { id: `${eid}:${index}`, design };
    setScenario(sc => ({ ...sc, elements: sc.elements.map(e => (e.id === eid ? { ...e, points: e.points.map((p, i) => (i === index ? pt : p)) } : e)) }), { commit: done, before: dragOrigin.current.design });
    if (done) dragOrigin.current = null;
  }
  /** A freehand stroke becomes an editable sketch line. */
  function finishFreehand(raw) {
    const pts = fromFreehand(raw, plan.extent.w); if (!pts || !elementType) return;
    placeElement(elementType, pts[0], pts, SKETCH_TYPES.has(elementType) ? { smooth: true } : undefined); setDraft([]);
  }
  /** Import a map, aerial, drone image, plan or a photo of a hand drawing straight onto the plan, then set its scale. */
  async function importImage(file) {
    if (!file) return;
    const maps = design.basemaps || [];
    if (maps.length >= MAX_BASEMAPS) { toast.error(t("mw.maps.full")); return; }
    // A failed import never touches the design: the message says why and what to do instead.
    let img; try { img = await compressImage(file, { maxBytes: roomForImage(maps) }); } catch (err) { toast.error(t(importErrorKey(err, file))); return; }
    if (totalBytes(maps) + dataUrlBytes(img.dataUrl) > MAX_TOTAL_BYTES) { toast.error(t("imp.err.space")); return; }
    const m = { id: uid("map-"), name: (file.name || "").replace(/\.[^.]+$/, "") || t("qs.mapName"), kind: /photo|img_|dsc/i.test(file.name || "") ? "photo" : "plan", area: "whole", areaName: "", ...img, scale: null, addedAt: new Date().toISOString() };
    change(d => ({ ...d, basemaps: [...(d.basemaps || []), m], scenarios: { ...d.scenarios, [sid]: { ...(d.scenarios[sid] || emptyScenario(sid)), basemapId: m.id } } }));
    setTool("select"); setTab("plan"); setScalingId(m.id); toast.success(t("qs.imported"));
  }
  const startTool = (v, type = "") => { setDrawer(""); setPreview([]); setDraft([]); setTab("plan"); setTool(v); if (v === "element") { setElementType(type); setFreehand(type === "sketch_line"); }
    setTimeout(() => document.querySelector('[data-testid="studio-plan"]')?.scrollIntoView({ block: "center", behavior: "smooth" }), 50); };
  const chooseFocus = (f) => { change(d => ({ ...d, focus: f })); tips.setTrack(f === "water" ? "water" : "food_forest"); };
  const hideQs = () => { tips.dismiss("studio-quickstart"); setShowQs(false); };
  async function acceptGate() {
    try { const updated = await updateProject(id, { state: { ...(project.state || {}), waterSafetyAck: true } }); setProject(updated); cacheProject(updated); gate.place(); }
    catch (err) { toast.error(t(saveFailKey(err))); }
    setGate(null);
  }
  const activeMap = (design.basemaps || []).find(m => m.id === scenario.basemapId) || null;
  const scalingMap = scalingId ? (design.basemaps || []).find(m => m.id === scalingId) : null;
  const qs = quickStartStatus({ design, scenario, planSource: plan.source, stageIdx });
  const isFreehand = tool === "element" && freehand && SKETCH_TYPES.has(elementType);
  const quickStartEl = <QuickStartGuide status={qs} focus={design.focus} hasMap={!!activeMap} onClose={() => setShowQs(false)} onHide={hideQs}
        actions={{ importMap: () => fileRef.current?.click(), setScale: () => activeMap && setScalingId(activeMap.id), chooseFocus,
          drawRow: () => startTool("row"), sketch: () => startTool("element", "sketch_line"), contour: () => startTool("element", "contour_line"), addElement: () => startTool("element", ""),
          aerial: () => setAerialOpen(true), place: (type) => startTool("element", type),
          sunwind: () => { setSectorsOn(true); change(d => ({ ...d, guide: { ...(d.guide || {}), sunwind: true } })); setTimeout(() => document.querySelector('[data-testid="studio-plan"]')?.scrollIntoView({ block: "center", behavior: "smooth" }), 50); },
          layouts: () => { setPreview([]); setDraft([]); setTool("select"); setTab("plan"); setDrawer("layouts"); },
          setPath: (p) => change(d => ({ ...d, path: p })),
          grow: () => { setExpanded(true); setTab("plan"); setStageIdx(Math.max(0, STAGES.findIndex(x => x.id === "y3"))); setTimeout(() => document.querySelector('[data-testid="studio-timeline"]')?.scrollIntoView({ block: "center" }), 50); } }} />;
  const statusText = status === "saving" ? t("st.saving") : status === "failed" ? t("st.failed") : t("st.saved");
  const meas = selRow ? rowMeasurement(selRow, plan.basemap) : null;
  const rowPlants = selRow ? scenario.plants.filter(p => p.rowId === selRow.id) : [];
  const rowAreas = selRow ? (scenario.seedAreas || []).filter(a => a.rowId === selRow.id) : [];
  const suit = selRow ? edgeSuitability(selRow.layout.style, site) : null;
  const clientKeys = Object.values(design.species || {});

  return <div className={`studio-page min-h-screen botanical-page-wash ${expanded?"expanded":""}`}><Nav project={project} />
    <main className="max-w-7xl mx-auto px-3 sm:px-5 py-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><span className="chip">{t("st.chip", { s: sid })}</span>
          <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)] mt-2">{t("st.h1")}</h1>
          <p className="mt-1 text-sm text-[color:var(--ink-soft)] max-w-3xl">{t("st.intro")}</p></div>
        <p role="status" aria-live="polite" className={`text-xs rounded-full px-3 py-1 ${status === "failed" ? "bg-[#fbe6df] text-[#7a3620]" : "bg-[#e8f1e3]"}`} data-testid="studio-status">{statusText}</p>
      </div>

      <div className={`mt-3 flex flex-wrap items-center gap-2 ${presentation ? "hidden" : ""}`} data-testid="studio-primary">
        <button type="button" onClick={() => fileRef.current?.click()} className="eden-btn-primary rounded-full px-5 py-2 min-h-[44px] text-sm font-semibold" data-testid="studio-import">{t("qs.import")}</button>
        <button type="button" aria-expanded={showQs} onClick={() => { setMobileQsOpen(true); setShowQs(v => !v); }} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid="studio-quickstart-btn">{t("qs.open")}</button>
        <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-sm" data-testid="get-aerial" aria-expanded={aerialOpen} onClick={()=>setAerialOpen(!aerialOpen)}><span className="sm:hidden">{t("sa.openShort")}</span><span className="hidden sm:inline">{t("sa.open")}</span></button>
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={t("qs.import")} data-testid="studio-import-input"
          onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; importImage(f); }} />
      </div>
      {!presentation && aerialOpen && <SiteAerial onAdd={image=>{
        if(design.basemaps.length>=MAX_BASEMAPS||totalBytes(design.basemaps)+dataUrlBytes(image.dataUrl)>MAX_TOTAL_BYTES)throw Error(t("mw.maps.full"));
        const m={...image,id:uid("map-"),area:"whole",areaName:"",addedAt:new Date().toISOString()};
        change(d=>({...d,basemaps:[...d.basemaps,m],scenarios:{...d.scenarios,[sid]:{...d.scenarios[sid],basemapId:m.id}}}));
        setScalingId(null);setAerialOpen(false);setTab("plan");setTool("select");
      }}/>}
      {activeMap?.geo && <SiteLayers key={activeMap.id} map={activeMap} scenario={scenario} patch={patch=>change(d=>({...d,basemaps:d.basemaps.map(m=>m.id===activeMap.id?{...m,...patch}:m)}))}/>}
      {activeMap?.geo && <p className="text-xs">↑ Grid north · {activeMap.geo.crs} · {activeMap.scale.mPerPx.toFixed(3)} m/px · {activeMap.geo.credit}</p>}
      {!presentation && scalingMap && <div ref={scaleRef} className="mt-3 rounded-2xl bg-white/70 p-3 scroll-mt-4" data-testid="studio-scale-panel">
        <h2 className="serif text-lg text-[color:var(--forest-dark)]">{t("qs.scale.title", { name: scalingMap.name })}</h2>
        {scalingMap.locked ? <div className="grid gap-2 text-sm" data-testid="studio-scale-locked"><p>{t("st.basemap.unlockToScale")}</p>
          <div className="flex flex-wrap gap-2"><button type="button" className="eden-btn-primary rounded-full px-4 min-h-[44px]" data-testid="studio-scale-unlock"
            onClick={() => change(d => ({ ...d, basemaps: d.basemaps.map(m => (m.id === scalingMap.id ? { ...m, locked: false } : m)) }))}>{t("st.lock.unlock")}</button>
          <button type="button" className="eden-btn-ghost rounded-full px-4 min-h-[44px]" onClick={() => setScalingId(null)}>{t("st.cancel")}</button></div></div> : <>
        {!scalingMap.geo && <div className="mb-3"><NorthPicker value={scalingMap.northDeg || 0} onChange={d => setNorth(scalingMap.id, d)} /></div>}
        <ScaleMethods value={scaleMethod} onChange={v=>{if(v==="aerial"){setAerialOpen(true);setScalingId(null);}else setScaleMethod(v);}} />
        {!scalingMap.geo && <Calibrate map={scalingMap} onCancel={() => setScalingId(null)}
          onSave={(scale) => { change(d => ({ ...d, basemaps: (d.basemaps || []).map(m => (m.id === scalingMap.id ? { ...m, scale: { ...scale, method: scaleMethod }, locked: true } : m)) })); setScalingId(null); toast.success(t("qs.scaleSaved")); }} />}
        </>}
      </div>}
      {!presentation && showQs && !scalingMap && !wide && <details className="studio-mobile-guide" open={mobileQsOpen} onToggle={e => setMobileQsOpen(e.currentTarget.open)}><summary>{t("qs.open")}</summary>{quickStartEl}</details>}

      <div className={`mt-3 flex flex-wrap items-center gap-2 ${presentation ? "hidden" : ""}`} data-testid="studio-scenarios">
        <span className="text-xs font-semibold">{t("st.scenarios")}</span>
        {SCENARIO_IDS.map(x => <button key={x} type="button" aria-pressed={sid === x} onClick={() => { change(d => ({ ...d, activeScenario: x })); setSelected(null); }} data-testid={`studio-scenario-${x}`}
          className={`rounded-full px-3 py-2 min-h-[40px] text-xs border ${sid === x ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{x}{design.scenarios[x]?.name ? ` · ${design.scenarios[x].name.slice(0, 28)}` : ""}</button>)}
        <input key={`name-${sid}`} defaultValue={scenario.name || ""} placeholder={t("st.scenarioName")} aria-label={t("st.scenarioName")} onBlur={e => e.target.value !== (scenario.name || "") && change(d => renameScenario(d, sid, e.target.value))}
          className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px] text-xs w-56" data-testid="studio-scenario-name" />
        <select value="" onChange={e => { const [kind, arg] = e.target.value.split(":"); e.target.value = "";
            if (kind === "copy") askConfirm(t("st.copyConfirm", { from: sid, to: arg })).then(ok => ok && change(d => copyScenario(d, sid, arg)));
            if (kind === "tpl") askConfirm(t("st.tplConfirm", { s: sid })).then(ok => { if (ok) { change(d => applyTemplate(d, sid, arg)); setSelected(null); } }); }}
          aria-label={t("st.scenarioActions")} data-testid="studio-scenario-actions" className="max-w-full rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px] text-xs">
          <option value="">{t("st.scenarioActions")}</option>
          {SCENARIO_IDS.filter(x => x !== sid).map(x => <option key={x} value={`copy:${x}`}>{t("st.copyTo", { s: x })}</option>)}
          {Object.keys(TEMPLATES).map(k => <option key={k} value={`tpl:${k}`}>{t(`st.tpl.${k}`)}</option>)}
        </select>
        <Link to={`/project/${id}/studio/report?s=${sid}`} className="eden-btn-primary rounded-full px-4 py-2 min-h-[40px] text-xs inline-flex items-center" data-testid="studio-report-link">{t("st.report")}</Link>
      </div>

      <div className={`mt-3 flex flex-wrap items-center gap-2 min-w-0 ${presentation ? "hidden" : ""}`} role="toolbar" aria-label="Studio tools">
        {/* Views: one row that scrolls sideways on a phone, so the canvas stays near the top. */}
        <span className="studio-scroll-row flex gap-2 w-full sm:w-auto flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 sm:pb-0" data-testid="studio-views">
        {["plan", "section", "layers", "seasons", "list", "soil", "compare"].map(v => <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)} data-testid={`studio-tab-${v}`}
          className={`shrink-0 rounded-full px-4 py-2 min-h-[44px] text-sm border ${tab === v ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{t(`st.view.${v}`)}</button>)}
        </span>
        <span data-divider="" className="hidden sm:inline-block w-px h-8 bg-[color:var(--stone-dark)] mx-1" />
        {/* Tools: on a phone also one row that scrolls sideways (zoom at its end), so the canvas starts higher. */}
        <span className="studio-scroll-row flex items-center gap-2 w-full sm:w-auto flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible sm:contents pb-1 sm:pb-0" data-testid="studio-tools">
        {["select", "row", "element"].map(v => <button key={v} type="button" aria-pressed={tool === v} onClick={() => { setDrawer(""); setPreview([]); setTool(v); setDraft([]); setTab("plan"); }} data-testid={`studio-tool-${v}`}
          className={`rounded-full px-3 sm:px-4 py-2 min-h-[44px] text-sm border ${tool === v ? "bg-[#C97455] text-white border-[#C97455]" : "eden-btn-ghost"}`}>{t(`st.tool.${v}`)}</button>)}
        <button type="button" aria-pressed={tool === "element" && SKETCH_TYPES.has(elementType)} onClick={() => startTool("element", "sketch_line")} data-testid="studio-tool-sketch"
          className={`rounded-full px-3 sm:px-4 py-2 min-h-[44px] text-sm border ${tool === "element" && SKETCH_TYPES.has(elementType) ? "bg-[#C97455] text-white border-[#C97455]" : "eden-btn-ghost"}`}>✏️ {t("st.tool.sketch")}</button>
        <button type="button" onClick={undo} disabled={!hist.current.past.length} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[44px] min-w-[44px] text-sm disabled:opacity-40" data-testid="studio-undo"><span aria-hidden="true">↶</span> <span className="sr-only sm:not-sr-only">{t("st.undo")}</span></button>
        <button type="button" onClick={redo} disabled={!hist.current.future.length} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[44px] min-w-[44px] text-sm disabled:opacity-40" data-testid="studio-redo"><span className="sr-only sm:not-sr-only">{t("st.redo")}</span> <span aria-hidden="true">↷</span></button>
        <span className="ml-auto flex gap-1 shrink-0">
          <button type="button" onClick={() => planRef.current?.zoomIn()} aria-label={t("st.zoomIn")} className="eden-btn-ghost rounded-full w-11 h-11">+</button>
          <button type="button" onClick={() => planRef.current?.zoomOut()} aria-label={t("st.zoomOut")} className="eden-btn-ghost rounded-full w-11 h-11">−</button>
          <button type="button" onClick={() => planRef.current?.fit()} className="eden-btn-ghost rounded-full px-3 h-11 text-sm">{t("st.fit")}</button>
        </span>
        </span>
      </div>
      {!presentation && tab==="plan" && <div className="mt-2 flex flex-wrap gap-2 studio-drawers">
        {["layouts","measured"].map(k=><button type="button" key={k} data-testid={"open-"+k} aria-expanded={drawer===k} className="eden-btn-primary rounded-full px-4 py-2 text-sm" onClick={()=>{setPreview([]);setDrawer(drawer===k?"":k);setTool("select");setDraft([]);}}>{t("st."+k)} {drawer===k?"−":"+"}</button>)}
        <button type="button" className="sm:hidden eden-btn-ghost rounded-full px-4 py-2 min-h-[44px] text-xs" onClick={()=>setExpanded(!expanded)}>{t("st.details")} ▾</button>
        {drawer==="layouts" && <section className="w-full rounded-2xl p-3 bg-[#f8f3e7]">
          <p className="text-sm mb-2">{t("st.placeArt")}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">{Object.keys(ELEMENTS).filter(k=>ELEMENTS[k].art).map(k=><button key={k} type="button" data-testid={"layout-"+k} className="rounded-xl border bg-white/70 hover:bg-[#ecf1df] text-sm p-2 text-center" onClick={()=>{setDrawer("");setElementType(k);setViewFilter("all");setTool("element");}}>
            <GardenArt type={k} className="mx-auto mb-2 w-24 h-24 sm:w-32 sm:h-32" style={{width:k==="raised_bed"?"34%":undefined,height:k==="raised_rectangle"?"5rem":undefined}}/>{t("st.el."+k)}
          </button>)}</div>
        </section>}
        {drawer==="measured" && <div className="w-full rounded-2xl p-3 bg-[#f8f3e7] text-sm" data-testid="measured-panel">
          <p>{plan.source==="scaled"?t("st.el.scaled"):t("st.el.estimate")}</p>
          <MeasuredRows key={sid+(selRow?.id||"")} selectedRow={selRow} locale={t.lang} onPreview={setPreview} onAdd={addBatch}/>
        </div>}
      </div>}
      {tool === "element" && <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-[#fbf1e4] p-2 text-sm" data-testid="studio-element-help">
        <label className="flex items-center gap-2">{t("st.el.choose")}
          <select value={elementType} onChange={e => { setElementType(e.target.value); setDraft([]); setFreehand(e.target.value === "sketch_line"); }} data-testid="studio-element-type" className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[44px]">
            <option value="">—</option>
            {ELEMENT_CATEGORIES.map(c => <optgroup key={c} label={t(`st.elcat.${c}`)}>{Object.entries(ELEMENTS).filter(([, d]) => d.cat === c).map(([k]) => <option key={k} value={k}>{t(`st.el.${k}`)}</option>)}</optgroup>)}
          </select></label>
        {SKETCH_TYPES.has(elementType) && <span className="flex gap-1" role="group" aria-label={t("st.el.freehand")}>
          <button type="button" aria-pressed={!freehand} onClick={() => { setFreehand(false); setDraft([]); }} className={`rounded-full px-3 py-2 min-h-[44px] border ${!freehand ? "bg-[#C97455] text-white border-[#C97455]" : "eden-btn-ghost"}`} data-testid="studio-tap-points">{t("st.el.tapPoints")}</button>
          <button type="button" aria-pressed={freehand} onClick={() => { setFreehand(true); setDraft([]); }} className={`rounded-full px-3 py-2 min-h-[44px] border ${freehand ? "bg-[#C97455] text-white border-[#C97455]" : "eden-btn-ghost"}`} data-testid="studio-freehand">✏️ {t("st.el.freehand")}</button></span>}
        <span className="flex-1 min-w-[200px]">{isFreehand ? t("st.el.freehandHelp") : isLineType(elementType) ? t("st.el.lineHelp") : t("st.el.help")}</span>
        {isLineType(elementType) && !isFreehand && <button type="button" disabled={draft.length < 2} onClick={finishLine} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="studio-finish-line">{t("st.el.finishLine")}</button>}
        <button type="button" onClick={() => { setDraft([]); setTool("select"); }} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]">{t("st.cancel")}</button>
      </div>}
      {tool === "row" && <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-[#fbf1e4] p-2 text-sm" data-testid="studio-draw-help">
        <span className="flex-1 min-w-[200px]">{t("st.drawHelp")}</span>
        <button type="button" disabled={draft.length < 2} onClick={finishRow} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="studio-finish-row">{t("st.finish")}</button>
        <button type="button" onClick={() => { setDraft([]); setTool("select"); }} className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]">{t("st.cancel")}</button>
      </div>}

      <div className={`mt-3 grid gap-4 items-start ${presentation ? "" : "lg:grid-cols-[1fr_380px]"}`}>
        <section>
          <div className={tab === "plan" ? "" : "hidden"}>
            {/* Quick edit: size and turn right above the canvas, so both stay in view on a phone while the bed is selected. */}
            {!presentation && selEl && !selEl.points && <div className="studio-quick-edit sticky top-0 sm:static z-10 mb-2 rounded-2xl bg-[#fbf8ef]/95 border border-[color:var(--stone-dark)] p-2 shadow-sm" data-testid="quick-edit">
              <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                <strong className="text-xs self-center basis-full sm:basis-auto truncate">{selEl.name || t(`st.el.${selEl.type}`)}{areaOf(selEl) != null && <span className="font-normal" data-testid="quick-area"> · {plan.source === "unscaled" ? "≈ " : ""}{fmtN(areaOf(selEl), { maximumFractionDigits: 1 })} m²</span>}</strong>
                {selEl.locked ? <button type="button" className="eden-btn-ghost rounded-full px-3 h-11 text-xs shrink-0" onClick={() => patchEl(selEl.id, { locked: false })} data-testid="quick-unlock">🔒 {t("st.lock.unlock")}</button> : <>
                {selEl.w != null && <><span className="w-20 shrink-0"><NumberInput label={t("st.el.w")} value={Math.round(selEl.w * 100) / 100} onCommit={v => v > 0 && patchEl(selEl.id, { w: v })} testId="quick-w" /></span>
                  <span className="w-20 shrink-0"><NumberInput label={t("st.el.h")} value={Math.round(selEl.h * 100) / 100} onCommit={v => v > 0 && patchEl(selEl.id, { h: v })} testId="quick-h" /></span></>}
                {selEl.w == null && selEl.r != null && <span className="w-20 shrink-0"><NumberInput label={t("st.el.r")} value={selEl.r} onCommit={v => v > 0 && patchEl(selEl.id, { r: v })} testId="quick-r" /></span>}
                <span className="flex items-center gap-1 shrink-0 order-last sm:order-none" role="group" aria-label={t("st.el.rotation")}>
                  {[-90, -45].map(d => <button key={d} type="button" className="eden-btn-ghost rounded-full min-w-[44px] h-11 px-2 text-xs" aria-label={`${t("st.el.rotation")} ${d}°`} data-testid={`quick-rot${d}`} onClick={() => rotateElement(selEl.id, (selEl.rotation || 0) + d, true)}>↺{-d}°</button>)}
                  <span className="w-16"><NumberInput label="°" value={selEl.rotation || 0} onCommit={v => rotateElement(selEl.id, v, true)} testId="quick-rot" allowNegative /></span>
                  {[45, 90].map(d => <button key={d} type="button" className="eden-btn-ghost rounded-full min-w-[44px] h-11 px-2 text-xs" aria-label={`${t("st.el.rotation")} +${d}°`} data-testid={`quick-rot+${d}`} onClick={() => rotateElement(selEl.id, (selEl.rotation || 0) + d, true)}>↻{d}°</button>)}
                </span></>}
                <button type="button" className="eden-btn-primary rounded-full px-3 h-11 text-xs shrink-0" onClick={() => setSelected(null)} data-testid="quick-done">{t("st.el.done")}</button>
                <button type="button" className={`${snap ? "eden-btn-primary" : "eden-btn-ghost"} rounded-full px-3 h-11 text-xs shrink-0`} aria-pressed={snap} title={t("st.el.snapHint")} onClick={toggleSnap} data-testid="quick-snap">⌗ {t("st.el.snap")}</button>
              </div>
              {!selEl.locked && <p className="hidden sm:block text-[11px] mt-1 text-[color:var(--ink-soft)]">{t("st.el.turnHint")}</p>}
            </div>}
            <PlanView ref={planRef} preview={drawer==="measured" && !presentation?preview:[]} extent={plan.extent} basemap={plan.basemap} mapImage={plan.image} rows={rows} plants={scenario.plants || []} selected={selected} tool={tool} draft={draft}
              onBackground={(pt) => { if (tool === "row") setDraft(d => [...d, pt]); else if (tool === "element" && elementType) { if (isLineType(elementType)) setDraft(d => [...d, pt]); else placeElement(elementType, pt); } else setSelected(null); }}
              elements={scenario.elements || []} elementLabel={(type) => t(`st.el.${type}`)} onSelectElement={(eid) => setSelected({ kind: "element", id: eid })} onDragElement={dragElement} onRotateElement={rotateElement} snap={snap} formatMetres={(d) => `${plan.source === "unscaled" ? "≈ " : ""}${fmtN(d, { maximumFractionDigits: 1 })} m`}
              growthFor={stageIdx > 0 ? (p) => plantAt(p, stageIdx, management) : undefined} groundShare={stageIdx > 0 ? groundCover(stageIdx) : 1}
              show={FILTERS[viewFilter]} clean={presentation} fire={fireOn ? fire : null} sectors={sectors}
              onSelectRow={(rid) => setSelected({ kind: "row", id: rid })} onSelectPlant={(pid) => setSelected({ kind: "plant", id: pid })}
              onDragPlant={dragPlant} onDragVertex={dragVertex} highlightIds={highlightIds} freehand={isFreehand} onFreehand={finishFreehand} onDragElementVertex={dragElementVertex}
              labelFor={(p) => (mode === "symbols" ? null : mode === "names" ? shortName(nameOf(p.speciesKey)) : design.species?.[p.speciesKey]?.code || ROLES.find(r => r.id === p.role)?.code)}
              fillFor={(p) => appearance(mode, p).fill}
              symbolFor={mode === "symbols" ? (p, r) => { const pl = PLANT_MAP[p.speciesKey]; const S = { tree: TreeSymbol, shrub: ShrubSymbol, herb: HerbSymbol, climber: ClimberSymbol }[pl?.symbol] || ShrubSymbol; return <S cx={p.x} cy={p.y} r={r * (pl?.symbol === "tree" ? 1.3 : 1)} kind={pl?.treeKind} />; } : undefined} />
            {!presentation && <DesignNextSteps lang={lang} focus={design.focus} id={id}
              onDraw={() => startTool("row")} onElement={() => startTool("element", "")}
              onMeasured={() => { setDrawer("measured"); setTool("select"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              onGrow={() => { setExpanded(true); setStageIdx(4); setTimeout(() => document.querySelector('[data-testid="studio-timeline"]')?.scrollIntoView({block:"center", behavior:"smooth"}), 50); }} />}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-2">{t("st.filter")}
                <select value={viewFilter} onChange={e => setViewFilter(e.target.value)} data-testid="studio-filter" className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]">
                  {Object.keys(FILTERS).map(f => <option key={f} value={f}>{t(`st.filter.${f}`)}</option>)}</select></label>
              <button type="button" aria-pressed={fireOn} onClick={() => setFireOn(v => !v)} data-testid="studio-fire-toggle"
                className={`rounded-full px-3 py-2 min-h-[40px] border ${fireOn ? "bg-[#b3261e] text-white border-[#b3261e]" : "eden-btn-ghost"}`}>🔥 {t("st.fire.toggle")}{fireOn && fire.warnings.length ? ` · ${fire.warnings.filter(w => w.type !== "crown_unknown").length}` : ""}</button>
              <button type="button" aria-pressed={sectorsOn} onClick={() => setSectorsOn(v => !v)} data-testid="studio-sectors-toggle"
                className={`rounded-full px-3 py-2 min-h-[40px] border ${sectorsOn ? "bg-[#3f5f86] text-white border-[#3f5f86]" : "eden-btn-ghost"}`}>🧭 {t("st.sec.toggle")}</button>
              <label className="flex items-center gap-2 min-h-[40px]"><input type="checkbox" checked={presentation} onChange={e => { setPresentation(e.target.checked); setSelected(null); setTool("select"); }} data-testid="studio-presentation" />{t("st.presentation")}</label>
              <label className="flex items-center gap-2">{t("st.display")}
                <select value={mode} onChange={e => setMode(e.target.value)} data-testid="studio-display" className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]">
                  {DISPLAY_MODES.map(m => <option key={m} value={m}>{t(`st.display.${m}`)}</option>)}</select></label>
            </div>
            <Legend mode={mode} design={design} plants={scenario.plants || []} />
          </div>
          {tab === "list" && <PlantList design={design} scenario={scenario} onSpecies={(key, patch) => change(d => updateSpecies(d, key, patch))}
            onSelectPlants={(ids) => { setTab("plan"); setHighlightIds(ids); setSelected({ kind: "plant", id: ids[0] }); }} />}
          {tab === "section" && <SectionView row={selRow} plants={scenario.plants || []} nameOf={(p) => nameOf(p.speciesKey)} stageIdx={stageIdx} management={management} />}
          {tab === "soil" && <SoilView design={design} scenario={scenario} />}
          {tab === "compare" && <CompareView design={design} extent={plan.extent} onOpen={(x) => { change(d => ({ ...d, activeScenario: x })); setTab("plan"); setSelected(null); }} />}
          {tab === "layers" && <StrataView design={design} plants={scenario.plants || []} stageIdx={stageIdx} management={management} />}
          {tab === "seasons" && <SeasonsView onPlan={(rowId,key,action,value)=>setScenario(sc=>({...sc,rows:sc.rows.map(r=>r.id!==rowId?r:{...r,calendar:{...r.calendar,[key]:{...r.calendar?.[key],[action]:value}}})}))} design={design} scenario={scenario} hemisphere={project.state?.contourRow?.answers?.place?.hemisphere === "south" ? "south" : "north"}
            climateKnown={String(project.state?.contourRow?.answers?.place?.climate_type || "").startsWith("mediterranean")} />}
          {tab === "section" && selRow && <p className="text-xs mt-2 text-[color:var(--ink-soft)]">{t("st.section.illustrative")}</p>}
      {!presentation && <div className="mt-2 rounded-2xl bg-white/60 border border-[color:var(--stone-dark)] p-2 text-xs" data-testid="studio-timeline">
        <div className="flex flex-wrap items-center gap-1"><strong className="mr-1">{t("st.grow")}</strong>
          <button type="button" onClick={() => { if (!playing && stageIdx >= STAGES.length - 1) setStageIdx(0); setPlaying(v => !v); }} aria-pressed={playing}
            className="eden-btn-primary rounded-full px-3 py-1.5 min-h-[36px]" data-testid="studio-play">{playing ? t("st.play.pause") : t("st.play.play")}</button>
          {STAGES.map((st, i) => <button key={st.id} type="button" aria-pressed={stageIdx === i} onClick={() => { setPlaying(false); setStageIdx(i); }} data-testid={`studio-stage-${st.id}`}
            className={`rounded-full px-3 py-1.5 min-h-[36px] border ${stageIdx === i ? "bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]" : "eden-btn-ghost"}`}>{t(`st.stage.${st.id}`)}</button>)}
        </div>
        <p className="mt-1" data-testid="studio-stage-caption">{stageCaption(STAGES[stageIdx].id) || (t.has(`st.stageNote.${STAGES[stageIdx].id}`) ? t(`st.stageNote.${STAGES[stageIdx].id}`) : "")} <em className="text-[color:var(--ink-soft)]">{t("st.growth.disclaimer")}</em></p>
        <div className="mt-1 flex flex-wrap gap-3 items-center">
          <label className="flex items-center gap-1"><input type="checkbox" checked={management.chopAndDrop} onChange={e => setScenario(sc => ({ ...sc, management: { ...management, chopAndDrop: e.target.checked } }))} data-testid="studio-chopdrop" />{t("st.mgmt.chop")}</label>
          <label className="flex items-center gap-1">{t("st.mgmt.support")}<select value={management.supportOutYear || 0} onChange={e => setScenario(sc => ({ ...sc, management: { ...management, supportOutYear: Number(e.target.value) } }))} className="rounded-lg border px-2 py-1 min-h-[36px]" data-testid="studio-support-out">
            {[5, 10, 0].map(y => <option key={y} value={y}>{y ? t("st.mgmt.year", { y }) : t("st.mgmt.never")}</option>)}</select></label>
          {selRow && light && <span data-testid="studio-bed-light">{t(`st.light.${light.crops}`, { p: Math.round(light.shaded * 100) })}</span>}
        </div>
      </div>}
          <div className="mt-3 grid sm:grid-cols-[auto_1fr] gap-2 items-center text-xs">
            <label className="flex items-center gap-2">{t("st.basemap")}
              <select value={scenario.basemapId || ""} onChange={e => setScenario(sc => ({ ...sc, basemapId: e.target.value || null }))} data-testid="studio-basemap"
                className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]">
                <option value="">{t("st.basemap.none")}</option>
                {(design.basemaps || []).map(m => <option key={m.id} value={m.id}>{m.name}{m.scale ? "" : " *"}</option>)}
              </select></label>
            <p data-testid="studio-scale-note">{plan.source === "scaled" ? t("st.basemap.scaled", { mpp: fmtN(plan.mpp, { maximumFractionDigits: 3 }) })
              : plan.source === "unscaled" ? t("st.basemap.unscaled", { w: fmtN(plan.extent.w, { maximumFractionDigits: 0 }) })
              : t("st.blank", { w: BLANK.w, h: BLANK.h })}{plan.source === "scaled" && methodQuality(activeMap?.scale?.method) && <span data-testid="studio-scale-quality"> · {t(`sc.m.${activeMap.scale.method}`)} <QualityBadge quality={methodQuality(activeMap.scale.method)} /></span>} <Link className="underline" to={`/project/${id}/maps`}>{t("st.basemap.add")}</Link></p>
            {activeMap && <div className="sm:col-span-2 flex flex-wrap items-center gap-3" data-testid="studio-basemap-controls">
              <label className="flex items-center gap-2">{t("st.basemap.opacity")}
                <input type="range" min="0.15" max="1" step="0.05" value={activeMap.opacity ?? 0.85} data-testid="studio-basemap-opacity"
                  onChange={e => { const v = Number(e.target.value); change(d => ({ ...d, basemaps: d.basemaps.map(m => (m.id === activeMap.id ? { ...m, opacity: v } : m)) })); }} /></label>
              <button type="button" aria-pressed={!!activeMap.locked} className="eden-btn-ghost rounded-full px-3 min-h-[44px]" data-testid="studio-basemap-lock"
                onClick={() => change(d => ({ ...d, basemaps: d.basemaps.map(m => (m.id === activeMap.id ? { ...m, locked: !m.locked } : m)) }))}>{activeMap.locked ? t("st.lock.unlock") : t("st.lock.lock")}</button>
              {activeMap.locked && <span>{t("st.basemap.lockedNote")}</span>}
              {!activeMap.geo && scalingMap?.id !== activeMap.id && <div className="basis-full"><NorthPicker value={activeMap.northDeg || 0} disabled={!!activeMap.locked} onChange={d => setNorth(activeMap.id, d)} /></div>}
            </div>}
            {plan.source === "unscaled" && <NumberInput label={t("st.basemap.assumed")} value={scenario.assumedWidthM || 100} onCommit={v => v > 0 && setScenario(sc => ({ ...sc, assumedWidthM: v }))} />}
          </div>
        </section>

        <aside className={`grid gap-3 ${presentation ? "hidden" : ""}`} data-testid="studio-panel">
          {showQs && !scalingMap && wide && quickStartEl}
          {sectorsOn && sectorCfg && <SectorPanel cfg={sectorCfg} shelters={sectors.shelters} NumberInput={NumberInput} onChange={(sec) => setScenario(sc => ({ ...sc, sectors: sec }))} />}
          {fireOn && fire && <FirePanel overlay={fire} NumberInput={NumberInput} onConfig={(cfg) => setScenario(sc => ({ ...sc, fire: cfg }))} onFocus={(ids) => setHighlightIds(ids)} />}
          {!selRow && !selEl && <div className="parchment-card rounded-2xl p-4 text-sm">{rows.length ? rows.map(r => <button key={r.id} type="button" onClick={() => setSelected({ kind: "row", id: r.id })} className="block w-full text-left eden-btn-ghost rounded-xl px-3 py-2 min-h-[44px] mb-1">{r.name || r.id}</button>) : t("st.rows.none")}</div>}

          {selEl && <div className="parchment-card rounded-2xl p-4 text-sm grid gap-2" data-testid="studio-element-panel">
            <div className="flex items-start justify-between gap-2"><strong>{t(`st.el.${selEl.type}`)}{selEl.type === "zone" ? ` ${selEl.number}` : ""}</strong>
              <span className="flex gap-2">
                <button type="button" aria-pressed={!!selEl.locked} className="eden-btn-ghost rounded-full px-3 text-xs min-h-[44px]" onClick={() => patchEl(selEl.id, { locked: !selEl.locked })} data-testid="studio-el-lock">{selEl.locked ? t("st.lock.unlock") : t("st.lock.lock")}</button>
                <button type="button" className="eden-btn-ghost rounded-full px-3 text-xs min-h-[44px]" onClick={() => copyEl(selEl)} title={t("st.el.copyKey")} data-testid="studio-el-duplicate">{t("st.el.copy")}</button>
                {!selEl.locked && <button type="button" className="underline text-xs min-h-[44px]" onClick={() => removeEl(selEl.id)} title={t("st.el.deleteKey")} data-testid="studio-el-delete">{t("cr.ui.remove")}</button>}
              </span></div>
            {selEl.locked && <p className="text-xs" data-testid="studio-el-locked">{t("st.lock.locked")}</p>}
            <fieldset disabled={!!selEl.locked} className="grid gap-2 min-w-0 border-0 p-0 m-0" data-testid="studio-el-fields">
            <label className="text-xs">{t("st.el.name")}<input key={selEl.id} defaultValue={selEl.name} onBlur={e => e.target.value !== selEl.name && patchEl(selEl.id, { name: e.target.value })} className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[40px]" data-testid="studio-el-name" /></label>
            <div className="flex flex-wrap gap-3">
              {selEl.w != null && <><NumberInput label={t(selEl.type==="raised_triangle"?"st.el.base":"st.el.w")} value={Math.round(selEl.w * 100) / 100} onCommit={v => v > 0 && patchEl(selEl.id, { w: v })} testId="studio-el-w" /><NumberInput label={t(selEl.type==="raised_triangle"?"st.el.altitude":"st.el.h")} value={Math.round(selEl.h * 100) / 100} onCommit={v => v > 0 && patchEl(selEl.id, { h: v })} testId="studio-el-h" />
                <NumberInput label={t("st.el.rotation")} value={selEl.rotation || 0} onCommit={v => patchEl(selEl.id, { rotation: v % 360 })} /></>}
              {selEl.r != null && <NumberInput label={t("st.el.r")} value={selEl.r} onCommit={v => v > 0 && patchEl(selEl.id, { r: v })} testId="studio-el-r" />}
              {(selEl.type === "keyhole" || selEl.type === "keyhole_rect") && <label className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={selEl.basket !== false} disabled={!!selEl.locked}
                onChange={e => patchEl(selEl.id, { basket: e.target.checked })} data-testid="studio-el-basket" />{t("st.el.basket")}</label>}
              {!selEl.points && !selEl.locked && <details className="rounded-xl bg-white/60 p-2" data-testid="studio-el-repeat">
                <summary className="cursor-pointer min-h-[40px] flex items-center">{t("st.el.repeat")}</summary>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <label className="text-xs">{t("st.el.repeatCount")}<input type="number" min="2" max="51" defaultValue="3" className="w-full rounded-lg border px-2 py-2" data-testid="repeat-count" /></label>
                  <label className="text-xs">{t("st.el.repeatGap")}<input type="text" inputMode="decimal" defaultValue="0.6" className="w-full rounded-lg border px-2 py-2" data-testid="repeat-gap" /></label>
                  <select defaultValue="east" className="rounded-lg border px-2 py-2 text-xs" aria-label={t("st.el.repeatDir")} data-testid="repeat-dir">
                    <option value="east">{t("st.el.repeatEast")}</option><option value="south">{t("st.el.repeatSouth")}</option></select>
                  <button type="button" className="eden-btn-primary rounded-full px-3 min-h-[44px] text-xs" data-testid="repeat-go" onClick={e => {
                    const box = e.currentTarget.closest("details"), val = k => box.querySelector(`[data-testid="${k}"]`).value;
                    const copies = repeatElement(selEl, { count: Number(val("repeat-count")), gapM: parseFloat(String(val("repeat-gap")).replace(",", ".")), dir: val("repeat-dir") });
                    if (copies.length) { setScenario(sc => ({ ...sc, elements: [...(sc.elements || []), ...copies] })); toast.success(t("st.el.repeated", { n: copies.length + 1 })); }
                  }}>{t("st.el.repeatGo")}</button>
                </div></details>}
              {selEl.widthM != null && <NumberInput label={t("st.el.width")} value={selEl.widthM} onCommit={v => v > 0 && patchEl(selEl.id, { widthM: v })} />}
              {selEl.type === "windbreak" && <><NumberInput label={t("st.sec.height")} value={selEl.heightM ?? 8} onCommit={v => v > 0 && patchEl(selEl.id, { heightM: v })} testId="studio-el-wb-height" />
                <NumberInput label={t("st.sec.density")} value={selEl.densityPct ?? 50} onCommit={v => v >= 0 && v <= 100 && patchEl(selEl.id, { densityPct: v })} testId="studio-el-wb-density" /></>}
            </div>
            {selEl.type === "wicking_bed" && (() => { const litres = wickingReservoirLitres(selEl), days = daysOfWater(litres, selEl.w * selEl.h, selEl.useMmPerDay);
              return <div className="grid gap-2" data-testid="studio-wicking">
                <p className="text-xs">{t("st.wick.what")}</p>
                <div className="flex flex-wrap gap-3">
                  <NumberInput label={t("st.wick.depth")} value={selEl.reservoirDepthCm ?? WICKING_DEFAULTS.reservoirDepthCm} onCommit={v => v > 0 && patchEl(selEl.id, { reservoirDepthCm: v })} testId="studio-wick-depth" />
                  <NumberInput label={t("st.wick.void")} value={selEl.voidPct ?? WICKING_DEFAULTS.voidPct} onCommit={v => v > 0 && v <= 100 && patchEl(selEl.id, { voidPct: v })} testId="studio-wick-void" />
                  <NumberInput label={t("st.wick.use")} value={selEl.useMmPerDay ?? null} onCommit={v => v > 0 && patchEl(selEl.id, { useMmPerDay: v })} testId="studio-wick-use" />
                </div>
                <p className="text-xs" data-testid="studio-wick-result">{litres ? t("st.wick.litres", { l: fmtN(litres, { maximumFractionDigits: 0 }) }) : ""}{" "}
                  {days != null ? t("st.wick.days", { d: fmtN(days, { maximumFractionDigits: 0 }), mm: fmtN(selEl.useMmPerDay, { maximumFractionDigits: 1 }) }) : t("st.wick.daysUnknown")}</p>
              </div>; })()}
            {selEl.type === "olla" && <p className="text-xs" data-testid="studio-olla">{t("st.olla.what", { min: OLLA_REACH_M[0] * 100, max: OLLA_REACH_M[1] * 100 })}</p>}
            {OLLA_BEDS.includes(selEl.type) && (() => { const o = ollasForArea(areaOf(selEl)); return o && <p className="text-xs" data-testid="studio-olla-count">{t("st.olla.count", { min: o.min, max: o.max })}</p>; })()}
            {ELEMENTS[selEl.type]?.raised && <>
              <label className="text-xs">{t("st.el.bedHeight")}
                <input className="block border p-2 rounded-lg" key={selEl.id+"-"+selEl.bedHeightCm} type="number" min="0" step="any" defaultValue={selEl.bedHeightCm??""} data-testid="bed-height"
                  onBlur={e=>{
                    const n=e.target.valueAsNumber;
                    if(e.target.validity.badInput||n<0){e.target.value=selEl.bedHeightCm??"";return;}
                    const next=n>0?n:null;
                    if(next!==(selEl.bedHeightCm??null))patchEl(selEl.id,{bedHeightCm:next});
                    if(!next)e.target.value="";
                  }}/>
              </label>
              <p className="text-xs">{t("st.el.raisedHint")}</p></>}
            {ELEMENTS[selEl.type]?.art && <>
              {selEl.r && <NumberInput label={t("st.el.rotation")} value={selEl.rotation||0} onCommit={v=>patchEl(selEl.id,{rotation:v%360})}/>}
              <button type="button" className="underline" onClick={()=>{planRef.current?.fitTo(bboxOf(selEl));document.querySelector('[data-testid="studio-plan"]')?.scrollIntoView({block:"center"});}}>{t("st.zoomArt")}</button>
              {!["greenhouse","raised_bed"].includes(selEl.type) && <p className="text-xs">{t("st.reach")}</p>}
            </>}
            {selEl.points && <div className="flex flex-wrap items-center gap-2" data-testid="studio-el-shape">
              <label className="flex items-center gap-2 text-xs min-h-[40px]"><input type="checkbox" checked={!!selEl.smooth} onChange={e => patchEl(selEl.id, { smooth: e.target.checked })} data-testid="studio-el-smooth" />{t("st.el.smooth")}</label>
              <button type="button" onClick={() => patchEl(selEl.id, { points: straighten(selEl.points) })} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-el-straighten">{t("st.el.straighten")}</button>
              <button type="button" onClick={() => patchEl(selEl.id, { points: addBendPoint(selEl.points) })} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" data-testid="studio-el-bend">{t("st.el.bend")}</button>
              <span className="w-full text-[11px] text-[color:var(--ink-soft)]">{t("st.el.dragPoints")}</span></div>}
            {ELEMENTS[selEl.type]?.sketch && <p className="text-[11px] text-[color:var(--ink-soft)]" data-testid="studio-el-sketchnote">{t("st.el.sketchNote")}</p>}
            {selEl.points && <p className="text-xs" data-testid="studio-el-length">{t("st.el.length", { m: fmtN(lineLength(selEl), { maximumFractionDigits: 1 }) })} · {plan.source === "scaled" ? t("st.el.scaled") : t("st.el.estimate")}</p>}
            {PATH_TYPES.has(selEl.type) && (() => { const q = pathQuantities(selEl); return <div className="grid gap-2 rounded-lg bg-white/60 p-2" data-testid="studio-el-path">
              <label className="text-xs">{t("st.el.surface")}<select value={surfaceOf(selEl)} onChange={e => patchEl(selEl.id, { surface: e.target.value, depthM: null })} data-testid="studio-el-surface"
                className="ml-2 rounded-lg border px-2 py-2 min-h-[40px]">{SURFACE_IDS.map(x => <option key={x} value={x}>{t(`st.surface.${x}`)}</option>)}</select></label>
              {SURFACES[q.surface]?.material && <NumberInput label={t("st.el.depth")} value={Math.round(depthOf(selEl) * 100)} onCommit={v => v >= 0 && patchEl(selEl.id, { depthM: v / 100 })} testId="studio-el-depth" />}
              <p className="text-xs" data-testid="studio-el-path-q">{t("st.el.pathArea", { a: fmtN(q.areaM2) })}{SURFACES[q.surface]?.material ? ` · ${t(`st.el.pathNeeds.${q.surface}`, { v: fmtN(q.volumeM3) })}` : ""}</p>
              <p className="text-[11px] text-[color:var(--ink-soft)]">{t(`st.surfaceNote.${q.surface}`)}</p></div>; })()}
            {FENCE_TYPES.has(selEl.type) && <div className="grid gap-2 rounded-lg bg-white/60 p-2" data-testid="studio-el-fence">
              <NumberInput label={t("st.el.postSpacing")} value={selEl.postSpacingM || DEFAULT_POST_SPACING_M} onCommit={v => v >= 0.5 && patchEl(selEl.id, { postSpacingM: v })} testId="studio-el-posts" />
              <p className="text-xs" data-testid="studio-el-fence-q">{t("st.el.fenceQ", { m: fmtN(fenceQuantities(selEl).lengthM), n: fenceQuantities(selEl).posts })}</p></div>}
            {!selEl.points && selEl.type !== "zone" && <div className="grid gap-2 rounded-lg bg-white/60 p-2" data-testid="studio-el-fenced">
              <p className="text-xs">{t("st.el.perimeter", { m: fmtN(perimeterOf(selEl), { maximumFractionDigits: 1 }) })}</p>
              <label className="flex items-center gap-2 text-xs min-h-[40px]"><input type="checkbox" checked={!!selEl.fenced} onChange={e => patchEl(selEl.id, { fenced: e.target.checked })} data-testid="studio-el-fence-around" />{t("st.el.fenceAround")}</label>
              {selEl.fenced && <><NumberInput label={t("st.el.postSpacing")} value={selEl.postSpacingM || DEFAULT_POST_SPACING_M} onCommit={v => v >= 0.5 && patchEl(selEl.id, { postSpacingM: v })} />
                <p className="text-xs">{t("st.el.fenceQ", { m: fmtN(fenceQuantities(selEl).lengthM), n: fenceQuantities(selEl).posts })}</p></>}</div>}
            {areaOf(selEl) != null && <p className="text-xs" data-testid="studio-el-area">{t("st.el.area", { a: fmtN(areaOf(selEl), { maximumFractionDigits: 1 }) })} · {plan.source === "scaled" ? t("st.el.scaled") : t("st.el.estimate")}</p>}
            <label className="text-xs">{t("st.el.status")}<select value={selEl.status || "proposed"} onChange={e => patchEl(selEl.id, { status: e.target.value })} className="ml-2 rounded-lg border px-2 py-2 min-h-[40px]">{["existing", "proposed"].map(x => <option key={x} value={x}>{t(`st.el.status.${x}`)}</option>)}</select></label>
            <label className="text-xs">{t("st.el.notes")}<textarea key={`n${selEl.id}`} defaultValue={selEl.notes} rows={2} onBlur={e => e.target.value !== selEl.notes && patchEl(selEl.id, { notes: e.target.value })} className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-3 py-2" /></label>
            {["bird_bath","frog_refuge","wildlife_pool"].includes(selEl.type) && <p className="rounded-xl bg-[#e8f1e3] p-3">{t("st.hab."+selEl.type)}</p>}
            <ZoneGuide key={selEl.id} zone={selEl} site={site} projectId={id} onChange={changes=>patchEl(selEl.id,changes)}/>
            {ELEMENTS[selEl.type]?.gate === "water" && <p className="text-xs rounded-lg bg-[#e8f1f3] p-2">{t("st.el.waterNote")}</p>}
            {selEl.type === "zone" && <div className="flex flex-wrap gap-2 items-center"><button type="button" className="eden-btn-ghost rounded-full px-3 py-2 min-h-[40px] text-xs" onClick={() => { setTab("plan"); planRef.current?.fitTo(bboxOf(selEl)); }} data-testid="studio-zone-zoom">{t("st.el.zoom")}</button>
              <span className="text-xs">{t("st.el.zonePlants", { n: inZone(selEl, scenario.plants || []).length })}</span></div>}
            </fieldset>
          </div>}
          {selPlant && <PlantPanel plant={selPlant} row={selRow} design={design} jurisdiction={jurisdiction} NumberInput={NumberInput}
            onReplace={(key) => editPlant(selPlant.id, () => ({ speciesKey: key }))}
            onReplaceAll={(key, scope) => replaceAll(selPlant.speciesKey, key, scope === "row" ? selPlant.rowId : null)}
            onDuplicate={() => duplicatePlant(selPlant)} onRemove={() => removePlant(selPlant.id)} onUnlock={() => unlockPlant(selPlant.id)}
            onNudge={(d) => editPlant(selPlant.id, (p, row) => { const [lo, hi] = footprint(row.layout); return { offset: Math.max(lo, Math.min(hi, (p.offset || 0) + d)) }; })}
            onOffset={(v) => editPlant(selPlant.id, (p, row) => { const [lo, hi] = footprint(row.layout); return { offset: Math.max(lo, Math.min(hi, v)) }; })}
            onRoleSpacing={(v) => setRole(selRow, selPlant.role, { everyM: v })}
            onRoleCount={(n) => { const cfg = selRow.roles[selPlant.role] || {}; const L = polylineLength(selRow.points); const first = cfg.firstAtM ?? 0; setRole(selRow, selPlant.role, { everyM: n > 1 ? Math.max(0.2, Math.round(((L - 0.25 - first) / (n - 1)) * 100) / 100) : L }); }} />}
          {selRow && <div className="parchment-card rounded-2xl p-4 text-sm grid gap-3" data-testid="studio-row-panel">
            <div className="flex items-center justify-between gap-2"><span className="text-xs">{selRow.locked ? t("st.lock.locked") : ""}</span>
              <button type="button" aria-pressed={!!selRow.locked} className="eden-btn-ghost rounded-full px-3 text-xs min-h-[44px]" onClick={() => setScenario(sc => ({ ...sc, rows: sc.rows.map(r => (r.id === selRow.id ? { ...r, locked: !r.locked } : r)) }))} data-testid="studio-row-lock">{selRow.locked ? t("st.lock.unlock") : t("st.lock.lock")}</button></div>
            <fieldset disabled={!!selRow.locked} className="grid gap-3 min-w-0 border-0 p-0 m-0" data-testid="studio-row-fields">
            <div className="flex items-start justify-between gap-2">
              <label className="block flex-1">{t("st.row.name")}<input defaultValue={selRow.name} key={selRow.id} onBlur={e => e.target.value !== selRow.name && updateRow(selRow.id, { name: e.target.value }, { regenerate: false })}
                className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[40px]" data-testid="studio-row-name" /></label>
              <button type="button" onClick={() => deleteRow(selRow.id)} className="underline text-xs min-h-[40px]">{t("st.row.delete")}</button>
            </div>
            <p data-testid="studio-row-length"><strong>{t("st.row.length")}:</strong> {meas.source === "scaled" ? t("st.row.lengthScaled", { m: fmtN(meas.lengthM) }) : t("st.row.lengthEstimate", { m: fmtN(meas.lengthM) })}
              {meas.bearing && <span className="block text-xs text-[color:var(--ink-soft)]">{t("st.row.orientation", { axis: meas.bearing.axis, deg: Math.round(meas.bearing.deg) })}</span>}</p>
            <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={!!selRow.followContour} onChange={e => updateRow(selRow.id, { followContour: e.target.checked }, { regenerate: false })} className="mt-1" />
              <span><strong>{t("st.row.contour")}</strong><span className="block text-[color:var(--ink-soft)]">{t("st.row.contourHelp")}</span></span></label>
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs">{t("st.row.preset")}<select value={selRow.presetId} onChange={e => { const v = e.target.value, row = selRow; askConfirm(t("st.row.applyConfirm")).then(ok => ok && applyPreset(row, v)); }}
                className="mt-1 block rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]" data-testid="studio-row-preset">
                {Object.keys(PRESETS).map(k => <option key={k} value={k}>{t(`st.preset.${k}`)}</option>)}</select></label>
            </div>
            {t.has(`st.presetNote.${selRow.presetId}`) && <p className="text-xs rounded-lg bg-white/60 p-2" data-testid="studio-preset-note">{t(`st.presetNote.${selRow.presetId}`)}</p>}

            <fieldset className="grid gap-2" data-testid="studio-layout"><legend className="font-semibold">{t("st.layout.h")}</legend>
              <label className="text-xs">{t("st.layout.style")}<select value={selRow.layout.style} onChange={e => updateRow(selRow.id, { layout: { ...selRow.layout, style: e.target.value } })} data-testid="studio-edge-style"
                className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]">{EDGE_STYLES.map(s => <option key={s} value={s}>{t(`st.style.${s}`)}</option>)}</select></label>
              <label className="text-xs">{t("st.layout.alley")}<select value={selRow.layout.alley || "beds"} onChange={e => setLayout(selRow, { alley: e.target.value })} data-testid="studio-alley"
                className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px]">{ALLEYS.map(a => <option key={a} value={a}>{t(`st.alley.${a}`)}</option>)}</select></label>
              {selRow.layout.style === "single_edge" && <label className="text-xs">{t("st.layout.side")}<select value={selRow.layout.side} onChange={e => updateRow(selRow.id, { layout: { ...selRow.layout, side: e.target.value } })} className="ml-2 rounded-lg border px-2 py-2 min-h-[40px]">{["left", "right"].map(s => <option key={s} value={s}>{t(`st.side.${s}`)}</option>)}</select></label>}
              <p className={`text-xs rounded-lg p-2 ${suit.status === "not_advised" ? "bg-[#fbe6df]" : suit.status === "check" ? "bg-[#fbf1e4]" : "bg-[#e8f1e3]"}`} data-testid="studio-suitability">
                {suit.status === "not_advised" ? <>{t("st.suit.not_advised")} {suit.reasons.map(r => t(`st.suit.${r}`)).join("; ")}. {t("st.suit.alt")}</> : t(`st.suit.${suit.status}`)}</p>
              <div className="flex flex-wrap gap-3">
                <NumberInput label={t("st.layout.row")} value={selRow.layout.rowWidthM} onCommit={v => v > 0 && updateRow(selRow.id, { layout: { ...selRow.layout, rowWidthM: v } })} testId="studio-row-width" />
                {selRow.layout.style !== "none" && <NumberInput label={t("st.layout.edge")} value={selRow.layout.edgeWidthM} onCommit={v => v > 0 && updateRow(selRow.id, { layout: { ...selRow.layout, edgeWidthM: v } })} testId="studio-edge-width" />}
                <NumberInput label={t("st.layout.path")} value={selRow.layout.pathWidthM ?? 0} onCommit={v => setLayout(selRow, { pathWidthM: v })} testId="studio-path-width" />
                <NumberInput label={t("st.layout.strip")} value={selRow.layout.stripWidthM ?? 0} onCommit={v => setLayout(selRow, { stripWidthM: v })} testId="studio-strip-width" />
                <NumberInput label={t(`st.layout.bed.${selRow.layout.alley || "beds"}`)} value={selRow.layout.bedWidthM} onCommit={v => v >= 0 && updateRow(selRow.id, { layout: { ...selRow.layout, bedWidthM: v } })} testId="studio-bed-width" />
              </div>
              {selRow.layout.alley === "market" && <div className="grid gap-1 rounded-xl bg-white/60 p-2" data-testid="studio-market-layout"><div className="flex flex-wrap gap-3">
                <NumberInput label={t("st.layout.marketBed")} value={selRow.layout.marketBedM ?? 0.75} onCommit={v => v > 0 && setLayout(selRow, { marketBedM: v })} testId="studio-market-bed-width" />
                <NumberInput label={t("st.layout.marketPath")} value={selRow.layout.marketPathM ?? 0.45} onCommit={v => setLayout(selRow, { marketPathM: v })} testId="studio-market-path-width" /></div>
                <p className="text-xs" data-testid="studio-market-count">{t("st.layout.marketCount", { n: marketBeds(selRow.layout) })}</p></div>}
              {selRow.layout.alley === "pasture" && <label className="flex items-start gap-2 text-xs rounded-xl bg-white/60 p-2"><input type="checkbox" checked={!!selRow.layout.fenceStrip} onChange={e => setLayout(selRow, { fenceStrip: e.target.checked })} className="mt-1" data-testid="studio-fence-strip" />
                <span><strong>{t("st.layout.fence")}</strong><span className="block text-[color:var(--ink-soft)]">{t("st.layout.fenceHelp")}</span></span></label>}
              <label className="text-xs">{t("st.layout.beds")}<select value={selRow.layout.beds} onChange={e => updateRow(selRow.id, { layout: { ...selRow.layout, beds: e.target.value } })} className="ml-2 rounded-lg border px-2 py-2 min-h-[40px]">{["both", "left", "right", "none"].map(s => <option key={s} value={s}>{t(`st.beds.${s}`)}</option>)}</select></label>
              <p className="text-xs text-[color:var(--ink-soft)]">{t("st.layout.total", { w: fmtN(totalWidth(selRow.layout)) })} · {t("st.layout.suggestion")} ({fmtN(SUGGESTED.edgeRange[0])}–{fmtN(SUGGESTED.edgeRange[1])} m)</p>
            </fieldset>

            <fieldset className="grid gap-2" data-testid="studio-roles"><legend className="font-semibold">{t("st.roles.h")}</legend>
              <p className="text-xs text-[color:var(--ink-soft)]">{t("st.legal")}</p>
              {ROLES.filter(r => roleApplies(r.id, selRow.layout) && (r.id !== "pasture" || selRow.layout.alley === "pasture")).map(r => { const cfg = selRow.roles?.[r.id] || { species: [] }; const area = AREA_ROLES.has(r.id); const cands = candidatesForRole(r.id, jurisdiction);
                return <div key={r.id} className="rounded-xl bg-white/60 p-2" data-testid={`studio-role-${r.id}`}>
                  <div className="flex items-center justify-between gap-2"><strong className="text-xs">{r.code} · {t(`st.role.${r.id}`)}</strong>
                    <span className="text-[11px] text-[color:var(--ink-soft)]">{area ? t("st.role.area") : cfg.species.length ? `${t("st.role.every", { m: fmtN(cfg.everyM || 0) })}` : ""}</span></div>
                  {r.id === "strip" && <p className="text-[11px] mt-1 text-[color:var(--ink-soft)]" data-testid="studio-strip-help">{t("st.role.stripHelp")}</p>}
                  <div className="mt-1 flex flex-wrap gap-1">{cfg.species.length ? cfg.species.map(k => <button key={k} type="button" onClick={() => setRole(selRow, r.id, { species: cfg.species.filter(x => x !== k) })} aria-label={t("st.role.remove", { name: nameOf(k) })}
                      className="rounded-full border px-2 py-1 text-xs min-h-[32px]" style={{ borderColor: ORIGIN_COLOURS[design.species?.[k]?.origin] || "#cbbfa5" }} title={k.startsWith("custom:") ? t("st.role.custom") : ""}>{nameOf(k)}{k.startsWith("custom:") ? " *" : ""} ×</button>)
                    : <span className="text-xs text-[color:var(--ink-soft)]">{t("st.role.none")}</span>}</div>
                  <select value="" onChange={e => e.target.value && setRole(selRow, r.id, { species: [...cfg.species, e.target.value], ...(area || cfg.everyM ? {} : { everyM: 2, firstAtM: 1 }) })} className="mt-1 w-full rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[40px] text-xs" data-testid={`studio-role-add-${r.id}`}>
                    <option value="">{t("st.role.add")}</option>
                    {clientKeys.filter(s => !cfg.species.includes(s.key)).map(s => <option key={s.key} value={s.key}>★ {nameOf(s.key)} ({t(`origin.${s.origin}`)})</option>)}
                    {cands.filter(c => !cfg.species.includes(c.plant.id) && !design.species?.[c.plant.id]).map(c => <option key={c.plant.id} value={c.plant.id}>{c.plant.common} — {c.plant.latin}</option>)}
                  </select>
                  {!area && cfg.species.length > 0 && <div className="mt-1 flex gap-3">
                    <NumberInput label={t("st.role.everyLabel")} value={cfg.everyM} onCommit={v => v > 0.1 && setRole(selRow, r.id, { everyM: v })} testId={`studio-role-every-${r.id}`} />
                    <NumberInput label={t("st.role.firstLabel")} value={cfg.firstAtM} onCommit={v => setRole(selRow, r.id, { firstAtM: v })} />
                  </div>}
                </div>; })}
            </fieldset>
            <button type="button" onClick={() => { updateRow(selRow.id, {}); toast.success(t("st.generated", { n: generateRow(selRow).plants.length })); }} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="studio-generate">{t("st.generate")}</button>
            <p className="text-xs" data-testid="studio-row-counts">{t("st.counts", { n: rowPlants.length })}{Object.entries(rowAreas.reduce((m, a) => ({ ...m, [a.role]: (m[a.role] || 0) + a.areaM2 }), {})).map(([role, area]) => ` · ${t("st.areas", { a: fmtN(Math.round(area * 10) / 10), what: t(`st.role.${role}`).toLowerCase() })}`).join("")}</p>
            <p className="text-xs text-[color:var(--ink-soft)]">{t("st.estimate")}</p>
            </fieldset>
          </div>}
      <div className="hidden sm:grid mt-3 gap-2 max-w-3xl"><Tip id="ffEdge" tracks={["food_forest", "general"]} /></div>
        </aside>
      </div>
      {gate && <div role="dialog" aria-modal="true" aria-labelledby="gate-title" className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" data-testid="studio-water-gate">
        <div className="parchment-card rounded-2xl p-5 max-w-lg text-sm grid gap-2">
          <h2 id="gate-title" className="serif text-xl">{t("st.gate.title")}</h2>
          <p>{t("st.gate.body")}</p>
          <ul className="list-disc ml-5"><li>{t("st.gate.p1")}</li><li>{t("st.gate.p2")}</li><li>{t("st.gate.p3")}</li></ul>
          <div className="flex gap-2 mt-2"><button type="button" className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" onClick={acceptGate} data-testid="studio-gate-accept">{t("st.gate.accept")}</button>
            <button type="button" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" onClick={() => setGate(null)}>{t("st.cancel")}</button></div>
        </div></div>}
    </main>
  </div>;
}
