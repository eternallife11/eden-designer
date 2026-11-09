import { EDEN500_DEFAULT_ART } from "@/data/syntropicEdenDemo";

// Printable site dimensions and design layers for the 500 m² demo (artwork lives on the final page).
export function SummaryDemoSite({ state }) {
  const site = state.site;
  const art = state.demoArt || EDEN500_DEFAULT_ART;
  return (
    <div data-testid="summary-demo-site">
      <div><strong>Plot:</strong> {site.width_m} m × {site.depth_m} m ≈ {Math.round(site.width_m * site.depth_m)} m² <em className="text-[color:var(--ink-soft)]">(illustrative, editable, not surveyed)</em></div>
      {state.intake?.locate?.area_m2 && Number(state.intake.locate.area_m2) !== Math.round(site.width_m * site.depth_m) && (
        <div className="text-xs mt-1" style={{ color: "#7a3620" }} data-testid="summary-area-mismatch">Intake area ({state.intake.locate.area_m2} m²) differs from the plan dimensions — adjust width/depth on the canvas to match.</div>
      )}
      <div className="print-avoid-break mt-3">
        <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Layers</div>
        <ul className="mt-1 list-disc list-inside" data-testid="summary-demo-layers">
          {art.layers.map(l => <li key={l.layer}><strong>{l.layer}:</strong> {l.plants}</li>)}
        </ul>
        <p className="text-[11px] text-[color:var(--ink-soft)] mt-1">Painted artwork is on the final page, “Concept artwork &amp; inspiration”.</p>
      </div>
    </div>
  );
}
