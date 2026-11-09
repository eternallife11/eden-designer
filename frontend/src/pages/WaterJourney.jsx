import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { EdenMentor } from "@/components/EdenMentor";
import { getProject, readCache, cacheProject } from "@/lib/api";

const SOURCES = [
  { label: "OSU · Andrew Millison · Permaculture water design", href: "https://workspace.oregonstate.edu/osu-permaculture-design", kind: "course + videos" },
  { label: "OSU · Andrew Millison profile + open-source water teaching", href: "https://horticulture.oregonstate.edu/directory/people/andrew-millison", kind: "teacher" },
  { label: "Brad Lancaster · rainwater-harvesting videos", href: "https://www.harvestingrainwater.com/media/videos/", kind: "practitioner library" },
  { label: "NRCS · Diversion conservation practice", href: "https://www.nrcs.usda.gov/resources/guides-and-instructions/diversion-ft-362-conservation-practice-standard", kind: "science / technical standard" },
  { label: "NRCS · Conservation Practice Standards", href: "https://www.nrcs.usda.gov/resources/guides-and-instructions/conservation-practice-standards", kind: "technical reference" },
];

const PATTERNS = [
  {
    id: "level_swale", title: "Level contour swale", subtitle: "Slow · spread · sink", tone: "#3B7B7E",
    what: "A level infiltration basin/trench laid on true contour so runoff spreads along the feature and infiltrates rather than racing to one end.",
    fit: "Tree systems, orchard hydration and some sloping sites where soil, runoff and safe overflow conditions support infiltration.",
    caution: "Do not give an infiltration swale a deliberate fall simply to make water run along it. If you want conveyance, choose a graded diversion instead.",
    field: "First observe runoff after rain, then verify contour with suitable field tools. Identify a safe excess-water route before any digging.",
    graphic: "swale",
  },
  {
    id: "graded_diversion", title: "Graded diversion / conveyance", subtitle: "Move water intentionally", tone: "#527F9A",
    what: "A channel or line with deliberate fall that carries water toward a pond, spreading zone or stable outlet.",
    fit: "When the design intent is safe conveyance rather than infiltration along the full line.",
    caution: "There is no universal safe percentage fall. Grade, capacity, soil, vegetation and outlet protection are site-specific technical questions.",
    field: "Survey the proposed line and receiving outlet. Ask: what happens in the largest realistic storm, and what lies downslope?",
    graphic: "diversion",
  },
  {
    id: "swale_cascade", title: "Swale cascade", subtitle: "Infiltrate, overflow, infiltrate again", tone: "#3B7B7E",
    what: "An upper level swale fills and infiltrates, then excess water leaves through a deliberately chosen stable overflow toward a lower receiving feature.",
    fit: "Where several landscape positions can safely share a staged hydration strategy.",
    caution: "The lower feature must be able to receive overflow safely. Never assume a chain of swales is automatically safer than one.",
    field: "Walk the whole overflow route from top to bottom before shaping anything.",
    graphic: "cascade",
  },
  {
    id: "pond_chain", title: "Swale / diversion → pond → lower spread", subtitle: "Capture + storage + controlled overflow", tone: "#2F7378",
    what: "Runoff is intercepted or conveyed appropriately into storage; the pond then has a deliberate spillway/overflow route to a lower spreading or infiltration feature.",
    fit: "Sites where storage has a real use and pond siting, soils, catchment, embankment and overflow can be properly assessed.",
    caution: "Ponds and spillways are high-consequence works. They may require permits and qualified design. Eden keeps this as a relationship diagram until reviewed.",
    field: "Confirm catchment, soil/bedrock, downstream consequences, legal constraints and emergency overflow path.",
    graphic: "pond",
  },
  {
    id: "zigzag", title: "Zig-zag / switchback spreading", subtitle: "Make water take the long way", tone: "#5C8290",
    what: "A visual family of linked lines or basins that slows and redistributes water across a slope instead of allowing a single fast downhill path.",
    fit: "Educational exploration of landscape rehydration, roads/tracks, basin sequences and degraded slopes.",
    caution: "Zig-zag is not a construction specification. Each segment must be identified as level infiltration, graded conveyance, access drainage or overflow.",
    field: "Label every segment by purpose before deciding geometry.",
    graphic: "zigzag",
  },
  {
    id: "halfmoon", title: "Half-moon / crescent basin", subtitle: "Small reversible catchment", tone: "#678D79",
    what: "A crescent-shaped micro-catchment that concentrates limited runoff around a tree, shrub or restoration patch.",
    fit: "Degraded land, tree establishment, orchard restoration and places where continuous earthworks are unnecessary.",
    caution: "Opening direction, dimensions and overflow depend on slope, soil, rainfall intensity and species. Start small.",
    field: "Test one or a few through a wet season before repeating across a whole property.",
    graphic: "halfmoon",
  },
  {
    id: "island", title: "Infiltration island / tree basin", subtitle: "Hydrate a care point", tone: "#6B8F5A",
    what: "A planted micro-basin or soil-building island around an existing or new tree, often paired with mulch, living roots and support plants.",
    fit: "Irregular terrain, existing orchards, garden-scale work and low-risk pilot areas.",
    caution: "Keep water away from structures and sensitive trunks/crowns where prolonged saturation would be harmful.",
    field: "Observe how long the basin stays wet and how the plant responds before enlarging it.",
    graphic: "island",
  },
  {
    id: "keyline", title: "Keyline-informed patterning", subtitle: "Read valleys, ridges and slope shape", tone: "#7D8261",
    what: "A broader landscape-planning approach associated with P.A. Yeomans, using landform, water and cultivation patterning together.",
    fit: "Larger properties where water, access, cultivation and whole-farm layout are being considered together.",
    caution: "Eden should not infer a keypoint or rip pattern from one aerial photo. This needs landform reading, field verification and suitable equipment/soil context.",
    field: "Start with a topographic and field reading of valleys, ridges, slope changes, access and water movement.",
    graphic: "keyline",
  },
];

