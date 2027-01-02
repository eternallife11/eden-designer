import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import {
  FOUNDATION_SEQUENCE, ACCESS_MODES, ACCESS_CHECKS, SOIL_PREP_OPTIONS, BIOMASS_MIXES,
  foundationFacts, suggestedAccessMode, soilPrepGuidance, biomassMixFit,
} from "@/data/foundations";
import { LearningShelf } from "@/components/LearningShelf";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { toast } from "sonner";

function fact(value, fallback = "not confirmed") {
  return value === 0 || value ? value : fallback;
}

function SelectCard({ active, title, eyebrow, body, onClick, children, testid }) {
  return (
    <button type="button" onClick={onClick} data-testid={testid} aria-pressed={active}
      className={`text-left w-full rounded-2xl border p-4 transition-colors ${active ? "bg-[color:var(--forest)] text-white border-[color:var(--forest-dark)]" : "bg-white/45 border-[color:var(--stone-dark)]"}`}>
      {eyebrow && <div className={`text-[10px] uppercase tracking-widest ${active ? "text-white/75" : "text-[color:var(--moss)]"}`}>{eyebrow}</div>}
      <div className={`serif text-xl mt-1 ${active ? "text-white" : "text-[color:var(--forest-dark)]"}`}>{title}</div>
      <p className={`text-xs mt-2 ${active ? "text-white/85" : "text-[color:var(--ink-soft)]"}`}>{body}</p>
      {children}
    </button>
  );
}

