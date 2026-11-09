import { PLANT_MAP } from "@/data/plants";
import { EDEN500_DEFAULT_ART } from "@/data/syntropicEdenDemo";

// Printable site dimensions, painted references and plan-symbol counts for the 500 m² demo.
export function SummaryDemoSite({ state }) {
  const site = state.site;
  const art = state.demoArt || EDEN500_DEFAULT_ART;
  const counts = {};
  (state.canvas?.features || []).filter(f => f.type === "plant" && f.plantId).forEach(f => {
    counts[f.plantId] = (counts[f.plantId] || 0) + 1;
  });
  const rows = Object.entries(counts).map(([pid, c]) => ({ p: PLANT_MAP[pid], c })).filter(r => r.p);
  return (
    <div data-testid="summary-demo-site">
      <div><strong>Plot:</strong> {site.width_m} m × {site.depth_m} m ≈ {Math.round(site.width_m * site.depth_m)} m² <em className="text-[color:var(--ink-soft)]">(illustrative, editable, not surveyed)</em></div>
      {state.intake?.locate?.area_m2 && Number(state.intake.locate.area_m2) !== Math.round(site.width_m * site.depth_m) && (
        <div className="text-xs mt-1" style={{ color: "#7a3620" }} data-testid="summary-area-mismatch">Intake area ({state.intake.locate.area_m2} m²) differs from the plan dimensions — adjust width/depth on the canvas to match.</div>
      )}
      <div className="mt-3 grid grid-cols-2 gap-3 print:break-inside-avoid">
        <figure className="m-0"><img src="/art/fionas-oasis-finished-concept.webp" alt="Painted design-style reference" className="w-full rounded-lg border border-[color:var(--stone-dark)]" />
          <figcaption className="text-[11px] text-[color:var(--ink-soft)] mt-1">{art.visionCaption}</figcaption></figure>
        <figure className="m-0"><img src="/art/06-mediterranean-food-forest-layers.webp" alt="Mediterranean food forest layers board" className="w-full rounded-lg border border-[color:var(--stone-dark)]" />
          <figcaption className="text-[11px] text-[color:var(--ink-soft)] mt-1">{art.layersCaption}</figcaption></figure>
      </div>
      <div className="mt-3 grid sm:grid-cols-2 gap-3">
        <div>
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Layers</div>
          <ul className="mt-1 list-disc list-inside" data-testid="summary-demo-layers">
            {art.layers.map(l => <li key={l.layer}><strong>{l.layer}:</strong> {l.plants}</li>)}
          </ul>
        </div>
        <div>
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Plants on the concept plan</div>
          <ul className="mt-1 list-disc list-inside" data-testid="summary-demo-counts">
            {rows.length === 0 ? <li className="italic">None placed yet.</li> : rows.map(r => <li key={r.p.id}>{r.p.common} × {r.c} <em className="text-[color:var(--ink-soft)]">({r.p.stratum})</em></li>)}
          </ul>
          <p className="text-[11px] text-[color:var(--ink-soft)] mt-1">Symbols on the plan, not a planting or purchase quantity.</p>
        </div>
      </div>
    </div>
  );
}
