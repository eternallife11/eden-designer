import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n";
import { parseDecimal } from "@/i18n/core";

export function NumberInput({ label, value, onCommit, testId, allowNegative = false }) {
  const { t, fmtN } = useI18n();
  const [raw, setRaw] = useState(value == null ? "" : fmtN(value, { maximumFractionDigits: 2 }));
  const [err, setErr] = useState("");
  const ref = useRef(null);
  // Never overwrite a box someone is typing in: a save finishing mid-typing used to put the old number back
  // ("6" then "14" became "614"). The box takes the saved value again once it loses focus.
  useEffect(() => { if (ref.current && ref.current === document.activeElement) return; setRaw(value == null ? "" : fmtN(value, { maximumFractionDigits: 2 })); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const commit = () => { const r = parseDecimal(raw, { allowNegative }); if (!r.ok || r.empty || (r.value < 0 && !allowNegative)) { setErr(r.reason === "ambiguous" ? t("cr.ui.numAmbiguous") : t("cr.ui.numInvalid")); return; } setErr(""); if (r.value !== value) onCommit(r.value); else setRaw(value == null ? "" : fmtN(value, { maximumFractionDigits: 2 })); };
  return <label className="block text-xs">{label}
    <input ref={ref} type="text" inputMode="decimal" value={raw} onChange={e => setRaw(e.target.value)} onBlur={commit} onKeyDown={e => e.key === "Enter" && commit()} data-testid={testId}
      className={`mt-1 block w-24 rounded-lg border px-2 py-2 min-h-[40px] text-sm ${err ? "border-red-700" : "border-[color:var(--stone-dark)]"}`} />
    {err && <span role="alert" className="block text-red-800 mt-1">{err}</span>}</label>;
}
