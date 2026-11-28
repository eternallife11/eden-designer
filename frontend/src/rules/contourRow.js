// Contour food-forest row: the first guided pilot.
// Deterministic and transparent: every candidate, quantity and task says why, and what is still unknown.
// Planting advice only. Water engineering and earthworks stay conceptual until checked on site.
//
// Language: every sentence comes from the i18n dictionary through an injected `t` (default English).
// Stored answer values are the English strings below and never change with the language; only labels are translated.
// Nothing here reads the language to decide advice: season, frost and legal logic read stored answers only.
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { plantingWindowFor, roleForPlant } from "@/rules/syntropicDesign";
import { legalStatusFor, jurisdictionOf, BLOCKING } from "@/rules/legal";
import { LEGAL_SOURCE_PT } from "@/data/legalRegistry.pt";
import { enT, fmtNumber } from "@/i18n/core";
import { slug, tx } from "@/i18n/slug";
import "@/i18n/strings";

export const CONTOUR_ROW_VERSION = 2;
export const UNKNOWN = "unknown";
export const COUNTRY_PT = "Portugal (mainland)";
export const COUNTRY_OTHER = "another country";

// Questions in small groups; each says why it matters (text lives in the dictionary under cr.g.<id>.* / cr.f.<k> / cr.ph.<k>).
// Every select offers "unknown". Option values are the stored answers.
export const QUESTION_GROUPS = [
  { id: "goals", fields: [
    { k: "priorities", type: "multi", options: ["fruit", "nuts", "herbs and flowers", "biomass and soil", "shade and shelter", "wildlife"] },
    { k: "harvest", type: "text" },
    { k: "hours_per_week", type: "select", options: ["under 1", "1–3", "3–6", "more than 6", UNKNOWN] },
  ] },
  { id: "place", fields: [
    { k: "country", type: "select", options: [COUNTRY_PT, COUNTRY_OTHER, UNKNOWN] },
    { k: "region", type: "text" },
    { k: "climate_type", type: "select", options: ["mediterranean (dry summer, wet winter)", "other", UNKNOWN] },
    { k: "hemisphere", type: "select", options: ["north", "south", UNKNOWN] },
    { k: "frost", type: "select", options: ["none", "light (to about −3 °C)", "hard (below about −5 °C)", UNKNOWN] },
    { k: "heat", type: "select", options: ["mild", "hot", "very hot / exposed", UNKNOWN] },
    { k: "establishment_water", type: "select", options: ["none", "a little (hand-watering)", "regular (hose or drip)", UNKNOWN] },
  ] },
  { id: "line", fields: [
    { k: "length_m", type: "number" },
    { k: "length_source", type: "select", options: ["measured (tape or wheel)", "estimated (paced or guessed)", "map estimate", UNKNOWN] },
    { k: "contour_checked", type: "select", options: ["yes, with an A-frame or water level", "yes, with a laser or survey", "no, it is a guess", UNKNOWN] },
    { k: "bed_width_m", type: "number" },
    { k: "slope", type: "select", options: ["almost flat", "gentle", "moderate", "steep", UNKNOWN] },
    { k: "aspect", type: "select", options: ["north", "east", "south", "west", "flat", UNKNOWN] },
    { k: "soil_depth", type: "select", options: ["shallow (under 30 cm)", "moderate", "deep (over 60 cm)", UNKNOWN] },
    { k: "drainage", type: "select", options: ["drains quickly", "drains slowly", "stays waterlogged", UNKNOWN] },
    { k: "runoff", type: "select", options: ["yes", "no", UNKNOWN] },
  ] },
  { id: "existing", fields: [
    { k: "trees", type: "text" },
    { k: "vegetation", type: "text" },
    { k: "access", type: "text" },
    { k: "equipment", type: "text" },
    { k: "pressure", type: "select", options: ["rabbits", "deer or wild boar", "livestock", "none known", UNKNOWN] },
  ] },
  { id: "arrangement", fields: [
    { k: "arrangement", type: "select", options: ["productive anchors with support plants", "support plants first, anchors later", "shrub-based row", "using existing trees", UNKNOWN] },
  ] },
  { id: "resources", fields: [
    { k: "plants_available", type: "text" },
    { k: "biomass_available", type: "text" },
    { k: "budget", type: "select", options: ["very small", "modest", "comfortable", UNKNOWN] },
    { k: "labour", type: "select", options: ["just me", "2–3 people", "a group", UNKNOWN] },
  ] },
];

