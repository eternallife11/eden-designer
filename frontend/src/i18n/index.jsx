import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LANG, LANGS, detectLang, fmtDate, fmtNumber, installStrings, makeT, storeLang } from "./core";
import { ALL_AREAS } from "./strings";

installStrings(ALL_AREAS);

const I18nContext = createContext({
  lang: DEFAULT_LANG, t: makeT(DEFAULT_LANG), setLang: () => {}, fmtN: (v, o) => fmtNumber(v, DEFAULT_LANG, o), fmtD: (v, o) => fmtDate(v, DEFAULT_LANG, o),
});

export function I18nProvider({ children, initial }) {
  const [lang, setLangState] = useState(() => initial || detectLang());
  useEffect(() => {
    try { document.documentElement.lang = LANGS.find(l => l.code === lang)?.htmlLang || "en"; } catch { /* non-browser */ }
  }, [lang]);
  const setLang = useCallback((code) => { storeLang(code); setLangState(code); }, []);
  const value = useMemo(() => ({
    lang, setLang, t: makeT(lang),
    fmtN: (v, o) => fmtNumber(v, lang, o), fmtD: (v, o) => fmtDate(v, lang, o),
  }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
export const useT = () => useContext(I18nContext).t;
export { LANGS };
