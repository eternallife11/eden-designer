import { LocalText } from "@/i18n/LocalText";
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
import { compressImage, importErrorKey } from "@/lib/basemaps";
import { emptyDesign } from "@/design/model";
import { applyTemplate } from "@/design/scenarios";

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

  /** Import my land: the chosen image becomes the base map of a new design, then the studio asks for its scale. */
  async function importLand(file) {
    if (!file) return;
    setBusy(true);
    try {
      const img = await compressImage(file);
      const mapId = `map-${Date.now().toString(36)}`;
      const map = { id: mapId, name: (file.name || "").replace(/\.[^.]+$/, "") || t("qs.mapName"), kind: "plan", area: "whole", areaName: "", ...img, scale: null, addedAt: new Date().toISOString() };
      const design = emptyDesign(); design.path = "land"; design.basemaps = [map]; design.scenarios.A = { ...design.scenarios.A, basemapId: mapId };
      const p = await createProject({ name: map.name, pathway: "canvas", state: withSavedPlace({ design }) });
      nav(`/project/${p.id}/studio?scale=1&qs=1`);
    } catch (err) { toast.error(t(err?.status || err?.response ? "fd.error" : importErrorKey(err, file))); setBusy(false); }
  }

  /** Try a demo: a ready-made studio layout (hybrid orchard, beds and market-garden rows) as the visitor's own copy. */
  async function openStudioDemo() {
    setBusy(true);
    try {
      const design = { ...applyTemplate(emptyDesign(), "A", "hybrid"), focus: "permaculture" };
      const p = await createProject({ name: t("fd.demo.name"), pathway: "canvas", state: withSavedPlace({ design }) });
      nav(`/project/${p.id}/studio?qs=1`);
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

          <h2 className="sr-only">{t("landing.actions")}</h2>
          <section className="mt-4 max-w-xl" aria-labelledby="fd-title" data-testid="front-door">
            <p id="fd-title" className="serif text-2xl text-[color:var(--forest-dark)]">{t("fd.title")} <span className="text-sm text-[color:var(--ink-soft)] font-sans">{t("fd.by")}</span></p>
            <div className="mt-3 grid gap-3">
              {/* Two ways in, one studio and one project: Design my land, or Create a garden or food forest. */}
              <div className="parchment-card rounded-2xl p-4" data-testid="fd-import">
                <h3 className="serif text-xl text-[color:var(--forest-dark)]">{t("fd.import.t")}</h3>
                <p className="text-sm mt-1 text-[color:var(--ink-soft)]">{t("fd.import.b")}</p>
                <ol className="mt-2 flex flex-wrap gap-1 text-xs" data-testid="fd-land-steps">{["context", "map", "water", "sunwind", "access", "planting"].map((k, i) => <li key={k} className="chip">{i + 1}. {t(`fd.land.${k}`)}</li>)}</ol>
                <label className={`eden-btn-primary rounded-full px-5 py-3 min-h-[44px] text-sm mt-3 inline-flex items-center cursor-pointer ${busy ? "opacity-60 pointer-events-none" : ""}`} data-testid="fd-import-btn">
                  {busy ? t("fd.busy") : t("fd.import.btn")}
                  <input type="file" accept="image/*" className="sr-only" disabled={busy} data-testid="fd-import-input" onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; importLand(f); }} />
                </label>
                <p className="text-xs mt-2 text-[color:var(--ink-soft)]">{t("qs.pdfHint")}</p>
                <div className="mt-3 grid gap-2">
                  <Link to="/design?new=1&focus=water" className="eden-btn-ghost rounded-2xl px-5 py-3 min-h-[44px] text-sm block" data-testid="fd-new-water">
                    <span className="block font-semibold">{t("fd.new.water")}</span><span className="block text-xs mt-0.5 text-[color:var(--ink-soft)]">{t("fd.new.waterHint")}</span></Link>
                </div>
              </div>
              <div className="parchment-card rounded-2xl p-4" data-testid="fd-new">
                <h3 className="serif text-xl text-[color:var(--forest-dark)]">{t("fd.new.t")}</h3>
                <p className="text-sm mt-1 text-[color:var(--ink-soft)]">{t("fd.new.b")}</p>
                <div className="mt-3 grid gap-2">
                  <Link to="/design?new=1&focus=permaculture" className="eden-btn-primary rounded-2xl px-5 py-3 min-h-[44px] text-sm block" data-testid="fd-new-permaculture">
                    <span className="block font-semibold">{t("fd.new.pf")}</span><span className="block text-xs opacity-90 mt-0.5">{t("fd.new.pfHint")}</span></Link>
                  <Link to="/design?new=1&focus=syntropic" className="eden-btn-ghost rounded-2xl px-5 py-3 min-h-[44px] text-sm block" data-testid="fd-new-syntropic"><span className="block font-semibold">{t("clear.syntropic")}</span><span className="block text-xs mt-0.5">{t("clear.syntropicHint")}</span></Link>
                </div>
                <Link to="/design" className="eden-btn-ghost rounded-full px-4 py-2 text-sm mt-3 inline-flex items-center min-h-[44px]" data-testid="open-design">{t("fd.new.last")}</Link>
              </div>
              <div className="parchment-card rounded-2xl p-4" data-testid="fd-demo">
                <h3 className="serif text-xl text-[color:var(--forest-dark)]">{t("fd.demo.t")}</h3>
                <p className="text-sm mt-1 text-[color:var(--ink-soft)]">{t("fd.demo.b")}</p>
                <Button data-testid="fd-demo-btn" disabled={busy} onClick={openStudioDemo} className="eden-btn-ghost rounded-full px-5 py-5 text-sm mt-3">{t("fd.demo.btn")}</Button>
              </div>
            </div>
            <p className="mt-3 text-sm"><a href={LINKS.community} target="_blank" rel="noopener noreferrer" className="underline text-[color:var(--forest)]" data-testid="fd-more">{t("fd.more")}</a></p>
          </section>
          <p className="mt-6 text-base sm:text-lg text-[color:var(--ink-soft)] max-w-xl">{t("landing.lead")}</p>
          <p className="mt-4"><Link to="/welcome" className="underline text-[color:var(--forest)]">{t("landing.why")}</Link></p>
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
          <p className="hand text-[color:var(--forest)] text-xl mt-6"><LocalText id="ui.7b10a630e776"/></p>
        </div>

        <div className="relative enter">
          <div className="parchment-card rounded-[28px] p-5 sm:p-6 relative overflow-hidden botanical-edge-card">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <LotusMark size={30} />
                <div>
                  <span className="serif text-lg text-[color:var(--forest-dark)] block"><LocalText id="ui.d64e50325cb9"/></span>
                  <span className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]"><LocalText id="ui.fabe418a4a83"/></span>
                </div>
              </div>
              <span className="chip"><LocalText id="ui.89e495e7941c"/></span>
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
              <div><span className="chip chip-water"><LocalText id="ui.54bb7e1aee52"/></span></div>
              <div><span className="chip"><LocalText id="ui.f48e36ee3c68"/></span></div>
              <div><span className="chip chip-warn"><LocalText id="ui.93c7149b1320"/></span></div>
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
        <div className="divider-leaf mb-6"><span className="serif text-lg"><LocalText id="ui.8edff5b205bc"/></span></div>
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-5">
          <button disabled={busy} onClick={openEden500} data-testid="landing-open-eden500-btn"
            className="text-left parchment-card rounded-2xl overflow-hidden hover:-translate-y-0.5 transition-transform">
            <div className="relative">
              <img src={`${process.env.PUBLIC_URL}/art/06-mediterranean-food-forest-layers.webp`} alt="Painted Mediterranean food forest layers" loading="lazy" decoding="async" width="1536" height="1024" className="w-full h-48 sm:h-60 object-cover" />
            </div>
            <div className="p-5">
              <span className="chip"><LocalText id="ui.031cc7ca1028"/></span>
              <div className="serif text-2xl text-[color:var(--forest-dark)] mt-3"><LocalText id="ui.a3b76269763c"/></div>
              <p className="mt-2 text-sm text-[color:var(--ink-soft)]"><LocalText id="ui.4a55c310faed"/></p>
              <div className="mt-3 text-xs text-[color:var(--forest)]"><LocalText id="ui.20d150a86ad2"/></div>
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
            <span className="chip self-start"><LocalText id="ui.bf3e90f21345"/></span>
            <div className="serif text-2xl text-[color:var(--forest-dark)] mt-3"><LocalText id="ui.0a1b45ee7b4d"/></div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]"><LocalText id="ui.274dbaa99c23"/></p>
            <div className="mt-3 text-xs text-[color:var(--forest)]"><LocalText id="ui.f2dcfeabb153"/></div>
          </button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16">
        <div className="divider-leaf mb-6"><span className="serif text-lg"><LocalText id="ui.70e99edf02a7"/></span></div>
        <div className="grid md:grid-cols-3 gap-5">
          {PATHWAYS.map((p) => (
            <button key={p.id} disabled={busy} onClick={() => begin(p.id)} data-testid={`landing-pathway-${p.id}-btn`}
              className="text-left botanical-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="serif text-2xl text-[color:var(--forest-dark)]">{p.title}</span>
                <span className="chip">{p.tag}</span>
              </div>
              <p className="mt-3 text-sm text-[color:var(--ink-soft)]">{p.desc}</p>
              <div className="mt-4 text-xs text-[color:var(--forest)]"><LocalText id="ui.6f4789b025a1"/></div>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-16 -mt-8">
        <Link to="/quick" data-testid="landing-quick-project-btn" className="block botanical-card rounded-2xl p-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.1a7a7974653b"/></span>
              <span className="chip ml-3"><LocalText id="ui.11c201d562e6"/></span>
              <p className="mt-2 text-sm text-[color:var(--ink-soft)]"><LocalText id="ui.dbcbe1386ce2"/></p>
            </div>
            <span className="text-xs text-[color:var(--forest)]"><LocalText id="ui.6f4789b025a1"/></span>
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
        <div className="divider-leaf mb-6"><span className="serif text-lg"><LocalText id="ui.9139cce22f52"/></span></div>
        <div className="grid md:grid-cols-2 gap-5">
          <a href={LINKS.livingLibrary} target="_blank" rel="noreferrer" data-testid="landing-library-link" className="block botanical-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.0feabdae061c"/></div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]"><LocalText id="ui.8fecece1745e"/></p>
            <div className="mt-3 text-xs text-[color:var(--forest)]"><LocalText id="ui.fefe050b581d"/></div>
          </a>
          <a href={LINKS.workWithBenjy} target="_blank" rel="noreferrer" data-testid="landing-benjy-link" className="block botanical-card rounded-2xl p-5">
            <div className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.64ff99590eb3"/></div>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]"><LocalText id="ui.04c0adecc5b7"/></p>
            <div className="mt-3 text-xs text-[color:var(--forest)]"><LocalText id="ui.dfc8de60a539"/></div>
          </a>
        </div>
      </section>

      </div>
      </details>
      </main>
      <footer className="border-t border-[color:var(--stone-dark)] py-6 text-center text-xs text-[color:var(--ink-soft)]"> <LocalText id="ui.87736cf279fa"/> <Link to="/impact" className="underline"><LocalText id="ui.a59ee601326b"/></Link>
      </footer>
    </div>
  );
}
