import { wickingReservoirLitres, daysOfWater, ollasForArea, OLLA_REACH_M, WICKING_DEFAULTS } from "@/rules/gardenWater";
import { GardenArt } from "@/components/studio/GardenArt";
import ZoneGuide from "@/components/studio/ZoneGuide";
import MeasuredRows from "@/components/studio/MeasuredRows";
import "./DesignStudio.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { askConfirm } from "@/lib/confirm";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Tip } from "@/components/onboarding/Tip";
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
import { ELEMENTS, ELEMENT_CATEGORIES, newElement, nextZoneNumber, bboxOf, areaOf, needsWaterGate, inZone } from "@/design/elements";
import { TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol } from "@/components/Botanical";
import { assignCodes } from "@/design/codes";
import { appearance, DISPLAY_MODES, shortName } from "@/design/display";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { saveFailKey } from "@/lib/saveErrors";
import { useI18n } from "@/i18n";
import { parseDecimal } from "@/i18n/core";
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
const FILTERS = { all: { plants: true, rows: true, cats: null }, water: { plants: false, rows: false, cats: ["water", "access", "zones"] },
  planting: { plants: true, rows: true, cats: ["growing", "zones"] }, zones: { plants: false, rows: true, cats: ["zones", "structures", "animals", "habitat"] } };

/** Locked plants follow their row when its line changes (they keep their distance along it and their side offset). */
function relocate(scenario, row) {
  return { ...scenario, plants: scenario.plants.map(p => { if (p.rowId !== row.id) return p; const q = offsetPoint(row.points, p.s, p.offset || 0); return { ...p, x: q.x, y: q.y }; }) };
}

const OLLA_BEDS = ["raised_bed"]; // narrow beds where ollas are used; larger footprints include paths

