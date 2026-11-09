import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LotusMark } from "@/components/LotusMark";
import { Nav } from "@/components/Nav";
import { createProject } from "@/lib/api";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
import { LINKS } from "@/data/links";
import { SYNTROPIC_EDEN_DEMO } from "@/data/syntropicEdenDemo";
import { TreeSymbol, ShrubSymbol, PondConcept } from "@/components/Botanical";
import { toast } from "sonner";

const PATHWAYS = [
  { id: "guided", title: "Design + guidance", tag: "Recommended", desc: "A friendly intake, a living plan, a 90-day action list. Best if this is your first plan." },
  { id: "canvas", title: "Canvas first", tag: "Freeform", desc: "Skip the questions. Sketch on the plan and pull in learning as you need it." },
  { id: "learn", title: "Learn & explore", tag: "No pressure", desc: "Read the Design Keys and the curated plant set. Nothing is expected of you." },
];

export default function Landing() {
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function begin(pathway) {
    setBusy(true);
    try {
      const p = await createProject({ name: "Untitled Land", pathway, state: {} });
      toast.success("New project created");
      nav(pathway === "guided" ? `/project/${p.id}/intake` : `/project/${p.id}/workspace`);
    } catch (e) { toast.error("Could not create project. Try again."); setBusy(false); }
  }

  async function openDemo() {
    setBusy(true);
    try {
      const p = await createProject({ name: PORTUGAL_DEMO.name, pathway: "guided", state: PORTUGAL_DEMO });
      toast.success("Central Portugal demonstration opened");
      nav(`/project/${p.id}/workspace`);
    } catch (e) { toast.error("Could not open demonstration"); setBusy(false); }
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
      <section className="max-w-6xl mx-auto px-5 pt-16 pb-10 grid md:grid-cols-2 gap-10 items-center relative">
        <div className="grain absolute inset-0 pointer-events-none" />
        <div className="relative enter">
          <span className="chip mb-5" data-testid="landing-tagline-chip">A regenerative land-design companion</span>
          <h1 className="serif text-4xl sm:text-5xl lg:text-6xl leading-tight text-[color:var(--forest-dark)]">
            The <span className="ink-underline">real</span> reason plans fail is scattered context.
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[color:var(--ink-soft)] max-w-xl">
            Awakening Eden gathers land context through calls, photos, maps and notes.
            Clients rarely know which information matters or what to do first. Eden Designer turns that mess into
            a calm, living plan you can continue with — or bring to a designer.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button data-testid="landing-start-guided-btn" disabled={busy} onClick={() => begin("guided")}
              className="eden-btn-primary rounded-full px-6 py-6 text-sm">Design my land</Button>
            <Button data-testid="landing-open-demo-btn" disabled={busy} onClick={openDemo}
              variant="outline" className="eden-btn-ghost rounded-full px-6 py-6 text-sm">Explore demo land</Button>
          </div>
          <p className="hand text-[color:var(--forest)] text-xl mt-6">design · understand · regenerate · see it grow · build it.</p>
        </div>
        <div className="relative enter">
          <div className="parchment-card rounded-3xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LotusMark size={30} />
                <span className="serif text-lg text-[color:var(--forest-dark)]">Living Canvas</span>
              </div>
              <span className="chip">demonstration</span>
            </div>
            <svg viewBox="0 0 800 460" className="plan-svg w-full mt-4">
              <path className="contour" d="M20,90 C 200,60 420,120 780,90" />
              <path className="contour" d="M20,180 C 220,150 460,210 780,175" />
              <path className="contour" d="M20,300 C 240,270 480,340 780,290" />
              <path className="contour" d="M20,410 C 260,370 480,410 780,410" />
              <rect className="zone" x="110" y="190" width="150" height="90" rx="8" />
              <rect className="zone" x="300" y="250" width="220" height="140" rx="8" />
              <PondConcept cx={585} cy={210} r={48} stateLabel="concept" />
              <TreeSymbol cx={175} cy={120} r={30} kind="cork" />
              <TreeSymbol cx={630} cy={130} r={26} kind="olive" />
              <TreeSymbol cx={345} cy={300} r={24} kind="olive" />
              <TreeSymbol cx={415} cy={335} r={22} kind="fig" />
              <TreeSymbol cx={700} cy={395} r={28} kind="chestnut" />
              <ShrubSymbol cx={250} cy={330} r={14} />
              <ShrubSymbol cx={470} cy={350} r={13} />
            </svg>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-[color:var(--ink-soft)]">
              <div><span className="chip chip-water">water — concept</span></div>
              <div><span className="chip">syntropic row</span></div>
              <div><span className="chip chip-warn">unknowns tracked</span></div>
            </div>
          </div>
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
            <button key={p.id} disabled={busy} onClick={() => begin(p.id)}
              data-testid={`landing-pathway-${p.id}-btn`}
              className="text-left parchment-card rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
              <div className="flex items-center justify-between">
                <span className="serif text-2xl text-[color:var(--forest-dark)]">{p.title}</span>
                <span className="chip">{p.tag}</span>
              </div>
              <p className="mt-3 text-sm text-[color:var(--ink-soft)]">{p.desc}</p>
              <div className="mt-4 text-xs text-[color:var(--forest)]">Open →</div>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16 -mt-10">
        <Link to="/quick" data-testid="landing-quick-project-btn"
          className="block parchment-card rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="serif text-2xl text-[color:var(--forest-dark)]">Quick project</span>
              <span className="chip ml-3">about five minutes</span>
              <p className="mt-2 text-sm text-[color:var(--ink-soft)]">Choose a project type, three goals and a start mode — straight into an editable canvas with a calm "Make it real" deck.</p>
            </div>
            <span className="text-xs text-[color:var(--forest)]">Open →</span>
          </div>
        </Link>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-24 grid md:grid-cols-3 gap-5">
        {[
          { title: "Truthful by default", body: "Unknowns stay unknown. No invented measurements or outcomes." },
          { title: "Safety gates", body: "Water and earthworks are concept-only until a qualified engineer confirms." },
          { title: "Yours to keep", body: "Your project data is saved and can be exported as a review-ready summary." },
        ].map((c, i) => (
          <div key={i} className="parchment-card rounded-2xl p-5">
            <div className="serif text-xl text-[color:var(--forest-dark)]">{c.title}</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">{c.body}</p>
          </div>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16">
        <div className="divider-leaf mb-6"><span className="serif text-lg">Learn · Regenerate</span></div>
        <div className="grid md:grid-cols-2 gap-5">
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" data-testid="landing-library-link"
            className="block parchment-card rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Learn in the Living Library</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">Films, guides, teachers and regenerative resources behind the principles used in your design.</p>
            <div className="mt-3 text-xs text-[color:var(--forest)]">Open the Awakening Eden Living Library →</div>
          </a>
          <a href={LINKS.workWithBenjy} target="_blank" rel="noreferrer" data-testid="landing-benjy-link"
            className="block parchment-card rounded-2xl p-5 hover:-translate-y-0.5 transition-transform">
            <div className="serif text-2xl text-[color:var(--forest-dark)]">Need human eyes on your land?</div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">Ask a regenerative designer. Eden empowers you to design it yourself — with a clear path to experienced human review.</p>
            <div className="mt-3 text-xs text-[color:var(--forest)]">Work with Benjy →</div>
          </a>
        </div>
      </section>

      <footer className="border-t border-[color:var(--stone-dark)] py-6 text-center text-xs text-[color:var(--ink-soft)]">
        Awakening Eden · Eden Designer · Builder's Fest MVP · <Link to="/impact" className="underline">founder impact</Link>
      </footer>
    </div>
  );
}
