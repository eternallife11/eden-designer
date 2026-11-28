// Contour food-forest row: the first guided pilot.
// Deterministic and transparent: every candidate, quantity and task says why, and what is still unknown.
// Planting advice only. Water engineering and earthworks stay conceptual until checked on site.
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { spacingForPlant } from "@/data/plantSpacing";
import { plantingWindowFor, roleForPlant } from "@/rules/syntropicDesign";

export const CONTOUR_ROW_VERSION = 1;
export const UNKNOWN = "unknown";

// Listed in Portugal's national invasive-species list (DL 92/2019, Annex II, ICNF list checked 20 Nov 2026).
// Holding, cultivating and selling listed species is prohibited in mainland Portugal.
export const BLOCKED_IN_PORTUGAL = {
  a99: "Tropaeolum majus is on Portugal's invasive-species list (DL 92/2019).",
  p18: "Opuntia maxima, usually treated as the same species as O. ficus-indica, is on Portugal's invasive-species list (DL 92/2019); confirm with ICNF before any planting.",
  a91: "Several Amaranthus species, including grain amaranths, are on Portugal's invasive-species list (DL 92/2019).",
};

// Small groups of questions; each says why it matters. Every select offers "unknown".
export const QUESTION_GROUPS = [
  {
    id: "goals", title: "What you want from this row",
    why: "Goals decide which plants anchor the row and how much care is realistic. A row you cannot maintain becomes a weed and fire problem.",
    fields: [
      { k: "priorities", label: "Main hopes (pick any)", type: "multi", options: ["fruit", "nuts", "herbs and flowers", "biomass and soil", "shade and shelter", "wildlife"] },
      { k: "harvest", label: "Fruits or crops you would love to harvest", type: "text", placeholder: "e.g. figs, pomegranates, plums" },
      { k: "hours_per_week", label: "Hours per week you can give it in the first year", type: "select", options: ["under 1", "1–3", "3–6", "more than 6", UNKNOWN] },
    ],
  },
  {
    id: "place", title: "Climate and water",
    why: "Frost, heat and summer water decide which plants can survive establishment. In Mediterranean summers, young trees most often fail from drought.",
    fields: [
      { k: "region", label: "Region (no address needed)", type: "text", placeholder: "e.g. Central Portugal, inland" },
      { k: "climate_type", label: "Climate pattern", type: "select", options: ["mediterranean (dry summer, wet winter)", "other", UNKNOWN] },
      { k: "hemisphere", label: "Hemisphere", type: "select", options: ["north", "south", UNKNOWN] },
      { k: "frost", label: "Winter frost", type: "select", options: ["none", "light (to about −3 °C)", "hard (below about −5 °C)", UNKNOWN] },
      { k: "heat", label: "Summer heat", type: "select", options: ["mild", "hot", "very hot / exposed", UNKNOWN] },
      { k: "establishment_water", label: "Water for young plants in the first two summers", type: "select", options: ["none", "a little (hand-watering)", "regular (hose or drip)", UNKNOWN] },
    ],
  },
  {
    id: "line", title: "The planting line",
    why: "Quantities come only from a real line length. Whether the contour was checked on the ground decides how much the line can do for water. A photo or map cannot show a contour.",
    fields: [
      { k: "length_m", label: "Planting-line length (metres)", type: "number" },
      { k: "length_source", label: "How do you know the length?", type: "select", options: ["measured (tape or wheel)", "estimated (paced or guessed)", "map estimate", UNKNOWN] },
      { k: "contour_checked", label: "Was the contour checked on the ground?", type: "select", options: ["yes, with an A-frame or water level", "yes, with a laser or survey", "no, it is a guess", UNKNOWN] },
      { k: "bed_width_m", label: "Planting-bed width (metres, optional)", type: "number" },
      { k: "slope", label: "Slope across the line", type: "select", options: ["almost flat", "gentle", "moderate", "steep", UNKNOWN] },
      { k: "aspect", label: "Which way does the slope face?", type: "select", options: ["north", "east", "south", "west", "flat", UNKNOWN] },
      { k: "soil_depth", label: "Soil depth before rock or hardpan", type: "select", options: ["shallow (under 30 cm)", "moderate", "deep (over 60 cm)", UNKNOWN] },
      { k: "drainage", label: "After heavy rain the soil…", type: "select", options: ["drains quickly", "drains slowly", "stays waterlogged", UNKNOWN] },
      { k: "runoff", label: "Have you seen water running across this line?", type: "select", options: ["yes", "no", UNKNOWN] },
    ],
  },
  {
    id: "existing", title: "What is already there",
    why: "Existing trees and plants are living capital: they shade, shelter and root the soil. Design around them before adding anything.",
    fields: [
      { k: "trees", label: "Existing trees near the line", type: "text", placeholder: "e.g. two old olives at the east end" },
      { k: "vegetation", label: "Ground vegetation now", type: "text", placeholder: "e.g. dry grasses, brambles, bare patches" },
      { k: "access", label: "Access and paths", type: "text", placeholder: "e.g. track along the top, 3 m wide" },
      { k: "equipment", label: "Tools or machinery available", type: "text", placeholder: "e.g. hand tools, brush cutter" },
      { k: "pressure", label: "Animals that may browse young plants", type: "select", options: ["rabbits", "deer or wild boar", "livestock", "none known", UNKNOWN] },
    ],
  },
  {
    id: "resources", title: "Plants, mulch, budget and help",
    why: "Local plants and on-site biomass make a row cheaper and more resilient. Budget and help decide how much to plant in the first season.",
    fields: [
      { k: "plants_available", label: "Plants or cuttings you already have", type: "text" },
      { k: "biomass_available", label: "Mulch or biomass you can get", type: "text", placeholder: "e.g. woodchip from the council, olive prunings" },
      { k: "budget", label: "Budget for this row", type: "select", options: ["very small", "modest", "comfortable", UNKNOWN] },
      { k: "labour", label: "Help for planting day", type: "select", options: ["just me", "2–3 people", "a group", UNKNOWN] },
    ],
  },
];