function NumberInput({ label, value, onCommit, testId, allowNegative = false }) {
  const { t, fmtN } = useI18n();
  const [raw, setRaw] = useState(value == null ? "" : fmtN(value, { maximumFractionDigits: 2 }));
  const [err, setErr] = useState("");
  useEffect(() => { setRaw(value == null ? "" : fmtN(value, { maximumFractionDigits: 2 })); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const commit = () => { const r = parseDecimal(raw, { allowNegative }); if (!r.ok || r.empty || (r.value < 0 && !allowNegative)) { setErr(r.reason === "ambiguous" ? t("cr.ui.numAmbiguous") : t("cr.ui.numInvalid")); return; } setErr(""); if (r.value !== value) onCommit(r.value); };
  return <label className="block text-xs">{label}
    <input type="text" inputMode="decimal" value={raw} onChange={e => setRaw(e.target.value)} onBlur={commit} onKeyDown={e => e.key === "Enter" && commit()} data-testid={testId}
      className={`mt-1 block w-24 rounded-lg border px-2 py-2 min-h-[40px] text-sm ${err ? "border-red-700" : "border-[color:var(--stone-dark)]"}`} />
    {err && <span role="alert" className="block text-red-800 mt-1">{err}</span>}</label>;
}

export default function DesignStudio() {
  const { id } = useParams();
  const { t, fmtN } = useI18n();
  const [project, setProject] = useState(null);
  const [design, setDesign] = useState(null);
  const [status, setStatus] = useState("saved");
  const [tool, setTool] = useState("select");
  const [draft, setDraft] = useState([]);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("plan");
  const [stageIdx, setStageIdx] = useState(0);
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
    const key = (e) => { if (!(e.metaKey || e.ctrlKey) || e.target.closest?.("input,textarea,select")) return; if (e.key === "z" && !e.shiftKey) { e.preventDefault(); undo(); } if ((e.key === "z" && e.shiftKey) || e.key === "y") { e.preventDefault(); redo(); } };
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
    const row = rows.find(r => r.id === rowId); if (!row) return;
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
  const isLineType = (type) => PATH_TYPES.has(type) || FENCE_TYPES.has(type) || type === "fire_hazard_edge" || type === "windbreak";
  function placeElement(type, pt, points) {
    const place = () => { const el = newElement(type, pt, { zoneNumber: nextZoneNumber(scenario.elements), points }); setScenario(sc => ({ ...sc, elements: [...(sc.elements || []), el] })); setSelected({ kind: "element", id: el.id }); setTool("select"); };
    if (needsWaterGate(type) && !project.state?.waterSafetyAck) { setGate({ place }); return; }
    place();
  }
  /** Paths, roads and fences are drawn point by point, like rows. */
  function finishLine() { if (draft.length < 2 || !elementType) return; placeElement(elementType, draft[0], draft); setDraft([]); }
  const patchEl = (eid, patch) => setScenario(sc => ({ ...sc, elements: sc.elements.map(e => (e.id === eid ? { ...e, ...patch } : e)) }));
  function dragElement(eid, [dx, dy], done) {
    const el = (scenario.elements || []).find(e => e.id === eid); if (!el) return;
    if (!dragOrigin.current || dragOrigin.current.id !== eid) dragOrigin.current = { id: eid, el, design };
    const o = dragOrigin.current.el;
    const moved = o.points ? { points: o.points.map(p => [p[0] + dx, p[1] + dy]) } : { x: o.x + dx, y: o.y + dy };
    setScenario(sc => ({ ...sc, elements: sc.elements.map(e => (e.id === eid ? { ...e, ...moved } : e)) }), { commit: done, before: dragOrigin.current.design });
    if (done) dragOrigin.current = null;
  }
  async function acceptGate() {
    try { const updated = await updateProject(id, { state: { ...(project.state || {}), waterSafetyAck: true } }); setProject(updated); cacheProject(updated); gate.place(); }
    catch (err) { toast.error(t(saveFailKey(err))); }
    setGate(null);
  }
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

      <div className={`mt-3 flex flex-wrap items-center gap-2 ${presentation ? "hidden" : ""}`} role="toolbar" aria-label="Studio tools">
        {["plan", "section", "layers", "seasons", "list", "soil", "compare"].map(v => <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)} data-testid={`studio-tab-${v}`}
          className={`rounded-full px-4 py-2 min-h-[44px] text-sm border ${tab === v ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{t(`st.view.${v}`)}</button>)}
        <span className="w-px h-8 bg-[color:var(--stone-dark)] mx-1" />
        {["select", "row", "element"].map(v => <button key={v} type="button" aria-pressed={tool === v} onClick={() => { setDrawer(""); setPreview([]); setTool(v); setDraft([]); setTab("plan"); }} data-testid={`studio-tool-${v}`}
          className={`rounded-full px-4 py-2 min-h-[44px] text-sm border ${tool === v ? "bg-[#C97455] text-white border-[#C97455]" : "eden-btn-ghost"}`}>{t(`st.tool.${v}`)}</button>)}
        <button type="button" onClick={undo} disabled={!hist.current.past.length} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[44px] text-sm disabled:opacity-40" data-testid="studio-undo">↶ {t("st.undo")}</button>
        <button type="button" onClick={redo} disabled={!hist.current.future.length} className="eden-btn-ghost rounded-full px-3 py-2 min-h-[44px] text-sm disabled:opacity-40" data-testid="studio-redo">{t("st.redo")} ↷</button>
        <span className="ml-auto flex gap-1">
          <button type="button" onClick={() => planRef.current?.zoomIn()} aria-label={t("st.zoomIn")} className="eden-btn-ghost rounded-full w-11 h-11">+</button>
          <button type="button" onClick={() => planRef.current?.zoomOut()} aria-label={t("st.zoomOut")} className="eden-btn-ghost rounded-full w-11 h-11">−</button>
          <button type="button" onClick={() => planRef.current?.fit()} className="eden-btn-ghost rounded-full px-3 h-11 text-sm">{t("st.fit")}</button>
        </span>
      </div>
      {!presentation && tab==="plan" && <div className="mt-2 flex flex-wrap gap-2 studio-drawers">
        {["layouts","measured"].map(k=><button type="button" key={k} data-testid={"open-"+k} aria-expanded={drawer===k} className="eden-btn-primary rounded-full px-4 py-2 text-sm" onClick={()=>{setPreview([]);setDrawer(drawer===k?"":k);setTool("select");setDraft([]);}}>{t("st."+k)} {drawer===k?"−":"+"}</button>)}
        <button type="button" className="sm:hidden underline text-xs" onClick={()=>setExpanded(!expanded)}>{t("st.details")} ▾</button>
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
          <select value={elementType} onChange={e => { setElementType(e.target.value); setDraft([]); }} data-testid="studio-element-type" className="rounded-lg border border-[color:var(--stone-dark)] px-2 py-2 min-h-[44px]">
            <option value="">—</option>
            {ELEMENT_CATEGORIES.map(c => <optgroup key={c} label={t(`st.elcat.${c}`)}>{Object.entries(ELEMENTS).filter(([, d]) => d.cat === c).map(([k]) => <option key={k} value={k}>{t(`st.el.${k}`)}</option>)}</optgroup>)}
          </select></label>
        <span className="flex-1 min-w-[200px]">{isLineType(elementType) ? t("st.el.lineHelp") : t("st.el.help")}</span>
        {isLineType(elementType) && <button type="button" disabled={draft.length < 2} onClick={finishLine} className="eden-btn-primary rounded-full px-4 py-2 min-h-[44px]" data-testid="studio-finish-line">{t("st.el.finishLine")}</button>}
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
            <PlanView ref={planRef} preview={drawer==="measured" && !presentation?preview:[]} extent={plan.extent} basemap={plan.basemap} rows={rows} plants={scenario.plants || []} selected={selected} tool={tool} draft={draft}
              onBackground={(pt) => { if (tool === "row") setDraft(d => [...d, pt]); else if (tool === "element" && elementType) { if (isLineType(elementType)) setDraft(d => [...d, pt]); else placeElement(elementType, pt); } else setSelected(null); }}
              elements={scenario.elements || []} elementLabel={(type) => t(`st.el.${type}`)} onSelectElement={(eid) => setSelected({ kind: "element", id: eid })} onDragElement={dragElement}
              growthFor={stageIdx > 0 ? (p) => plantAt(p, stageIdx, management) : undefined} groundShare={stageIdx > 0 ? groundCover(stageIdx) : 1}
              show={FILTERS[viewFilter]} clean={presentation} fire={fireOn ? fire : null} sectors={sectors}
              onSelectRow={(rid) => setSelected({ kind: "row", id: rid })} onSelectPlant={(pid) => setSelected({ kind: "plant", id: pid })}
              onDragPlant={dragPlant} onDragVertex={dragVertex} highlightIds={highlightIds}
              labelFor={(p) => (mode === "symbols" ? null : mode === "names" ? shortName(nameOf(p.speciesKey)) : design.species?.[p.speciesKey]?.code || ROLES.find(r => r.id === p.role)?.code)}
              fillFor={(p) => appearance(mode, p).fill}
              symbolFor={mode === "symbols" ? (p, r) => { const pl = PLANT_MAP[p.speciesKey]; const S = { tree: TreeSymbol, shrub: ShrubSymbol, herb: HerbSymbol, climber: ClimberSymbol }[pl?.symbol] || ShrubSymbol; return <S cx={p.x} cy={p.y} r={r * (pl?.symbol === "tree" ? 1.3 : 1)} kind={pl?.treeKind} />; } : undefined} />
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
          {STAGES.map((st, i) => <button key={st.id} type="button" aria-pressed={stageIdx === i} onClick={() => setStageIdx(i)} data-testid={`studio-stage-${st.id}`}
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
              : t("st.blank", { w: BLANK.w, h: BLANK.h })} <Link className="underline" to={`/project/${id}/maps`}>{t("st.basemap.add")}</Link></p>
            {plan.source === "unscaled" && <NumberInput label={t("st.basemap.assumed")} value={scenario.assumedWidthM || 100} onCommit={v => v > 0 && setScenario(sc => ({ ...sc, assumedWidthM: v }))} />}
          </div>
        </section>

        <aside className={`grid gap-3 ${presentation ? "hidden" : ""}`} data-testid="studio-panel">
          {sectorsOn && sectorCfg && <SectorPanel cfg={sectorCfg} shelters={sectors.shelters} NumberInput={NumberInput} onChange={(sec) => setScenario(sc => ({ ...sc, sectors: sec }))} />}
          {fireOn && fire && <FirePanel overlay={fire} NumberInput={NumberInput} onConfig={(cfg) => setScenario(sc => ({ ...sc, fire: cfg }))} onFocus={(ids) => setHighlightIds(ids)} />}
          {!selRow && !selEl && <div className="parchment-card rounded-2xl p-4 text-sm">{rows.length ? rows.map(r => <button key={r.id} type="button" onClick={() => setSelected({ kind: "row", id: r.id })} className="block w-full text-left eden-btn-ghost rounded-xl px-3 py-2 min-h-[44px] mb-1">{r.name || r.id}</button>) : t("st.rows.none")}</div>}

          {selEl && <div className="parchment-card rounded-2xl p-4 text-sm grid gap-2" data-testid="studio-element-panel">
            <div className="flex items-start justify-between gap-2"><strong>{t(`st.el.${selEl.type}`)}{selEl.type === "zone" ? ` ${selEl.number}` : ""}</strong>
              <button type="button" className="underline text-xs min-h-[40px]" onClick={() => { setScenario(sc => ({ ...sc, elements: sc.elements.filter(e => e.id !== selEl.id) })); setSelected(null); }} data-testid="studio-el-delete">{t("cr.ui.remove")}</button></div>
            <label className="text-xs">{t("st.el.name")}<input key={selEl.id} defaultValue={selEl.name} onBlur={e => e.target.value !== selEl.name && patchEl(selEl.id, { name: e.target.value })} className="mt-1 block w-full rounded-lg border border-[color:var(--stone-dark)] px-3 py-2 min-h-[40px]" data-testid="studio-el-name" /></label>
            <div className="flex flex-wrap gap-3">
              {selEl.w != null && <><NumberInput label={t(selEl.type==="raised_triangle"?"st.el.base":"st.el.w")} value={Math.round(selEl.w * 100) / 100} onCommit={v => v > 0 && patchEl(selEl.id, { w: v })} testId="studio-el-w" /><NumberInput label={t(selEl.type==="raised_triangle"?"st.el.altitude":"st.el.h")} value={Math.round(selEl.h * 100) / 100} onCommit={v => v > 0 && patchEl(selEl.id, { h: v })} testId="studio-el-h" />
                <NumberInput label={t("st.el.rotation")} value={selEl.rotation || 0} onCommit={v => patchEl(selEl.id, { rotation: v % 360 })} /></>}
              {selEl.r != null && <NumberInput label={t("st.el.r")} value={selEl.r} onCommit={v => v > 0 && patchEl(selEl.id, { r: v })} testId="studio-el-r" />}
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
