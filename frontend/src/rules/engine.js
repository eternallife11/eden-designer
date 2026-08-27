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

// Three transparent, safe priorities. Deterministic and grounded.
export function computePriorities(state) {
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
  return (state?.canvas?.features || []).some(f => f.type === "waterConcept" || f.type === "swale" || f.type === "pond");
}
