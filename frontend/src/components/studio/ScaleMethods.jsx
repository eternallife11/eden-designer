import { useI18n } from "@/i18n";

// How the scale was found, from most to least precise. "aerial" needs the official aerial maps (not in this build yet).
export const SCALE_METHODS = [
  { id: "aerial", quality: "best", available: false },
  { id: "plan", quality: "veryGood", available: true },
  { id: "land", quality: "veryGood", available: true },
  { id: "online", quality: "planning", available: true },
];
const QUALITY_STYLE = { best: "bg-[#2f5d3a] text-white", veryGood: "bg-[#dcebd2] text-[#24452c]", planning: "bg-[#f3e3c3] text-[#6d4c1c]" };

export function QualityBadge({ quality }) {
  const { t } = useI18n();
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${QUALITY_STYLE[quality]}`}>{t(`sc.q.${quality}`)}</span>;
}
export const methodQuality = (id) => SCALE_METHODS.find(m => m.id === id)?.quality || null;

/** Four ways to set the scale, each with a "how good is this?" label and what to do. */
export function ScaleMethods({ value, onChange }) {
  const { t } = useI18n();
  return <fieldset className="mt-2 grid gap-2" data-testid="scale-methods">
    <legend className="text-sm font-semibold">{t("sc.ask")}</legend>
    {SCALE_METHODS.map(m => <label key={m.id} data-testid={`scale-method-${m.id}`}
      className={`flex items-start gap-2 rounded-xl border p-2 text-sm ${value === m.id ? "border-[color:var(--forest)] bg-white" : "border-transparent bg-white/50"} ${m.available ? "cursor-pointer" : "opacity-60"}`}>
      <input type="radio" name="scale-method" value={m.id} checked={value === m.id} disabled={!m.available} onChange={() => onChange(m.id)} className="mt-1" />
      <span><strong>{t(`sc.m.${m.id}`)}</strong> <QualityBadge quality={m.quality} />
        <span className="block text-xs text-[color:var(--ink-soft)] mt-0.5">{t(`sc.h.${m.id}`)}</span></span>
    </label>)}
  </fieldset>;
}
