// Eden Designer Companion, browser edition (no AI). It answers from written rules, as the server's local Mentor does
// (backend/server.py local_mentor_answer + backend/mentor_i18n.py, whose sentences are in i18n/areas/companionRules.js),
// and adds the field guides (data/fieldGuides.js): winter, heavy rain, and water on tracks and roads.
// It reads only structured project facts; free-text notes, photos and map shapes are never used.
import { makeT } from "@/i18n/core";
import { guideForText, GUIDE_MAP } from "@/data/fieldGuides";
import "@/i18n/strings";

const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const known = (v) => !(v === null || v === undefined || v === "" || v === "unknown" || (Array.isArray(v) && v.length === 0));

export const INTENT_KEYWORDS = {
  observe: ["observe", "look at", "before planting", "observar", "antes de plantar"],
  diversity: ["diversity", "biomass", "diversidade", "biomassa"],
  water: ["irrigation", "summer water", "little water", "no water", "dry", "irrigacao", "rega", "agua de verao", "pouca agua", "sem agua", "seca"],
  winter: ["winter", "establish", "plant now", "this season", "inverno", "instalar", "implantar", "plantar agora", "esta epoca"],
  assumptions: ["assumption", "pressuposto", "suposic", "premissa"],
  next: ["smallest", "next step", "start", "proximo passo", "menor passo", "passo mais pequeno", "comecar", "iniciar"],
};
const INTENT_ORDER = ["observe", "diversity", "water", "winter", "assumptions", "next"];
const GENERIC = [
  ["photo", ["photo", "map", "aerial", "drone", "google earth", "google maps", "foto", "mapa", "aerea", "imagem"]],
  ["water", ["contour", "swale", "water", "pond", "half moon", "earthwork", "curva de nivel", "rego", "agua", "lago", "charca", "terraplanagem", "valeta"]],
  ["poultry", ["chicken", "duck", "tractor", "poultry", "galinha", "pato", "trator", "aves"]],
  ["rows", ["food forest", "syntropic", "row", "strata", "succession", "floresta comestivel", "sintropic", "linha", "estrato", "sucessao"]],
  ["plants", ["plant", "spacing", "species", "guild", "planta", "espacamento", "especie"]],
  ["garden", ["raised bed", "garden", "vegetable", "kitchen", "canteiro", "horta", "jardim", "legume"]],
];
/** Starter buttons that open a field guide, whatever the words. */
export const GUIDE_INTENTS = { rain: "rain", roads: "roads", winterGuide: "winter" };

export function detectIntent(message, intent) {
  if (INTENT_ORDER.includes(intent)) return intent;
  const f = fold(message);
  return INTENT_ORDER.find(n => INTENT_KEYWORDS[n].some(k => f.includes(fold(k)))) || null;
}
export function genericTopic(message) {
  const f = fold(message);
  const hit = GENERIC.find(([, words]) => words.some(w => f.includes(fold(w))));
  return hit ? hit[0] : null;
}

/** The facts the rules may use: structured answers only (the same selection as the server's compact_project_context). */
export function compactContext(project = {}) {
  const state = project.state || {};
  const quick = state.quick || {}, intake = state.intake || {};
  const row = state.contourRow || null;
  const a = row?.answers || {};
  const rp = a.place || {}, rl = a.line || {}, rg = a.goals || {}, rx = a.existing || {};
  let contourRow = null;
  if (row) {
    const layers = {};
    for (const m of (row.members || []).slice(0, 60)) (layers[m.layer || "other"] = layers[m.layer || "other"] || []).push(String(m.common || m.plantId));
    contourRow = {
      sample_answers: !!row.sampleFilled, priorities: rg.priorities || [], country: rp.country, arrangement: a.arrangement?.arrangement,
      climate_type: rp.climate_type, hemisphere: rp.hemisphere, frost: rp.frost, establishment_water: rp.establishment_water,
      length_m: rl.length_m || null, length_source: rl.length_source, contour_checked: rl.contour_checked, soil_depth: rl.soil_depth,
      drainage: rl.drainage, chosen_by_layer: layers,
    };
  }
  return {
    location: quick.location || intake.locate?.region || rp.region || null,
    goals: quick.goals || [],
    water: intake.water || {},
    area: { value: intake.locate?.area_m2 || intake.locate?.area_ha || null, source: intake.locate?.area_source || "unknown" },
    contour_row: contourRow,
  };
}

export function missingIds(ctx) {
  const out = [];
  const row = ctx.contour_row || {};
  if (!ctx.location) out.push("where_land");
  if (!ctx.goals?.length && !row.priorities?.length) out.push("goal");
  if (!ctx.water?.summer_water && !row.establishment_water) out.push("summer_water");
  if (!ctx.contour_row && (!ctx.area?.value || ["", "unknown", null].includes(ctx.area?.source))) out.push("area_size");
  if (ctx.contour_row) {
    if (!row.length_m) out.push("line_length");
    if (!String(row.contour_checked || "").startsWith("yes")) out.push("contour_checked");
    if (!known(row.country)) out.push("country");
    if (!known(row.arrangement)) out.push("arrangement");
  }
  return out;
}

