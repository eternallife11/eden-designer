import { useI18n } from "@/i18n";
import { useTips } from "./TipsContext";

/**
 * A small guidance card placed next to the thing it explains. Closable; "Don't show tips again" switches all tips off.
 * tracks: which guidance tracks see it ("all" for everyone). Text comes from the i18n keys tip.<id>.title / .body.
 */
export function Tip({ id, tracks = ["all"], className = "", params }) {
  const { t } = useI18n();
  const tips = useTips();
  const track = tips.track || "general";
  if (!tips.enabled || tips.isSeen(id)) return null;
  if (!tracks.includes("all") && !tracks.includes(track)) return null;
  return (
    <aside role="note" aria-label={t(`tip.${id}.title`)} data-testid={`tip-${id}`}
      className={`print:hidden rounded-2xl border border-[color:var(--moss)]/40 bg-[#f3f7ec] p-3 text-sm shadow-sm ${className}`}>
      <div className="flex items-start gap-2">
        <span aria-hidden="true" className="text-lg leading-none">🌱</span>
        <div className="flex-1 min-w-0">
          <strong className="block">{t(`tip.${id}.title`, params)}</strong>
          <p className="mt-1 text-[color:var(--ink-soft)]">{t(`tip.${id}.body`, params)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <button type="button" onClick={() => tips.dismiss(id)} className="eden-btn-ghost rounded-full px-3 py-1.5 min-h-[40px] text-xs" data-testid={`tip-${id}-close`}>{t("tips.gotIt")}</button>
            <button type="button" onClick={tips.turnOff} className="underline text-xs min-h-[40px]" data-testid="tips-off">{t("tips.off")}</button>
          </div>
        </div>
        <button type="button" onClick={() => tips.dismiss(id)} aria-label={t("tips.close")} className="text-lg leading-none px-2 min-h-[40px] min-w-[40px]">×</button>
      </div>
    </aside>
  );
}
