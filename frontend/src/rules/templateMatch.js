// Deterministic starter-template matching.
// Uses only project facts the user supplied. It never invents slope, soil, water, climate or management capacity.

const MATCH_META = {
  BEST: { label: "Best starting match", rank: 0, tone: "#2F5D3A" },
  GOOD: { label: "Good starting match", rank: 1, tone: "#6B8F5A" },
  POSSIBLE: { label: "Possible match", rank: 2, tone: "#3B7B7E" },
  CONTEXT: { label: "Needs more site context", rank: 3, tone: "#E5A64C" },
  LATER: { label: "Scale later", rank: 4, tone: "#C97455" },
};

export { MATCH_META };

function text(value) { return String(value || "").trim().toLowerCase(); }
function hasKnown(value) {
  const v = text(value);
  return !!v && !["unknown", "i don't know", "not sure"].includes(v);
}

function projectFacts(state = {}) {
  const quick = state.quick || {};
  const intake = state.intake || {};
  const locate = intake.locate || {};
  const climate = intake.climate || {};
  const capacity = intake.capacity || {};
  const goalsText = [
    ...(quick.goals || []),
    intake.goals?.ranked_text,
    intake.goals?.three_years,
    intake.welcome?.goal,
    quick.vision,
  ].filter(Boolean).join(" ").toLowerCase();

  const region = [locate.region, locate.country, locate.municipality, quick.location].filter(Boolean).join(" ").toLowerCase();
  const dryMonths = Number(climate.dry_season_months);
  const dryKnown = Number.isFinite(dryMonths) && climate.dry_season_months !== "";
  const time = Number(capacity.time_per_week_hours);
  const timeKnown = Number.isFinite(time) && capacity.time_per_week_hours !== "";
  const irrigation = text(capacity.irrigation_appetite);
  const wind = text(climate.wind);

  return {
    type: quick.type || "",
    goals: new Set(quick.goals || []),
    goalsText,
    region,
    mediterraneanKnown: /portugal|spain|iberia|mediterr/.test(region),
    dryKnown,
    dryMonths: dryKnown ? dryMonths : null,
    drySiteKnown: dryKnown ? dryMonths >= 3 : false,
    irrigationKnown: hasKnown(irrigation),
    lowIrrigation: irrigation.startsWith("low"),
    timeKnown,
    timeHours: timeKnown ? time : null,
    windKnown: hasKnown(wind),
    hasIntake: Object.values(intake).some(v => v && typeof v === "object" && Object.keys(v).length > 0),
    templateHistory: state.templateHistory || [],
  };
}

function goal(facts, id, pattern) {
  return facts.goals.has(id) || (pattern ? pattern.test(facts.goalsText) : false);
}

function baseResult() {
  return { score: 0, reasons: [], checks: [], status: "POSSIBLE" };
}

function add(result, points, reason) {
  result.score += points;
  if (reason) result.reasons.push(reason);
}

function check(result, note) {
  if (note && !result.checks.includes(note)) result.checks.push(note);
}