/** Group copy in the current language; option values are untouched, only their labels are translated. */
export function localizeGroups(t = enT) {
  return QUESTION_GROUPS.map(g => ({
    id: g.id, title: t(`cr.g.${g.id}.title`), why: t(`cr.g.${g.id}.why`),
    fields: g.fields.map(f => ({
      ...f, label: t(`cr.f.${f.k}`), placeholder: t.has(`cr.ph.${f.k}`) ? t(`cr.ph.${f.k}`) : "",
      options: f.options?.map(value => ({ value, label: optionLabel(t, value) })),
    })),
  }));
}
export const optionLabel = (t, value) => (value === UNKNOWN ? t("cr.unknownOption") : tx(t, "cr.o", value));
export const fieldLabel = (t, k) => t(`cr.f.${k}`);

const isKnown = (v) => v !== undefined && v !== null && v !== "" && v !== UNKNOWN;
const num = (v) => { const x = Number(v); return v === "" || v === null || v === undefined || !Number.isFinite(x) ? null : x; };
const fmt = (t, v) => fmtNumber(v, t.lang);

export function emptyContourRow() {
  return { version: CONTOUR_ROW_VERSION, answers: {}, members: [], history: [], dismissed: [], mapLineId: null };
}

/** Honest line length: quantities are only offered when a length exists and its source is known. */
export function rowLength(row = {}, t = enT) {
  const line = row.answers?.line || {};
  const value = num(line.length_m);
  const source = line.length_source || null;
  if (!value || value <= 0) return { value: null, source, usable: false, label: t("cr.len.none") };
  if (!isKnown(source)) return { value, source: UNKNOWN, usable: false, label: t("cr.len.unsourced", { n: fmt(t, value) }) };
  const kind = source.startsWith("measured") ? "measured" : source.startsWith("map") ? "map estimate (approximate)" : "estimated";
  const kindLabel = t(`cr.src.${slug(kind)}`);
  return { value, source: kind, kindLabel, usable: true, label: t("cr.len.ok", { n: fmt(t, value), kind: kindLabel }) };
}

export function isMediterraneanNorth(row = {}) {
  const p = row.answers?.place || {};
  return String(p.climate_type || "").startsWith("mediterranean") && p.hemisphere === "north";
}

/** The arrangement the user chose, or null while it is unknown. Quantities are only calculated for a chosen arrangement. */
export function arrangementOf(row = {}) {
  const a = row.answers?.arrangement?.arrangement;
  return { "productive anchors with support plants": "anchors", "support plants first, anchors later": "support_first", "shrub-based row": "shrubs", "using existing trees": "existing" }[a] || null;
}
/** How each layer is counted under each arrangement: core (counted now), later (counted, planted in a later phase), none (not counted). */
const LAYER_ROLE = {
  anchors: { anchor: "core", support: "core", shrub: "core", herb: "core", ground: "core", climber: "core" },
  support_first: { anchor: "later", support: "core", shrub: "core", herb: "core", ground: "core", climber: "later" },
  shrubs: { anchor: "none", support: "core", shrub: "core", herb: "core", ground: "core", climber: "none" },
  existing: { anchor: "none", support: "core", shrub: "core", herb: "core", ground: "core", climber: "none" },
};
export const layerRole = (arrangement, layerId) => LAYER_ROLE[arrangement]?.[layerId] || null;

// The six layers of a food-forest row. A plant can fit more than one; the user decides. Text: cr.layer.<id>.title / .why
export const LAYERS = [
  { id: "anchor", test: p => p.symbol === "tree" && (p.functions || []).includes("FOOD") && ["Climax", "Secondary"].includes(p.lifecycle) },
  { id: "support", test: p => ["tree", "shrub", "herb"].includes(p.symbol) && (p.functions || []).some(f => ["BIOMASS", "N_FIX", "NURSE"].includes(f)) && p.lifecycle !== "Climax" },
  { id: "shrub", test: p => p.symbol === "shrub" },
  { id: "herb", test: p => p.symbol === "herb" && (p.functions || []).some(f => ["POLLINATOR", "AROMATIC", "MEDICINAL", "FOOD"].includes(f)) },
  { id: "ground", test: p => p.symbol === "ground" || (p.functions || []).includes("GROUND_COVER") },
  { id: "climber", test: p => p.symbol === "climber" },
];
export const layerTitle = (t, id) => t(`cr.layer.${id}.title`);
export const layerWhy = (t, id) => t(`cr.layer.${id}.why`);

