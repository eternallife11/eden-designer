import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PLANTS, DEFAULT_SYNTROPIC_ROW, STRATA } from "@/data/plants";
import { DESIGN_KEYS } from "@/data/designKeys";
import { WHISPERS } from "@/data/whispers";
import { analyseContext, collectUnknowns, computePriorities, ninetyDayPlan, isWaterEarthworksConcept, contextEmptyMessage } from "@/rules/engine";
import { makeItRealDeck, typeLabel, goalLabel } from "@/data/quickStart";
import {
  OLIVE_GROVE_COMPANION_ROW,
  applyOliveGroveCompanionRow,
  canApplyOliveGroveCompanionRow,
  hasOliveGroveCompanionRow,
  isOliveGroveCompanionRowAvailable,
  removeOliveGroveCompanionRow,
} from "@/data/starterPatterns";
import {
  OBS_GROUPS, OBS_TYPES, OBS_TYPE_MAP, OBS_GROUP_COLORS, OBS_GLYPHS, OBS_FILL_GLYPHS,
  OBS_STATUS, OBS_SEASONS, WIND_DIRECTIONS, WIND_ANGLES,
  newObservation, updateObservation, moveObservation, removeObservation, statusLine, todayISO,
} from "@/data/observations";
import { LeafSprig } from "@/components/LeafSprig";
import { toast } from "sonner";

