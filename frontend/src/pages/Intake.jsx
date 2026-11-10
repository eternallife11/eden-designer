import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

const STEPS = [
  { id: "welcome", title: "Welcome & intent", fields: [
    { k: "project_name", label: "Project name", type: "text", placeholder: "A short name (or 'I don't know')" },
    { k: "ownership", label: "Do you own or steward this land?", type: "select", options: ["owned", "renting/leasing", "steward for others", "I don't know"] },
    { k: "privacy", label: "Keep this project private?", type: "select", options: ["private", "shared with expert only"] },
    { k: "goal", label: "In one sentence, what would success feel like here?", type: "textarea" },
  ]},
  { id: "locate", title: "Locate & bound", fields: [
    { k: "region", label: "Region / nearest town", type: "text", placeholder: "e.g. Castelo Branco, Mafra, Monchique" },
    { k: "area_ha", label: "Area (hectares), leave blank if unknown", type: "number" },
    { k: "area_m2", label: "Or, for small gardens: area (m²)", type: "number" },
    { k: "area_source", label: "How was this area established?", type: "select", options: ["measured", "estimated", "unknown"] },
    { k: "confidence", label: "How confident are you in the boundary?", type: "select", options: ["high", "medium", "low", "I don't know"] },
  ]},
  { id: "landform", title: "Landform", fields: [
    { k: "slope_avg_pct", label: "Average slope (%), best guess ok", type: "number" },
    { k: "aspect", label: "Which way does the land face?", type: "select", options: ["North", "North-East", "East", "South-East", "South", "South-West", "West", "North-West", "I don't know"] },
    { k: "erosion_notes", label: "Any erosion, gullies or bare soil?", type: "textarea" },
  ]},
  { id: "climate", title: "Climate & frost", fields: [
    { k: "climate_profile", label: "Which broad climate feels closest?", type: "select", options: ["cold Mediterranean / inland frost", "cool Mediterranean", "mild Mediterranean", "warm Mediterranean / subtropical edge", "I don't know"] },
    { k: "min_winter_temp_c", label: "Coldest winter temperature you realistically expect (°C), leave blank if unknown", type: "number" },
    { k: "max_summer_temp_c", label: "Hottest summer temperature you realistically expect (°C), leave blank if unknown", type: "number" },
    { k: "frost_pattern", label: "Frost pattern", type: "select", options: ["regular hard frost", "regular light frost", "occasional frost", "rare light frost", "frost-free / protected", "I don't know"] },
    { k: "rainfall_mm", label: "Annual rainfall (mm), best guess", type: "number" },
    { k: "dry_season_months", label: "How many months of real dry season?", type: "number" },
    { k: "wind", label: "Strong wind direction(s)", type: "text" },
  ]},
  { id: "water", title: "Water", fields: [
    { k: "sources", label: "Water sources you know of (well, spring, roof runoff…)", type: "textarea" },
    { k: "rights", label: "Are water rights / abstraction limits confirmed?", type: "select", options: ["yes", "no", "unknown"] },
    { k: "storage", label: "Existing storage (tanks, ponds), leave blank if none", type: "text" },
  ]},
  { id: "soil", title: "Soil", fields: [
    { k: "texture", label: "Soil feel", type: "select", options: ["sandy", "loam", "clay", "mixed / variable", "I don't know"] },
    { k: "drainage", label: "Drainage", type: "select", options: ["good", "moderate", "poor", "varies across the site", "I don't know"] },
    { k: "compaction", label: "Restrictive / compacted layer", type: "select", options: ["not checked", "no restrictive layer noticed", "suspected", "confirmed in the field", "I don't know"] },
    { k: "ph_estimate", label: "pH estimate, leave blank if unknown", type: "number" },
    { k: "contamination", label: "Any known contamination or fill?", type: "select", options: ["no", "possible", "unknown"] },
  ]},
  { id: "life", title: "Existing life", fields: [
    { k: "existing_trees_text", label: "Existing trees of note", type: "textarea" },
    { k: "spontaneous_text", label: "What grows on its own?", type: "textarea" },
    { k: "livestock", label: "Any livestock now or planned?", type: "text" },
  ]},
  { id: "built", title: "Built & access", fields: [
    { k: "buildings", label: "Buildings, ruins, structures", type: "textarea" },
    { k: "access", label: "Access, how do you reach the land?", type: "text" },
    { k: "fire_access", label: "Fire access notes", type: "textarea" },
  ]},
  { id: "goals", title: "Goals", fields: [
    { k: "ranked_text", label: "Rank your top three hopes (one per line)", type: "textarea", placeholder: "e.g.\nFood resilience\nWater resilience\nHabitat & beauty" },
    { k: "three_years", label: "What would three years of good progress look like?", type: "textarea" },
  ]},
  { id: "capacity", title: "Capacity", fields: [
    { k: "budget", label: "Budget appetite", type: "select", options: ["modest", "medium", "significant", "I don't know"] },
    { k: "time_per_week_hours", label: "Realistic hours per week you can give", type: "number" },
    { k: "irrigation_appetite", label: "Irrigation appetite", type: "select", options: ["low — dry-tolerant preferred", "medium", "high", "I don't know"] },
  ]},
];

