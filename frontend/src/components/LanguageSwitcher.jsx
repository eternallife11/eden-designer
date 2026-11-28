import { LANGS, useI18n } from "@/i18n";

/** Device-level language choice. It never changes project data, location, season or climate logic. */
export function LanguageSwitcher({ className = "" }) {
  const { lang, setLang, t } = useI18n();
  return (
    <label className={`inline-flex items-center gap-2 text-xs ${className}`}>
      <span className="sr-only">{t("lang.label")}</span>
      <span aria-hidden="true">🌐</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)} data-testid="language-switcher" aria-label={t("lang.label")}
        className="rounded-full border border-[color:var(--stone-dark)] bg-white/80 px-3 py-2 min-h-[40px] text-sm">
        {LANGS.map(l => <option key={l.code} value={l.code} lang={l.htmlLang}>{l.label}</option>)}
      </select>
    </label>
  );
}
