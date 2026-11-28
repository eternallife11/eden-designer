import { useEffect, useState } from "react";
import { appVersion } from "@/lib/api";
import { useI18n } from "@/i18n";

/** On a sample server everything vanishes on stop: say so on every page. Review mode says where work is kept. */
export function ModeBanner() {
  const { t } = useI18n();
  const [mode, setMode] = useState(null);
  useEffect(() => { appVersion().then(v => setMode(v.mode)).catch(() => {}); }, []);
  if (mode !== "sample" && mode !== "review") return null;
  return <p role="note" data-testid="mode-banner" className={`print:hidden text-xs px-4 py-2 border-b border-[color:var(--stone-dark)] ${mode === "sample" ? "bg-[#fbe6df] text-[#7a3620]" : "bg-[#e8f1e3]"}`}>{t(mode === "sample" ? "mode.sampleBanner" : "mode.reviewBanner")}</p>;
}