function waterNeed(p) {
  const w = String(p.water || "").toLowerCase();
  if (/high/.test(w)) return "high";
  if (/med/.test(w)) return "medium";
  return "low";
}

/** Caution text from the catalogue, translated. A caution with no translation falls back to English rather than disappearing. */
export const cautionText = (t, c) => tx(t, "caut", c);
export const plantRole = (t, p) => tx(t, "cr.role", roleForPlant(p));

/** Why a legally restricted plant is not offered. `legal` is the result of legalStatusFor. */
export function legalReason(t, legal) {
  if (legal.status === "restricted") return t("cr.legal.restricted", { name: legal.matched.name });
  if (legal.status === "genus_partial") return t("cr.legal.genus", { n: legal.species.length });
  if (legal.status === "synonym_unconfirmed") return t("cr.legal.synonym", { listed: legal.synonym.listedAs.charAt(0).toUpperCase() + legal.synonym.listedAs.slice(1) });
  return "";
}

/** One short sentence about what legal check was (not) done for this row. Shown once per screen/report, not per plant. */
export function legalNotice(row = {}, t = enT) {
  const j = jurisdictionOf(row);
  if (j === "PT-mainland") return t("cr.legal.noticePt", { date: LEGAL_SOURCE_PT.verifiedOn });
  if (j === "other") return t("cr.legal.noticeOther");
  return t("cr.legal.noticeUnknown");
}

