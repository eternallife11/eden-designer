import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { appVersion } from "@/lib/api";
import { useI18n } from "@/i18n";

/** On a sample server everything vanishes on stop: say so on every page. Review mode says where work is kept. */
export function ModeBanner() {
  const { t } = useI18n();
  const [mode, setMode] = useState(null);
  useEffect(() => { appVersion().then(v => setMode(v.mode)).catch(() => {}); }, []);
  if (!["sample", "review", "testers", "demo", "beta"].includes(mode)) return null;
  if (mode === "beta") return <p role="note" data-testid="mode-banner" className="print:hidden text-xs px-4 py-2 border-b border-[color:var(--stone-dark)] bg-[#e8f1e3] text-[#24432c]"><span className="hidden sm:inline">{t("mode.betaBanner")}</span><span className="sm:hidden">{t("st.compact")}</span> <Link to="/about#feedback" className="underline font-semibold" data-testid="beta-feedback-link">{t("beta.feedbackLink")} →</Link></p>;
  return <p role="note" data-testid="mode-banner" className={`print:hidden text-xs px-4 py-2 border-b border-[color:var(--stone-dark)] ${mode === "review" ? "bg-[#e8f1e3]" : "bg-[#fbe6df] text-[#7a3620]"}`}>{t(`mode.${mode}Banner`)}</p>;
}
