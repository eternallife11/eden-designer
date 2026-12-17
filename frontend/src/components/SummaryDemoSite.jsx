import { LocalText } from "@/i18n/LocalText";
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
      <div><strong><LocalText id="ui.7c58776c3048"/></strong> {site.width_m} m × {site.depth_m} m ≈ {Math.round(site.width_m * site.depth_m)} m² <em className="text-[color:var(--ink-soft)]"><LocalText id="ui.c1327ba0d3c8"/></em></div>
      {state.intake?.locate?.area_m2 && Number(state.intake.locate.area_m2) !== Math.round(site.width_m * site.depth_m) && (
        <div className="text-xs mt-1" style={{ color: "#7a3620" }} data-testid="summary-area-mismatch"><LocalText id="ui.074f06fc9351"/>{state.intake.locate.area_m2} <LocalText id="ui.766e186ccc1a"/></div>
      )}
      <div className="mt-3 grid sm:grid-cols-2 gap-3">
        <div>
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.f055f18aeadc"/></div>
          <ul className="mt-1 list-disc list-inside" data-testid="summary-demo-layers">
            {art.layers.map(l => <li key={l.layer}><strong>{l.layer}:</strong> {l.plants}</li>)}
          </ul>
        </div>
        <div>
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.248d906d8157"/></div>
          <ul className="mt-1 list-disc list-inside" data-testid="summary-demo-counts">
            {rows.length === 0 ? <li className="italic"><LocalText id="ui.c9c11f1f3c67"/></li> : rows.map(r => <li key={r.p.id}>{r.p.common} × {r.c} <em className="text-[color:var(--ink-soft)]">({r.p.stratum})</em></li>)}
          </ul>
          <p className="text-[11px] text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.877a3a136134"/></p>
        </div>
      </div>
    </div>
  );
}
