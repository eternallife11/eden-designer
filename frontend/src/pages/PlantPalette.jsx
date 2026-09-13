import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { computePalette, FIT_META } from "@/rules/palette";
import { companionsFor, buildGuild } from "@/data/companions";
import { PLANT_MAP } from "@/data/plants";
import { PlantInspector } from "@/components/PlantInspector";
import { BotanicalPlantThumb } from "@/components/BotanicalPlantThumb";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { TRUTH_NOTE } from "@/data/evidence";
import { toast } from "sonner";

function nextPoint(features = []) {
  const n = features.filter(f => f.type === "plant" || f.type === "tree").length;
  return {
    x: 180 + ((n * 97) % 440),
    y: 145 + ((n * 61) % 235),
  };
}

function featureForPlant(plant, x, y) {
  return {
    id: `palette-${plant.id}-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    type: "plant",
    kind: plant.symbol || "shrub",
    treeKind: plant.treeKind,
    plantId: plant.id,
    cx: x,
    cy: y,
    label: plant.common,
  };
}

function CompanionRoles({ plant, onInspect }) {
  const roles = companionsFor(plant.id);
  if (!roles.length) return <p className="text-xs text-[color:var(--ink-soft)] italic">No companion roles are mapped in the curated demo set yet.</p>;
  return (
    <div className="mt-3 grid sm:grid-cols-2 gap-2">
      {roles.map(r => (
        <div key={r.role} className="rounded-xl border border-[color:var(--stone-dark)] bg-white/45 p-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-[color:var(--forest-dark)]">{r.label}</span>
            <EvidenceBadge value={r.confidence} compact />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {r.options.map(p => (
              <button key={p.id} onClick={() => onInspect(p.id)} className="text-[11px] px-2 py-1 rounded-full eden-btn-ghost">{p.common}</button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PlantPalette() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const [foodFocus, setFoodFocus] = useState(false);
  const [inspectId, setInspectId] = useState(null);
  const [companionsId, setCompanionsId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id);
        setProject(p); setState(p.state || {}); cacheProject(p);
      } catch {
        const cached = readCache(id);
        if (cached) { setProject(cached); setState(cached.state || {}); }
        else toast.error("Could not load this project");
      }
    })();
  }, [id]);

  const palette = useMemo(() => state ? computePalette(state, { foodFocus }) : null, [state, foodFocus]);
  const inspectPlant = inspectId ? PLANT_MAP[inspectId] : null;
  const companionPlant = companionsId ? PLANT_MAP[companionsId] : null;

  async function persist(nextState) {
    setBusy(true);
    setState(nextState);
    try {
      const updated = await updateProject(id, { state: nextState });
      setProject(updated); cacheProject(updated);
    } catch {
      toast.error("Save failed — your current browser view is still intact");
    } finally { setBusy(false); }
  }

  async function addPlant(plant) {
    if (!state) return;
    if (plant.fire_role === "fuel_risk" && !state.fireSafetyAck?.acknowledged) {
      toast.warning("Complete the Fire-resilient planting check in the canvas before adding a higher-fuel plant.");
      return;
    }
    const features = state.canvas?.features || [];
    const { x, y } = nextPoint(features);
    const selections = Array.from(new Set([...(state.plantPaletteSelections || []), plant.id]));
    const nextState = {
      ...state,
      plantPaletteSelections: selections,
      canvas: { ...(state.canvas || {}), features: [...features, featureForPlant(plant, x, y)] },
    };
    await persist(nextState);
    toast.success(`${plant.common} added to the living canvas`);
  }

  async function addGuild(plant) {
    if (!state) return;
    if (!state.fireSafetyAck?.acknowledged) {
      toast.warning("Complete the Fire-resilient planting check first. Guilds can increase planting density and must stay site-aware.");
      return;
    }
    const features = state.canvas?.features || [];
    const { x, y } = nextPoint(features);
    const guild = buildGuild(plant.id, x, y);
    if (!guild.features.length) return;
    const nextState = {
      ...state,
      plantPaletteSelections: Array.from(new Set([...(state.plantPaletteSelections || []), ...guild.members.map(m => m.plantId)])),
      canvas: { ...(state.canvas || {}), features: [...features, ...guild.features] },
    };
    await persist(nextState);
    toast.success(`${plant.common} guild added — treat it as an editable starting pattern`);
  }

  if (!project || !state || !palette) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  const region = state.intake?.locate?.region || state.intake?.locate?.country || "Location not confirmed";

  return (
    <div className="min-h-screen botanical-page-wash">
      <Nav project={project} />
      <main className="max-w-6xl mx-auto px-5 py-8">
        <div className="grid lg:grid-cols-[1fr_320px] gap-5 items-start">
          <section>
            <span className="chip">Context-aware · deterministic · editable</span>
            <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3">Create my plant palette</h1>
            <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">
              Start with plants that match what Eden actually knows about your place and goals. Fit labels are a first filter, not a prescription. Microclimate, soil, water, fire context and management still decide what truly belongs.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 items-center">
              <span className="chip">Region · {region}</span>
              <button onClick={() => setFoodFocus(v => !v)} className={`text-xs px-3 py-1.5 rounded-full border ${foodFocus ? "bg-[color:var(--terracotta)] text-white border-[color:var(--terracotta)]" : "eden-btn-ghost"}`}>
                {foodFocus ? "Food abundance focus on" : "I want more food + staples"}
              </button>
              <Link to={`/project/${id}/workspace`} className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost">Open living canvas →</Link>
            </div>
          </section>

          <aside className="parchment-card rounded-2xl p-4 botanical-edge-card">
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">Truth layer</div>
            <div className="serif text-xl text-[color:var(--forest-dark)] mt-1">Useful knowledge, clearly labelled</div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2">{TRUTH_NOTE}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <EvidenceBadge value="Established" compact />
              <EvidenceBadge value="Practitioner Observation" compact />
              <EvidenceBadge value="Traditional Practice" compact />
              <EvidenceBadge value="Context dependent" compact />
            </div>
          </aside>
        </div>

        {palette.unknownNotes.length > 0 && (
          <section className="mt-6 rounded-2xl p-4 border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10" data-testid="palette-unknowns">
            <div className="serif text-xl text-[color:var(--forest-dark)]">Before final planting, verify these</div>
            <ul className="mt-2 grid md:grid-cols-2 gap-2 text-sm text-[color:var(--ink-soft)] list-disc list-inside">
              {palette.unknownNotes.map((n, i) => <li key={i}>{n}</li>)}
            </ul>
          </section>
        )}

        <div className="mt-8 space-y-8">
          {palette.groups.map(group => (
            <section key={group.id} data-testid={`palette-group-${group.id}`}>
              <div className="divider-leaf mb-4"><span className="serif text-xl">{group.label}</span></div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {group.items.map(({ plant, fit, reasons, cautions }) => {
                  const fitMeta = FIT_META[fit];
                  const selected = (state.plantPaletteSelections || []).includes(plant.id);
                  const openCompanions = companionsId === plant.id;
                  return (
                    <article key={plant.id} className="botanical-card rounded-3xl overflow-hidden" data-testid={`palette-card-${plant.id}`}>
                      <BotanicalPlantThumb plant={plant} className="h-28" />
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="serif text-2xl text-[color:var(--forest-dark)] leading-none">{plant.common}</h2>
                            <div className="italic text-xs text-[color:var(--ink-soft)] mt-1">{plant.latin}</div>
                          </div>
                          <span className="text-[10px] px-2 py-1 rounded-full border whitespace-nowrap" style={{ color: fitMeta.tone, borderColor: `${fitMeta.tone}66`, background: `${fitMeta.tone}12` }}>{fitMeta.label}</span>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(plant.functions || []).slice(0, 4).map(fn => <span key={fn} className="chip text-[10px]">{fn.replaceAll("_", " ")}</span>)}
                          <EvidenceBadge value={plant.evidence} compact />
                        </div>

                        <ul className="mt-3 space-y-1 text-xs text-[color:var(--ink-soft)]">
                          {reasons.map((r, i) => <li key={i}>✓ {r}</li>)}
                        </ul>
                        {cautions.length > 0 && <p className="text-xs mt-2" style={{ color: "#7a5514" }}>Check: {cautions[0]}</p>}

                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button size="sm" disabled={busy} onClick={() => addPlant(plant)} className="eden-btn-primary rounded-full" data-testid={`palette-add-${plant.id}`}>
                            {selected ? "Add another" : "Add to design"}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setInspectId(plant.id)} className="eden-btn-ghost rounded-full">More info</Button>
                          <Button size="sm" variant="outline" onClick={() => setCompanionsId(openCompanions ? null : plant.id)} className="eden-btn-ghost rounded-full">
                            {openCompanions ? "Hide companions" : "Companions + guild"}
                          </Button>
                        </div>

                        {openCompanions && (
                          <div className="mt-4 border-t border-[color:var(--stone-dark)] pt-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="serif text-lg text-[color:var(--forest-dark)]">Build around {plant.common}</div>
                              <Button size="sm" disabled={busy} onClick={() => addGuild(plant)} className="eden-btn-primary rounded-full">Add guild</Button>
                            </div>
                            <p className="text-[11px] text-[color:var(--ink-soft)] mt-1">Roles are matched by ecological function, not folklore certainty. The guild stays fully editable on the canvas.</p>
                            <CompanionRoles plant={plant} onInspect={setInspectId} />
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-10 parchment-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="serif text-2xl text-[color:var(--forest-dark)]">From palette to living pattern</div>
            <p className="text-sm text-[color:var(--ink-soft)] mt-1">Add a few anchor plants or an editable guild, then return to the canvas to place water, access, biomass and succession around them.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/project/${id}/workspace`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Continue designing →</Link>
            <Link to={`/project/${id}/experts`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Find regenerative help</Link>
          </div>
        </section>
      </main>

      <PlantInspector plant={inspectPlant} open={!!inspectPlant} onOpenChange={(o) => !o && setInspectId(null)}
        inShortlist={(state.shortlist || []).includes(inspectId)}
        onSelectAlternative={(p) => setInspectId(p.id)} />
    </div>
  );
}
