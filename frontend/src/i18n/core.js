// Tiny i18n core (no library). Pure functions, usable from React components and from rule modules.
//
// Languages: en, pt-BR, pt-PT. Shared Portuguese lives in "pt"; "pt-BR" / "pt-PT" hold only intentional
// regional differences. Lookup order: own variant -> pt -> en -> the key itself.
//
// Language is a device preference. It is never read by season, climate, jurisdiction or legal logic.

export const LANGS = [
  { code: "en", label: "English", htmlLang: "en" },
  { code: "pt-BR", label: "Português (Brasil)", htmlLang: "pt-BR" },
  { code: "pt-PT", label: "Português (Portugal)", htmlLang: "pt-PT" },
];
export const DEFAULT_LANG = "en";
export const LANG_KEY = "eden.lang";
const LEGACY_WELCOME_KEY = "eden.welcome.language";

const CHAIN = { "en": ["en"], "pt-BR": ["pt-BR", "pt", "en"], "pt-PT": ["pt-PT", "pt", "en"] };

export function normalizeLang(value) {
  const s = String(value || "").trim();
  if (CHAIN[s]) return s;
  if (/^pt-br$/i.test(s)) return "pt-BR";
  if (/^pt(-pt)?$/i.test(s)) return "pt-PT";
  if (/^pt/i.test(s)) return "pt-PT";
  if (/^en/i.test(s)) return "en";
  return null;
}

// Touching window.localStorage can itself throw (storage blocked by policy or private mode), so never reference it bare.
function browserStorage() { try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; } }

/** Stored choice wins; otherwise the browser language (pt-BR -> pt-BR, other pt -> pt-PT), otherwise English. */
export function detectLang(storage = browserStorage(), navLang = typeof navigator !== "undefined" ? navigator.language : "") {
  try {
    const stored = normalizeLang(storage?.getItem(LANG_KEY)) || normalizeLang(storage?.getItem(LEGACY_WELCOME_KEY));
    if (stored) return stored;
  } catch { /* storage unavailable */ }
  return normalizeLang(navLang) || DEFAULT_LANG;
}

export function storeLang(lang, storage = browserStorage()) {
  if (!storage) return false;
  try { storage.setItem(LANG_KEY, lang); return true; } catch { return false; }
}

let DICT = { en: {}, pt: {}, "pt-BR": {}, "pt-PT": {} };

/** Each area file calls defineStrings({en, pt, "pt-BR", "pt-PT"}); the index merges them. */
export function defineStrings(def) { return def; }
export function installStrings(areas) {
  const next = { en: {}, pt: {}, "pt-BR": {}, "pt-PT": {} };
  for (const area of areas) for (const code of Object.keys(next)) Object.assign(next[code], area[code] || {});
  DICT = next;
  return DICT;
}
export const getDict = () => DICT;

export function lookup(lang, key, dict = DICT) {
  for (const code of CHAIN[lang] || CHAIN[DEFAULT_LANG]) {
    const v = dict[code]?.[key];
    if (typeof v === "string") return v;
  }
  return null;
}

/** "{name}" placeholders. A missing param is left visible so tests can catch it. */
export function format(template, params) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, name) => (params[name] === undefined || params[name] === null ? m : String(params[name])));
}

export function makeT(lang = DEFAULT_LANG, dict = DICT) {
  const t = (key, params) => {
    const found = lookup(lang, key, dict);
    return found === null ? key : format(found, params);
  };
  t.lang = lang;
  t.has = (key) => lookup(lang, key, dict) !== null;
  return t;
}

// Default English `t`, used by rule modules and tests when no translator is passed.
export const enT = (key, params) => makeT("en")(key, params);

// ---- numbers and dates (display only; stored numbers are always plain JS numbers) ----
const intlTag = (lang) => (lang === "pt-BR" ? "pt-BR" : lang === "pt-PT" ? "pt-PT" : "en-GB");
export function fmtNumber(value, lang = DEFAULT_LANG, opts = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return new Intl.NumberFormat(intlTag(lang), { maximumFractionDigits: 2, useGrouping: false, ...opts }).format(n);
}
export function fmtDate(value, lang = DEFAULT_LANG, opts = { dateStyle: "short", timeStyle: "short" }) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(intlTag(lang), opts).format(d);
}

/**
 * Strict decimal parsing for user input. Rejects ambiguous text instead of guessing:
 *   "1,5" and "1.5" -> 1.5          "0,125" -> 0.125
 *   "1.234" / "1,234" / "12,500"  -> ambiguous (could be 1.234 or 1234)  -> rejected
 *   "1.234,5" / "1,2,3" / "1 5"   -> rejected
 * Returns { ok, value, empty, reason }.
 */
export function parseDecimal(raw, { allowNegative = false } = {}) {
  const s = String(raw ?? "").trim();
  if (s === "") return { ok: true, value: null, empty: true };
  if (/\s/.test(s)) return { ok: false, reason: "invalid" };
  const body = allowNegative ? s.replace(/^-/, "") : s;
  if (!/^\d+([.,]\d+)?$/.test(body)) return { ok: false, reason: /[.,].*[.,]/.test(body) ? "ambiguous" : "invalid" };
  if (/^[1-9]\d{0,2}[.,]\d{3}$/.test(body)) return { ok: false, reason: "ambiguous" };
  const value = Number(body.replace(",", ".")) * (allowNegative && s.startsWith("-") ? -1 : 1);
  return Number.isFinite(value) ? { ok: true, value } : { ok: false, reason: "invalid" };
}
