import { ALL_AREAS } from "./strings";
import { LANGS, detectLang, fmtDate, fmtNumber, format, getDict, lookup, makeT, normalizeLang, parseDecimal } from "./core";

const dict = getDict();
const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(",");
// Areas marked englishFirst are built in English with translation keys; Portuguese follows once the wording settles.
const ENGLISH_FIRST = new Set(ALL_AREAS.filter(a => a.meta?.englishFirst).flatMap(a => Object.keys(a.en)));
const enKeys = Object.keys(dict.en).filter(k => !ENGLISH_FIRST.has(k));

test("language selector exposes the supported locales", () => {
  expect(LANGS.map(l => l.code)).toEqual(["en", "pt-BR", "pt-PT","de","es"]);
});

test("every English key has a Portuguese string for BOTH variants (shared 'pt', or both overrides)", () => {
  const missing = [];
  for (const k of enKeys) {
    for (const v of ["pt-BR", "pt-PT"]) if (lookup(v, k, dict) === null || (dict.pt[k] === undefined && dict[v][k] === undefined)) missing.push(`${v}:${k}`);
  }
  // a key present in only one variant and not in shared 'pt' would show English to the other variant
  expect(missing).toEqual([]);
});

test("no Portuguese key exists without an English source, and no string is empty", () => {
  const orphan = [];
  for (const code of ["pt", "pt-BR", "pt-PT"]) for (const k of Object.keys(dict[code])) if (!(k in dict.en)) orphan.push(`${code}:${k}`);
  expect(orphan).toEqual([]);
  for (const code of Object.keys(dict)) for (const [k, v] of Object.entries(dict[code])) expect([code, k, typeof v === "string" && v.trim().length > 0]).toEqual([code, k, true]);
});

test("placeholders match the English source in every translation", () => {
  const bad = [];
  for (const code of ["pt", "pt-BR", "pt-PT"]) for (const [k, v] of Object.entries(dict[code])) if (placeholders(v) !== placeholders(dict.en[k])) bad.push(`${code}:${k}`);
  expect(bad).toEqual([]);
});

test("each area defines every language object", () => {
  for (const area of ALL_AREAS) for (const code of ["en", "pt", "pt-BR", "pt-PT"]) expect(typeof area[code]).toBe("object");
});

test("English-first areas still never show a raw key: every key has English text", () => {
  for (const k of ENGLISH_FIRST) expect([k, typeof dict.en[k] === "string" && dict.en[k].length > 0]).toEqual([k, true]);
});

test("the regional pairs are real differences, not copies", () => {
  expect(lookup("pt-BR", "common.save", dict)).toBe("Salvar");
  expect(lookup("pt-PT", "common.save", dict)).toBe("Guardar");
  expect(lookup("pt-BR", "common.download", dict)).toMatch(/Baixar/);
  expect(lookup("pt-PT", "common.download", dict)).toMatch(/Descarregar/);
  expect(lookup("pt-BR", "export.btn", dict)).toMatch(/arquivo/);
  expect(lookup("pt-PT", "export.btn", dict)).toMatch(/ficheiro/);
});

test("fallback goes variant -> shared Portuguese -> English -> the key", () => {
  const d = { en: { a: "A", b: "B", c: "C" }, pt: { b: "Bp" }, "pt-BR": { c: "Cbr" }, "pt-PT": {} };
  expect(makeT("pt-PT", d)("a")).toBe("A");
  expect(makeT("pt-PT", d)("b")).toBe("Bp");
  expect(makeT("pt-BR", d)("c")).toBe("Cbr");
  expect(makeT("pt-PT", d)("c")).toBe("C");
  expect(makeT("pt-PT", d)("zzz")).toBe("zzz");
  expect(makeT("pt-PT", d).has("zzz")).toBe(false);
});

