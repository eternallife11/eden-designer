// Deterministic rules engine for context, conflicts, three priorities and 90-day plan.
// Pure functions — no AI, no invented facts. Everything grounded in intake data with explicit unknowns.

export function collectUnknowns(intake) {
  const unknowns = [];
  Object.entries(intake || {}).forEach(([section, values]) => {
    if (!values) return;
    if (Array.isArray(values.unknowns)) {
      values.unknowns.forEach(u => unknowns.push({ section, item: u }));
    }
    Object.entries(values).forEach(([k, v]) => {
      if (v === "unknown" || v === "" || v === null || v === undefined) {
        unknowns.push({ section, item: k });
      }
    });
  });
  return unknowns;
}

export function analyseContext(state) {
  const intake = state?.intake || {};
  const opportunities = [];
  const constraints = [];
  const conflicts = [];

  // Opportunities
  if ((intake.climate?.rainfall_mm ?? 0) >= 700) opportunities.push("Reasonable annual rainfall (concentrated in winter) — water harvesting concepts are viable.");
  if ((intake.landform?.slope_avg_pct ?? 0) > 0 && (intake.landform?.slope_avg_pct ?? 0) < 20) opportunities.push("Gentle-to-moderate slope — allows concept-level swales/basins for engineered review.");
  if (intake.life?.existing_trees?.some(t => /olive/i.test(t))) opportunities.push("Existing olives are a productive climax layer to build syntropic rows around.");
  if (intake.goals?.ranked?.[0]) opportunities.push(`Clear primary goal: ${intake.goals.ranked[0]}.`);

  // Constraints
  if (intake.life?.existing_trees?.some(t => /cork/i.test(t))) constraints.push("Cork oak present — protected in Portugal. Legal check required before any works nearby.");
  if ((intake.landform?.slope_max_pct ?? 0) >= 20) constraints.push("Slopes exceed 20% locally — no earthworks without qualified engineer.");
  if ((intake.climate?.dry_season_months ?? 0) >= 3) constraints.push("Long dry summer — irrigation, mulch and species choice must match.");
  if (intake.water?.rights === "unknown") constraints.push("Water rights unverified — confirm before any storage or abstraction planning.");
  if (intake.built?.buildings?.some(b => /rui|ruin/i.test(b))) constraints.push("Ruína present — assume unsafe until structural survey.");

  // Conflicts
  const irr = intake.capacity?.irrigation_appetite;
  if ((intake.climate?.dry_season_months ?? 0) >= 3 && irr === "low") conflicts.push("Long dry season vs. low irrigation appetite — species selection must be strictly drought-tolerant, or storage capacity must grow.");
  if (intake.goals?.ranked?.[0] && (intake.capacity?.time_per_week_hours ?? 0) < 5) conflicts.push("Ambitious goal vs. limited weekly time — start smaller than feels natural.");

  return { opportunities, constraints, conflicts };
}

// True when a Quick Project exists but no intake section has any answers.
export function isQuickWithoutIntake(state) {
  if (!state?.quick) return false;
  const intake = state?.intake || {};
  return !Object.values(intake).some(v => v && typeof v === "object" && Object.keys(v).length > 0);
}

export const QUICK_START_NOT_ASSESSED_TEXT = "Not assessed yet — Quick Start has no site intake.";

export function contextEmptyMessage(state) {
  return isQuickWithoutIntake(state) ? QUICK_START_NOT_ASSESSED_TEXT : "None detected from current intake.";
}

// One small reversible pilot per project type. No universal prescriptions.
const QUICK_PILOTS = {
  garden: "Choose one small, reversible trial that fits a garden — a single tended bed or a few containers you can move. Observe it before expanding.",
  food_forest: "Choose one small, reversible pilot patch with mixed heights — ground cover first, a few pioneers — sized to what you can water and watch.",
  orchard_renewal: "Choose one existing tree and give it careful, reversible attention this season — observe it, clear gently around it, watch its water. No felling or heavy pruning without local guidance.",
  vegetable_beds: "Prepare one small trial bed in a spot you have observed for sun and water. Grow one easy crop and record what happens.",
  syntropic_row: "Plant one small pilot row sized to the site — ground cover first, pioneers before climax — and observe it through the season.",
  land_restoration: "Choose one small, stable patch and trial a season-appropriate cover or seed mix. Watch germination and survival before scaling.",
  other: "Choose one small, reversible trial matched to your goals — something you can undo or abandon without harm.",
};