/** Candidates for one layer, each with why it fits and what to check. Excluded plants come back with the reason. */
export function candidatesFor(layerId, row = {}, month = new Date().getMonth() + 1, t = enT) {
  const layer = LAYERS.find(l => l.id === layerId);
  if (!layer) return { fits: [], excluded: [] };
  const place = row.answers?.place || {};
  const line = row.answers?.line || {};
  const jurisdiction = jurisdictionOf(row);
  const fits = [], excluded = [];
  for (const p of PLANTS.filter(layer.test)) {
    const legal = legalStatusFor(p, jurisdiction);
    if (BLOCKING.has(legal.status)) { excluded.push({ plant: p, reason: legalReason(t, legal), legal }); continue; }
    const why = [], check = [];
    const min = num(p.minTempC);
    if (place.frost?.startsWith("hard") && min !== null && min > -5) { excluded.push({ plant: p, reason: t("cr.ex.hardFrost", { min: fmt(t, min) }) }); continue; }
    if (place.frost?.startsWith("light") && min !== null && min > -2) { excluded.push({ plant: p, reason: t("cr.ex.lightFrost", { min: fmt(t, min) }) }); continue; }
    const need = waterNeed(p);
    if (place.establishment_water === "none" && need === "high") { excluded.push({ plant: p, reason: t("cr.ex.noWater") }); continue; }

    if ((p.functions || []).includes("FOOD")) why.push(t("cr.why.food"));
    if ((p.functions || []).some(f => ["BIOMASS", "N_FIX", "NURSE"].includes(f))) why.push(t("cr.why.biomass"));
    if ((p.functions || []).includes("POLLINATOR")) why.push(t("cr.why.pollinators"));
    if (need === "low") why.push(t("cr.why.drought"));
    if (min !== null && isKnown(place.frost)) why.push(t("cr.why.hardiness", { min: fmt(t, min) }));

    if (legal.status === "not_checked") check.push(t("cr.legal.checkNotChecked"));
    if (legal.caution) check.push(t(`cr.legal.caution.${legal.caution.id}`));
    if (!isKnown(place.frost)) check.push(t("cr.chk.frostUnknown"));
    if (need !== "low") check.push(place.establishment_water === "none" ? t("cr.chk.waterNoneNeed") : t("cr.chk.waterNeed"));
    if (!isKnown(place.establishment_water)) check.push(t("cr.chk.waterUnknown"));
    if (p.symbol === "tree" && line.soil_depth?.startsWith("shallow")) check.push(t("cr.chk.shallow"));
    if (line.drainage === "stays waterlogged" && p.symbol === "tree") check.push(t("cr.chk.waterlogged"));
    if ((p.cautions || []).length) check.push(...p.cautions.slice(0, 2).map(c => cautionText(t, c)));
    if (p.symbol === "tree") check.push(t("cr.chk.cultivar"));
    check.push(p.evidence === "Established" ? t("cr.chk.evidenceEden") : t("cr.chk.evidence", { e: tx(t, "cr.ev", p.evidence).toLowerCase() }));
    const plantNow = isMediterraneanNorth(row) ? plantingWindowFor(p, {}, month) : null;
    fits.push({ plant: p, role: plantRole(t, p), why, check, legal, plantNow: plantNow && { ...plantNow, label: tx(t, "cr.win", plantNow.label) }, spacing: spacingForPlant(p) });
  }
  const score = c => c.why.length * 2 - c.check.length * 0.2 + (row.answers?.goals?.harvest && new RegExp(c.plant.common.split(/[ (/]/)[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(row.answers.goals.harvest) ? 5 : 0);
  fits.sort((a, b) => score(b) - score(a) || a.plant.common.localeCompare(b.plant.common));
  return { fits, excluded };
}

/**
 * Quantities only from a usable line length, a chosen arrangement and the chosen spacing; a range reflects the spacing range.
 * With the arrangement unknown no number is produced: the number depends on what the user intends to build.
 */
export function quantityFor(member, row = {}, t = enT) {
  const len = rowLength(row, t);
  const plant = PLANT_MAP[member.plantId];
  const sp = spacingForPlant(plant);
  const spacing = num(member.spacingM) || sp.alongM;
  const [lo, hi] = sp.range;
  const base = { spacing, range: [lo, hi] };
  if (!len.usable) return { mode: "none", reason: "length", text: t("cr.qty.needLength"), ...base };
  const arrangement = arrangementOf(row);
  if (!arrangement) return { mode: "none", reason: "arrangement", text: t("cr.qty.needArrangement"), ...base };
  const role = layerRole(arrangement, member.layer);
  if (role === "none") return { mode: "none", reason: "role", text: t(arrangement === "existing" ? "cr.qty.existingTrees" : "cr.qty.notInArrangement"), ...base };
  const later = role === "later" ? ` ${t("cr.qty.later")}` : "";
  if (sp.mode === "area") {
    const width = num(row.answers?.line?.bed_width_m);
    return width
      ? { mode: "area", areaM2: Math.round(len.value * width * 10) / 10, later: !!later, text: t("cr.qty.area", { a: fmt(t, Math.round(len.value * width * 10) / 10) }) + later, ...base }
      : { mode: "area", areaM2: null, text: t("cr.qty.areaNeedWidth"), ...base };
  }
  const count = Math.max(1, Math.ceil(len.value / spacing));
  const min = Math.max(1, Math.ceil(len.value / hi)), max = Math.max(1, Math.ceil(len.value / lo));
  return { mode: "count", count, min, max, later: !!later, ...base,
    text: t("cr.qty.count", { count, spacing: fmt(t, spacing), min, max, lo: fmt(t, lo), hi: fmt(t, hi), source: len.kindLabel }) + later };
}

/** Per-layer totals. Plants of one layer are alternatives or companions along the same line; layers share the line, so totals are not additive. */
export function layerTotals(row = {}, t = enT) {
  const arrangement = arrangementOf(row);
  return LAYERS.map(layer => {
    const members = (row.members || []).filter(m => m.layer === layer.id);
    const all = members.map(m => quantityFor(m, row, t));
    const qs = all.filter(q => q.mode === "count");
    const first = all.find(q => q.mode !== "count");
    return { why: first ? (first.mode === "area" ? "area" : first.reason) : null, layer: layer.id, role: arrangement ? layerRole(arrangement, layer.id) : null, plants: members.length,
      count: qs.length ? qs.reduce((s, q) => s + q.count, 0) : null, min: qs.length ? qs.reduce((s, q) => s + q.min, 0) : null, max: qs.length ? qs.reduce((s, q) => s + q.max, 0) : null };
  });
}

/** What the chosen arrangement means, in plain words, shown before any quantity. */
export function arrangementExplanation(row = {}, t = enT) {
  const a = arrangementOf(row);
  return a ? t(`cr.arr.${a}`) : t("cr.arr.none");
}

/** Deterministic suggestions. Design changes are proposals; nothing applies until the user accepts. */
export function suggestionsFor(row = {}, t = enT) {
  const members = row.members || [];
  const layersPresent = new Set(members.map(m => m.layer));
  const dismissed = new Set(row.dismissed || []);
  const arrangement = arrangementOf(row);
  const out = [];
  const firstFit = (layer) => candidatesFor(layer, row, undefined, t).fits[0];
  const add = (id, layer, titleKey, whyKey) => {
    const c = firstFit(layer);
    if (c) out.push({ id, title: t(titleKey, { plant: c.plant.common }), why: t(whyKey), evidence: t("cr.s.evidencePattern"), change: { type: "add", member: { plantId: c.plant.id, common: c.plant.common, layer, spacingM: c.spacing.alongM, source: "suggestion" } } });
  };
  if (!arrangement) out.push({ id: "choose-arrangement", title: t("cr.s.arrangement.title"), why: t("cr.s.arrangement.why"), evidence: t("cr.s.evidencePractical"), change: null });
  if (layersPresent.has("anchor") && !layersPresent.has("support") && arrangement !== "shrubs") add("add-support", "support", "cr.s.support.title", "cr.s.support.why");
  if (members.length && !layersPresent.has("ground")) add("add-ground", "ground", "cr.s.ground.title", "cr.s.ground.why");
  if (members.length && !layersPresent.has("herb")) add("add-herb", "herb", "cr.s.herb.title", "cr.s.herb.why");
  if (row.answers?.place?.establishment_water === "none") {
    const thirsty = members.filter(m => waterNeed(PLANT_MAP[m.plantId] || {}) !== "low");
    if (thirsty.length) out.push({ id: "water-check", title: t("cr.s.water.title", { n: thirsty.length }), why: t("cr.s.water.why"), evidence: t("cr.s.evidenceEstablished"), change: null });
  }
  if (!rowLength(row, t).usable) out.push({ id: "measure-line", title: t("cr.s.measure.title"), why: t("cr.s.measure.why"), evidence: t("cr.s.evidencePractical"), change: null });
  const cc = row.answers?.line?.contour_checked;
  if (!cc || cc.startsWith("no") || cc === UNKNOWN) out.push({ id: "check-contour", title: t("cr.s.contour.title"), why: t("cr.s.contour.why"), evidence: t("cr.s.evidenceField"), change: null });
  return out.filter(s => !dismissed.has(s.id));
}

/** Accepting keeps the previous plan so it can be undone; nothing else in the project changes. */
export function acceptSuggestion(row, suggestion) {
  if (!suggestion?.change) return { ...row, dismissed: [...new Set([...(row.dismissed || []), suggestion.id])] };
  const history = [...(row.history || []), { members: row.members || [], acceptedId: suggestion.id, at: new Date().toISOString() }].slice(-10);
  const exists = (row.members || []).some(m => m.plantId === suggestion.change.member.plantId);
  const members = exists ? row.members : [...(row.members || []), suggestion.change.member];
  return { ...row, members, history, dismissed: [...new Set([...(row.dismissed || []), suggestion.id])] };
}
export function undoLast(row) {
  const history = [...(row.history || [])];
  const last = history.pop();
  if (!last) return row;
  return { ...row, members: last.members, history, dismissed: (row.dismissed || []).filter(id => id !== last.acceptedId) };
}

/** Phased establishment and care. Conditional on water, frost and calendar; never invents measurements. */
export function establishmentPlan(row = {}, month = new Date().getMonth() + 1, t = enT) {
  const a = row.answers || {}, place = a.place || {}, line = a.line || {}, existing = a.existing || {};
  const len = rowLength(row, t);
  const width = num(line.bed_width_m);
  const med = isMediterraneanNorth(row);
  const arrangement = arrangementOf(row);
  const phases = [];
  const before = [
    t("cr.plan.walk"),
    line.contour_checked?.startsWith("yes") ? t("cr.plan.markChecked") : t("cr.plan.findContour"),
    t("cr.plan.keepExisting"),
    t("cr.plan.coverSoil"),
  ];
  if (line.runoff === "yes") before.push(t("cr.plan.runoff"));
  phases.push({ id: "before", title: t("cr.plan.before"), tasks: before });

  const windowText = med
    ? (month >= 10 || month <= 2 ? t("cr.plan.windowNow") : t("cr.plan.windowLater"))
    : t("cr.plan.windowOther");
  const order = arrangement === "support_first" ? t("cr.plan.orderSupportFirst") : arrangement === "shrubs" ? t("cr.plan.orderShrubs") : arrangement === "existing" ? t("cr.plan.orderExisting") : t("cr.plan.orderAnchors");
  phases.push({ id: "planting", title: t("cr.plan.planting"), tasks: [
    windowText, order, t("cr.plan.waterIn"),
    existing.pressure && !["none known", UNKNOWN].includes(existing.pressure) ? t("cr.plan.protect", { animal: optionLabel(t, existing.pressure) }) : t("cr.plan.protectCheck"),
  ] });

  const water = place.establishment_water;
  const summer = water === "none"
    ? [t("cr.plan.s.none1"), t("cr.plan.s.none2"), t("cr.plan.s.none3")]
    : water?.startsWith("a little")
      ? [t("cr.plan.s.little1"), t("cr.plan.s.little2"), t("cr.plan.s.mulch")]
      : water?.startsWith("regular")
        ? [t("cr.plan.s.regular1"), t("cr.plan.s.regular2"), t("cr.plan.s.mulch")]
        : [t("cr.plan.s.unknown")];
  phases.push({ id: "summer", title: t("cr.plan.summer"), tasks: [...summer, t("cr.plan.fire")] });
  phases.push({ id: "care", title: t("cr.plan.care"), tasks: [t("cr.plan.care1"), t("cr.plan.care2"), t("cr.plan.care3")] });

  const materials = [];
  if (len.usable && width) {
    const m3 = Math.round(len.value * width * 0.1 * 10) / 10;
    materials.push(t("cr.mat.mulch", { m3: fmt(t, m3), len: fmt(t, len.value), w: fmt(t, width), source: len.kindLabel }));
  } else materials.push(t("cr.mat.mulchNeed"));
  materials.push(t("cr.mat.stakes"));
  if (existing.pressure && !["none known", UNKNOWN].includes(existing.pressure)) materials.push(t("cr.mat.guards"));
  return { phases, materials, calendarApplies: med };
}

/** The most useful things to look at on the next visit, starting with what is unknown. */
export function nextVisitChecklist(row = {}, t = enT) {
  const a = row.answers || {}, line = a.line || {}, place = a.place || {};
  const items = [];
  if (!rowLength(row, t).usable) items.push(t("cr.visit.measure"));
  if (!line.contour_checked || !line.contour_checked.startsWith("yes")) items.push(t("cr.visit.contour"));
  if (!isKnown(line.drainage)) items.push(t("cr.visit.drain"));
  if (!isKnown(line.soil_depth)) items.push(t("cr.visit.depth"));
  if (!isKnown(place.frost)) items.push(t("cr.visit.frost"));
  if (!isKnown(place.establishment_water)) items.push(t("cr.visit.water"));
  items.push(t("cr.visit.photo"));
  items.push(t("cr.visit.green"));
  return items;
}

/** Facts, estimates and open questions, kept separate for print and export. */
export function provenanceSummary(row = {}, t = enT) {
  const facts = [], estimates = [], unknowns = [];
  const len = rowLength(row, t);
  if (len.value) (len.source === "measured" ? facts : estimates).push(t("cr.prov.line", { label: len.label }));
  else unknowns.push(t("cr.f.length_m"));
  for (const group of QUESTION_GROUPS) {
    for (const f of group.fields) {
      if (["length_m", "length_source"].includes(f.k)) continue;
      const v = row.answers?.[group.id]?.[f.k];
      const shown = Array.isArray(v) ? v.map(x => optionLabel(t, x)).join(", ") : (f.type === "select" ? optionLabel(t, v) : v);
      const label = fieldLabel(t, f.k);
      if (!isKnown(Array.isArray(v) ? shown : v)) unknowns.push(label);
      else (row.sampleFilled ? estimates : facts).push(`${label}: ${f.type === "number" ? fmt(t, shown) : shown}${row.sampleFilled ? ` ${t("cr.prov.sample")}` : ""}`);
    }
  }
  return { facts, estimates, unknowns };
}

// Anonymised, illustrative answers for trying the pilot without private data. Not any real property's measurements.
// The sample states Portugal explicitly; a fresh project never preselects a country.
export const SAMPLE_ANSWERS = {
  goals: { priorities: ["fruit", "biomass and soil", "wildlife"], harvest: "figs, pomegranates, plums", hours_per_week: "1–3" },
  place: { country: COUNTRY_PT, region: "Central Portugal (sample)", climate_type: "mediterranean (dry summer, wet winter)", hemisphere: "north", frost: "light (to about −3 °C)", heat: "hot", establishment_water: "a little (hand-watering)" },
  line: { length_m: 36, length_source: "estimated (paced or guessed)", contour_checked: "no, it is a guess", bed_width_m: 1.5, slope: "gentle", aspect: "south", soil_depth: "moderate", drainage: "drains quickly", runoff: "yes" },
  existing: { trees: "two old olives near one end (sample)", vegetation: "dry grasses and some brambles", access: "track along the top of the slope", equipment: "hand tools, brush cutter", pressure: "rabbits" },
  arrangement: { arrangement: "productive anchors with support plants" },
  resources: { plants_available: "", biomass_available: "olive prunings and some woodchip", budget: "modest", labour: "2–3 people" },
};