const isKnown = (v) => v !== undefined && v !== null && v !== "" && v !== UNKNOWN;
const num = (v) => { const x = Number(v); return v === "" || v === null || v === undefined || !Number.isFinite(x) ? null : x; };

export function emptyContourRow() {
  return { version: CONTOUR_ROW_VERSION, answers: {}, members: [], history: [], dismissed: [], mapLineId: null };
}

/** Honest line length: quantities are only offered when a length exists and its source is known. */
export function rowLength(row = {}) {
  const line = row.answers?.line || {};
  const value = num(line.length_m);
  const source = line.length_source || null;
  if (!value || value <= 0) return { value: null, source, usable: false, label: "Line length not recorded yet" };
  if (!isKnown(source)) return { value, source: UNKNOWN, usable: false, label: `${value} m · source unknown (record how you know it before ordering plants)` };
  const kind = source.startsWith("measured") ? "measured" : source.startsWith("map") ? "map estimate (approximate)" : "estimated";
  return { value, source: kind, usable: true, label: `${value} m · ${kind}` };
}

export function isMediterraneanNorth(row = {}) {
  const p = row.answers?.place || {};
  return String(p.climate_type || "").startsWith("mediterranean") && p.hemisphere === "north";
}

// The six layers of a food-forest row. A plant can fit more than one; the user decides.
export const LAYERS = [
  { id: "anchor", title: "Productive anchors", why: "Long-lived fruit or nut trees: the reason the row exists.",
    test: p => p.symbol === "tree" && (p.functions || []).includes("FOOD") && ["Climax", "Secondary"].includes(p.lifecycle) },
  { id: "support", title: "Support and biomass", why: "Fast plants that shelter young trees and are cut back to feed the soil (chop-and-drop).",
    test: p => ["tree", "shrub", "herb"].includes(p.symbol) && (p.functions || []).some(f => ["BIOMASS", "N_FIX", "NURSE"].includes(f)) && p.lifecycle !== "Climax" },
  { id: "shrub", title: "Shrubs", why: "Berries, flowers and shelter between the trees.",
    test: p => p.symbol === "shrub" },
  { id: "herb", title: "Herbs and flowers", why: "Aromatic and flowering plants for pollinators, pest predators and the kitchen.",
    test: p => p.symbol === "herb" && (p.functions || []).some(f => ["POLLINATOR", "AROMATIC", "MEDICINAL", "FOOD"].includes(f)) },
  { id: "ground", title: "Ground covers", why: "Living roots and cover so the soil is never bare.",
    test: p => p.symbol === "ground" || (p.functions || []).includes("GROUND_COVER") },
  { id: "climber", title: "Climbers", why: "Vines that use the trees' height; add only where they will not smother young trees.",
    test: p => p.symbol === "climber" },
];

function waterNeed(p) {
  const w = String(p.water || "").toLowerCase();
  if (/high/.test(w)) return "high";
  if (/med/.test(w)) return "medium";
  return "low";
}

