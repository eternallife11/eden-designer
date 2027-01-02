import { useState } from "react";
import { useI18n } from "@/i18n";

const KEY = "eden.notice.translation.dismissed";
const read = () => { try { return window.localStorage.getItem(KEY) === "1"; } catch { return false; } };

/** Shown once per device (until closed) when a Portuguese language is active: the translation awaits native review. */
export function TranslationNotice() {
  const { lang, t } = useI18n();
  const [closed, setClosed] = useState(read);
  if (!lang.startsWith("pt") || closed) return null;
  const close = () => { setClosed(true); try { window.localStorage.setItem(KEY, "1"); } catch { /* storage unavailable: closes for this visit only */ } };
  return <div role="note" data-testid="translation-notice" className="print:hidden bg-[#fbf1e4] border-b border-[color:var(--stone-dark)] text-xs">
    <div className="max-w-7xl mx-auto px-4 sm:px-5 py-2 flex items-start justify-between gap-3">
      <p>{t("nav.review.text")}</p>
      <button type="button" onClick={close} className="underline shrink-0 min-h-[32px]" data-testid="translation-notice-close">{t("nav.review.close")}</button>
    </div>
  </div>;
}
