import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { functionsFor, whatLater, alternativesFor } from "@/data/plants";

function Row({ label, children }) {
  if (!children) return null;
  return (
    <div>
      <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">{label}</div>
      <div className="text-sm mt-0.5">{children}</div>
    </div>
  );
}

const FIRE_CAUTION = {
  fuel_risk: "High fuel-load / volatile oils \u2014 keep well away from buildings and ladder-fuel positions.",
  firebreak: "Used as a living firebreak hedge \u2014 keep dense and green on the windward edge.",
  retardant: "Relatively fire-retardant when kept green and pruned \u2014 still no substitute for local fire assessment.",
  moderate: "Moderate flammability \u2014 cure or graze short in summer to reduce fine fuel.",
};

export function PlantInspector({ plant, open, onOpenChange, inShortlist, onToggleShortlist, onSelectAlternative }) {
  if (!plant) return null;
  const badges = functionsFor(plant);
  const alts = alternativesFor(plant);
  const cautions = [];
  if (plant.protected) cautions.push("Protected species in Portugal \u2014 legal check required before any works nearby.");
  if (plant.fire_role && FIRE_CAUTION[plant.fire_role]) cautions.push(FIRE_CAUTION[plant.fire_role]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[color:var(--parchment-soft)] max-w-2xl max-h-[88vh] overflow-y-auto" data-testid="plant-inspector">
        <DialogHeader>
          <DialogTitle className="serif text-3xl text-[color:var(--forest-dark)]">{plant.common}</DialogTitle>
          <DialogDescription className="italic text-[color:var(--ink-soft)]">{plant.latin}</DialogDescription>
        </DialogHeader>

        {/* function badges */}
        <div className="flex flex-wrap gap-1.5" data-testid="inspector-badges">
          {badges.map(b => (
            <span key={b.key} className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-full"
              style={{ background: `${b.tone}22`, color: b.tone, border: `1px solid ${b.tone}66` }}>{b.label}</span>
          ))}
          {plant.protected && <span className="chip chip-warn">protected</span>}
        </div>

        <div className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-3">
          <Row label="Stratum">{plant.stratum}</Row>
          <Row label="Succession / life cycle">{plant.lifecycle}</Row>
          <Row label="Water need">{plant.water}</Row>
          <Row label="Sun">{plant.sun}</Row>
        </div>

        <div className="mt-3 space-y-3">
          <Row label="Functions">{plant.uses?.join(" \u00b7 ")}</Row>
          <Row label="Why it may fit">{plant.whyFit}</Row>
          <Row label="Establishment">{plant.establishment}</Row>
          <Row label="Management / pruning">{plant.management}</Row>
          <Row label="What happens later">{whatLater(plant)}</Row>
          {plant.notes && <Row label="Field note">{plant.notes}</Row>}
          {cautions.length > 0 && (
            <div className="rounded-xl p-3" style={{ background: "rgba(201,116,85,0.1)", border: "1px solid rgba(201,116,85,0.4)" }}>
              <div className="uppercase tracking-widest text-[10px]" style={{ color: "#7a3620" }}>Cautions</div>
              <ul className="mt-1 text-sm list-disc list-inside" style={{ color: "#7a3620" }}>
                {cautions.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          )}
        </div>

        {alts.length > 0 && (
          <div className="mt-4">
            <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">Alternatives (same stratum)</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {alts.map(a => (
                <button key={a.id} onClick={() => onSelectAlternative?.(a)} data-testid={`inspector-alt-${a.id}`}
                  className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost">{a.common}</button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="chip">Source / confidence: {plant.evidence}</span>
          {onToggleShortlist && (
            <Button size="sm" onClick={() => onToggleShortlist(plant.id)} data-testid="inspector-shortlist-btn"
              className={inShortlist ? "eden-btn-primary rounded-full" : "eden-btn-ghost rounded-full"}>
              {inShortlist ? "In my shortlist" : "Add to shortlist"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