test("placeholders are filled; a missing parameter stays visible so tests catch it", () => {
  expect(format("Hi {name}, {n} left", { name: "Ana", n: 3 })).toBe("Hi Ana, 3 left");
  expect(format("Hi {name}", {})).toBe("Hi {name}");
  expect(makeT("pt-BR")("projects.cleared", { n: 4 })).toBe("4 item(ns) removido(s) deste dispositivo.");
});

test("language detection: stored choice wins; browser pt-BR / other pt / default English; legacy welcome key migrates", () => {
  const store = (o) => ({ getItem: (k) => o[k] ?? null });
  expect(detectLang(store({ "eden.lang": "pt-PT" }), "en-US")).toBe("pt-PT");
  expect(detectLang(store({ "eden.welcome.language": "pt-PT" }), "en-US")).toBe("pt-PT");
  expect(detectLang(store({}), "pt-BR")).toBe("pt-BR");
  expect(detectLang(store({}), "pt-PT")).toBe("pt-PT");
  expect(detectLang(store({}), "pt")).toBe("pt-PT");
  expect(detectLang(store({}), "fr-FR")).toBe("en");
  expect(normalizeLang("PT-br")).toBe("pt-BR");
});

describe("strict decimal input never guesses", () => {
  const ok = (s, v, o) => expect(parseDecimal(s, o)).toEqual({ ok: true, value: v });
  const bad = (s, reason, o) => expect(parseDecimal(s, o)).toEqual({ ok: false, reason });
  test("accepts one decimal separator, comma or dot", () => {
    ok("1,5", 1.5); ok("1.5", 1.5); ok("36", 36); ok("0,125", 0.125); ok("0.125", 0.125); ok("12,25", 12.25); ok("1234,5", 1234.5); ok(" 2,5 ", 2.5);
  });
  test("empty is an empty answer, not zero", () => {
    expect(parseDecimal("")).toEqual({ ok: true, value: null, empty: true });
    expect(parseDecimal("   ")).toEqual({ ok: true, value: null, empty: true });
  });
  test("rejects separators that could mean either a decimal or a thousands group", () => {
    bad("1.234", "ambiguous"); bad("1,234", "ambiguous"); bad("12,500", "ambiguous"); bad("999.999", "ambiguous");
  });
  test("rejects two separators, spaces and junk", () => {
    bad("1.234,5", "ambiguous"); bad("1,2,3", "ambiguous"); bad("1 5", "invalid"); bad("abc", "invalid"); bad("1,", "invalid"); bad(",5", "invalid"); bad("-3", "invalid"); bad("1e3", "invalid");
  });
  test("negative numbers only where allowed (coordinates)", () => {
    ok("-8,0046", -8.0046, { allowNegative: true }); ok("-8.0046", -8.0046, { allowNegative: true }); bad("-1.234", "ambiguous", { allowNegative: true });
  });
});

test("display formatting follows the language; stored numbers stay plain", () => {
  expect(fmtNumber(1.5, "pt-BR")).toBe("1,5");
  expect(fmtNumber(1.5, "pt-PT")).toBe("1,5");
  expect(fmtNumber(1.5, "en")).toBe("1.5");
  expect(fmtNumber(0.05, "pt-PT")).toBe("0,05");
  expect(fmtNumber("x", "en")).toBe("");
  expect(fmtDate("2026-11-28T10:00:00Z", "pt-PT", { dateStyle: "short", timeZone: "UTC" })).toMatch(/^28\/11\/(20)?26$/);
  expect(fmtDate("nope", "en")).toBe("");
});

test("language detection and storing survive storage that throws on access (the app must still start)", () => {
  const original = Object.getOwnPropertyDescriptor(window, "localStorage");
  Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); }, configurable: true });
  try {
    expect(() => detectLang()).not.toThrow();
    expect(detectLang()).toMatch(/^(en|pt-BR|pt-PT)$/);
    const { storeLang } = require("./core");
    expect(storeLang("pt-BR")).toBe(false);
  } finally { Object.defineProperty(window, "localStorage", original); }
});