export default function Foundations() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProject(id); setProject(p); setState(p.state || {}); cacheProject(p);
      } catch {
        const c = readCache(id); if (c) { setProject(c); setState(c.state || {}); } else toast.error("Could not load this project");
      }
    })();
  }, [id]);

  const facts = useMemo(() => foundationFacts(state || {}), [state]);
  const suggestedMode = useMemo(() => suggestedAccessMode(state || {}), [state]);
  const prep = useMemo(() => soilPrepGuidance(state || {}), [state]);
  const saved = state?.foundations || {};
  const selectedMixes = saved.biomassMixes || [];

  async function savePatch(patch, success) {
    if (!state) return;
    const nextFoundations = { ...(state.foundations || {}), ...patch, updatedAt: new Date().toISOString() };
    const next = { ...state, foundations: nextFoundations };
    setBusy(true); setState(next);
    try {
      const updated = await updateProject(id, { state: next });
      setProject(updated); cacheProject(updated);
      if (success) toast.success(success);
    } catch {
      toast.error("Could not save that foundation choice right now");
    } finally { setBusy(false); }
  }

  function toggleMix(mixId) {
    const next = selectedMixes.includes(mixId) ? selectedMixes.filter(x => x !== mixId) : [...selectedMixes, mixId];
    savePatch({ biomassMixes: next }, next.includes(mixId) ? "Biomass mix added to your foundations plan" : "Biomass mix removed from your plan");
  }

  if (!project || !state) return <div className="min-h-screen"><Nav /><div className="p-6 text-sm">Loading…</div></div>;

  const modeMeta = ACCESS_MODES.find(m => m.id === suggestedMode);
  const contextUnknown = [
    !facts.areaHa && "property size",
    !facts.access && "current access",
    !facts.soil && "soil texture",
    !facts.drainage && "soil drainage",
    !state.intake?.climate?.dry_season_months && "dry-season length",
  ].filter(Boolean);

  return (
    <div className="min-h-screen botanical-page-wash">
      <Nav project={project} />
      <main className="max-w-6xl mx-auto px-4 sm:px-5 py-8">
        <section className="grid lg:grid-cols-[1fr_330px] gap-6 items-start">
          <div>
            <span className="chip">Whole-property foundations</span>
            <h1 className="serif text-4xl sm:text-5xl text-[color:var(--forest-dark)] mt-3">Plan movement, water, soil and biomass before filling the map with plants</h1>
            <p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">The beautiful planting plan works better when the invisible logistics are already held: how you enter, move compost, reach water, turn a wheelbarrow or tractor, manage fire access, prepare damaged soil and grow fertility on site.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={`/project/${id}/field`} className="eden-btn-ghost rounded-full px-4 py-2 text-xs">Add field observations</Link>
              <Link to={`/project/${id}/pathways`} className="eden-btn-primary rounded-full px-4 py-2 text-xs">Continue to systems →</Link>
            </div>
          </div>
          <aside className="parchment-card rounded-2xl p-4 botanical-edge-card">
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">What Eden knows</div>
            <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
              <div><strong>Area</strong><br/>{facts.areaHa ? `${facts.areaHa} ha` : "unknown"}</div>
              <div><strong>Slope</strong><br/>{facts.slope === null ? "unknown" : `${facts.slope}% approx.`}</div>
              <div><strong>Soil</strong><br/>{fact(facts.soil)}</div>
              <div><strong>Drainage</strong><br/>{fact(facts.drainage)}</div>
              <div><strong>Access</strong><br/>{fact(facts.access)}</div>
              <div><strong>Water</strong><br/>{fact(facts.waterSources)}</div>
            </div>
            {contextUnknown.length > 0 && <p className="text-[11px] text-[color:var(--ink-soft)] mt-3">Still worth checking: {contextUnknown.join(" · ")}. Unknowns stay unknown.</p>}
          </aside>
        </section>

        <section className="mt-8">
          <div className="divider-leaf mb-4"><span className="serif text-xl">The regenerative planning sequence</span></div>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3">
            {FOUNDATION_SEQUENCE.map(s => (
              <article key={s.id} className="parchment-card rounded-2xl p-4">
                <div className="serif text-3xl text-[color:var(--terracotta)]">{s.n}</div>
                <h2 className="serif text-xl text-[color:var(--forest-dark)] mt-1">{s.title}</h2>
                <p className="text-xs text-[color:var(--ink-soft)] mt-2">{s.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 parchment-card rounded-3xl p-5 sm:p-6">
          <div className="grid lg:grid-cols-[1fr_320px] gap-6">
            <div>
              <span className="chip">1 · Access + movement</span>
              <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Design the work before designing around it</h2>
              <p className="text-sm text-[color:var(--ink-soft)] mt-2">Access is not leftover space. It determines whether harvest, pruning, mowing, compost, mulch, irrigation maintenance and emergencies stay simple years from now.</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                {ACCESS_MODES.map(mode => (
                  <SelectCard key={mode.id} active={saved.accessMode === mode.id} title={mode.label}
                    eyebrow={mode.id === suggestedMode ? "Size-based starting suggestion" : "Access mode"}
                    body={mode.body} onClick={() => savePatch({ accessMode: mode.id }, `${mode.label} saved as your current access lens`)} testid={`foundation-access-${mode.id}`} />
                ))}
              </div>
            </div>
            <aside className="rounded-2xl border border-[color:var(--stone-dark)] bg-white/45 p-4">
              <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]">Eden's first suggestion</div>
              <div className="serif text-2xl text-[color:var(--forest-dark)] mt-1">{modeMeta?.label}</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">This is only a size-based prompt. The real machine, slope, turning geometry, wet-season soil and management style matter more than hectares alone.</p>
              <div className="mt-4 uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Walk these checks</div>
              <ul className="mt-2 text-xs text-[color:var(--ink-soft)] space-y-1.5 list-disc list-inside">
                {ACCESS_CHECKS.map(c => <li key={c}>{c}</li>)}
              </ul>
            </aside>
          </div>
        </section>

        <section className="mt-8">
          <span className="chip">2 · Soil preparation</span>
          <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Use the least disturbance that solves the real constraint</h2>
          <p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-3xl">Deep ripping and a rotary hoe can be tools. They are not the starting philosophy. Eden first asks whether there is an actual restrictive layer, whether the soil is at the right moisture, what water will do afterwards, and how quickly living roots will occupy the opened ground.</p>
          {prep.warnings.length > 0 && <div className="mt-4 rounded-2xl border border-[color:var(--honey)]/60 bg-[color:var(--honey)]/10 p-4 text-xs">{prep.warnings.map(w => <div key={w}>• {w}</div>)}</div>}
          <div className="mt-4 grid md:grid-cols-2 gap-4">
            {SOIL_PREP_OPTIONS.map(option => {
              const active = saved.soilPrep === option.id;
              return (
                <article key={option.id} className={`botanical-card rounded-3xl p-5 ${active ? "ring-2 ring-[color:var(--moss)]/45" : ""}`}>
                  <div className="flex flex-wrap items-center gap-2"><span className="chip text-[10px]">{option.label}</span><EvidenceBadge value={option.evidence} compact /></div>
                  <h3 className="serif text-2xl text-[color:var(--forest-dark)] mt-2">{option.title}</h3>
                  <div className="mt-3 text-xs"><strong>When:</strong> {option.when}</div>
                  <div className="mt-2 text-xs text-[color:var(--ink-soft)]"><strong>Approach:</strong> {option.action}</div>
                  <div className="mt-3 rounded-xl bg-[color:var(--honey)]/10 p-3 text-xs" style={{ color: "#6f5418" }}><strong>Caution:</strong> {option.caution}</div>
                  <Button disabled={busy} onClick={() => savePatch({ soilPrep: option.id }, `${option.title} saved as the current soil-prep path`)}
                    className={active ? "eden-btn-primary rounded-full mt-4" : "eden-btn-ghost rounded-full mt-4"}>
                    {active ? "Selected" : "Choose this path"}
                  </Button>
                </article>
              );
            })}
          </div>
          <p className="text-xs text-[color:var(--ink-soft)] mt-4"><strong>Deep-rip truth rule:</strong> {prep.note} A contour/keyline rip line remains a concept until it is field checked. Earthworks or safety-critical hydrology may need survey and qualified local review.</p>
        </section>

        <section className="mt-10">
          <span className="chip">3 · Soil restoration + biomass engine</span>
          <h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Grow the mulch, roots and fertility you wish you already had</h2>
          <p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-3xl">Green manure and syntropic support layers turn empty alleys into photosynthetic infrastructure. The mix should match season, moisture, frost and how you will cut or graze it. Biomass without a management plan can become competition or dry-season fuel.</p>
          <div className="mt-5 grid md:grid-cols-2 gap-4">
            {BIOMASS_MIXES.map(mix => {
              const fit = biomassMixFit(mix, state);
              const active = selectedMixes.includes(mix.id);
              return (
                <article key={mix.id} className={`botanical-card rounded-3xl p-5 ${active ? "ring-2 ring-[color:var(--teal-water)]/40" : ""}`} data-testid={`biomass-mix-${mix.id}`}>
                  <div className="flex flex-wrap items-center gap-2"><span className="chip text-[10px]">{mix.season}</span><EvidenceBadge value={mix.evidence} compact /><span className="chip text-[10px]">{fit.fit === "CONTEXT" ? "context dependent" : "good starting conversation"}</span></div>
                  <h3 className="serif text-2xl text-[color:var(--forest-dark)] mt-2">{mix.title}</h3>
                  <p className="text-xs text-[color:var(--ink-soft)] mt-2">{mix.purpose}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">{mix.species.map(s => <span key={s} className="chip text-[10px]">{s}</span>)}</div>
                  <div className="mt-3 text-xs"><strong>Management:</strong> {mix.management}</div>
                  {fit.cautions.length > 0 && <div className="mt-3 rounded-xl bg-[color:var(--honey)]/10 p-3 text-xs" style={{ color: "#6f5418" }}>{fit.cautions.slice(0, 3).map(c => <div key={c}>• {c}</div>)}</div>}
                  <Button disabled={busy} onClick={() => toggleMix(mix.id)} className={active ? "eden-btn-primary rounded-full mt-4" : "eden-btn-ghost rounded-full mt-4"}>
                    {active ? "In my foundations plan" : "Add this mix idea"}
                  </Button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 grid lg:grid-cols-3 gap-4">
          <article className="parchment-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Water before rows</div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2">Map runoff, safe overflow, storage and infiltration opportunity before fixing permanent crop rows. Roads and tracks can become accidental drainage lines if this is ignored.</p>
          </article>
          <article className="parchment-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Biomass needs access</div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2">If a support strip is designed to be cut three or four times, make sure a person, mower or machine can actually reach it and move the cut material where it serves.</p>
          </article>
          <article className="parchment-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Resources close the loop</div>
            <p className="text-xs text-[color:var(--ink-soft)] mt-2">Compost, propagation, mulch drops, tools, harvest handling and water points are part of the design. Good placement removes thousands of unnecessary future steps.</p>
          </article>
        </section>

        <LearningShelf topics={["planning", "water", "soil", "cover_crops", "syntropy", "mediterranean"]} limit={6}
          intro="Go deeper into whole-farm planning, cover crops, water design and Mediterranean syntropy without leaving the design journey. Eden offers a few contextual doorways; the full garden of knowledge lives in the Awakening Eden Living Library." />

        <section className="mt-8 parchment-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div><div className="serif text-2xl text-[color:var(--forest-dark)]">Foundations first. Then abundance.</div><p className="text-sm text-[color:var(--ink-soft)] mt-1">Your choices are saved with the project. Now use them as constraints and opportunities while placing food forests, beds, orchards and syntropic systems.</p></div>
          <div className="flex flex-wrap gap-2"><Link to={`/project/${id}/pathways`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Choose a living system →</Link><Link to={`/project/${id}/palette`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Create plant palette</Link></div>
        </section>
      </main>
    </div>
  );
}
