import { useI18n } from "@/i18n";
import { normNorth } from "@/design/extent";
import { NumberInput } from "@/components/studio/NumberInput";

const QUARTERS = [[0, "↑"], [90, "→"], [180, "↓"], [270, "←"]];

/**
 * Where north points on an imported image. The plan then turns the map so north is at the top, which is what
 * the sun and wind sectors assume. Only an unlocked map can be turned; the lock keeps it in place afterwards.
 */
export function NorthPicker({ value = 0, onChange, disabled = false }) {
  const { t } = useI18n();
  const v = normNorth(value);
  return <fieldset disabled={disabled} className="flex flex-wrap items-center gap-2 text-sm disabled:opacity-60" data-testid="north-picker">
    <legend className="font-semibold mb-1">{t("north.q")}</legend>
    {QUARTERS.map(([d, arrow]) => <button key={d} type="button" aria-pressed={v === d} aria-label={t(`north.d${d}`)} title={t(`north.d${d}`)} data-testid={`north-${d}`}
      onClick={() => onChange(d)} className={`rounded-full w-11 h-11 text-lg border ${v === d ? "bg-[color:var(--forest)] text-white border-[color:var(--forest)]" : "eden-btn-ghost"}`}>{arrow}</button>)}
    <span className="w-24"><NumberInput label={t("north.deg")} value={v} onCommit={n => onChange(normNorth(n))} testId="north-deg" /></span>
    <p className="basis-full text-xs text-[color:var(--ink-soft)]">{disabled ? t("north.locked") : t("north.hint")}</p>
  </fieldset>;
}
