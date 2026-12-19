// Client plant wishlists from CSV. Nothing is imported until the person confirms the preview.
// Rules: the client's original text is always kept; names are matched exactly first (scientific, then English, then a
// short Portuguese list), a close spelling is only ever a *suggestion* to confirm, never an automatic match;
// unmatched plants stay visible; quantities that are not a plain whole number are flagged, not guessed.
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { PT_NAMES } from "@/data/plantNamesPt";
import { legalStatusFor, BLOCKING } from "@/rules/legal";

const fold = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[‘’'"`]/g, "").replace(/\s+/g, " ").trim();

/** RFC 4180-style CSV with auto-detected delimiter (comma, semicolon or tab) and BOM/CRLF handling. */
export function parseCsv(text) {
  const src = String(text || "").replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/).find(l => l.trim()) || "";
  const delim = [";", "\t", ","].map(d => [d, firstLine.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"') { q = true; continue; }
    if (c === delim) { row.push(cell); cell = ""; continue; }
    if (c === "\n" || c === "\r") { if (c === "\r" && src[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; continue; }
    cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return { delimiter: delim, rows: rows.map(r => r.map(c => c.trim())).filter(r => r.some(c => c !== "")) };
}

const HEADERS = {
  latin: ["scientific name", "scientific", "latin", "latin name", "botanical name", "nome cientifico", "especie", "species"],
  common: ["common name", "name", "plant", "plants", "common", "nome", "nome comum", "planta", "plantas", "arvore"],
  qty: ["quantity", "qty", "number", "count", "quantidade", "qtd", "qtde", "n", "no", "numero", "unidades"],
  notes: ["notes", "note", "comments", "comment", "notas", "observacoes", "obs", "comentarios"],
  priority: ["priority", "prioridade"],
};
/** Which column holds what. With no recognisable header the first column is the name and a numeric second column the quantity. */
export function detectColumns(rows) {
  const head = (rows[0] || []).map(fold);
  const map = {};
  for (const [field, names] of Object.entries(HEADERS)) { const i = head.findIndex(h => names.includes(h.replace(/[.:#º°]/g, "").trim())); if (i >= 0) map[field] = i; }
  if (map.latin !== undefined || map.common !== undefined) return { header: true, map };
  const second = rows.slice(0, 5).map(r => r[1]).filter(Boolean);
  return { header: false, map: { common: 0, ...(second.length && second.every(v => /^\d+$/.test(v)) ? { qty: 1 } : {}) } };
}

// lookups
const byLatin = new Map(PLANTS.map(p => [fold(p.latin), p]));
const byCommon = new Map();
for (const p of PLANTS) for (const part of String(p.common).split(/\s*[/(),]\s*/)) { const k = fold(part); if (k && !byCommon.has(k)) byCommon.set(k, p); }
const byPt = new Map();
for (const [latin, names] of Object.entries(PT_NAMES)) { const p = byLatin.get(fold(latin)); if (p) for (const n of names) byPt.set(fold(n), p); }

function binomial(s) { const t = fold(s).replace(/\b(var|subsp|ssp|cv|f)\..*$/, "").replace(/\s'.*$/, "").split(" "); return t.slice(0, 2).join(" "); }
function lev(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

/** Match one wishlist line. Returns {plant, how} where how is latin | common | portuguese | suggestion | none. */
export function matchPlant(name, latin) {
  const L = fold(latin), N = fold(name);
  if (L && byLatin.has(L)) return { plant: byLatin.get(L), how: "latin" };
  if (L && byLatin.has(binomial(L))) return { plant: byLatin.get(binomial(L)), how: "latin" };
  if (N && byLatin.has(N)) return { plant: byLatin.get(N), how: "latin" };
  if (N && byLatin.has(binomial(N))) return { plant: byLatin.get(binomial(N)), how: "latin" };
  if (N && byCommon.has(N)) return { plant: byCommon.get(N), how: "common" };
  if (N && byPt.has(N)) return { plant: byPt.get(N), how: "portuguese" };
  const singular = N.replace(/s$/, "").replace(/oes$/, "ao").replace(/eiras$/, "eira");
  if (singular !== N && (byCommon.has(singular) || byPt.has(singular))) return { plant: byCommon.get(singular) || byPt.get(singular), how: byCommon.has(singular) ? "common" : "portuguese" };
  // spelling suggestion only (to be confirmed by the person)
  const q = L || N;
  if (q.length >= 5) {
    let best = null;
    for (const [k, p] of [...byLatin, ...byCommon, ...byPt]) { const d = lev(q, k); if (d <= 2 && (!best || d < best.d)) best = { p, d }; }
    if (best) return { plant: best.p, how: "suggestion" };
  }
  return { plant: null, how: "none" };
}

/** Quantity: a plain whole number, or nothing. "3-5", "a few", "2.5" are flagged and left for the person to set. */
export function parseQty(raw) {
  const s = String(raw ?? "").trim();
  if (!s) return { qty: null, flag: null };
  if (/^\d{1,5}$/.test(s)) return { qty: Number(s), flag: null };
  return { qty: null, flag: "unclear" };
}

/** Checks for one matched plant in the project's place. Legal restriction is reported, never silently dropped. */
export function checksFor(plant, { jurisdiction = "unknown", frost } = {}) {
  if (!plant) return { legal: null, notes: ["not-in-catalogue"] };
  const legal = legalStatusFor(plant, jurisdiction);
  const notes = [];
  if (BLOCKING.has(legal.status)) notes.push(`legal-${legal.status}`);
  if (legal.status === "not_checked") notes.push("legal-not-checked");
  if (legal.caution) notes.push(`caution-${legal.caution.id}`);
  const min = Number(plant.minTempC);
  if (Number.isFinite(min)) {
    if (String(frost || "").startsWith("hard") && min > -5) notes.push("frost-risk");
    else if (String(frost || "").startsWith("light") && min > -2) notes.push("frost-risk");
  }
  return { legal, notes };
}

/** Build the preview: one line per CSV row, with duplicates marked (same matched plant on several lines). */
export function buildPreview(text, context = {}) {
  const { rows, delimiter } = parseCsv(text);
  const { header, map } = detectColumns(rows);
  const body = header ? rows.slice(1) : rows;
  const lines = body.map((r, i) => {
    const name = map.common !== undefined ? r[map.common] || "" : "";
    const latin = map.latin !== undefined ? r[map.latin] || "" : "";
    const { plant, how } = matchPlant(name, latin);
    const { qty, flag } = parseQty(map.qty !== undefined ? r[map.qty] : "");
    const clientText = r.filter(Boolean).join(" · ");
    const check = checksFor(plant, context);
    const restricted = check.notes.some(n => n.startsWith("legal-") && n !== "legal-not-checked");
    return {
      n: i + 1, clientText, name, latin, notes: map.notes !== undefined ? r[map.notes] || "" : "",
      plantId: plant?.id || null, how, qty, qtyFlag: flag, checks: check.notes,
      origin: restricted ? "experimental" : "client", include: how !== "none" || !!(name || latin), customName: plant ? null : (name || latin),
    };
  });
  const seen = new Map();
  for (const l of lines) { const k = l.plantId || `custom:${fold(l.customName)}`; if (seen.has(k)) { l.duplicateOf = seen.get(k); } else seen.set(k, l.n); }
  return { delimiter, header, columns: map, lines };
}

/** The confirmed lines as registry entries (see design/model addSpecies). Duplicates are merged by the registry. */
export function confirmedEntries(preview) {
  return preview.lines.filter(l => l.include).map(l => ({
    plantId: l.plantId, customName: l.plantId ? null : l.customName, origin: l.origin, requestedQty: l.qty,
    clientText: l.clientText, notes: l.notes, source: "wishlist-csv",
  }));
}

export const plantLabel = (id) => (PLANT_MAP[id] ? `${PLANT_MAP[id].common} (${PLANT_MAP[id].latin})` : "");