function rowAnswer(text, row, T, intent) {
  const sample = row.sample_answers ? T("co.sample") : "";
  const layers = row.chosen_by_layer || {};
  const unknowns = ["length_m", "contour_checked", "establishment_water", "frost", "soil_depth", "drainage", "arrangement"].filter(k => !known(row[k])).map(k => T(`co.unk.${k}`));
  const skip = new Set([T("co.unk.length_m"), T("co.unk.contour_checked")]);
  const topic = detectIntent(text, intent);
  const checked = String(row.contour_checked || "").startsWith("yes");
  if (topic === "observe") {
    const steps = [T("co.obs.water"), checked ? T("co.obs.contour_re") : T("co.obs.contour"), T("co.obs.soil"), T("co.obs.green")];
    return T("co.obs.intro") + steps.join("; ") + "." + (unknowns.length ? T("co.still_unknown", { list: unknowns.join(", ") }) : "") + sample;
  }
  if (topic === "diversity") {
    const missing = ["support", "ground", "herb", "shrub"].filter(l => !layers[l]).map(l => T(`co.need.${l}`));
    const have = Object.entries(layers).map(([k, v]) => `${T.has(`co.layer.${k}`) ? T(`co.layer.${k}`) : k}: ${v.slice(0, 4).join(", ")}`).join(", ") || T("co.div.nothing");
    return T("co.div.chosen", { have }) + (missing.length ? T("co.div.missing", { list: missing.join(", ") }) : T("co.div.all")) + T("co.div.body") + sample;
  }
  if (topic === "water") {
    const w = String(row.establishment_water);
    const base = w === "none" ? T("co.water.none") : w === "a little (hand-watering)" ? T("co.water.little") : T("co.water.other");
    return base + T("co.water.tail") + sample;
  }
  if (topic === "winter") {
    return (String(row.climate_type || "").startsWith("mediterranean") && row.hemisphere === "north" ? T("co.winter.med") : T("co.winter.ask")) + sample;
  }
  if (topic === "assumptions") {
    const items = [];
    if (row.length_source && !String(row.length_source).startsWith("measured")) items.push(T("co.asm.length", { source: row.length_source }));
    if (!checked) items.push(T("co.asm.contour"));
    unknowns.filter(u => !skip.has(u) && u !== T("co.unk.arrangement")).forEach(u => items.push(T("co.asm.unknown", { what: u })));
    if (!known(row.arrangement)) items.push(T("co.asm.arrangement"));
    if (row.country !== "Portugal (mainland)") items.push(T("co.asm.legal"));
    items.push(T("co.asm.spacing"));
    return T("co.asm.intro") + items.join("; ") + "." + sample;
  }
  if (topic === "next") return (unknowns.length ? T("co.next.find", { first: unknowns[0] }) : T("co.next.stake")) + T("co.next.tail") + sample;
  return null;
}

/** Answer one question. Returns the same shape as the server's /mentor/chat, plus `guide` when a field guide fits. */
export function companionReply({ project = {}, message = "", intent, lang = "en" } = {}) {
  const T = makeT(lang);
  const ctx = compactContext(project);
  const ids = missingIds(ctx);
  const common = { mode: "local-rules", mode_label: T("mentor.mode.local"), model: null, truth_note: T("co.truth"), truth_note_id: "truth",
    missing_ids: ids, missing: ids.map(i => T(`co.missing.${i}`)), context_used: Object.keys(ctx).filter(k => known(ctx[k]) && !(typeof ctx[k] === "object" && !Array.isArray(ctx[k]) && !Object.values(ctx[k]).some(known))) };
  // A field guide answers the common practical questions (winter care, heavy rain, water on tracks).
  const guide = GUIDE_INTENTS[intent] || (INTENT_ORDER.includes(intent) || intent ? null : guideForText(message));
  if (guide && GUIDE_MAP[guide]) {
    let answer = T(`fg.${guide}.summary`);
    // Winter questions inside a row still get the row-specific planting window first.
    if (guide === "winter" && ctx.contour_row) answer = rowAnswer(message, ctx.contour_row, T, "winter") + "\n\n" + answer;
    return { ...common, answer, guide };
  }
  if (ctx.contour_row) {
    const a = rowAnswer(message, ctx.contour_row, T, intent);
    if (a) return { ...common, answer: a, ...(detectIntent(message, intent) === "winter" ? { guide: "winter" } : {}) };
  }
  const loc = ctx.location || T("co.gen.yoursite");
  const goals = (ctx.goals || []).join(", ") || T("co.gen.yourgoals");
  const topic = genericTopic(message);
  return { ...common, answer: T("co.gen.prefix", { loc, goals }) + T(topic ? `co.gen.${topic}` : "co.gen.default"), ...(topic === "water" ? { guide: "rain" } : {}) };
}