export function matchTemplate(system, state) {
  const facts = projectFacts(state);
  const r = baseResult();

  // Family / stated pathway is the strongest signal because the user explicitly chose it.
  if (system.family === "food_forest") {
    if (facts.type === "food_forest") add(r, 4, "You chose Food forest as the project type.");
    else if (facts.type === "garden" || facts.type === "land_restoration") add(r, 1, "This pattern can support a broader garden or restoration goal.");
    if (goal(facts, "food", /food|abundan|resilien/)) add(r, 2, "Food / abundance is one of your stated goals.");
    if (goal(facts, "habitat", /habitat|biodivers/)) add(r, 1, "A layered perennial pattern can support the habitat goal.");
  }

  if (system.family === "orchard") {
    if (facts.type === "orchard_renewal") add(r, 5, "You chose Orchard renewal as the project type.");
    if (goal(facts, "soil", /soil|regenerat/)) add(r, 1, "Soil recovery is part of your stated direction.");
  }

  if (system.family === "syntropic") {
    if (facts.type === "syntropic_row") add(r, 5, "You chose Syntropic row as the project type.");
    if (goal(facts, "soil", /soil|biomass/)) add(r, 1, "Soil / biomass regeneration is part of your stated direction.");
    if (goal(facts, "learning", /learn|demonstrat|workshop/)) add(r, 1, "A learning row fits your stated learning / demonstration goal.");
  }

  if (facts.mediterraneanKnown) add(r, 1, "Your recorded region is within the Mediterranean / Iberian lens this starter set was built for.");
  else if (!facts.region) check(r, "Location / region is not confirmed yet.");

  // Pattern-specific readiness signals.
  if (system.id === "one_tree_guild") {
    if (goal(facts, "learning", /learn|begin|simple/)) add(r, 2, "A small guild is well suited to learning before scaling.");
    if (facts.timeKnown && facts.timeHours <= 4) add(r, 2, "Your recorded weekly time favours a smaller, observable starting module.");
  }

  if (system.id === "pilot_food_forest") {
    if (goal(facts, "learning", /learn|test|pilot|workshop/)) add(r, 2, "Your goals point toward a test-and-learn module.");
    if (!facts.hasIntake) add(r, 1, "A pilot is safer while site knowledge is still limited.");
  }

  if (system.id === "dryland_food_forest_island") {
    if (facts.drySiteKnown) add(r, 3, `You recorded a dry season of about ${facts.dryMonths} months.`);
    if (facts.lowIrrigation) add(r, 2, "You prefer a low-irrigation strategy.");
    if (goal(facts, "water", /water|drought/)) add(r, 1, "Water resilience is one of your stated goals.");
    if (!facts.dryKnown && !facts.irrigationKnown) check(r, "Dry-season length and irrigation appetite are not confirmed.");
  }

  if (system.id === "edible_windbreak_edge") {
    if (facts.windKnown) add(r, 3, "You recorded wind exposure, so a living edge is worth exploring.");
    else check(r, "Prevailing / strong wind has not been recorded yet.");
  }

  if (system.id === "olive_orchard_regen") {
    if (facts.type !== "orchard_renewal") check(r, "Use this only where an existing orchard actually needs regeneration.");
  }

  if (system.id === "syntropic_10") {
    if (facts.type === "syntropic_row") add(r, 2, "The 10 m concept is the preferred learning scale before longer rows.");
  }

  if (system.id === "syntropic_30") {
    if (facts.type === "syntropic_row" && facts.timeKnown && facts.timeHours >= 5) add(r, 1, "Your recorded weekly time may support a longer managed row.");
    check(r, "Scale only after a shorter row has taught you how this site responds.");
  }

  if (system.id === "syntropic_50") {
    // The app cannot know that a real-world pilot succeeded merely because a digital template was added.
    r.status = "LATER";
    check(r, "Eden cannot verify that a shorter real-world row has succeeded. Treat 50 m as a later scaling concept.");
    return { ...r, facts, reasons: r.reasons.slice(0, 3), checks: r.checks.slice(0, 3) };
  }

  // Missing context limits confidence, rather than being silently filled in.
  if (!facts.hasIntake && !facts.type) r.status = "CONTEXT";
  else if (r.score >= 7) r.status = "BEST";
  else if (r.score >= 4) r.status = "GOOD";
  else if (r.score >= 1) r.status = "POSSIBLE";
  else r.status = "CONTEXT";

  return { ...r, facts, reasons: r.reasons.slice(0, 3), checks: r.checks.slice(0, 3) };
}

export function rankTemplates(systems, state) {
  return systems
    .map(system => ({ system, match: matchTemplate(system, state) }))
    .sort((a, b) => {
      const ar = MATCH_META[a.match.status]?.rank ?? 99;
      const br = MATCH_META[b.match.status]?.rank ?? 99;
      if (ar !== br) return ar - br;
      return b.match.score - a.match.score;
    });
}
