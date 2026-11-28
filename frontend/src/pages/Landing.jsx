import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LotusMark } from "@/components/LotusMark";
import { Nav } from "@/components/Nav";
import { createProject } from "@/lib/api";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
import { SYNTROPIC_EDEN_DEMO } from "@/data/syntropicEdenDemo";
import { LINKS } from "@/data/links";
import { TreeSymbol, ShrubSymbol, PondConcept, HerbSymbol, ContourLine } from "@/components/Botanical";
import { toast } from "sonner";

const PATHWAYS = [
  { id: "guided", title: "Design + guidance", tag: "Recommended", desc: "Tell Eden about the place, then move from context to templates, plants, design and practical next actions." },
  { id: "canvas", title: "Canvas first", tag: "Freeform", desc: "Start drawing immediately. Add plants, original food-forest templates, observations, water concepts and learning as you go." },
  { id: "learn", title: "Learn & explore", tag: "No pressure", desc: "Explore regenerative design keys, food-forest patterns and the curated Mediterranean plant set before making a plan." },
];

const VALUE_STEPS = [
  ["01", "Read the land", "Photos, maps, field notes, context and unknowns stay visible."],
  ["02", "Start with a living pattern", "Use original Eden food-forest, orchard or syntropic templates, then adapt them instead of copying recipes."],
  ["03", "Design + see succession", "Move plants and systems, then explore how the design changes through time."],
  ["04", "Make it real", "Turn the design into priorities, phased actions, learning and human support."],
];

