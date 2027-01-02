import { useEffect, useState } from "react";
import { useI18n } from "@/i18n";

/**
 * Two guided paths (status.path): "garden" has five small steps; "land" (Design my land) has six steps in design
 * order: Context → Map and scale → Water → Sun and wind → Access and layout → Planting.
 * Each step holds the real buttons. Each step ticks itself when it is done on the plan.
 * Compact by default (progress + the next step only), so the canvas stays in view on a phone; "All steps" opens the list.
 * actions: { importMap, setScale, chooseFocus(focus), drawRow, sketch, contour, addElement, grow,
 *            aerial, place(type), sunwind, layouts, setPath(path) }
 */
export function QuickStartGuide({ status, focus, hasMap, actions, onClose, onHide }) {
  const { t } = useI18n();
  const [all, setAll] = useState(false);
  const [picked, setPicked] = useState(null);
  useEffect(() => { setPicked(null); }, [status.next]);   // a finished step moves the guide on to the next one
  const btn = "rounded-full px-4 py-2 min-h-[44px] text-sm";
  const body = {
    land: <><p>{t("qs.s.land.b")}</p>
      <div className="mt-2 flex flex-wrap gap-2"><button type="button" className={`eden-btn-primary ${btn}`} onClick={actions.importMap} data-testid="qs-import">{t("qs.s.land.btn")}</button></div>
      <p className="mt-1 text-xs text-[color:var(--ink-soft)] hidden sm:block">{t("qs.pdfHint")}</p></>,
    scale: <><p>{t("qs.s.scale.b")}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2"><button type="button" className={`eden-btn-primary ${btn}`} disabled={!hasMap} onClick={actions.setScale} data-testid="qs-scale">{t("qs.s.scale.btn")}</button>
        {!hasMap && <span className="text-xs">{t("qs.s.scale.need")}</span>}</div></>,
    mode: <><p>{t("qs.s.mode.b")}</p>
      <div className="mt-2 flex flex-wrap gap-2">{["permaculture", "syntropic", "water"].map(f => <button key={f} type="button" aria-pressed={focus === f} onClick={() => actions.chooseFocus(f)} data-testid={`qs-focus-${f}`}
        className={`${btn} border ${focus === f ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{t(f === "water" ? "qs.s.mode.water" : f === "syntropic" ? "clear.syntropic" : "clear.permaculture")}</button>)}</div></>,
    draw: <><p>{t("qs.s.draw.b")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {focus === "water" && <button type="button" className={`eden-btn-primary ${btn}`} onClick={actions.contour} data-testid="qs-contour">{t("qs.s.draw.contour")}</button>}
        <button type="button" className={`${focus === "water" ? "eden-btn-ghost" : "eden-btn-primary"} ${btn}`} onClick={actions.drawRow} data-testid="qs-row">{t("qs.s.draw.row")}</button>
        <button type="button" className={`eden-btn-ghost ${btn}`} onClick={actions.sketch} data-testid="qs-sketch">{t("qs.s.draw.sketch")}</button>
        <button type="button" className={`eden-btn-ghost ${btn}`} onClick={actions.addElement} data-testid="qs-element">{t("qs.s.draw.element")}</button>
      </div></>,
    grow: <><p>{t("qs.s.grow.b")}</p>
      <div className="mt-2"><button type="button" className={`eden-btn-ghost ${btn}`} onClick={actions.grow} data-testid="qs-grow">{t("qs.s.grow.btn")}</button></div></>,
  };
  const row = (items) => <div className="mt-2 flex flex-wrap gap-2">{items.map(([id, label, onClick, primary], i) =>
    <button key={id} type="button" className={`${primary ?? i === 0 ? "eden-btn-primary" : "eden-btn-ghost"} ${btn}`} onClick={onClick} data-testid={`qs-${id}`}>{label}</button>)}</div>;
  const place = (type) => () => actions.place?.(type);
  const land = {
    context: <><p>{t("qs.l.context.b")}</p>{row([["building", t("qs.l.context.building"), place("building")], ["boundary", t("qs.l.context.boundary"), place("fence")], ["context-sketch", t("qs.l.context.sketch"), actions.sketch]])}</>,
    map: <><p>{t("qs.l.map.b")}</p>
      {row([["import", t("qs.s.land.btn"), actions.importMap, !hasMap], ["aerial", t("qs.l.map.aerial"), actions.aerial, false]])}
      <div className="mt-2 flex flex-wrap items-center gap-2"><button type="button" className={`${hasMap ? "eden-btn-primary" : "eden-btn-ghost"} ${btn}`} disabled={!hasMap} onClick={actions.setScale} data-testid="qs-scale">{t("qs.s.scale.btn")}</button>
        {!hasMap && <span className="text-xs">{t("qs.s.scale.need")}</span>}</div></>,
    water: <><p>{t("qs.l.water.b")}</p>{row([["contour", t("qs.s.draw.contour"), actions.contour], ["swale", t("qs.l.water.swale"), place("swale")]])}</>,
    sunwind: <><p>{t("qs.l.sunwind.b")}</p>{row([["sunwind", t("qs.l.sunwind.show"), actions.sunwind], ["windbreak", t("qs.l.sunwind.windbreak"), place("windbreak")]])}</>,
    access: <><p>{t("qs.l.access.b")}</p>{row([["path", t("qs.l.access.path"), place("path")], ["route", t("qs.l.access.route"), place("machinery_route")], ["zone", t("qs.l.access.zone"), place("zone")]])}</>,
    planting: <><p>{t("qs.l.planting.b")}</p>{row([["row", t("qs.s.draw.row"), actions.drawRow], ["layouts", t("qs.l.planting.layouts"), actions.layouts], ["grow", t("qs.s.grow.btn"), actions.grow]])}</>,
  };
  const isLand = status.path === "land";
  const steps = status.steps || ["land", "scale", "mode", "draw", "grow"];
  const view = isLand ? land : body;
  const title = (s) => t(isLand ? `qs.l.${s}.t` : `qs.s.${s}.t`);
  // The step shown in compact view: the one tapped in the progress row, else the next one to do.
  const current = picked || status.next;
  const n = (s) => steps.indexOf(s) + 1;
  return <section aria-labelledby="qs-title" data-testid="quick-start" data-path={isLand ? "land" : "garden"} data-view={all ? "all" : "compact"} className="mt-3 rounded-2xl border border-[color:var(--moss)]/50 bg-[#f3f7ec] p-2 sm:p-3 text-sm print:hidden">
    <div className="flex flex-wrap items-center gap-x-2">
      <h2 id="qs-title" className="serif text-lg text-[color:var(--forest-dark)] flex-1 min-w-0">{isLand ? t("qs.titleLand") : t("qs.titleShort")}</h2>
      <ol className="flex flex-wrap gap-1 basis-full order-last" aria-label={t("qs.title")}>
        {steps.map(s => { const done = status.done[s]; const on = !all && current === s;
          return <li key={s} data-testid={`qs-step-${s}`} data-done={done ? "1" : "0"}>
            <button type="button" onClick={() => { setPicked(s); setAll(false); }} aria-current={on ? "step" : undefined} aria-label={`${n(s)}. ${title(s)}${done ? ` · ${t("qs.done")}` : ""}`}
              className={`inline-flex items-center gap-1 rounded-full border px-1 min-h-[36px] min-w-[36px] justify-center text-xs ${on ? "border-[color:var(--forest)] bg-white font-semibold" : "border-transparent bg-white/50"}`}>
              <span aria-hidden="true" className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] ${done ? "bg-[color:var(--forest)] text-white" : "bg-[#e7e1cf]"}`}>{done ? "✓" : n(s)}</span>
            </button></li>; })}
      </ol>
      <button type="button" onClick={onClose} aria-label={t("qs.close")} className="eden-btn-ghost rounded-full text-xl leading-none px-1 min-h-[44px] min-w-[44px]" data-testid="qs-close">×</button>
    </div>
    {all ? <div className="mt-2 grid gap-2" data-testid="qs-all">
      {steps.map(s => <div key={s} className="rounded-xl bg-white/60 p-3"><strong>{n(s)} · {title(s)}{status.done[s] ? " ✓" : ""}</strong><div className="mt-1">{view[s]}</div></div>)}
    </div> : current ? <div className="mt-1 rounded-xl bg-white p-2 sm:p-3" data-testid="qs-current">
      <strong>{n(current)} · {title(current)}{status.done[current] ? " ✓" : ""}</strong><div className="mt-1 text-[13px] sm:text-sm">{view[current]}</div>
    </div> : <p className="mt-2" data-testid="qs-alldone">{t(isLand ? "qs.l.allDone" : "qs.allDone")}</p>}
    <div className="mt-1 flex flex-wrap items-center gap-x-4">
      <button type="button" onClick={() => setAll(v => !v)} aria-expanded={all} className="eden-btn-ghost rounded-full px-3 text-xs min-h-[44px]" data-testid="qs-toggle-all">{all ? t("qs.lessSteps") : t("qs.allSteps")}</button>
      <button type="button" onClick={onHide} className="eden-btn-ghost rounded-full px-3 text-xs min-h-[44px]" data-testid="qs-hide">{t("qs.hide")}</button>
      {actions.setPath && <button type="button" onClick={() => { setPicked(null); actions.setPath(isLand ? "garden" : "land"); }} className="eden-btn-ghost rounded-full px-3 text-xs min-h-[44px] underline" data-testid="qs-switch-path">{t(isLand ? "qs.path.toGarden" : "qs.path.toLand")}</button>}
    </div>
  </section>;
}
