import { LocalText } from "@/i18n/LocalText";
import { buildPlanLegend } from "@/components/print/planLegend";
import { PlanDrawing } from "@/components/print/PlanDrawing";
import { describeArea } from "@/lib/provenance";

function Group({ title, children, testid }) {
  return (
    <div className="mb-3" data-testid={testid}>
      <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)] mb-1" style={{ breakAfter: "avoid" }}>{title}</div>
      {children}
    </div>
  );
}

const Code = ({ c, bg }) => (
  <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full text-[10px] font-bold text-white mr-2 shrink-0" style={{ background: bg, printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}>{c}</span>
);

// Printable plan: current drawing + full legend + dimensions + quantities + notices.
export function PrintPlan({ state }) {
  const features = state.canvas?.features || [];
  const site = Number(state.site?.width_m) > 0 && Number(state.site?.depth_m) > 0 ? state.site : null;
  const L = buildPlanLegend(features, site);
  const totalPlants = L.plants.reduce((a, p) => a + p.count, 0);
  const area = describeArea(state.intake?.locate);
  return (
    <div data-testid="print-plan">
      <div className="print-avoid-break">
        <PlanDrawing features={features} site={site} codes={L.codes} />
        <p className="text-[11px] text-[color:var(--ink-soft)] mt-1" data-testid="print-plan-scale-note">
          {site
            ? `Drawn from your current editable plan: ${site.width_m} m × ${site.depth_m} m (${Math.round(site.width_m * site.depth_m)} m²), 5 m scale bar. Dimensions are illustrative and not surveyed.${state.demoId === "syntropic_eden_500" ? " Demo orientation assumed north up." : " Orientation not recorded."} Plant symbols are not to canopy scale.`
            : `Drawn from your current editable plan. Not to scale — no drawing dimensions recorded${area ? ` (intake area: ${area.text}; an area alone does not set a scale)` : ""}. Positions are approximate; plant symbols are not to canopy scale.`}
        </p>
      </div>

      <div className="mt-4 grid sm:grid-cols-2 gap-x-6 print:block">
        <Group title={`Plants · ${totalPlants} on the plan`} testid="print-legend-plants">
          {L.plants.length === 0 ? <p className="italic text-xs"><LocalText id="ui.c4feb0457d01"/></p> : (
            <ul className="text-xs space-y-1">
              {L.plants.map(p => (
                <li key={p.n} className="flex items-start" data-testid={`print-legend-plant-${p.n}`}>
                  <Code c={p.n} bg="#2F5D3A" />
                  <span><strong>{p.label}</strong>{p.sci && <em className="text-[color:var(--ink-soft)]"> {p.sci}</em>}{p.stratum && ` · ${p.stratum}`} <strong>× {p.count}</strong></span>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[10px] text-[color:var(--ink-soft)] mt-1"><LocalText id="ui.126033714dc2"/></p>
        </Group>

        <div>
          {L.areas.length > 0 && (
            <Group title="Zones & ground covers" testid="print-legend-areas">
              <ul className="text-xs space-y-1">
                {L.areas.map(a => (
                  <li key={a.code} className="flex items-start" data-testid={`print-legend-area-${a.code}`}>
                    <Code c={a.code} bg={a.kind === "Zone" ? "#8A6A3B" : "#4F7345"} />
                    <span><strong>{a.label}</strong> · {a.kind}{a.dims && <span className="text-[color:var(--ink-soft)]"> · {a.dims}</span>}</span>
                  </li>
                ))}
              </ul>
            </Group>
          )}
          {L.water.length > 0 && (
            <Group title="Water concepts" testid="print-legend-water">
              <ul className="text-xs space-y-1">
                {L.water.map(w => (
                  <li key={w.code} className="flex items-start"><Code c={w.code} bg="#3B7B7E" />
                    <span><strong>{w.label}</strong> <LocalText id="ui.e9fb7bb99ab5"/> {w.state} · <span style={{ color: "#7a3620" }}><LocalText id="ui.913126a911d8"/></span></span></li>
                ))}
              </ul>
            </Group>
          )}
          {(L.points.length > 0 || L.lines.length > 0) && (
            <Group title="Structures & lines" testid="print-legend-structures">
              <ul className="text-xs space-y-1">
                {L.points.map(p => <li key={p.code} className="flex items-start"><Code c={p.code} bg="#C97455" /><span><strong>{p.label}</strong></span></li>)}
                {L.lines.map(l => (
                  <li key={l.code} className="flex items-start"><Code c={l.code} bg="#2F5D3A" /><span><strong>{l.label}</strong>{l.type !== "path" && " · concept; qualified review required before earthworks"}</span></li>
                ))}
              </ul>
            </Group>
          )}
          {L.obs.length > 0 && (
            <Group title="Field observations on the plan" testid="print-legend-obs">
              <ul className="text-xs space-y-1">
                {L.obs.map(o => <li key={o.code} className="flex items-start"><Code c={o.code} bg={o.color} /><span><strong>{o.label}</strong> · {o.status}</span></li>)}
              </ul>
            </Group>
          )}
        </div>
      </div>

      <div className="print-avoid-break mt-2 rounded-lg border border-[color:var(--terracotta)] bg-[rgba(201,116,85,0.06)] px-3 py-2 text-[11px]" data-testid="print-plan-notices">
        <strong><LocalText id="ui.424bfe4ed6d8"/></strong> <LocalText id="ui.11a4b83db03d"/> {L.water.length > 0 && " Water concepts need professional review and local permission checks."}
        {!state.fireSafetyAck?.acknowledged && " Fire-safety check not yet confirmed in the workspace."}
        {state.canvas?.underlay?.dataUrl && " Private image underlay is not printed."}
      </div>
    </div>
  );
}