// Three transparent, safe priorities. Deterministic and grounded.
export function computePriorities(state) {
  if (isQuickWithoutIntake(state)) {
    const t = state.quick.type;
    return [
      {
        title: "Observe before you prescribe",
        rationale: "This project started quickly, so nearly all site knowledge is still unknown.",
        action: "Walk the land and record sun, wind, water and existing life before choosing any intervention.",
        key: "observation",
      },
      {
        title: "One small, reversible pilot",
        rationale: "A pilot matched to your project type teaches you the site while keeping every mistake small and undoable.",
        action: QUICK_PILOTS[t] || QUICK_PILOTS.other,
        key: t === "syntropic_row" ? "syntropic_strata" : "observation",
      },
      {
        title: "Seasonal and safety review before irreversible work",
        rationale: "Earthworks, structures, large planting and tree removal are hard to undo and carry safety and legal weight.",
        action: "At season's end, review what you observed, check your real capacity, and confirm local rules and qualified advice before any irreversible step.",
        key: "fire_aware",
      },
    ];
  }
  const intake = state?.intake || {};
  const priorities = [];

  // 1) Observation & unknowns always first when critical unknowns exist
  const unknowns = collectUnknowns(intake);
  if (unknowns.length > 0) {
    priorities.push({
      title: "Observe before you build",
      rationale: `${unknowns.length} unknown${unknowns.length === 1 ? "" : "s"} remain that would change the plan.`,
      action: "Complete a slow walk after the next rain, mark water tracks and slopes, and answer at least three unknowns from the intake.",
      key: "observation",
    });
  }

  // 2) Water strategy (concept only) if rainfall + slope suggest storage / infiltration
  if ((intake.climate?.rainfall_mm ?? 0) >= 600 && (intake.landform?.slope_avg_pct ?? 0) > 3) {
    priorities.push({
      title: "Water strategy before planting",
      rationale: "Rain arrives concentrated in winter; slope means it moves. Where water lingers decides the design.",
      action: "Sketch a concept water chain (ridge → swale/basin → pond → overflow) on the canvas. Do not construct without qualified engineer review.",
      key: "water_before_planting",
      requiresSafetyGate: true,
    });
  }

  // 3) One demonstration syntropic row to learn the site
  priorities.push({
    title: "One small pilot syntropic row",
    rationale: "A single small pilot row of five strata teaches you more than a whole plan on paper.",
    action: "Locate a small pilot row sized to the site, on gentle ground, near existing trees if any, and observe for one summer before scaling.",
    key: "syntropic_strata",
  });

  return priorities.slice(0, 3);
}

// 90-day action plan — 3 phases of 30 days.
export function ninetyDayPlan(state) {
  if (isQuickWithoutIntake(state)) {
    const pilot = QUICK_PILOTS[state.quick.type] || QUICK_PILOTS.other;
    return [
      {
        window: "Days 1–30 — Look and listen",
        items: [
          "Set two or three fixed photo points. Photograph them now and again at the end of the month.",
          "Record sun and shade through the day, and where the strong wind arrives from.",
          "Note every sign of water — sources, damp spots, runoff lines after rain — without changing anything.",
          "List existing life: trees, shrubs, spontaneous plants, and signs of animals.",
        ],
      },
      {
        window: "Days 31–60 — Sketch, then one small pilot",
        items: [
          "Sketch an approximate layout on the canvas from your observations. Approximate is honest.",
          pilot,
          "Keep simple notes: what you did, when, and what the weather did around it.",
        ],
      },
      {
        window: "Days 61–90 — Review before anything irreversible",
        items: [
          "Review your photos and notes: what did the land actually show you?",
          "Take a next step only when the season, your real capacity and local checks support it.",
          "Anything affecting water flow, soil level, boundaries, structures or utilities waits for site information, local rules and qualified review.",
        ],
      },
    ];
  }
  const intake = state?.intake || {};
  const hasWinterAhead = true; // demo simplification; would use current month + region.
  return [
    {
      window: "Days 1–30 — Look and listen",
      items: [
        "Set 4 fixed photo points on the land. Photograph each at the start and end of this month.",
        "Walk the land after the next rain and mark water tracks and any pooling on the canvas.",
        "Note existing trees and their approximate condition (do not fell anything protected).",
        `Confirm at least 3 unknowns from intake${intake.water?.rights === "unknown" ? " — including water rights" : ""}.`,
      ],
    },
    {
      window: "Days 31–60 — Small safe trials",
      items: [
        "On the canvas, draw a concept water chain (ridges → basins → overflow). Concept only.",
        "Locate one small pilot row sized to the site and confirm species with the curated plant set.",
        "Observe where fuels form ladders near structures and check local fire guidance before any cutting.",
        "Prepare a small nursery / heeling-in bed for pioneer species.",
      ],
    },
    {
      window: "Days 61–90 — Plant and review",
      items: [
        hasWinterAhead ? "Plant the demonstration row at the start of the wet season, ground cover first." : "Sow ground cover; delay woody planting to next wet season.",
        "Choose cover or mulch that fits the season — enough to hold moisture, pulled back where pests harbour, and kept clear of fine-fuel build-up near structures in the dry months.",
        "Book a qualified engineer review of any water/earthworks concept before construction.",
        "Book an Eden Designer expert review of the plan and the 90-day observations.",
      ],
    },
  ];
}

export function isWaterEarthworksConcept(state) {
  return (state?.canvas?.features || []).some(f => f.type === "waterConcept" || f.type === "swale" || f.type === "pond" || f.type === "keyline");
}
