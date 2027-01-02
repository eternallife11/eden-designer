// Windbreak shelter. Distances scale with H, the height of the tallest row. Rules of thumb from extension and
// agroforestry sources, which differ on where the strongest shelter sits: always label these as estimates.
//   USDA National Agroforestry Center, Agroforestry Note 25: greatest reduction 2H–5H downwind, practical to 10H,
//   measurable up to 30H.
//   University of Nebraska, EC1763 "How Windbreaks Work": the protected area grows as density rises from 20% to 60%;
//   below 20% there is little useful reduction.

export const WIND_SOURCES = [
  { label: "USDA National Agroforestry Center, Agroforestry Note 25", url: "https://www.fs.usda.gov/nac/assets/documents/agroforestrynotes/an25w01.pdf" },
  { label: "University of Nebraska EC1763, How Windbreaks Work", url: "https://extensionpubs.unl.edu/publication/ec1763/how-windbreaks-work" },
];

/**
 * Shelter bands downwind of a windbreak, in metres from the row. densityPct is how much of the windbreak's face is
 * solid (leaves, branches, trunks) in the season that matters; deciduous rows lose most of it in winter.
 */
export function windShelter({ heightM, densityPct = 50 }) {
  if (!(heightM > 0)) return null;
  const H = heightM;
  const bands = [
    { band: "strongest", fromM: 2 * H, toM: 5 * H },
    { band: "useful", fromM: 0, toM: 10 * H },
    { band: "measurable", fromM: 0, toM: 30 * H },
  ];
  let densityNote = null;
  if (densityPct < 20) densityNote = "too_open";
  else if (densityPct > 60) densityNote = "very_dense";
  return { bands, densityNote, estimate: true };
}

/** Is a point (metres along the wind direction, downwind of the row) inside the useful shelter (≤ 10H)? */
export const inUsefulShelter = (distanceM, heightM) => distanceM >= 0 && heightM > 0 && distanceM <= 10 * heightM;
