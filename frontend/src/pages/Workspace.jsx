import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { PLANTS, DEFAULT_SYNTROPIC_ROW, STRATA } from "@/data/plants";
import { DESIGN_KEYS } from "@/data/designKeys";
import { WHISPERS } from "@/data/whispers";
import { analyseContext, collectUnknowns, computePriorities, ninetyDayPlan, isWaterEarthworksConcept } from "@/rules/engine";
import { toast } from "sonner";

// ---- Canvas ---------------------------------------------------------------
function Canvas({ features, onChange, safetyAck }) {
  const [tool, setTool] = useState("select");
  const [selected, setSelected] = useState(null);

  function addAt(e) {
    if (tool === "select") return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const { x, y } = pt.matrixTransform(svg.getScreenCTM().inverse());
    if (tool === "tree") {
      onChange([...features, { id: `t${Date.now()}`, type: "tree", label: "Tree (new)", cx: x, cy: y, kind: "generic" }]);
    } else if (tool === "waterConcept") {
      if (!safetyAck) { toast.warning("Water/earthworks safety acknowledgement required before adding water concepts."); return; }
      onChange([...features, { id: `w${Date.now()}`, type: "waterConcept", label: "Water concept — needs engineer", cx: x, cy: y, r: 40 }]);
    } else if (tool === "zone") {
      onChange([...features, { id: `z${Date.now()}`, type: "zone", label: "Zone", x: x - 60, y: y - 40, w: 120, h: 80 }]);
    }
  }

  function remove(id) { onChange(features.filter(f => f.id !== id)); setSelected(null); }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {[
          ["select", "Select"], ["tree", "+ Tree"], ["zone", "+ Zone"], ["waterConcept", "+ Water (concept)"],
        ].map(([k, label]) => (
          <button key={k} onClick={() => setTool(k)}
            data-testid={`canvas-tool-${k}-btn`}
            className={`text-xs px-3 py-1.5 rounded-full border ${tool === k ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>
            {label}
          </button>
        ))}
        {selected && (
          <button onClick={() => remove(selected)} data-testid="canvas-delete-btn"
            className="text-xs px-3 py-1.5 rounded-full border border-[color:var(--terracotta)] text-[color:var(--terracotta)]">Delete selected</button>
        )}
      </div>
      <svg viewBox="0 0 800 500" className="plan-svg w-full" onClick={addAt} role="img"
        aria-label="Editable 2D land plan" data-testid="canvas-svg">
        <path className="contour" d="M20,90 C 200,60 420,120 780,90" />
        <path className="contour" d="M20,220 C 220,190 460,250 780,215" />
        <path className="contour" d="M20,360 C 240,330 480,400 780,350" />
        {features.map(f => {
          const isSel = selected === f.id;
          const stroke = isSel ? "#C97455" : undefined;
          if (f.type === "zone") return (
            <g key={f.id} onClick={(e) => { e.stopPropagation(); setSelected(f.id); }}>
              <rect className="zone" x={f.x} y={f.y} width={f.w} height={f.h} rx="8" stroke={stroke || undefined} />
              <text x={f.x + 8} y={f.y + 18} fontSize="11" fill="#4A4A44">{f.label}</text>
            </g>
          );
          if (f.type === "waterConcept") return (
            <g key={f.id} onClick={(e) => { e.stopPropagation(); setSelected(f.id); }}>
              <circle className="water" cx={f.cx} cy={f.cy} r={f.r} stroke={stroke || undefined} />
              <text x={f.cx} y={f.cy + 3} textAnchor="middle" fontSize="10" fill="#23545a">concept</text>
              <text x={f.cx} y={f.cy + 18} textAnchor="middle" fontSize="9" fill="#7a3620">needs engineer</text>
            </g>
          );
          if (f.type === "tree") return (
            <g key={f.id} className="tree" onClick={(e) => { e.stopPropagation(); setSelected(f.id); }}>
              <circle cx={f.cx} cy={f.cy} r="9" fill="#2F5D3A" stroke={stroke || "#24462D"} strokeWidth={isSel ? 2 : 1} />
              {f.label && <text x={f.cx + 12} y={f.cy + 3} fontSize="10" fill="#4A4A44">{f.label}</text>}
            </g>
          );
          return null;
        })}
      </svg>
      <p className="text-xs text-[color:var(--ink-soft)] mt-2">
        Click empty canvas with a tool selected to place. Click an item to select. Everything is <span className="italic">concept</span> — nothing here authorises construction.
      </p>
    </div>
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
          <DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]">Water & earthworks safety</DialogTitle>
          <DialogDescription className="text-[color:var(--ink-soft)]">
            Anything moving earth or water can harm land, neighbours, and people. Eden Designer produces <em>concept only</em> —
            never engineering approval.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <label className="flex items-start gap-3"><Checkbox data-testid="safety-check-1" checked={c1} onCheckedChange={setC1} />
            <span>I understand water/earthwork elements on this plan are <strong>concept only</strong>.</span></label>
          <label className="flex items-start gap-3"><Checkbox data-testid="safety-check-2" checked={c2} onCheckedChange={setC2} />
            <span>I will consult a qualified civil / hydrological / geotechnical professional before any construction.</span></label>
          <label className="flex items-start gap-3"><Checkbox data-testid="safety-check-3" checked={c3} onCheckedChange={setC3} />
            <span>I will check local water-rights and permitting rules before storing, diverting, or abstracting water.</span></label>
        </div>
        <DialogFooter>
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onOpenChange(false)} data-testid="safety-cancel-btn">Not now</Button>
          <Button className="eden-btn-primary rounded-full" disabled={!ok} onClick={onConfirm} data-testid="safety-confirm-btn">
            I understand — enable water concepts
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Plant library --------------------------------------------------------
function PlantLibrary({ selected, onToggle }) {
  const [filter, setFilter] = useState("");
  const filtered = PLANTS.filter(p =>
    !filter ||
    p.common.toLowerCase().includes(filter.toLowerCase()) ||
    p.latin.toLowerCase().includes(filter.toLowerCase()) ||
    p.stratum.toLowerCase().includes(filter.toLowerCase())
  );
  return (
    <div>
      <input data-testid="plant-search-input" value={filter} onChange={e => setFilter(e.target.value)}
        placeholder="Search plants (16 curated demo records)"
        className="w-full bg-white/60 border border-[color:var(--stone-dark)] rounded-lg px-3 py-2 text-sm mb-3" />
      <div className="grid sm:grid-cols-2 gap-3">
        {filtered.map(p => {
          const isSel = selected?.includes(p.id);
          return (
            <div key={p.id} className="parchment-card rounded-2xl p-4" data-testid={`plant-card-${p.id}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="serif text-lg text-[color:var(--forest-dark)]">{p.common}</div>
                  <div className="italic text-xs text-[color:var(--ink-soft)]">{p.latin}</div>
                </div>
                {p.protected && <span className="chip chip-warn">protected</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                <span className="chip">{p.stratum}</span>
                <span className="chip">{p.lifecycle}</span>
                <span className="chip">water: {p.water}</span>
                <span className="chip">{p.evidence}</span>
              </div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">{p.notes}</p>
              <div className="mt-3">
                <Button size="sm" variant={isSel ? "default" : "outline"}
                  className={isSel ? "eden-btn-primary rounded-full" : "eden-btn-ghost rounded-full"}
                  onClick={() => onToggle(p.id)} data-testid={`plant-toggle-${p.id}`}>
                  {isSel ? "In my shortlist" : "Add to shortlist"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---- Syntropic strata × life-cycle planner --------------------------------
function SyntropicPlanner({ row, onChange }) {
  const r = row || DEFAULT_SYNTROPIC_ROW;
  function removeMember(idx) { onChange({ ...r, members: r.members.filter((_, i) => i !== idx) }); }
  function updateMember(idx, patch) {
    onChange({ ...r, members: r.members.map((m, i) => i === idx ? { ...m, ...patch } : m) });
  }
  function addMember() { onChange({ ...r, members: [...r.members, { plantId: PLANTS[0].id, role: "New role", spacing: 2, note: "" }] }); }

  const byStratum = STRATA.map(s => ({
    stratum: s,
    members: r.members.filter(m => PLANTS.find(p => p.id === m.plantId)?.stratum === s),
  }));

  return (
    <div>
      <div className="parchment-card rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="serif text-xl text-[color:var(--forest-dark)]">{r.name}</div>
            <div className="text-xs text-[color:var(--ink-soft)]">Length {r.length_m} m · avg spacing {r.spacing_m} m · edit the one demo row below</div>
          </div>
          <Button size="sm" onClick={addMember} className="eden-btn-primary rounded-full" data-testid="syntropic-add-member-btn">+ Add member</Button>
        </div>
        <div className="mt-4 grid sm:grid-cols-5 gap-2 text-xs">
          {byStratum.map(b => (
            <div key={b.stratum} className="bg-white/60 rounded-lg p-2 border border-[color:var(--stone-dark)]">
              <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">{b.stratum}</div>
              <div className="mt-1 space-y-1">
                {b.members.length === 0 && <div className="text-[color:var(--ink-soft)] italic">—</div>}
                {b.members.map((m, i) => {
                  const p = PLANTS.find(pp => pp.id === m.plantId);
                  return <div key={i} className="text-[color:var(--forest-dark)]">{p?.common}</div>;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {r.members.map((m, i) => {
          const p = PLANTS.find(pp => pp.id === m.plantId);
          return (
            <div key={i} className="parchment-card rounded-xl p-3 grid sm:grid-cols-5 gap-2 items-center" data-testid={`syntropic-member-${i}`}>
              <select value={m.plantId} onChange={e => updateMember(i, { plantId: e.target.value })}
                className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm">
                {PLANTS.map(pp => <option key={pp.id} value={pp.id}>{pp.common} — {pp.stratum}</option>)}
              </select>
              <input value={m.role} onChange={e => updateMember(i, { role: e.target.value })}
                className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm" />
              <input type="number" value={m.spacing} onChange={e => updateMember(i, { spacing: Number(e.target.value) })}
                className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm" placeholder="spacing m" />
              <input value={m.note || ""} onChange={e => updateMember(i, { note: e.target.value })}
                className="bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-sm sm:col-span-1" placeholder="note" />
              <button onClick={() => removeMember(i)} className="text-xs text-[color:var(--terracotta)] underline">remove</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---- Timeline Y0/1/3/5/10 -------------------------------------------------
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
              return <rect key={i} x={10 + i * 22} y={72 - h} width="10" height={h}
                fill={["#6B8F5A", "#3B7B7E", "#C97455", "#E5A64C", "#C88BA0"][i]} opacity="0.8" rx="2" />;
            })}
          </svg>
          <p className="text-xs text-[color:var(--ink-soft)] mt-2">{descriptions[y]}</p>
        </div>
      ))}
    </div>
  );
}

// ---- Learning drawer ------------------------------------------------------
function LearningDrawer({ keyId, open, onOpenChange }) {
  const key = keyId ? DESIGN_KEYS[keyId] : null;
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
              <p className="text-xs text-[color:var(--ink-soft)]">Your plan is unchanged. Close this drawer to return to it.</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ---- Workspace top-level --------------------------------------------------
export default function Workspace() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [learningKey, setLearningKey] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [whisperIdx, setWhisperIdx] = useState(0);
  const [t0] = useState(Date.now());

  useEffect(() => {
    (async () => {
      try { const p = await getProject(id); setProject(p); cacheProject(p); setState(p.state || {}); }
      catch { const c = readCache(id); if (c) { setProject(c); setState(c.state || {}); } else toast.error("Could not load"); }
    })();
  }, [id]);

  useEffect(() => { const t = setInterval(() => setWhisperIdx(i => (i + 1) % WHISPERS.length), 12000); return () => clearInterval(t); }, []);

  const persist = useCallback(async (patch) => {
    const newState = { ...state, ...patch };
    setState(newState); setSaving(true);
    try {
      const updated = await updateProject(id, { state: newState });
      setProject(updated); cacheProject(updated);
    } catch { toast.error("Save failed — kept locally"); }
    finally { setSaving(false); }
  }, [state, id]);

  const context = useMemo(() => state ? analyseContext(state) : null, [state]);
  const unknowns = useMemo(() => state ? collectUnknowns(state.intake || {}) : [], [state]);
  const priorities = useMemo(() => state ? computePriorities(state) : [], [state]);
  const plan = useMemo(() => state ? ninetyDayPlan(state) : [], [state]);
  const requiresGate = useMemo(() => state ? isWaterEarthworksConcept(state) : false, [state]);
  const gateSatisfied = !!state?.waterSafetyAck;

  function openLearning(k) { setLearningKey(k); setDrawerOpen(true); }

  function toggleShortlist(pid) {
    const cur = state?.shortlist || [];
    const nx = cur.includes(pid) ? cur.filter(x => x !== pid) : [...cur, pid];
    persist({ shortlist: nx });
  }

  if (!project || !state) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  const canvasFeatures = state.canvas?.features || [];

  return (
    <div className="min-h-screen">
      <Nav project={project} right={
        <div className="flex items-center gap-2 text-xs text-[color:var(--ink-soft)]">
          <span>{saving ? "Saving…" : "Saved"}</span>
          <Link to={`/project/${id}/summary`} className="eden-btn-primary rounded-full px-3 py-1.5 text-xs" data-testid="workspace-open-summary">
            Review summary →
          </Link>
        </div>
      }/>
      <section className="max-w-6xl mx-auto px-5 py-6">
        {/* Whisper */}
        <div className="parchment-card rounded-2xl px-4 py-3 mb-5 flex items-start justify-between gap-4" data-testid="eden-whisper">
          <div>
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">Eden Whisper · {WHISPERS[whisperIdx].kind}</div>
            <div className="hand text-lg text-[color:var(--forest-dark)] mt-1">{WHISPERS[whisperIdx].text}</div>
          </div>
          <button onClick={() => setWhisperIdx(i => (i + 1) % WHISPERS.length)} className="text-xs underline text-[color:var(--ink-soft)]">next</button>
        </div>

        <Tabs defaultValue="context" className="tabs-eden">
          <TabsList className="bg-[color:var(--stone)] flex flex-wrap gap-1 p-1 rounded-full">
            {[
              ["context", "Context"], ["canvas", "Canvas"], ["plants", "Plants"],
              ["syntropic", "Syntropic row"], ["timeline", "Timeline"], ["priorities", "Priorities"], ["plan", "90-day plan"],
            ].map(([v, l]) => <TabsTrigger key={v} value={v} data-testid={`workspace-tab-${v}`} className="rounded-full px-4 text-xs">{l}</TabsTrigger>)}
          </TabsList>

          <TabsContent value="context" className="mt-5">
            <div className="grid md:grid-cols-3 gap-4">
              {[["Opportunities", context.opportunities, "chip"], ["Constraints", context.constraints, "chip-warn"], ["Conflicts", context.conflicts, "chip-danger"]].map(([t, arr, cls]) => (
                <div key={t} className="parchment-card rounded-2xl p-4">
                  <div className="serif text-xl text-[color:var(--forest-dark)]">{t}</div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {arr.length === 0 ? <li className="text-[color:var(--ink-soft)] italic">None detected from current intake.</li> :
                      arr.map((x, i) => <li key={i} className="flex gap-2"><span className={`chip ${cls}`}>·</span><span>{x}</span></li>)}
                  </ul>
                </div>
              ))}
            </div>
            <div className="parchment-card rounded-2xl p-4 mt-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">Important unknowns</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-1">These are not gaps to fear — they are your first observation tasks. Unknown information stays unknown; we never invent it.</p>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2 text-sm" data-testid="context-unknowns">
                {unknowns.length === 0 && <li className="text-[color:var(--ink-soft)] italic">You have answered enough for a first plan.</li>}
                {unknowns.map((u, i) => <li key={i} className="text-[color:var(--ink)]"><span className="chip chip-warn mr-2">{u.section}</span>{u.item}</li>)}
              </ul>
              <button onClick={() => openLearning("observation")} className="text-xs underline mt-3 text-[color:var(--forest)]" data-testid="learn-observation">
                Read the Design Key: Observation before prescription →
              </button>
            </div>
          </TabsContent>

          <TabsContent value="canvas" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="serif text-xl text-[color:var(--forest-dark)]">Living canvas</div>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`chip ${gateSatisfied ? "" : "chip-warn"}`} data-testid="canvas-safety-status">
                    Water/earthworks safety: {gateSatisfied ? "acknowledged" : "not yet acknowledged"}
                  </span>
                  <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setGateOpen(true)} data-testid="open-safety-gate-btn">
                    {gateSatisfied ? "Review safety" : "Open safety gate"}
                  </Button>
                </div>
              </div>
              <Canvas features={canvasFeatures} safetyAck={gateSatisfied}
                onChange={(next) => persist({ canvas: { ...(state.canvas || {}), features: next } })} />
            </div>
          </TabsContent>

          <TabsContent value="plants" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="serif text-xl text-[color:var(--forest-dark)]">Curated plant set</div>
                  <div className="text-xs text-[color:var(--ink-soft)]">16 demonstration records for Central Portugal. Not a complete database.</div>
                </div>
                <span className="chip">Shortlist: {(state.shortlist || []).length}</span>
              </div>
              <PlantLibrary selected={state.shortlist || []} onToggle={toggleShortlist} />
            </div>
          </TabsContent>

          <TabsContent value="syntropic" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="serif text-xl text-[color:var(--forest-dark)]">Strata × life-cycle row</div>
                  <div className="text-xs text-[color:var(--ink-soft)]">One editable demo row. A row is a mini forest in time.</div>
                </div>
                <button onClick={() => openLearning("syntropic_strata")} className="text-xs underline text-[color:var(--forest)]" data-testid="learn-syntropic">Design Key →</button>
              </div>
              <div className="mt-3">
                <SyntropicPlanner row={state.syntropicRow || DEFAULT_SYNTROPIC_ROW}
                  onChange={(r) => persist({ syntropicRow: r })} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">Conceptual succession — Years 0, 1, 3, 5, 10</div>
              <div className="text-xs text-[color:var(--ink-soft)] mb-3">Diagrammatic only. Real outcomes depend on the site, the year, and the care.</div>
              <Timeline />
            </div>
          </TabsContent>

          <TabsContent value="priorities" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">Exactly three priorities</div>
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
                          <button onClick={() => openLearning(p.key)} className="text-xs underline text-[color:var(--forest)]" data-testid={`priority-learn-${i}`}>
                            Design Key →
                          </button>
                          {p.requiresSafetyGate && !gateSatisfied && (
                            <button onClick={() => setGateOpen(true)} data-testid={`priority-open-gate-${i}`}
                              className="text-xs underline text-[color:var(--terracotta)]">
                              Open water/earthworks safety gate →
                            </button>
                          )}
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
                    <ul className="mt-2 space-y-2 text-sm">
                      {phase.items.map((it, j) => <li key={j} className="flex gap-2"><span className="text-[color:var(--moss)]">✦</span>{it}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <SafetyGate open={gateOpen} onOpenChange={setGateOpen} onConfirm={() => { persist({ waterSafetyAck: true }); setGateOpen(false); toast.success("Safety acknowledgement recorded"); }} />
      <LearningDrawer keyId={learningKey} open={drawerOpen} onOpenChange={setDrawerOpen} />
      {/* Track t0 as first-usable-plan reference for pilot feedback */}
      <div className="hidden" data-testid="workspace-t0" data-t0={t0} />
    </div>
  );
}