export default function Landing() {
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function begin(pathway) {
    setBusy(true);
    try {
      const p = await createProject({ name: "Untitled Land", pathway, state: {} });
      toast.success("New project created");
      nav(pathway === "contour-row" ? `/project/${p.id}/contour-row` : pathway === "guided" ? `/project/${p.id}/intake` : `/project/${p.id}/workspace`);
    } catch { toast.error("Could not create project. Try again."); setBusy(false); }
  }

  async function openDemo() {
    setBusy(true);
    try {
      const p = await createProject({ name: PORTUGAL_DEMO.name, pathway: "guided", state: PORTUGAL_DEMO });
      toast.success("Central Portugal demonstration opened");
      nav(`/project/${p.id}/workspace`);
    } catch { toast.error("Could not open demonstration"); setBusy(false); }
  }

  async function openEden500() {
    setBusy(true);
    try {
      const p = await createProject({ name: SYNTROPIC_EDEN_DEMO.name, pathway: "guided", state: SYNTROPIC_EDEN_DEMO });
      toast.success("Syntropic Eden 500 m² demonstration opened");
      nav(`/project/${p.id}/workspace`);
    } catch (e) { toast.error("Could not open demonstration"); setBusy(false); }
  }

  return (
    <div className="min-h-screen relative overflow-hidden hero-vignette">
      <Nav />
      <section className="max-w-6xl mx-auto px-5 pt-14 sm:pt-16 pb-10 grid md:grid-cols-2 gap-10 items-center relative">
        <div className="grain absolute inset-0 pointer-events-none" />
        <div className="relative enter">
          <span className="chip mb-5" data-testid="landing-tagline-chip">Awakening Eden · regenerative land design</span>
          <h1 className="serif text-5xl sm:text-6xl lg:text-7xl leading-[0.95] text-[color:var(--forest-dark)]">
            Design land that becomes <span className="ink-underline">more alive.</span>
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[color:var(--ink-soft)] max-w-xl">
            Turn your place, goals, maps, photos and observations into an editable regenerative design. Read the land, begin with original food-forest and syntropic patterns, build a site-aware plant palette, explore succession, and move toward practical action without pretending unknowns are facts.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="chip">🌿 food-forest templates</span>
            <span className="chip">🌱 plant palette</span>
            <span className="chip">💧 water concepts</span>
            <span className="chip">🌳 succession</span>
            <span className="chip">📝 field notes</span>
            <span className="chip">🤝 human review</span>
          </div>
          <p className="mt-5"><Link to="/welcome" className="underline text-[color:var(--forest)]">Why regeneration? · Porquê regenerar?</Link></p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button data-testid="landing-start-guided-btn" disabled={busy} onClick={() => begin("guided")}
              className="eden-btn-primary rounded-full px-6 py-6 text-sm">Design my land</Button>
            <Button data-testid="landing-open-demo-btn" disabled={busy} onClick={openDemo}
              variant="outline" className="eden-btn-ghost rounded-full px-6 py-6 text-sm">Explore demo land</Button>
          </div>
          <div className="mt-4 parchment-card rounded-2xl p-4 max-w-md" data-testid="landing-contour-row">
            <div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">New · guided pilot</div>
            <p className="text-sm mt-1">Start small: design <strong>one contour food-forest row</strong>, from what you know to a planting list and care plan.</p>
            <Button data-testid="landing-start-contour-row-btn" disabled={busy} onClick={() => begin("contour-row")} className="eden-btn-primary rounded-full px-5 py-5 text-sm mt-3">Design one contour row</Button>
          </div>
          <p className="hand text-[color:var(--forest)] text-xl mt-6">understand · design · regenerate · see it grow · build it.</p>
        </div>

        <div className="relative enter">
          <div className="parchment-card rounded-[28px] p-5 sm:p-6 relative overflow-hidden botanical-edge-card">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <LotusMark size={30} />
                <div>
                  <span className="serif text-lg text-[color:var(--forest-dark)] block">Living Canvas</span>
                  <span className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]">a field journal you can move</span>
                </div>
              </div>
              <span className="chip">demo</span>
            </div>
            <svg viewBox="0 0 800 460" className="plan-svg w-full mt-4">
              <path className="contour" d="M20,90 C 200,60 420,120 780,90" />
              <path className="contour" d="M20,180 C 220,150 460,210 780,175" />
              <path className="contour" d="M20,300 C 240,270 480,340 780,290" />
              <path className="contour" d="M20,410 C 260,370 480,410 780,410" />
              <rect className="zone" x="105" y="188" width="160" height="92" rx="12" />
              <rect className="zone" x="300" y="250" width="220" height="140" rx="12" />
              <PondConcept cx={585} cy={210} r={48} stateLabel="concept" />
              <ContourLine x1={315} y1={225} x2={540} y2={210} kind="swale" />
              <TreeSymbol cx={175} cy={120} r={30} kind="cork" />
              <TreeSymbol cx={630} cy={130} r={26} kind="olive" />
              <TreeSymbol cx={345} cy={300} r={24} kind="olive" />
              <TreeSymbol cx={415} cy={335} r={22} kind="fig" />
              <TreeSymbol cx={700} cy={395} r={28} kind="chestnut" />
              <ShrubSymbol cx={250} cy={330} r={14} />
              <ShrubSymbol cx={470} cy={350} r={13} />
              <HerbSymbol cx={520} cy={368} r={12} />
              <HerbSymbol cx={560} cy={355} r={10} />
            </svg>
            <div className="mt-4 grid sm:grid-cols-3 gap-2 text-xs text-[color:var(--ink-soft)]">
              <div><span className="chip chip-water">water · concept</span></div>
              <div><span className="chip">editable systems</span></div>
              <div><span className="chip chip-warn">unknowns visible</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {VALUE_STEPS.map(([n, title, body]) => (
            <div key={n} className="botanical-card rounded-2xl p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--moss)]">{n}</div>
              <div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{title}</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16" data-testid="landing-demos">
        <div className="divider-leaf mb-6"><span className="serif text-lg">Explore a demonstration</span></div>
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-5">
          <button disabled={busy} onClick={openEden500} data-testid="landing-open-eden500-btn"
            className="text-left parchment-card rounded-2xl overflow-hidden hover:-translate-y-0.5 transition-transform">
            <div className="relative">
              <img src="/art/06-mediterranean-food-forest-layers.webp" alt="Painted Mediterranean food forest layers" loading="lazy" decoding="async" width="1536" height="1024" className="w-full h-48 sm:h-60 object-cover" />
            </div>
            <div className="p-5">
              <span className="chip">500 m² · illustrative demo · concept artwork</span>
              <div className="serif text-2xl text-[color:var(--forest-dark)] mt-3">Syntropic Eden — 500 m² Mediterranean Food Forest</div>
              <p className="mt-2 text-sm text-[color:var(--ink-soft)]">A 25 m × 20 m garden: green windward hedge, two layered fruit rows, living cover, herb bed and a shade terrace. Edit everything.</p>
              <div className="mt-3 text-xs text-[color:var(--forest)]">Open the 500 m² demo →</div>
            </div>
          </button>
          <button disabled={busy} onClick={openDemo} data-testid="landing-open-portugal-demo-card"
            className="text-left parchment-card rounded-2xl p-5 hover:-translate-y-0.5 transition-transform flex flex-col justify-start">
            <svg viewBox="0 0 400 200" className="plan-svg w-full mb-4" aria-hidden="true">
              <path className="contour" d="M10,50 C 120,30 260,80 390,50" />
              <path className="contour" d="M10,140 C 140,110 260,170 390,135" />
              <rect className="zone" x="120" y="90" width="150" height="80" rx="8" />
              <PondConcept cx={320} cy={70} r={30} stateLabel="concept" />
              <TreeSymbol cx={70} cy={70} r={24} kind="cork" />
              <TreeSymbol cx={165} cy={130} r={18} kind="olive" />
              <TreeSymbol cx={225} cy={140} r={16} kind="olive" />
            </svg>
            <span className="chip self-start">3.2 ha · Central Portugal</span>
            <div className="serif text-2xl text-[color:var(--forest-dark)] mt-3">Quinta da Ansiã</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">A hillside quinta with cork oaks, an old olive grove and a concept water basin.</p>
            <div className="mt-3 text-xs text-[color:var(--forest)]">Open the 3.2 ha demo →</div>
          </button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16">
        <div className="divider-leaf mb-6"><span className="serif text-lg">Choose your doorway</span></div>
        <div className="grid md:grid-cols-3 gap-5">
          {PATHWAYS.map((p) => (
            <button key={p.id} disabled={busy} onClick={() => begin(p.id)} data-testid={`landing-pathway-${p.id}-btn`}
              className="text-left botanical-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="serif text-2xl text-[color:var(--forest-dark)]">{p.title}</span>
                <span className="chip">{p.tag}</span>
              </div>
              <p className="mt-3 text-sm text-[color:var(--ink-soft)]">{p.desc}</p>
              <div className="mt-4 text-xs text-[color:var(--forest)]">Open →</div>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16 -mt-8">
        <Link to="/quick" data-testid="landing-quick-project-btn" className="block botanical-card rounded-2xl p-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="serif text-2xl text-[color:var(--forest-dark)]">Quick project</span>
              <span className="chip ml-3">about five minutes</span>
              <p className="mt-2 text-sm text-[color:var(--ink-soft)]">Choose a project type, three goals and a start mode, then step directly into an editable living canvas and Template Studio.</p>
            </div>
            <span className="text-xs text-[color:var(--forest)]">Open →</span>
          </div>
        </Link>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-20 grid md:grid-cols-3 gap-5">
        {[
          { title: "Truthful by default", body: "Measured, observed, established evidence, practitioner experience, traditional practice and emerging ideas stay clearly labelled. Unknowns stay unknown." },
          { title: "Templates, not recipes", body: "Eden patterns remove blank-page overwhelm, but the land, climate, water, succession and management capacity still decide the final design." },
          { title: "From DIY to human help", body: "Design it yourself, learn as you go, then bring a clearer project to a regenerative practitioner when you need deeper eyes." },
        ].map((c, i) => (
          <div key={i} className="parchment-card rounded-2xl p-5">
            <div className="serif text-xl text-[color:var(--forest-dark)]">{c.title}</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">{c.body}</p>
          </div>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16">
        <div className="divider-leaf mb-6"><span className="serif text-lg">Learn · Regenerate · Connect</span></div>
        <div className="grid md:grid-cols-2 gap-5">
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" data-testid="landing-library-link" className="block botanical-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Learn in the Living Library</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">Films, books, teachers, field examples and regenerative resources behind the principles used in your design.</p>
            <div className="mt-3 text-xs text-[color:var(--forest)]">Open the Awakening Eden Living Library →</div>
          </a>
          <a href={LINKS.workWithBenjy} target="_blank" rel="noreferrer" data-testid="landing-benjy-link" className="block botanical-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Need human eyes on your land?</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">Move from a first concept toward food forests, syntropic agroforestry, orchard regeneration and practical implementation guidance.</p>
            <div className="mt-3 text-xs text-[color:var(--forest)]">Work with Benjy →</div>
          </a>
        </div>
      </section>

      <footer className="border-t border-[color:var(--stone-dark)] py-6 text-center text-xs text-[color:var(--ink-soft)]">
        Awakening Eden · Eden Designer · Grow Back Eden · <Link to="/impact" className="underline">founder impact</Link>
      </footer>
    </div>
  );
}
