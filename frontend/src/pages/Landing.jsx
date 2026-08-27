import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LotusMark } from "@/components/LotusMark";
import { Nav } from "@/components/Nav";
import { createProject } from "@/lib/api";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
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
      nav(pathway === "canvas" ? `/project/${p.id}/workspace` : `/project/${p.id}/intake`);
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
              className="eden-btn-primary rounded-full px-6 py-6 text-sm">Begin a project — guided</Button>
            <Button data-testid="landing-open-demo-btn" disabled={busy} onClick={openDemo}
              variant="outline" className="eden-btn-ghost rounded-full px-6 py-6 text-sm">Open Central Portugal demo</Button>
          </div>
          <p className="hand text-[color:var(--forest)] text-xl mt-6">a useful result within five minutes.</p>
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
              <circle className="water" cx="580" cy="220" r="52" />
              <g fill="#2F5D3A">
                <circle cx="180" cy="120" r="10" />
                <circle cx="620" cy="130" r="10" />
                <circle cx="340" cy="290" r="8" />
                <circle cx="400" cy="330" r="8" />
                <circle cx="700" cy="400" r="9" />
              </g>
              <text x="586" y="223" textAnchor="middle" fontSize="10" fill="#23545a" fontFamily="Source Sans 3">concept</text>
            </svg>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-[color:var(--ink-soft)]">
              <div><span className="chip chip-water">water — concept</span></div>
              <div><span className="chip">syntropic row</span></div>
              <div><span className="chip chip-warn">unknowns tracked</span></div>
            </div>
          </div>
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

      <footer className="border-t border-[color:var(--stone-dark)] py-6 text-center text-xs text-[color:var(--ink-soft)]">
        Awakening Eden · Eden Designer · Builder Fest MVP · <Link to="/impact" className="underline">founder impact</Link>
      </footer>
    </div>
  );
}
