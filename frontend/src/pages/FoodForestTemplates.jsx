import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { SYSTEMS, SYSTEM_FAMILIES, instantiateSystem } from "@/data/systems";
import { PLANTS, STRATA, LIFECYCLES } from "@/data/plants";
import { TEMPLATE_TRUTH, TEMPLATE_PRINCIPLES, TEMPLATE_SOURCE_NOTES, TEMPLATE_COPYRIGHT_NOTE } from "@/data/templateGuide";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { SystemPreview } from "@/components/SystemPreview";
import { MATCH_META, rankTemplates } from "@/rules/templateMatch";
import { toast } from "sonner";

const FAMILY_INTRO = {
  food_forest: "Layered edible ecosystems from a one-tree guild to a larger Mediterranean block.",
  orchard: "Regenerate what already exists before replacing it with a new planting scheme.",
  syntropic: "Lifecycle + strata + management patterns for people ready to prune, thin and cycle biomass.",
};

function suggestedFamily(state) {
  const t = state?.quick?.type;
  if (t === "orchard_renewal") return "orchard";
  if (t === "syntropic_row") return "syntropic";
  return "food_forest";
}

function Matrix() {
  const rows = STRATA;
  const cols = LIFECYCLES;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-xs border-collapse">
        <thead>
          <tr>
            <th className="text-left p-2 border-b border-[color:var(--stone-dark)] text-[color:var(--ink-soft)]">Stratum / lifecycle</th>
            {cols.map(c => <th key={c} className="text-left p-2 border-b border-[color:var(--stone-dark)] text-[color:var(--forest-dark)]">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row}>
              <th className="text-left align-top p-2 border-b border-[color:var(--stone)] serif text-base text-[color:var(--forest-dark)]">{row}</th>
              {cols.map(col => {
                const plants = PLANTS.filter(p => p.stratum === row && p.lifecycle === col).slice(0, 4);
                return (
                  <td key={col} className="align-top p-2 border-b border-[color:var(--stone)]">
                    {plants.length ? plants.map(p => <div key={p.id} className="mb-1">{p.common}</div>) : <span className="text-[color:var(--ink-soft)] italic">open niche</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[11px] text-[color:var(--ink-soft)] mt-2">This matrix only reflects Eden's small curated demonstration set. An empty cell means the current demo library has a gap, not that nature has no suitable plant.</p>
    </div>
  );
}

function TemplateCard({ system, match, onAdd, busy, fireReady, first }) {
  const [open, setOpen] = useState(false);
  const meta = MATCH_META[match?.status] || MATCH_META.CONTEXT;
  return (
    <article className={`botanical-card rounded-3xl overflow-hidden ${first ? "ring-2 ring-[color:var(--moss)]/35" : ""}`} data-testid={`template-${system.id}`}>
      <SystemPreview system={system} className="h-40 border-b border-[color:var(--stone-dark)]" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              <span className="chip text-[10px]">{system.stage || "Grow"} mode</span>
              <EvidenceBadge value={system.evidence || "Context dependent"} compact />
            </div>
            <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{system.title}</h2>
          </div>
          <span className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{system.family?.replaceAll("_", " ")}</span>
        </div>

        <div className="mt-3 rounded-2xl border px-3 py-2.5 bg-white/40" style={{ borderColor: `${meta.tone}55` }}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: meta.tone }}>{meta.label}</span>
            {first && match.status !== "LATER" && <span className="chip text-[10px]">Eden suggestion</span>}
          </div>
          {match.reasons?.length > 0 ? (
            <ul className="mt-1.5 space-y-1 text-[11px] text-[color:var(--ink-soft)]">
              {match.reasons.slice(0, 2).map((r, i) => <li key={i}>✓ {r}</li>)}
            </ul>
          ) : (
            <p className="mt-1.5 text-[11px] text-[color:var(--ink-soft)]">Eden needs more project context before calling this a strong match.</p>
          )}
          {match.checks?.[0] && <p className="mt-1.5 text-[11px]" style={{ color: "#7a5514" }}>Verify: {match.checks[0]}</p>}
        </div>

        <p className="text-sm text-[color:var(--ink-soft)] mt-3">{system.description}</p>
        <p className="text-xs mt-3"><strong>Best for:</strong> {system.bestFor}</p>
        <div className="mt-3 rounded-xl bg-white/45 border border-[color:var(--stone-dark)] p-3">
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Strata / structure</div>
          <p className="text-xs mt-1">{system.strata}</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={busy || !fireReady} onClick={() => onAdd(system)} className="eden-btn-primary rounded-full" data-testid={`template-add-${system.id}`}>
            Add editable pattern
          </Button>
          <Button variant="outline" onClick={() => setOpen(v => !v)} className="eden-btn-ghost rounded-full">
            {open ? "Hide details" : "How it works"}
          </Button>
        </div>
        {!fireReady && <p className="text-[11px] mt-2" style={{ color: "#7a5514" }}>Complete the Fire-resilient planting check on the Living Canvas before adding dense planting templates.</p>}

        {open && (
          <div className="mt-4 border-t border-[color:var(--stone-dark)] pt-4 space-y-4">
            <div>
              <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Build sequence</div>
              <ol className="mt-2 space-y-2">
                {(system.howToBuild || []).map(s => (
                  <li key={s.step} className="flex gap-3 text-sm"><span className="serif text-lg text-[color:var(--terracotta)]">{s.step}</span><span>{s.text}</span></li>
                ))}
              </ol>
            </div>
            {!!system.checks?.length && (
              <div>
                <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Before you scale it</div>
                <ul className="mt-2 list-disc list-inside space-y-1 text-xs text-[color:var(--ink-soft)]">
                  {system.checks.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            )}
            <p className="text-xs italic text-[color:var(--forest)]">{system.truthLabel}</p>
          </div>
        )}
      </div>
    </article>
  );
}

export default function FoodForestTemplates() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [family, setFamily] = useState("food_forest");
  const [familyChosen, setFamilyChosen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showSources, setShowSources] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id); setProject(p); setState(p.state || {}); cacheProject(p);
        if (!familyChosen) setFamily(suggestedFamily(p.state || {}));
      } catch {
        const c = readCache(id);
        if (c) {
          setProject(c); setState(c.state || {});
          if (!familyChosen) setFamily(suggestedFamily(c.state || {}));
        } else toast.error("Could not load project");
      }
    })();
  }, [id, familyChosen]);

  const rankedTemplates = useMemo(() => state ? rankTemplates(SYSTEMS.filter(s => s.family === family), state) : [], [family, state]);
  const fireReady = !!state?.fireSafetyAck?.acknowledged;

  async function addTemplate(system) {
    if (!state || !fireReady) return;
    const features = state.canvas?.features || [];
    const count = features.filter(f => f.system).length;
    const x = 330 + ((count * 83) % 260);
    const y = 220 + ((count * 57) % 120);
    const additions = instantiateSystem(system.id, x, y);
    const history = [
      ...(state.templateHistory || []),
      { systemId: system.id, addedAt: new Date().toISOString(), truthLabel: system.truthLabel },
    ].slice(-30);
    const next = {
      ...state,
      templateHistory: history,
      canvas: { ...(state.canvas || {}), features: [...features, ...additions] },
    };
    setBusy(true); setState(next);
    try {
      const updated = await updateProject(id, { state: next });
      setProject(updated); cacheProject(updated);
      toast.success(`${system.title} added as an editable concept`);
    } catch { toast.error("Could not save this template right now"); }
    finally { setBusy(false); }
  }

  if (!project || !state) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  return (
    <div className="min-h-screen botanical-page-wash">
      <Nav project={project} />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 py-8">
        <section className="grid lg:grid-cols-[1fr_330px] gap-6 items-start">
          <div>
            <span className="chip">Food Forest Template Studio</span>
            <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3">Start from a living pattern, not a blank page</h1>
            <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Choose a small, editable starting pattern, then let your land correct it. Eden now orders patterns from the context you actually recorded, while keeping unknowns visible instead of guessing.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SYSTEM_FAMILIES.map(f => (
                <button key={f.id} onClick={() => { setFamily(f.id); setFamilyChosen(true); }} className={`text-xs px-4 py-2 rounded-full border ${family === f.id ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "eden-btn-ghost"}`}>{f.label}</button>
              ))}
              <Link to={`/project/${id}/workspace`} className="eden-btn-ghost rounded-full px-4 py-2 text-xs">Open Living Canvas →</Link>
            </div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-3">{FAMILY_INTRO[family]}</p>
          </div>

          <aside className="parchment-card rounded-2xl p-4 botanical-edge-card">
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">Truth layer</div>
            <div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{TEMPLATE_TRUTH.title}</div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2">{TEMPLATE_TRUTH.body}</p>
            <div className="mt-3 flex flex-wrap gap-1.5"><EvidenceBadge value="Established" compact /><EvidenceBadge value="Practitioner Observation" compact /><EvidenceBadge value="Traditional Practice" compact /></div>
          </aside>
        </section>

        {!fireReady && (
          <section className="mt-6 rounded-2xl p-4 border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10">
            <div className="serif text-xl text-[color:var(--forest-dark)]">One safety check before dense planting</div>
            <p className="text-sm text-[color:var(--ink-soft)] mt-1">Mediterranean food forests need fire-aware spacing, access and maintenance. Complete the Fire-resilient planting check before dropping a whole template onto the plan.</p>
            <Link to={`/project/${id}/workspace`} className="inline-flex mt-3 eden-btn-primary rounded-full px-4 py-2 text-xs">Open canvas safety check →</Link>
          </section>
        )}

        <section className="mt-8 grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {rankedTemplates.map(({ system, match }, index) => <TemplateCard key={system.id} system={system} match={match} first={index === 0} onAdd={addTemplate} busy={busy} fireReady={fireReady} />)}
        </section>

        <section className="mt-10 parchment-card rounded-3xl p-5">
          <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
            <div>
              <span className="chip">Species matrix</span>
              <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Lifecycle × stratum</h2>
              <p className="text-sm text-[color:var(--ink-soft)] mt-2">Before arranging every plant on a map, check whether the palette has early, middle and long-cycle roles across the useful light niches. This is a thinking tool, not a requirement to fill every cell.</p>
            </div>
            <Matrix />
          </div>
        </section>

        <section className="mt-10">
          <div className="divider-leaf mb-4"><span className="serif text-xl">Seven checks behind every Eden template</span></div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {TEMPLATE_PRINCIPLES.map(p => (
              <article key={p.id} className="parchment-card rounded-2xl p-4">
                <div className="flex items-start justify-between gap-2"><div className="serif text-xl text-[color:var(--forest-dark)]">{p.title}</div><EvidenceBadge value={p.evidence} compact /></div>
                <p className="text-xs text-[color:var(--ink-soft)] mt-2">{p.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 parchment-card rounded-3xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="serif text-2xl text-[color:var(--forest-dark)]">Verified references and boundaries</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-1 max-w-3xl">{TEMPLATE_COPYRIGHT_NOTE}</p>
            </div>
            <Button variant="outline" onClick={() => setShowSources(v => !v)} className="eden-btn-ghost rounded-full">{showSources ? "Hide references" : "Show references"}</Button>
          </div>
          {showSources && (
            <div className="mt-4 grid md:grid-cols-2 gap-3">
              {TEMPLATE_SOURCE_NOTES.map(s => (
                <article key={s.name} className="rounded-2xl border border-[color:var(--stone-dark)] bg-white/45 p-4">
                  <div className="serif text-lg text-[color:var(--forest-dark)]">{s.name}</div>
                  <div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)] mt-1">{s.kind}</div>
                  <p className="text-xs text-[color:var(--ink-soft)] mt-2">{s.use}</p>
                  {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="inline-block text-xs underline text-[color:var(--forest)] mt-2">Open source →</a>}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