export default function Intake() {
  const { id } = useParams();
  const nav = useNavigate();
  const [project, setProject] = useState(null);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id); setProject(p); cacheProject(p); setValues(p.state?.intake || {});
      } catch {
        const c = readCache(id); if (c) { setProject(c); setValues(c.state?.intake || {}); } else toast.error("Could not load project");
      }
    })();
  }, [id]);

  const current = STEPS[step];
  const progress = useMemo(() => Math.round(((step + 1) / STEPS.length) * 100), [step]);
  function setField(k, v) {
    setValues(prev => { const cur = { ...(prev[current.id] || {}) }; cur[k] = v; return { ...prev, [current.id]: cur }; });
  }
  async function persist(nextIntake) {
    if (!project) return;
    setSaving(true);
    try {
      const newState = { ...(project.state || {}), intake: nextIntake };
      const updated = await updateProject(id, { state: newState, name: nextIntake?.welcome?.project_name || project.name });
      setProject(updated); cacheProject(updated); return true;
    } catch { toast.error("Could not save. Keep this page open and try again."); return false; }
    finally { setSaving(false); }
  }
  async function next() { await persist(values); if (step < STEPS.length - 1) setStep(step + 1); else { toast.success("Intake complete. Now plan the foundations before permanent planting."); nav(`/project/${id}/foundations`); } }
  async function back() { await persist(values); if (step > 0) setStep(step - 1); }
  async function skipToPlan() { await persist(values); nav(`/project/${id}/foundations`); }
  async function openLandTool(route) { if (await persist(values)) nav(`/project/${id}/${route}`); }

  if (!project) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm text-[color:var(--ink-soft)]">Loading…</div></div>;
  const secValues = values[current.id] || {};

  return (
    <div className="min-h-screen">
      <Nav project={project} />
      <section className="max-w-3xl mx-auto px-5 py-8">
        <div className="flex items-center justify-between text-xs text-[color:var(--ink-soft)] mb-2">
          <span data-testid="intake-step-indicator">Step {step + 1} of {STEPS.length}</span><span>{saving ? "Saving…" : "Saved"}</span>
        </div>
        <Progress value={progress} className="h-1.5" />
        <div className="parchment-card rounded-2xl p-6 mt-5 enter">
          <div className="chip mb-3">Partial answers and “I don’t know” are welcome</div>
          <h2 className="serif text-3xl text-[color:var(--forest-dark)]">{current.title}</h2>
          {current.id === "locate" && <div className="mt-4 rounded-xl border border-[color:var(--stone-dark)] bg-white/45 p-4" data-testid="land-entry-options">
            <p className="text-sm">Choose a way to begin, or skip and return later. Manual area goes in the fields below.</p>
            <div className="flex flex-wrap gap-2 mt-3"><button type="button" disabled={saving} onClick={() => openLandTool("map")} className="eden-btn-ghost rounded-full px-4 min-h-[44px]">Locate or draw on a map</button><button type="button" disabled={saving} onClick={() => openLandTool("visual-plan")} className="eden-btn-ghost rounded-full px-4 min-h-[44px]">Add a photo or plan</button></div>
            <p className="mt-3 text-xs text-[color:var(--ink-soft)]">Map geometry is approximate; a photo needs a known-distance calibration before estimating dimensions. Leave area unknown when you have not measured or estimated it.</p>
          </div>}
          {current.id === "climate" && <p className="text-xs text-[color:var(--ink-soft)] mt-2">Temperature helps Eden separate hardy inland plants from warm-climate experiments. Use a realistic site minimum if you know it, not a city average.</p>}
          {current.id === "soil" && <p className="text-xs text-[color:var(--ink-soft)] mt-2">Eden never infers compaction just from soil type or a photo. Choose “confirmed” only when you have actually checked the soil profile or restrictive layer in the field.</p>}
          <div className="mt-5 space-y-5">
            {current.fields.map(f => (
              <div key={f.k}>
                <Label className="text-sm text-[color:var(--ink)]" htmlFor={`f-${f.k}`}>{f.label}</Label>
                {f.type === "textarea" && <Textarea id={`f-${f.k}`} data-testid={`intake-${current.id}-${f.k}`} className="mt-1 bg-white/60" value={secValues[f.k] ?? ""} onChange={e => setField(f.k, e.target.value)} placeholder={f.placeholder || ""} />}
                {(f.type === "text" || f.type === "number") && <Input id={`f-${f.k}`} data-testid={`intake-${current.id}-${f.k}`} type={f.type} className="mt-1 bg-white/60" value={secValues[f.k] ?? ""} onChange={e => setField(f.k, f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} placeholder={f.placeholder || ""} />}
                {f.type === "select" && <select id={`f-${f.k}`} data-testid={`intake-${current.id}-${f.k}`} className="mt-1 w-full bg-white/60 border border-[color:var(--stone-dark)] rounded-lg px-3 py-2 text-sm" value={secValues[f.k] ?? ""} onChange={e => setField(f.k, e.target.value)}><option value="">— select —</option>{f.options.map(o => <option key={o} value={o}>{o}</option>)}</select>}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <Button variant="outline" className="eden-btn-ghost rounded-full" onClick={back} disabled={step === 0} data-testid="intake-back-btn">← Back</Button>
            <Button className="eden-btn-primary rounded-full" onClick={next} data-testid="intake-next-btn">{step === STEPS.length - 1 ? "Plan my foundations" : "Continue"} →</Button>
            <button onClick={skipToPlan} className="text-xs underline text-[color:var(--ink-soft)] ml-auto" data-testid="intake-skip-btn">I have enough, take me to foundations</button>
          </div>
        </div>
      </section>
    </div>
  );
}
