import { LocalText } from "@/i18n/LocalText";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EDEN500_DEFAULT_ART, clampDim } from "@/data/syntropicEdenDemo";

// Typed freely, saved on blur/Enter, clamped to 5–60 m.
function DimInput({ label, testid, value, onCommit }) {
  const [v, setV] = useState(String(value ?? ""));
  useEffect(() => { setV(String(value ?? "")); }, [value]);
  function commit() {
    const n = clampDim(v);
    setV(String(n));
    if (n !== value) onCommit(n);
  }
  return (
    <label className="text-xs">{label}
      <Input type="number" min="5" max="60" value={v} data-testid={testid}
        onChange={e => setV(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
        className="mt-1 w-20 h-9 bg-white/60" /></label>
  );
}

const ART = [
  { key: "visionCaption", src: `${process.env.PUBLIC_URL}/art/fionas-oasis-finished-concept.webp`, alt: "Painted regenerative garden concept (Fiona's Oasis) used as a design-style reference", chip: "Style reference" },
  { key: "layersCaption", src: `${process.env.PUBLIC_URL}/art/06-mediterranean-food-forest-layers.webp`, alt: "Painted board of Mediterranean food forest layers", chip: "Concept illustration" },
];

// Painted artwork + editable labels for the Syntropic Eden 500 m² demo.
export function DemoVision({ art, site, onSave, onSite }) {
  const a = art || EDEN500_DEFAULT_ART;
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState(a);
  const [open, setOpen] = useState(false);
  const setLayer = (i, plants) => setDraft({ ...draft, layers: draft.layers.map((l, j) => j === i ? { ...l, plants } : l) });
  return (
    <div className="parchment-card rounded-2xl p-4 mb-4" data-testid="demo-vision">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="uppercase tracking-widest text-[10px] text-[color:var(--moss)]"><LocalText id="ui.19ec71184efd"/></div>
          <div className="serif text-2xl text-[color:var(--forest-dark)]"><LocalText id="ui.8ce96f4f4f36"/></div>
        </div>
        <div className="flex flex-wrap items-end gap-2" data-testid="site-dimensions">
          <DimInput label="Width (m)" testid="site-width-input" value={site?.width_m} onCommit={(v) => onSite({ width_m: v })} />
          <DimInput label="Depth (m)" testid="site-depth-input" value={site?.depth_m} onCommit={(v) => onSite({ depth_m: v })} />
          <span className="chip mb-1" data-testid="site-area-chip">{Math.round((site?.width_m || 0) * (site?.depth_m || 0))} m²</span>
        </div>
      </div>
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="mt-3 text-sm underline text-[color:var(--forest)]" data-testid="demo-vision-toggle-btn">
        {open ? "Hide artwork" : "Show artwork & layers"}</button>
      {open && <>
      <div className="mt-3 grid md:grid-cols-2 gap-4">
        {ART.map(it => (
          <figure key={it.key} className="m-0">
            <div className="relative rounded-xl overflow-hidden border border-[color:var(--stone-dark)] bg-[color:var(--parchment-soft)]">
              <img src={it.src} alt={it.alt} loading="lazy" decoding="async" className="w-full h-auto block" data-testid={`demo-art-${it.key}`} />
            </div>
            <span className="chip mt-2">{it.chip}</span>
            {edit
              ? <Input value={draft[it.key]} onChange={e => setDraft({ ...draft, [it.key]: e.target.value })} data-testid={`demo-caption-${it.key}-input`} className="mt-2 bg-white/60 text-xs" />
              : <figcaption className="mt-1 text-xs text-[color:var(--ink-soft)]" data-testid={`demo-caption-${it.key}`}>{a[it.key]}</figcaption>}
          </figure>
        ))}
      </div>
      <div className="mt-4">
        <div className="uppercase tracking-widest text-[10px] text-[color:var(--ink-soft)]"><LocalText id="ui.27c2adfe56cb"/></div>
        <ul className="mt-1 grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm" data-testid="demo-layers">
          {(edit ? draft : a).layers.map((l, i) => (
            <li key={l.layer} className="bg-white/50 border border-[color:var(--stone-dark)] rounded-lg px-3 py-2">
              <div className="serif text-base text-[color:var(--forest-dark)]">{l.layer}</div>
              {edit ? <Input value={l.plants} onChange={e => setLayer(i, e.target.value)} data-testid={`demo-layer-${i}-input`} className="mt-1 h-8 bg-white/60 text-xs" />
                : <div className="text-xs text-[color:var(--ink-soft)]">{l.plants}</div>}
            </li>
          ))}
        </ul>
      </div>
      </>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] text-[color:var(--ink-soft)]"><LocalText id="ui.a7e4e9c1a345"/></p>
        {edit ? (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => { setDraft(a); setEdit(false); }} data-testid="demo-labels-cancel-btn"><LocalText id="ui.77dfd2135f4d"/></Button>
            <Button size="sm" className="eden-btn-primary rounded-full" onClick={() => { onSave(draft); setEdit(false); }} data-testid="demo-labels-save-btn"><LocalText id="ui.2548151365c1"/></Button>
          </div>
        ) : <Button size="sm" variant="outline" className="eden-btn-ghost rounded-full" onClick={() => { setDraft(a); setOpen(true); setEdit(true); }} data-testid="demo-labels-edit-btn"><LocalText id="ui.9cddcaa2f506"/></Button>}
      </div>
    </div>
  );
}