/** Candidates for one layer, each with why it fits and what to check. Excluded plants come back with the reason. */
export function candidatesFor(layerId, row = {}, month = new Date().getMonth() + 1) {
  const layer = LAYERS.find(l => l.id === layerId);
  if (!layer) return { fits: [], excluded: [] };
  const place = row.answers?.place || {};
  const line = row.answers?.line || {};
  const fits = [], excluded = [];
  for (const p of PLANTS.filter(layer.test)) {
    if (BLOCKED_IN_PORTUGAL[p.id]) { excluded.push({ plant: p, reason: BLOCKED_IN_PORTUGAL[p.id] }); continue; }
    const why = [], check = [];
    const min = num(p.minTempC);
    if (place.frost?.startsWith("hard") && min !== null && min > -5) { excluded.push({ plant: p, reason: `Usually damaged below about ${min} °C; your site has hard frost.` }); continue; }
    if (place.frost?.startsWith("light") && min !== null && min > -2) { excluded.push({ plant: p, reason: `Frost-tender (about ${min} °C); risky even with light frost.` }); continue; }
    const need = waterNeed(p);
    if (place.establishment_water === "none" && need === "high") { excluded.push({ plant: p, reason: "Needs reliable summer water, and none is available." }); continue; }

    if ((p.functions || []).includes("FOOD")) why.push("Food");
    if ((p.functions || []).some(f => ["BIOMASS", "N_FIX", "NURSE"].includes(f))) why.push("Biomass and support");
    if ((p.functions || []).includes("POLLINATOR")) why.push("Pollinators");
    if (need === "low") why.push("Drought-adapted once established");
    if (min !== null && isKnown(place.frost)) why.push(`Winter hardiness noted to about ${min} °C`);

    if (!isKnown(place.frost)) check.push("Frost at your site is unknown, so winter survival is unchecked.");
    if (need !== "low") check.push(place.establishment_water === "none" ? "Needs some summer water; with none available, plant only where moisture lingers." : "Needs summer water while establishing.");
    if (!isKnown(place.establishment_water)) check.push("Summer water for young plants is unknown.");
    if (p.symbol === "tree" && line.soil_depth?.startsWith("shallow")) check.push("Shallow soil limits tree size and drought resilience.");
    if (line.drainage === "stays waterlogged" && p.symbol === "tree") check.push("Many Mediterranean fruit trees rot in waterlogged soil; check this species' tolerance.");
    if ((p.cautions || []).length) check.push(...p.cautions.slice(0, 2));
    if (p.symbol === "tree") check.push("Cultivar and rootstock change size, chill need and pollination: check with the nursery.");
    check.push(p.evidence === "Established" ? "Catalogue entry is an Eden summary, not yet checked against a published source." : `Evidence: ${String(p.evidence).toLowerCase()}.`);
    const plantNow = isMediterraneanNorth(row) ? plantingWindowFor(p, {}, month) : null;
    fits.push({ plant: p, role: roleForPlant(p), why, check, plantNow, spacing: spacingForPlant(p) });
  }
  const score = c => c.why.length * 2 - c.check.length * 0.2 + (row.answers?.goals?.harvest && new RegExp(c.plant.common.split(/[ (/]/)[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(row.answers.goals.harvest) ? 5 : 0);
  fits.sort((a, b) => score(b) - score(a) || a.plant.common.localeCompare(b.plant.common));
  return { fits, excluded };
}

/** Quantities only from a usable line length and the chosen spacing; a range reflects the spacing range. */
export function quantityFor(member, row = {}) {
  const len = rowLength(row);
  const plant = PLANT_MAP[member.plantId];
  const sp = spacingForPlant(plant);
  const spacing = num(member.spacingM) || sp.alongM;
  const [lo, hi] = sp.range;
  if (!len.usable) return { mode: "none", text: "Record a line length and how you know it to estimate quantities.", spacing, range: [lo, hi] };
  if (sp.mode === "area") {
    const width = num(row.answers?.line?.bed_width_m);
    return width
      ? { mode: "area", areaM2: Math.round(len.value * width * 10) / 10, text: `Sow about ${Math.round(len.value * width * 10) / 10} m² (line × bed width); use the seed supplier's rate.`, spacing, range: [lo, hi] }
      : { mode: "area", areaM2: null, text: "Sown by area: add the bed width to estimate the area.", spacing, range: [lo, hi] };
  }
  const count = Math.max(1, Math.ceil(len.value / spacing));
  const min = Math.max(1, Math.ceil(len.value / hi)), max = Math.max(1, Math.ceil(len.value / lo));
  return { mode: "count", count, min, max, spacing, range: [lo, hi], text: `About ${count} at ${spacing} m (range ${min}–${max} for ${lo}–${hi} m spacing; ${len.source} length)` };
}

/** Deterministic suggestions. Design changes are proposals; nothing applies until the user accepts. */
export function suggestionsFor(row = {}) {
  const members = row.members || [];
  const layersPresent = new Set(members.map(m => m.layer));
  const dismissed = new Set(row.dismissed || []);
  const out = [];
  const firstFit = (layer) => candidatesFor(layer, row).fits[0];
  const add = (id, layer, title, why) => {
    const c = firstFit(layer);
    if (c) out.push({ id, title: title.replace("{plant}", c.plant.common), why, evidence: "Practitioner pattern in syntropic and food-forest design", change: { type: "add", member: { plantId: c.plant.id, common: c.plant.common, layer, spacingM: c.spacing.alongM, source: "suggestion" } } });
  };
  if (layersPresent.has("anchor") && !layersPresent.has("support")) add("add-support", "support", "Add {plant} as a support/biomass plant between the fruit trees", "Support plants shelter young trees and give prunings to mulch the row. Without them, mulch has to be brought in.");
  if (members.length && !layersPresent.has("ground")) add("add-ground", "ground", "Add {plant} as living ground cover", "Bare soil bakes and erodes in a Mediterranean summer; living roots keep it covered and alive.");
  if (members.length && !layersPresent.has("herb")) add("add-herb", "herb", "Add {plant} for flowers and pollinators", "Flowering herbs feed pollinators and the insects that eat pests, and are easy to grow from cuttings.");
  if (row.answers?.place?.establishment_water === "none") {
    const thirsty = members.filter(m => waterNeed(PLANT_MAP[m.plantId] || {}) !== "low");
    if (thirsty.length) out.push({ id: "water-check", title: `${thirsty.length} chosen plant(s) need some summer water`, why: "With no water for young plants, choose drought-adapted species, plant at the start of the rains and mulch deeply. This is a check, not an automatic change.", evidence: "Established establishment practice", change: null });
  }
  if (!rowLength(row).usable) out.push({ id: "measure-line", title: "Measure the planting line before buying plants", why: "A tape or measuring wheel along the marked line turns guesses into a planting list.", evidence: "Practical step", change: null });
  const cc = row.answers?.line?.contour_checked;
  if (!cc || cc.startsWith("no") || cc === UNKNOWN) out.push({ id: "check-contour", title: "Check the contour on the ground with an A-frame or water level", why: "A row that is truly on contour slows water; a row that only looks level on a map or photo can channel it. This is a field check, not an earthwork.", evidence: "Established field practice", change: null });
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
export function establishmentPlan(row = {}, month = new Date().getMonth() + 1) {
  const a = row.answers || {}, place = a.place || {}, line = a.line || {}, existing = a.existing || {};
  const len = rowLength(row);
  const width = num(line.bed_width_m);
  const med = isMediterraneanNorth(row);
  const phases = [];
  const before = [
    "Walk the line after a good rain: note where water runs, pools or soaks in.",
    line.contour_checked?.startsWith("yes") ? "Mark the checked contour with stakes every few metres." : "Find the contour with an A-frame or water level and mark it with stakes.",
    "Keep existing trees and good vegetation; plan the row around them.",
    "Cover the soil along the bed (mulch or a sown cover) rather than deep digging.",
  ];
  if (line.runoff === "yes") before.push("Runoff crosses this line: decide on any water structure separately, after a field assessment. A planting row does not need a swale to be useful.");
  phases.push({ id: "before", title: "Before planting", tasks: before });

  const windowText = med
    ? (month >= 10 || month <= 2 ? "Now is the usual cool, wet planting season in a Mediterranean climate, if the soil is moist and no hard frost is forecast." : "Prepare now; plant woody plants when the autumn rains have wetted the soil (usually October to February).")
    : "Planting months depend on your climate and hemisphere; Eden does not apply a Mediterranean calendar here.";
  phases.push({ id: "planting", title: "Planting", tasks: [
    windowText,
    "Plant anchors first, then support plants between them, then shrubs, herbs and ground covers.",
    "Water each plant in once, even in winter, and mulch straight away.",
    existing.pressure && !["none known", UNKNOWN].includes(existing.pressure) ? `Protect young plants from ${existing.pressure} (guards or fencing) on planting day.` : "Check for browsing animals and protect young plants if needed.",
  ] });

  const water = place.establishment_water;
  const summer = water === "none"
    ? ["Choose drought-adapted plants and plant early in the rainy season so roots grow before summer.", "Mulch thickly and keep it topped up; shade the youngest plants in heatwaves if possible.", "Accept some losses and replant the gaps next autumn."]
    : water?.startsWith("a little")
      ? ["Water deeply and rarely (for example a full watering can per tree every 1–2 weeks in heat) rather than little and often.", "Prioritise the anchors if water runs short.", "Keep mulch thick to slow evaporation."]
      : water?.startsWith("regular")
        ? ["Water deeply on a schedule through the first two summers, then wean plants off.", "Check drippers monthly; adjust after rain.", "Keep mulch thick to slow evaporation."]
        : ["Find out how you will water young plants in July and August before planting; it decides which plants will survive."];
  phases.push({ id: "summer", title: "First two summers", tasks: [...summer, "Cut dry grass around the row to reduce fire fuel."] });
  phases.push({ id: "care", title: "Ongoing care", tasks: [
    "Chop and drop: cut support plants back and lay the prunings on the bed as mulch, mainly in late winter and after flowering.",
    "Prune the support plants so the fruit trees always get the light.",
    "Thin or remove support plants as the anchors grow; this is planned succession, not failure.",
  ] });

  const materials = [];
  if (len.usable && width) {
    const m3 = Math.round(len.value * width * 0.1 * 10) / 10;
    materials.push(`Mulch: about ${m3} m³ for a 10 cm layer over ${len.value} m × ${width} m (${len.source} length). Adjust to the depth you choose.`);
  } else materials.push("Mulch quantity: add a line length (with its source) and a bed width to estimate it.");
  materials.push("Stakes and string to mark the line; an A-frame or water level if the contour is not yet checked.");
  if (existing.pressure && !["none known", UNKNOWN].includes(existing.pressure)) materials.push("Tree guards or fencing for browsing animals.");
  return { phases, materials, calendarApplies: med };
}

/** The most useful things to look at on the next visit, starting with what is unknown. */
export function nextVisitChecklist(row = {}) {
  const a = row.answers || {}, line = a.line || {}, place = a.place || {};
  const items = [];
  if (!rowLength(row).usable) items.push("Measure the planting line with a tape or wheel.");
  if (!line.contour_checked || !line.contour_checked.startsWith("yes")) items.push("Check the contour with an A-frame or water level.");
  if (!isKnown(line.drainage)) items.push("Dig a small hole on the line and see how fast a bucket of water drains.");
  if (!isKnown(line.soil_depth)) items.push("Push a spade or bar in at three points to feel the soil depth.");
  if (!isKnown(place.frost)) items.push("Ask neighbours where frost settles, or note frost on winter mornings.");
  if (!isKnown(place.establishment_water)) items.push("Work out how water could reach the row in summer.");
  items.push("Photograph the line from the same spot each visit (date the photo).");
  items.push("Note which plants nearby stay green in late summer: they show where moisture lingers.");
  return items;
}

/** Facts, estimates and open questions, kept separate for print and export. */
export function provenanceSummary(row = {}) {
  const facts = [], estimates = [], unknowns = [];
  const len = rowLength(row);
  if (len.value) (len.source === "measured" ? facts : estimates).push(`Line length: ${len.label}`);
  else unknowns.push("Line length");
  for (const group of QUESTION_GROUPS) {
    for (const f of group.fields) {
      if (["length_m", "length_source"].includes(f.k)) continue;
      const v = row.answers?.[group.id]?.[f.k];
      const shown = Array.isArray(v) ? v.join(", ") : v;
      if (!isKnown(shown)) unknowns.push(f.label);
      else (row.sampleFilled ? estimates : facts).push(`${f.label}: ${shown}${row.sampleFilled ? " (sample answer)" : ""}`);
    }
  }
  return { facts, estimates, unknowns };
}

// Anonymised, illustrative answers for trying the pilot without private data. Not any real property's measurements.
export const SAMPLE_ANSWERS = {
  goals: { priorities: ["fruit", "biomass and soil", "wildlife"], harvest: "figs, pomegranates, plums", hours_per_week: "1–3" },
  place: { region: "Central Portugal (sample)", climate_type: "mediterranean (dry summer, wet winter)", hemisphere: "north", frost: "light (to about −3 °C)", heat: "hot", establishment_water: "a little (hand-watering)" },
  line: { length_m: 36, length_source: "estimated (paced or guessed)", contour_checked: "no, it is a guess", bed_width_m: 1.5, slope: "gentle", aspect: "south", soil_depth: "moderate", drainage: "drains quickly", runoff: "yes" },
  existing: { trees: "two old olives near one end (sample)", vegetation: "dry grasses and some brambles", access: "track along the top of the slope", equipment: "hand tools, brush cutter", pressure: "rabbits" },
  resources: { plants_available: "", biomass_available: "olive prunings and some woodchip", budget: "modest", labour: "2–3 people" },
};