function PatternGraphic({ kind, tone }) {
  const common = { fill: "none", stroke: tone, strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" };
  return <svg viewBox="0 0 320 150" className="w-full h-36 rounded-2xl bg-[color:var(--parchment-soft)] border border-[color:var(--stone-dark)]" role="img" aria-label={`${kind} concept diagram`}>
    <path d="M10 35 C80 15 160 55 310 28 M10 80 C95 58 170 96 310 68 M10 125 C95 105 190 138 310 112" stroke="#B9AE95" strokeWidth="1.5" strokeDasharray="5 7" fill="none" opacity=".7"/>
    {kind === "swale" && <><path d="M28 78 C95 62 170 88 292 64" {...common}/><path d="M28 88 C95 72 170 98 292 74" stroke="#9B7650" strokeWidth="5" fill="none"/><text x="160" y="118" textAnchor="middle" fontSize="12" fill="#5B675B">level / contour · spread + infiltrate</text></>}
    {kind === "diversion" && <><path d="M28 42 C98 52 174 72 292 106" {...common}/><path d="M240 92 l22 6 -15 17" fill="none" stroke={tone} strokeWidth="4"/><text x="150" y="132" textAnchor="middle" fontSize="12" fill="#5B675B">graded conveyance → verified outlet</text></>}
    {kind === "cascade" && <><path d="M25 50 C100 34 178 58 282 40" {...common}/><path d="M250 45 C235 72 225 80 210 91" stroke="#527F9A" strokeWidth="4" fill="none" strokeDasharray="5 4"/><path d="M36 107 C105 92 180 117 290 98" {...common}/><text x="160" y="137" textAnchor="middle" fontSize="11" fill="#5B675B">level basin → stable overflow → lower basin</text></>}
    {kind === "pond" && <><path d="M24 44 C85 30 130 48 165 54" {...common}/><path d="M165 54 C188 66 192 73 203 78" stroke="#527F9A" strokeWidth="4" fill="none"/><ellipse cx="226" cy="82" rx="42" ry="26" fill="rgba(59,123,126,.25)" stroke={tone} strokeWidth="4"/><path d="M265 92 C277 105 287 112 303 120" stroke="#527F9A" strokeWidth="4" fill="none"/><text x="146" y="135" textAnchor="middle" fontSize="11" fill="#5B675B">capture → store → controlled overflow</text></>}
    {kind === "zigzag" && <><polyline points="25,28 280,50 70,82 292,110 110,134" {...common}/><text x="160" y="144" textAnchor="middle" fontSize="10" fill="#5B675B">label each segment: sink, spread, convey or overflow</text></>}
    {kind === "halfmoon" && <><path d="M70 100 Q160 20 250 100" {...common}/><circle cx="160" cy="74" r="13" fill="#6B8F5A"/><text x="160" y="128" textAnchor="middle" fontSize="12" fill="#5B675B">small catchment around establishment point</text></>}
    {kind === "island" && <><ellipse cx="160" cy="80" rx="90" ry="48" fill="rgba(107,143,90,.12)" stroke={tone} strokeWidth="4" strokeDasharray="7 5"/><circle cx="160" cy="70" r="18" fill="#5C8A55"/><circle cx="120" cy="90" r="10" fill="#9DBE7E"/><circle cx="202" cy="92" r="9" fill="#8AA277"/><text x="160" y="136" textAnchor="middle" fontSize="12" fill="#5B675B">tree + soil cover + support plants + micro-basin</text></>}
    {kind === "keyline" && <><path d="M40 118 C96 88 120 42 160 34 C205 42 222 92 286 118" stroke="#9B7650" strokeWidth="3" fill="none"/><path d="M48 100 C105 80 130 64 160 60 C198 64 230 84 282 101" {...common}/><path d="M50 82 C112 67 135 74 160 79 C196 74 230 68 278 82" stroke={tone} strokeWidth="4" fill="none" strokeDasharray="7 5"/><text x="160" y="140" textAnchor="middle" fontSize="11" fill="#5B675B">landform first · do not infer from one image</text></>}
  </svg>;
}

export default function WaterJourney() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  useEffect(() => { (async () => { try { const p = await getProject(id); setProject(p); cacheProject(p); } catch { setProject(readCache(id)); } })(); }, [id]);
  if (!project) return <div className="min-h-screen"><Nav/><div className="p-6 text-sm">Loading…</div></div>;

  return <div className="min-h-screen botanical-page-wash">
    <Nav project={project}/>
    <main className="max-w-6xl mx-auto px-4 sm:px-5 py-8">
      <section className="grid lg:grid-cols-[1fr_330px] gap-6 items-start">
        <div><span className="chip">Water Journey · learn before earthworks</span><h1 className="serif text-5xl text-[color:var(--forest-dark)] mt-2">Follow the water without forcing the land.</h1><p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">Start with rain and observation. Then decide whether the purpose is to <strong>sink</strong>, <strong>spread</strong>, <strong>store</strong> or <strong>safely convey</strong> water. Those are different jobs and they need different tools.</p></div>
        <aside className="botanical-card rounded-3xl p-5"><div className="text-[10px] uppercase tracking-widest text-[color:var(--terracotta)]">Important correction</div><div className="serif text-2xl text-[color:var(--forest-dark)] mt-2">A permaculture swale is level.</div><p className="text-sm text-[color:var(--ink-soft)] mt-2">True contour has no intentional longitudinal fall. If the purpose is to move water along a line, Eden calls that a graded diversion or conveyance feature instead. The grade and outlet must be verified, not guessed.</p></aside>
      </section>

      <section className="mt-8 parchment-card rounded-3xl p-5 sm:p-6">
        <div className="grid sm:grid-cols-4 gap-3">
          {[['1','Observe rain','runoff · wet spots · erosion'],['2','Choose intention','sink · spread · store · convey'],['3','Sketch + compare','use concepts, not certainty'],['4','Field-check + review','survey and verify overflow']].map(([n,t,d]) => <div key={n} className="rounded-2xl border border-[color:var(--stone-dark)] bg-white/35 p-4"><span className="chip">{n}</span><div className="serif text-xl text-[color:var(--forest-dark)] mt-2">{t}</div><div className="text-xs text-[color:var(--ink-soft)] mt-1">{d}</div></div>)}
        </div>
      </section>

      <section className="mt-10"><span className="chip">Pattern family</span><h2 className="serif text-4xl text-[color:var(--forest-dark)] mt-2">Eight ways of thinking with water</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2 max-w-3xl">These are visual learning patterns. They help you ask better questions before a machine changes the ground.</p><div className="mt-5 grid md:grid-cols-2 gap-5">{PATTERNS.map(p => <article key={p.id} className="botanical-card rounded-3xl p-5"><PatternGraphic kind={p.graphic} tone={p.tone}/><div className="mt-4"><span className="chip">{p.subtitle}</span><h3 className="serif text-2xl text-[color:var(--forest-dark)] mt-2">{p.title}</h3><p className="text-sm mt-2">{p.what}</p><div className="mt-3 grid gap-2 text-xs"><div className="rounded-xl bg-white/40 p-3"><strong>May fit:</strong> {p.fit}</div><div className="rounded-xl bg-[color:var(--honey)]/10 border border-[color:var(--honey)]/30 p-3"><strong>Do not copy blindly:</strong> {p.caution}</div><div className="rounded-xl bg-[color:var(--teal-water)]/10 p-3"><strong>Next field check:</strong> {p.field}</div></div></div></article>)}</div></section>

      <section className="mt-10 grid lg:grid-cols-[1fr_1fr] gap-5 items-start">
        <article className="parchment-card rounded-3xl p-5"><span className="chip">Learn deeper</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Teachers, videos + technical references</h2><div className="mt-4 space-y-3">{SOURCES.map(s => <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="block rounded-2xl border border-[color:var(--stone-dark)] bg-white/35 p-4 hover:bg-white/55"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{s.kind}</div><div className="text-sm font-medium mt-1">{s.label} ↗</div></a>)}</div></article>
        <article className="botanical-card rounded-3xl p-5"><span className="chip">Mediterranean reality check</span><h2 className="serif text-3xl text-[color:var(--forest-dark)] mt-2">Design the overflow before celebrating capture.</h2><p className="text-sm text-[color:var(--ink-soft)] mt-2">Central Portugal can combine long dry summers with intense winter storms, shallow or variable soils, old terraces, roads, neighbours and wildfire-access needs. Often the best first move is observation, soil cover, living roots, biomass, path/runoff repair or a small reversible basin rather than major earthworks.</p><div className="mt-4 flex flex-wrap gap-2"><Link to={`/project/${id}/visual-plan`} className="eden-btn-primary rounded-full px-4 py-2 text-sm">Sketch a water idea →</Link><Link to={`/project/${id}/field`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">Record rain observations →</Link></div></article>
      </section>

      <section className="mt-8"><EdenMentor projectId={id} page="water-journey"/></section>
    </main>
  </div>;
}
