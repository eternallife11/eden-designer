import { LocalText } from "@/i18n/LocalText";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { functionsFor, whatLater, alternativesFor } from "@/data/plants";
import { CLIMATE_BANDS, ABUNDANCE_SOURCE_NOTES } from "@/data/abundancePlants";
import { spacingLabel, spacingTruth } from "@/data/plantSpacing";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { evidenceMeta } from "@/data/evidence";

function Row({ label, children }) {
  if (!children && children !== 0) return null;
  return <div><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]">{label}</div><div className="text-sm mt-0.5">{children}</div></div>;
}

const FIRE_CAUTION = {
  fuel_risk: "Can contribute volatile oils or dry fuel. Keep fire context, spacing and seasonal maintenance visible, especially near buildings.",
  firebreak: "Sometimes used by Mediterranean practitioners as part of a managed green edge. This is not a fire-safety guarantee and never replaces current local assessment.",
  retardant: "Often considered lower-flammability when green and managed, but no plant is fire-proof and this never replaces local fire assessment.",
  moderate: "Manage dead material and dry-season fine fuel according to the site and current local guidance.",
};

function tempText(plant) {
  if (!Number.isFinite(Number(plant.minTempC))) return "Not yet catalogued";
  const n = Number(plant.minTempC);
  return `about ${n > 0 ? "+" : ""}${n}°C as a design filter`;
}

export function PlantInspector({ plant, open, onOpenChange, inShortlist, onToggleShortlist, onSelectAlternative }) {
  if (!plant) return null;
  const badges = functionsFor(plant);
  const alts = alternativesFor(plant);
  const cautions = [...(plant.cautions || [])];
  if (plant.protected) cautions.push("Protected species in Portugal. Check current legal requirements before works that could affect it.");
  if (plant.fire_role && FIRE_CAUTION[plant.fire_role]) cautions.push(FIRE_CAUTION[plant.fire_role]);
  const ev = evidenceMeta(plant.evidence);
  const climate = (plant.climateBands || []).map(id => CLIMATE_BANDS[id]).filter(Boolean);
  const sources = (plant.sourceKeys || []).map(id => ABUNDANCE_SOURCE_NOTES[id]).filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[color:var(--parchment-soft)] max-w-2xl max-h-[88vh] overflow-y-auto" data-testid="plant-inspector">
        <DialogHeader>
          <DialogTitle className="serif text-3xl text-[color:var(--forest-dark)]">{plant.common}</DialogTitle>
          <DialogDescription className="italic text-[color:var(--ink-soft)]">{plant.latin}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-1.5" data-testid="inspector-badges">
          {badges.map(b => <span key={b.key} className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-full" style={{ background: `${b.tone}22`, color: b.tone, border: `1px solid ${b.tone}66` }}>{b.label}</span>)}
          {plant.protected && <span className="chip chip-warn"><LocalText id="ui.964cab4bb4a5"/></span>}
        </div>

        <div className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-3">
          <Row label="Stratum">{plant.stratum}</Row>
          <Row label="Succession / life cycle">{plant.lifecycle}</Row>
          <Row label="Seasonality">{plant.seasonality}</Row>
          <Row label="Water need">{plant.water}</Row>
          <Row label="Sun">{plant.sun}</Row>
          <Row label="Planning spacing">{spacingLabel(plant)}</Row>
          <Row label="Approx. winter filter">{tempText(plant)}</Row>
          <Row label="Soil tags">{plant.soil?.join(" · ")}</Row>
          <Row label="Climate windows">{climate.map(c => c.short).join(" · ")}</Row>
        </div>

        <div className="mt-3 rounded-xl border border-[color:var(--moss)]/40 bg-[color:var(--moss)]/10 p-3">
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.4fddedb09aef"/></div>
          <p className="text-xs text-[color:var(--ink-soft)] mt-1">{spacingTruth(plant)}</p>
        </div>

        <div className="mt-3 rounded-xl border border-[color:var(--honey)]/50 bg-[color:var(--honey)]/10 p-3">
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.8a05731d7bbe"/></div>
          <p className="text-xs text-[color:var(--ink-soft)] mt-1">{plant.temperatureNote || "Temperature is an approximate design filter. Cultivar/rootstock, plant age, cold duration, wind, wet soil, acclimation and microclimate can change real survival."}</p>
        </div>

        <div className="mt-3 space-y-3">
          <Row label="Functions">{plant.uses?.join(" · ")}</Row>
          <Row label="Why it may fit">{plant.whyFit}</Row>
          <Row label="Establishment">{plant.establishment}</Row>
          <Row label="Management / pruning">{plant.management}</Row>
          <Row label="What happens later">{whatLater(plant)}</Row>
          {plant.notes && <Row label="Field note">{plant.notes}</Row>}
          {cautions.length > 0 && <div className="rounded-xl p-3" style={{ background: "rgba(201,116,85,0.1)", border: "1px solid rgba(201,116,85,0.4)" }}><div className="uppercase tracking-widest text-[10px]" style={{ color: "#7a3620" }}><LocalText id="ui.7e23b5bfe1d7"/></div><ul className="mt-1 text-sm list-disc list-inside" style={{ color: "#7a3620" }}>{Array.from(new Set(cautions)).map((c, i) => <li key={i}>{c}</li>)}</ul></div>}
        </div>

        {alts.length > 0 && <div className="mt-4"><div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.b42109143773"/></div><div className="mt-2 flex flex-wrap gap-2">{alts.map(a => <button key={a.id} onClick={() => onSelectAlternative?.(a)} data-testid={`inspector-alt-${a.id}`} className="text-xs px-3 py-1.5 rounded-full eden-btn-ghost">{a.common}</button>)}</div></div>}

        <div className="mt-4 rounded-xl border border-[color:var(--stone-dark)] bg-white/45 p-3">
          <div className="flex flex-wrap items-center gap-2"><EvidenceBadge value={plant.evidence} /><span className="text-xs text-[color:var(--ink-soft)]">{ev.description}</span></div>
          <p className="text-[11px] text-[color:var(--ink-soft)] mt-2"><LocalText id="ui.aa5b1049be13"/></p>
          {sources.length > 0 && <div className="mt-3 space-y-2">{sources.map((s, i) => <div key={`${s.label}-${i}`} className="text-[11px] text-[color:var(--ink-soft)]"><strong>{s.label}:</strong> {s.note} {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="underline"><LocalText id="ui.6da13addb000"/></a>}</div>)}</div>}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          {onToggleShortlist && <Button size="sm" onClick={() => onToggleShortlist(plant.id)} data-testid="inspector-shortlist-btn" className={inShortlist ? "eden-btn-primary rounded-full" : "eden-btn-ghost rounded-full"}>{inShortlist ? "In my shortlist" : "Add to shortlist"}</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