// ---- Canvas ---------------------------------------------------------------
function Canvas({ features, onChange, safetyAck, fireAck, onNeedFireAck, underlay, onUnderlay, onPlaceObs, onEditObs, moveObsId, onMoveDone }) {
  const [tool, setTool] = useState("select");
  const [selected, setSelected] = useState(null);

  function addAt(e) {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const { x, y } = pt.matrixTransform(svg.getScreenCTM().inverse());
    if (moveObsId) { onMoveDone(x, y); return; }
    if (tool === "select") return;
    if (tool === "observation") { onPlaceObs({ cx: x, cy: y }); return; }
    if (tool === "tree") {
      if (!fireAck) { onNeedFireAck(); return; }
      onChange([...features, { id: `t${Date.now()}`, type: "tree", label: "Tree (new)", cx: x, cy: y, kind: "generic", fireChecked: true }]);
    } else if (tool === "waterConcept") {
      if (!safetyAck) { toast.warning("Water/earthworks safety acknowledgement required before adding water concepts."); return; }
      onChange([...features, { id: `w${Date.now()}`, type: "waterConcept", label: "Water concept — needs engineer", cx: x, cy: y, r: 40 }]);
    } else if (tool === "zone") {
      if (!fireAck) { onNeedFireAck(); return; }
      onChange([...features, { id: `z${Date.now()}`, type: "zone", label: "Zone", x: x - 60, y: y - 40, w: 120, h: 80, fireChecked: true }]);
    }
  }

  function remove(id) { onChange(features.filter(f => f.id !== id)); setSelected(null); }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {[
          ["select", "Select"], ["observation", "+ Field observation"], ["tree", "+ Tree"], ["zone", "+ Zone"], ["waterConcept", "+ Water (concept)"],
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
      {underlay?.dataUrl && (
        <div className="flex flex-wrap items-center gap-3 mb-2 text-xs">
          <span className="chip chip-warn" data-testid="underlay-label">Private approximate visual reference — not surveyed</span>
          <button onClick={() => onUnderlay({ visible: !(underlay.visible !== false) })} data-testid="underlay-toggle-btn"
            className="underline text-[color:var(--forest)]" aria-label="Toggle underlay visibility">
            {underlay.visible !== false ? "Hide" : "Show"}
          </button>
          <label className="flex items-center gap-2">opacity
            <input type="range" min="0.15" max="0.9" step="0.05" value={underlay.opacity ?? 0.6}
              onChange={e => onUnderlay({ opacity: Number(e.target.value) })} data-testid="underlay-opacity" aria-label="Underlay opacity" />
          </label>
        </div>
      )}
      <svg viewBox="0 0 800 500" className="plan-svg w-full" onClick={addAt} role="img"
        aria-label="Editable 2D land plan" data-testid="canvas-svg">
        {underlay?.dataUrl && underlay.visible !== false && (
          <image href={underlay.dataUrl} x="0" y="0" width="800" height="500" opacity={underlay.opacity ?? 0.6}
            preserveAspectRatio="xMidYMid meet" data-testid="underlay-image" />
        )}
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
              {(f.fireChecked || fireAck) && <text x={f.x + 8} y={f.y + f.h - 8} fontSize="9" fill="#7a5514">🜂 Fire check completed</text>}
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
              {(f.fireChecked || fireAck) && <text x={f.cx + 12} y={f.cy + 15} fontSize="8" fill="#7a5514">🜂 fire check</text>}
            </g>
          );
          if (f.type === "observation") {
            const meta = OBS_TYPE_MAP[f.obsType];
            if (!meta) return null;
            const color = OBS_GROUP_COLORS[meta.category];
            const glyphs = OBS_GLYPHS[f.obsType] || [];
            const checking = f.status === "needs_checking";
            const filled = OBS_FILL_GLYPHS.includes(f.obsType);
            return (
              <g key={f.id} style={{ cursor: "pointer" }} role="button" tabIndex={0}
                aria-label={`${meta.label} observation — ${statusLine(f)}`}
                data-testid={`obs-marker-${f.id}`}
                onClick={(e) => { e.stopPropagation(); onEditObs(f); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onEditObs(f); } }}>
                <circle cx={f.cx} cy={f.cy} r="24" fill="transparent" />
                <circle cx={f.cx} cy={f.cy} r="13" fill="rgba(251,247,236,0.9)" stroke={color} strokeWidth="1.6"
                  strokeDasharray={checking ? "3 3" : undefined} />
                <g transform={`translate(${f.cx},${f.cy})`} stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round">
                  {glyphs.map((d, i) => (
                    <path key={i} d={d} fill={filled ? color : "none"} stroke={filled ? "none" : color} />
                  ))}
                </g>
                {f.windDir && WIND_ANGLES[f.windDir] !== undefined && (
                  <g transform={`rotate(${WIND_ANGLES[f.windDir]} ${f.cx} ${f.cy})`}>
                    <line x1={f.cx} y1={f.cy - 23} x2={f.cx} y2={f.cy - 15.5} stroke={color} strokeWidth="1.5" />
                    <path d={`M${f.cx - 3.2},${f.cy - 18} L${f.cx},${f.cy - 14} L${f.cx + 3.2},${f.cy - 18} Z`} fill={color} />
                  </g>
                )}
                <text x={f.cx} y={f.cy + 27} textAnchor="middle" fontSize="9.5" fill="#2A2A26"
                  stroke="#FBF7EC" strokeWidth="3" paintOrder="stroke">
                  {meta.label}{checking ? " — check" : ""}
                </text>
              </g>
            );
          }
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
          <Button className="eden-btn-primary rounded-full" disabled={!ok} onClick={onConfirm} data-testid="safety-confirm-btn">
            I understand — enable concept sketching
          </Button>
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
            <div>
              <Label className="text-xs">Where could a fire vehicle or people safely access and turn?</Label>
              <Textarea data-testid="fire-obs-1" value={obs1} onChange={e => setObs1(e.target.value)} rows={2} className="mt-1 bg-white/60" />
            </div>
            <div>
              <Label className="text-xs">Which areas become driest, windiest or most fuel-heavy in summer?</Label>
              <Textarea data-testid="fire-obs-2" value={obs2} onChange={e => setObs2(e.target.value)} rows={2} className="mt-1 bg-white/60" />
            </div>
            <div>
              <Label className="text-xs">Where are the buildings, neighbours, evacuation routes, water points and maintained edges?</Label>
              <Textarea data-testid="fire-obs-3" value={obs3} onChange={e => setObs3(e.target.value)} rows={2} className="mt-1 bg-white/60" />
            </div>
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
            <div>
              <div className="chip">Retardant (near structures)</div>
              <ul className="mt-1 space-y-0.5">{retardant.map(p => <li key={p.id}>{p.common} <em className="text-[color:var(--ink-soft)]">({p.latin.split(" ")[0]})</em></li>)}</ul>
            </div>
            <div>
              <div className="chip">Living firebreak hedge</div>
              <ul className="mt-1 space-y-0.5">{firebreak.map(p => <li key={p.id}>{p.common}</li>)}</ul>
              <div className="text-[color:var(--ink-soft)] italic mt-1">Windward, dense, kept moist/green.</div>
            </div>
            <div>
              <div className="chip chip-danger">Fuel-load risk — place away from homes</div>
              <ul className="mt-1 space-y-0.5">{fuelRisk.map(p => <li key={p.id}>{p.common}</li>)}</ul>
            </div>
          </div>
          <p className="text-[10px] text-[color:var(--ink-soft)] mt-2">Evidence: Practitioner Observation from regenerative/syntropic/permaculture Mediterranean literature. Not engineering, not legal, not emergency advice.</p>
        </div>

        <div className="mt-4">
          <Label className="text-xs">Optional notes for the record</Label>
          <Textarea data-testid="fire-notes" value={notes} onChange={e => setNotes(e.target.value)} rows={2} className="mt-1 bg-white/60" />
        </div>

        {currentAck?.acknowledged && (
          <div className="mt-2 text-[10px] text-[color:var(--ink-soft)]">Previously acknowledged {new Date(currentAck.at).toLocaleString()}. Confirming again will update the timestamp.</div>
        )}

        <DialogFooter>
          <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={() => onOpenChange(false)} data-testid="fire-cancel-btn">Not now</Button>
          <Button className="eden-btn-primary rounded-full" disabled={!ok} data-testid="fire-confirm-btn"
            onClick={() => onConfirm({
              acknowledged: true,
              at: new Date().toISOString(),
              notes,
              observations: { access: obs1, dry_windy: obs2, buildings_routes: obs3 },
            })}>
            I acknowledge — record fire check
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
            <div className="text-xs text-[color:var(--ink-soft)]">{r.length_m ? `Length ${r.length_m} m · ` : ""}{r.spacing_m ? `avg spacing ${r.spacing_m} m · ` : ""}edit the one demo row below</div>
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
              <input type="number" value={m.spacing ?? ""} onChange={e => updateMember(i, { spacing: e.target.value === "" ? undefined : Number(e.target.value) })}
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

// ---- Make it real deck ----------------------------------------------------
function DeckCard({ card, st, onStatus, onLearn }) {
  const [note, setNote] = useState(st?.note || "");
  const timer = useRef(null);
  const latest = useRef({ note, onStatus, id: card.id });
  latest.current = { note, onStatus, id: card.id };
  useEffect(() => () => {
    if (timer.current) {
      clearTimeout(timer.current);
      const { note: n, onStatus: fn, id } = latest.current;
      fn(id, { note: n });
    }
  }, []);
  const status = st?.status;

  function onNoteChange(v) {
    setNote(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onStatus(card.id, { note: v }), 700);
  }
  function onNoteBlur() {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    onStatus(card.id, { note });
  }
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
        {card.designKey && (
          <button onClick={() => onLearn(card.designKey)} className="text-xs underline text-[color:var(--forest)] tap" data-testid={`deck-learn-${card.id}`}>Design Key →</button>
        )}
      </div>
      {card.blocked && <p className="text-sm mt-2" style={{ color: "#7a3620" }}>{card.blockReason}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button disabled={card.blocked} onClick={() => onStatus(card.id, { status: status === "done" ? null : "done" })}
          className="text-xs px-3.5 py-2 rounded-full eden-btn-ghost disabled:opacity-40" data-testid={`deck-done-${card.id}`} aria-label={`Mark ${card.title} done`}>Done</button>
        <button disabled={card.blocked} onClick={() => onStatus(card.id, { status: status === "postponed" ? null : "postponed" })}
          className="text-xs px-3.5 py-2 rounded-full eden-btn-ghost disabled:opacity-40" data-testid={`deck-postpone-${card.id}`} aria-label={`Postpone ${card.title}`}>Postpone</button>
        <input value={note} placeholder="optional note"
          onChange={e => onNoteChange(e.target.value)}
          onBlur={onNoteBlur}
          className="flex-1 min-w-[120px] bg-white/60 border border-[color:var(--stone-dark)] rounded px-2 py-1 text-xs"
          data-testid={`deck-note-${card.id}`} aria-label={`Note for ${card.title}`} />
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
        <div>
          <div className="serif text-xl text-[color:var(--forest-dark)] flex items-center gap-2">Calm next steps <LeafSprig /></div>
          <div className="text-xs text-[color:var(--ink-soft)]">A practical path from observation to thoughtful action. Blocked safety warnings stay visible even when folded.</div>
        </div>
        <button onClick={() => setOpen(o => !o)} data-testid="deck-toggle-btn" className="text-xs underline text-[color:var(--forest)] flex-shrink-0"
          aria-expanded={open}>
          {open ? "Fold away" : "Open deck"}
        </button>
      </div>
      {blocked.length > 0 && (
        <div className="mt-3 space-y-1" data-testid="deck-blocked-strip">
          {blocked.map(c => (
            <div key={c.id} className="text-xs flex gap-2 items-start" style={{ color: "#7a3620" }}>
              <span className="chip chip-danger flex-shrink-0">blocked</span>
              <span>{c.title} — {c.blockReason}</span>
            </div>
          ))}
        </div>
      )}
      {open && sections.map(s => (
        <div key={s.id} className="mt-4" data-testid={`deck-section-${s.id}`}>
          <div className="divider-leaf mb-2"><span className="text-xs uppercase tracking-widest">{s.label}</span></div>
          <div className="grid md:grid-cols-2 gap-3">
            {s.cards.map(c => <DeckCard key={c.id} card={c} st={deckState?.[c.id]} onStatus={onStatus} onLearn={onLearn} />)}
          </div>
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
          <DialogDescription className="text-[color:var(--ink-soft)]">
            Mark what you notice. A living landscape changes through the day and seasons, so observations can be updated whenever you return.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {OBS_GROUPS.map(g => (
            <div key={g.id}>
              <div className="divider-leaf mb-2"><span className="text-xs uppercase tracking-widest flex items-center gap-2">{g.label} <LeafSprig /></span></div>
              <div className="grid sm:grid-cols-2 gap-2" role="radiogroup" aria-label={g.label}>
                {OBS_TYPES.filter(t => t.category === g.id).map(t => (
                  <button key={t.key} onClick={() => setDraft({ ...draft, obsType: t.key })}
                    aria-pressed={draft.obsType === t.key} data-testid={`obs-type-${t.key}-btn`}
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
                <button key={s.id} onClick={() => setDraft({ ...draft, status: s.id })}
                  aria-pressed={draft.status === s.id} data-testid={`obs-status-${s.id}-btn`}
                  className={`text-sm px-4 py-2 rounded-full border ${draft.status === s.id ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>
                  {s.label}
                </button>
              ))}
            </div>
            {draft.status === "needs_checking" && (
              <p className="text-xs text-[color:var(--ink-soft)] mt-1">Kept as something to verify — never treated as confirmed site knowledge.</p>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="obs-season" className="text-sm">Season</Label>
              <select id="obs-season" data-testid="obs-season-select" value={draft.season}
                onChange={e => setDraft({ ...draft, season: e.target.value })}
                className="mt-1 w-full bg-white/60 border border-[color:var(--stone-dark)] rounded-lg px-3 py-2 text-sm">
                {OBS_SEASONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="obs-date" className="text-sm">Observation date</Label>
              <Input id="obs-date" type="date" data-testid="obs-date-input" value={draft.date}
                onChange={e => setDraft({ ...draft, date: e.target.value })} className="mt-1 bg-white/60" />
            </div>
          </div>

          {meta?.hasWindDir && (
            <div>
              <Label className="text-sm">Wind usually comes from:</Label>
              <div className="flex flex-wrap gap-1.5 mt-1" role="radiogroup" aria-label="Wind direction">
                {WIND_DIRECTIONS.map(d => (
                  <button key={d} onClick={() => setDraft({ ...draft, windDir: d })}
                    aria-pressed={(draft.windDir || "Unknown") === d} data-testid={`obs-wind-${d}-btn`}
                    className={`text-xs px-3 py-2 rounded-full border ${(draft.windDir || "Unknown") === d ? "bg-[color:var(--teal-water)] text-white border-[color:var(--teal-water)]" : "eden-btn-ghost"}`}>
                    {d}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">Wind can change with weather, season, slope and vegetation. Record the pattern you actually notice.</p>
            </div>
          )}

          <div>
            <Label htmlFor="obs-note" className="text-sm">Short note <span className="text-[color:var(--ink-soft)]">(optional)</span></Label>
            <Textarea id="obs-note" data-testid="obs-note-input" rows={2} value={draft.note}
              onChange={e => setDraft({ ...draft, note: e.target.value })} className="mt-1 bg-white/60" />
          </div>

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
          <Button className="eden-btn-primary rounded-full" onClick={() => onSave(draft)} data-testid="obs-save-btn">
            {panel.mode === "edit" ? "Save changes" : "Save observation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Workspace top-level --------------------------------------------------
export default function Workspace() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [fireGateOpen, setFireGateOpen] = useState(false);
  const [obsPanel, setObsPanel] = useState(null);
  const [moveObsId, setMoveObsId] = useState(null);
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
  const fireAck = !!state?.fireSafetyAck?.acknowledged;
  const showOliveStarter = isOliveGroveCompanionRowAvailable(state);
  const oliveStarterApplied = hasOliveGroveCompanionRow(state);
  const deckSections = useMemo(() => state ? makeItRealDeck(state) : [], [state]);
  const hasIntakeAnswers = useMemo(() => Object.values(state?.intake || {}).some(v => v && typeof v === "object" && Object.keys(v).length > 0), [state]);

  function openLearning(k) { setLearningKey(k); setDrawerOpen(true); }

  function toggleShortlist(pid) {
    const cur = state?.shortlist || [];
    const nx = cur.includes(pid) ? cur.filter(x => x !== pid) : [...cur, pid];
    persist({ shortlist: nx });
  }

  function applyOliveStarter() {
    if (!canApplyOliveGroveCompanionRow(state)) {
      toast.warning("Complete the Fire-resilient planting check before applying this planting pilot.");
      setFireGateOpen(true);
      return;
    }
    persist(applyOliveGroveCompanionRow(state));
    toast.success("Olive-grove companion-row starter applied");
  }

  function removeOliveStarter() {
    persist(removeOliveGroveCompanionRow(state));
    toast.message("Starter pattern removed; unrelated edits were kept");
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
            <div className="uppercase tracking-widest text-xs text-[color:var(--moss)]">Eden Whisper — {WHISPERS[whisperIdx].kind}</div>
            <div className="hand text-lg text-[color:var(--forest-dark)] mt-1">{WHISPERS[whisperIdx].text}</div>
          </div>
          <button onClick={() => setWhisperIdx(i => (i + 1) % WHISPERS.length)} className="text-xs underline text-[color:var(--ink-soft)] tap" data-testid="whisper-next-btn">next</button>
        </div>

        {state.quick && (
          <div className="flex flex-wrap gap-2 mb-4" data-testid="quick-project-chip">
            <span className="chip">Quick start · {typeLabel(state.quick.type)}</span>
            {(state.quick.goals || []).map(g => <span key={g} className="chip chip-water">{goalLabel(g)}</span>)}
          </div>
        )}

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
                {unknowns.length === 0 && !hasIntakeAnswers && <li className="text-[color:var(--ink-soft)] italic">No intake answers yet — treat every site condition as unknown. Start with the observation tasks in the "Calm next steps" deck beneath the canvas.</li>}
                {unknowns.length === 0 && hasIntakeAnswers && <li className="text-[color:var(--ink-soft)] italic">You have answered enough for a first plan.</li>}
                {unknowns.map((u, i) => <li key={i} className="text-[color:var(--ink)]"><span className="chip chip-warn mr-2">{u.section}</span>{u.item}</li>)}
              </ul>
              <button onClick={() => openLearning("observation")} className="text-xs underline mt-3 text-[color:var(--forest)]" data-testid="learn-observation">
                Read the Design Key: Observation before prescription →
              </button>
            </div>
          </TabsContent>

          <TabsContent value="canvas" className="mt-5">
            <div className="parchment-card rounded-2xl p-4">
              <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="serif text-xl text-[color:var(--forest-dark)] flex items-center gap-2">Living canvas <LeafSprig /></div>
                  <a href="#calm-next-steps" data-testid="see-calm-next-steps-link" className="text-xs underline text-[color:var(--forest)] tap">See calm next steps ↓</a>
                </div>
                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <span className={`chip ${gateSatisfied ? "" : "chip-warn"}`} data-testid="canvas-safety-status">
                    Water/earthworks: {gateSatisfied ? "acknowledged" : "not acknowledged"}
                  </span>
                  <span className={`chip ${fireAck ? "chip-warn" : "chip-danger"}`} data-testid="canvas-fire-status" style={fireAck ? { background: "rgba(229,166,76,0.22)", color: "#7a5514", borderColor: "rgba(229,166,76,0.6)" } : {}}>
                    🜂 Fire check: {fireAck ? `completed ${new Date(state.fireSafetyAck.at).toLocaleDateString()}` : "not completed"}
                  </span>
                  <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setGateOpen(true)} data-testid="open-safety-gate-btn">
                    {gateSatisfied ? "Review water & earthworks check" : "Water & earthworks check"}
                  </Button>
                  <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => setFireGateOpen(true)} data-testid="open-fire-gate-btn">
                    {fireAck ? "Review fire planting check" : "Fire-resilient planting check"}
                  </Button>
                </div>
              </div>
              {showOliveStarter && (
                <div className="mt-3 rounded-xl border border-[color:var(--stone-dark)] bg-white/50 p-3" data-testid="olive-starter-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-[200px] flex-1">
                      <div className="serif text-lg text-[color:var(--forest-dark)]">{OLIVE_GROVE_COMPANION_ROW.title}</div>
                      <p className="mt-1 text-xs text-[color:var(--ink-soft)]"><strong>{OLIVE_GROVE_COMPANION_ROW.truthLabel}</strong> {OLIVE_GROVE_COMPANION_ROW.description}</p>
                    </div>
                    {oliveStarterApplied ? (
                      <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={removeOliveStarter} data-testid="remove-olive-starter-btn">
                        Remove starter
                      </Button>
                    ) : (
                      <Button size="sm" className="eden-btn-primary rounded-full" onClick={applyOliveStarter} data-testid="apply-olive-starter-btn">
                        Apply planting pilot
                      </Button>
                    )}
                  </div>
                  {!fireAck && <p className="mt-2 text-xs" style={{ color: "#7a3620" }}>Complete the Fire-resilient planting check before applying this pilot.</p>}
                </div>
              )}
              <Canvas features={canvasFeatures} safetyAck={gateSatisfied} fireAck={fireAck}
                underlay={state.canvas?.underlay}
                onUnderlay={(patch) => persist({ canvas: { ...(state.canvas || {}), features: canvasFeatures, underlay: { ...(state.canvas?.underlay || {}), ...patch } } })}
                onNeedFireAck={() => { toast.warning("Complete the Fire-resilient planting check before adding this element."); setFireGateOpen(true); }}
                onPlaceObs={({ cx, cy }) => setObsPanel({ mode: "new", draft: { obsType: "morning_sun", status: "seen", season: "not_recorded", date: todayISO(), note: "", windDir: "Unknown", cx, cy } })}
                onEditObs={(f) => setObsPanel({ mode: "edit", draft: { ...f, windDir: f.windDir || "Unknown" } })}
                moveObsId={moveObsId}
                onMoveDone={(x, y) => {
                  persist({ canvas: { ...(state.canvas || {}), features: moveObservation(canvasFeatures, moveObsId, x, y) } });
                  setMoveObsId(null);
                  toast.success("Observation moved");
                }}
                onChange={(next) => persist({ canvas: { ...(state.canvas || {}), features: next } })} />
            </div>
            <MakeItRealDeck sections={deckSections} deckState={state.deck}
              onStatus={(cid, patch) => persist({ deck: { ...(state.deck || {}), [cid]: { ...(state.deck?.[cid] || {}), ...patch } } })}
              onLearn={openLearning} />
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
                          <button onClick={() => openLearning(p.key)} className="text-xs underline text-[color:var(--forest)]" data-testid={`priority-learn-${i}`}>
                            Design Key →
                          </button>
                          {p.requiresSafetyGate && !gateSatisfied && (
                            <button onClick={() => setGateOpen(true)} data-testid={`priority-open-gate-${i}`}
                              className="text-xs underline text-[color:var(--terracotta)]">
                              Open the Water &amp; earthworks check →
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
      <FireSafetyGate open={fireGateOpen} onOpenChange={setFireGateOpen} currentAck={state?.fireSafetyAck}
        onConfirm={(ack) => { persist({ fireSafetyAck: ack }); setFireGateOpen(false); toast.success("Fire-resilient planting check recorded"); }} />
      <ReadTheLandPanel panel={obsPanel} onClose={() => setObsPanel(null)}
        onSave={(draft) => {
          const feats = obsPanel.mode === "edit"
            ? updateObservation(canvasFeatures, draft.id, draft)
            : [...canvasFeatures, newObservation(draft)];
          persist({ canvas: { ...(state.canvas || {}), features: feats } });
          setObsPanel(null);
          toast.success(obsPanel.mode === "edit" ? "Observation updated" : "Observation recorded");
        }}
        onDelete={(id) => {
          persist({ canvas: { ...(state.canvas || {}), features: removeObservation(canvasFeatures, id) } });
          setObsPanel(null);
          toast.success("Observation removed");
        }}
        onArmMove={(id) => {
          setMoveObsId(id);
          setObsPanel(null);
          toast.message("Tap the canvas where this observation belongs");
        }}
      />
      <LearningDrawer keyId={learningKey} open={drawerOpen} onOpenChange={setDrawerOpen} />
      {/* Track t0 as first-usable-plan reference for pilot feedback */}
      <div className="hidden" data-testid="workspace-t0" data-t0={t0} />
    </div>
  );
}
