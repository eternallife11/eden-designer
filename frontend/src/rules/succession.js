// Educational succession model — deterministic, NOT predictive.
// Year stops: PLANTING, YEAR 1, YEAR 3, YEAR 5, MATURE (indices 0..4).

export const YEAR_STOPS = [
  { idx: 0, key: "planting", label: "Planting", short: "Now" },
  { idx: 1, key: "y1", label: "Year 1", short: "Y1" },
  { idx: 2, key: "y3", label: "Year 3", short: "Y3" },
  { idx: 3, key: "y5", label: "Year 5", short: "Y5" },
  { idx: 4, key: "mature", label: "Mature", short: "Mature" },
];

export const STAGE_NOTE = {
  0: "Just planted. Support and pioneer species carry the early work; soil is still exposed.",
  1: "Ground cover is closing in, pioneers stabilise soil, first pruning begins.",
  2: "Mid-canopy shrubs are yielding. Support species are chopped-and-dropped as biomass.",
  3: "The system is filling in. Structural trees establish, shade develops, pioneers thinned.",
  4: "A young forest garden. Diverse yields, deep shade, self-mulching. Design keeps evolving.",
};

// Growth multipliers by life-cycle across the five year stops.
const CURVES = {
  Climax:    [0.35, 0.50, 0.75, 1.00, 1.30],
  Secondary: [0.40, 0.65, 0.90, 1.10, 1.20],
  Pioneer:   [0.60, 1.00, 1.10, 0.80, 0.50],
};

// Base sizes per symbol kind (radius units on the 800x500 canvas).
export const BASE_R = {
  tree: 22, shrub: 13, herb: 9, climber: 12, ground: 16, generic: 14,
};

export function lifecycleCurve(lifecycle) {
  return CURVES[lifecycle] || CURVES.Secondary;
}

// Returns { scale, opacity, prominence } for a plant at a given year stop.
export function growthAt(plant, yearIdx) {
  const i = Math.max(0, Math.min(4, yearIdx | 0));
  const curve = lifecycleCurve(plant?.lifecycle);
  const scale = curve[i];
  // Pioneers fade visually as they are thinned; opacity tracks prominence.
  const opacity = plant?.lifecycle === "Pioneer"
    ? [0.9, 1, 0.85, 0.55, 0.35][i]
    : [0.65, 0.8, 0.92, 1, 1][i];
  return { scale, opacity };
}

// Ground-cover soft areas: opacity grows as soil is protected over time.
export const GROUND_OPACITY = [0.15, 0.4, 0.65, 0.8, 0.85];

export function groundOpacityAt(yearIdx) {
  const i = Math.max(0, Math.min(4, yearIdx | 0));
  return GROUND_OPACITY[i];
}
