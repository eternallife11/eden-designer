import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LotusMark } from "@/components/LotusMark";
import { Nav } from "@/components/Nav";
import { createProject, readRegistry } from "@/lib/api";
import { useI18n } from "@/i18n";
import { sampleProjectPayload } from "@/data/contourRowSample";
import { Tip } from "@/components/onboarding/Tip";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
import { SYNTROPIC_EDEN_DEMO } from "@/data/syntropicEdenDemo";
import { LINKS } from "@/data/links";
import { TreeSymbol, ShrubSymbol, PondConcept, HerbSymbol, ContourLine } from "@/components/Botanical";
import { toast } from "sonner";
import { readPlace, placeLabel, withSavedPlace } from "@/lib/place";

const PATHWAYS = [
  { id: "guided", title: "Design + guidance", tag: "Recommended", desc: "Tell Eden about the place, then move from context to templates, plants, design and practical next actions." },
  { id: "canvas", title: "Canvas first", tag: "Freeform", desc: "Start drawing immediately. Add plants, original food-forest templates, observations, water concepts and learning as you go." },
  { id: "learn", title: "Learn & explore", tag: "No pressure", desc: "Explore regenerative design keys, food-forest patterns and the curated Mediterranean plant set before making a plan." },
];

export default function Landing() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const onDevice = Object.keys(readRegistry() || {}).length;
  const place = readPlace();

  async function openSample() {
    setBusy(true);
    try {
      const p = await createProject(sampleProjectPayload(t("landing.sampleName")));
      toast.success(t("landing.sampleOpened"));
      nav(`/project/${p.id}/contour-row`);
    } catch { toast.error(t("landing.error")); setBusy(false); }
  }

  async function begin(pathway) {
    setBusy(true);
    try {
      const p = await createProject({ name: pathway === "contour-row" ? t("landing.newName") : "Untitled Land", pathway, state: withSavedPlace({}) });
      toast.success(t("landing.created"));
      nav(pathway === "contour-row" ? `/project/${p.id}/contour-row` : pathway === "guided" ? `/project/${p.id}/intake` : `/project/${p.id}/workspace`);
    } catch { toast.error(t("landing.error")); setBusy(false); }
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
      <main id="main">
      <section className="max-w-6xl mx-auto px-5 pt-10 sm:pt-16 pb-8 grid md:grid-cols-2 gap-10 items-center relative">
        <div className="grain absolute inset-0 pointer-events-none" />
        <div className="relative enter">
          <span className="chip mb-5" data-testid="landing-tagline-chip">{t("landing.chip")}</span>
          <h1 className="serif text-4xl sm:text-6xl lg:text-7xl leading-[0.98] text-[color:var(--forest-dark)]">
            {t("landing.title1")}<span className="ink-underline">{t("landing.title2")}</span>
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[color:var(--ink-soft)] max-w-xl">{t("landing.lead")}</p>
          <p className="mt-4"><Link to="/welcome" className="underline text-[color:var(--forest)]">{t("landing.why")}</Link></p>

          <h2 className="sr-only">{t("landing.actions")}</h2>
          <Link to="/design" className="eden-btn-primary rounded-full px-6 py-3 mt-5 inline-flex items-center" data-testid="open-design">{t("st.open")}</Link>
          <Tip id="start" className="mt-5 max-w-xl" />
          <div className="mt-6 grid gap-3 max-w-xl" data-testid="landing-actions">
            <div className="parchment-card rounded-2xl p-4" data-testid="landing-place">
              <div className="serif text-xl text-[color:var(--forest-dark)]">{t("place.card.title")}</div>
              <p className="text-sm mt-1 text-[color:var(--ink-soft)]" data-testid="landing-place-desc">{place ? t("place.card.current", { label: placeLabel(place) }) : t("place.card.desc")}</p>
              <Link to="/place" data-testid="landing-place-btn" className={`underline rounded-full px-5 py-3 min-h-[44px] text-sm mt-3 inline-flex items-center`}>{place ? t("place.card.change") : t("place.card.btn")}</Link>
            </div>
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">{t("landing.sample.title")}</div>
              <p className="text-sm mt-1 text-[color:var(--ink-soft)]">{t("landing.sample.desc")}</p>
              <Button data-testid="landing-sample-btn" disabled={busy} onClick={openSample} className="eden-btn-ghost rounded-full px-5 py-5 text-sm mt-3">{t("landing.sample.btn")}</Button>
            </div>
            <div className="parchment-card rounded-2xl p-4" data-testid="landing-contour-row">
              <div className="serif text-xl text-[color:var(--forest-dark)]">{t("landing.start.title")}</div>
              <p className="text-sm mt-1 text-[color:var(--ink-soft)]">{t("landing.start.desc")}</p>
              <Button data-testid="landing-start-contour-row-btn" disabled={busy} onClick={() => begin("contour-row")} className="eden-btn-ghost rounded-full px-5 py-5 text-sm mt-3">{t("landing.start.btn")}</Button>
            </div>
            <div className="parchment-card rounded-2xl p-4">
              <div className="serif text-xl text-[color:var(--forest-dark)]">{t("landing.continue.title")}</div>
              <p className="text-sm mt-1 text-[color:var(--ink-soft)]" data-testid="landing-continue-desc">{onDevice ? t("landing.continue.descHas", { n: onDevice }) : t("landing.continue.descNone")}</p>
              <Link to="/projects" data-testid="landing-continue-btn" className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px] text-sm mt-3 inline-flex items-center">{t("landing.continue.btn")}</Link>
            </div>
          </div>
          <p className="text-xs mt-4 max-w-xl text-[color:var(--ink-soft)]"><strong>{t("landing.saved")}.</strong> {t("landing.savedText")}</p>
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
        <div className="grid sm:grid-cols-3 gap-3">
          {[1, 2, 3].map(n => (
            <div key={n} className="botanical-card rounded-2xl p-4">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--moss)]">0{n}</div>
              <div className="serif text-xl text-[color:var(--forest-dark)] mt-1">{t(`landing.how${n}.title`)}</div>
              <p className="text-xs text-[color:var(--ink-soft)] mt-2">{t(`landing.how${n}.body`)}</p>
            </div>
          ))}
        </div>
      </section>

      <details className="max-w-6xl mx-auto px-5 pb-6" data-testid="landing-more">
        <summary className="cursor-pointer serif text-lg min-h-[44px] flex items-center">{t("landing.more.summary")}</summary>
        <p className="text-sm text-[color:var(--ink-soft)] mt-2">{t("landing.more.note")}</p>
      <div lang="en">
      <section className="max-w-6xl mx-auto px-5 pb-16" data-testid="landing-demos">
        <div className="divider-leaf mb-6"><span className="serif text-lg">Explore a demonstration</span></div>
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-5">
          <button disabled={busy} onClick={openEden500} data-testid="landing-open-eden500-btn"
            className="text-left parchment-card rounded-2xl overflow-hidden hover:-translate-y-0.5 transition-transform">
            <div className="relative">
              <img src={`${process.env.PUBLIC_URL}/art/06-mediterranean-food-forest-layers.webp`} alt="Painted Mediterranean food forest layers" loading="lazy" decoding="async" width="1536" height="1024" className="w-full h-48 sm:h-60 object-cover" />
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

      </div>
      </details>
      </main>
      <footer className="border-t border-[color:var(--stone-dark)] py-6 text-center text-xs text-[color:var(--ink-soft)]">
        Awakening Eden · Eden Designer · Grow Back Eden · <Link to="/impact" className="underline">founder impact</Link>
      </footer>
    </div>
  );
}
