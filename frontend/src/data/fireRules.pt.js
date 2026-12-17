// Fire-safe design defaults for mainland Portugal.
//
// Every value is an EDITABLE DEFAULT that the app shows with its kind and source, and the person confirms with the câmara
// municipal. Kinds:
//   "law"                — read in the official text (Despacho 675/2026, Diário da República), article and point given
//   "law_summary"        — an official summary of the law (ANEPC summary of Decreto-Lei 82/2021)
//   "municipal_guidance" — a câmara's public guidance, not found in the regulation text
//   "practitioner"       — Awakening Eden field practice
// Despacho 675/2026 (21 January 2026) revokes Despacho 4223/2025 and approves the ICNF technical regulation for
// fuel-management strips. Article 14.º, n.º 1 covers strips around buildings; Annex I the shrub thresholds; Annex II
// compatible land uses. Read on diariodarepublica.pt on 17 Dec 2026.

export const FIRE_SOURCES = {
  despacho675: { label: "Despacho 675/2026, ICNF fuel-management regulation (official text)", url: "https://diariodarepublica.pt/dr/detalhe/despacho/675-2026-1016754080" },
  anepc: { label: "ANEPC summary of Decreto-Lei 82/2021", url: "https://prociv.gov.pt/media/ahofecar/dl-82-quadro-geral.pdf" },
  loures: { label: "Câmara Municipal de Loures, fuel-management leaflet", url: "https://www.cm-loures.pt/media/pdf/PDF20220331101227111.pdf" },
  resende: { label: "Câmara Municipal de Resende, measures around buildings", url: "https://cm-resende.pt/wp-content/uploads/2019/10/CMRMEDIDASCONTENCAOPOSSIVEISFONTESIGNICAOINCENDIOSEDIFICIOELOGRADOURO.pdf" },
  eden: { label: "Awakening Eden field practice (forestry buffers)", url: null },
};

export const FIRE_RULES_PT = {
  buildingZoneM: { value: 50, unit: "m", kind: "law_summary", source: "anepc", note: "Fuel-management strip around buildings in forest territory." },
  agriculturalZoneM: { value: 10, unit: "m", kind: "law_summary", source: "anepc", note: "Strip around buildings in agricultural territory (Despacho 675/2026 art. 14.º n.º 3 applies the 10 m rules)." },
  immediateZoneM: { value: 2, unit: "m", kind: "law", source: "despacho675", ref: "art. 14.º n.º 1 a)", note: "No vegetation, litter or wood: an inert strip around the walls, porches and pergolas." },
  nearZoneM: { value: 10, unit: "m", kind: "law", source: "despacho675", ref: "art. 14.º n.º 1 c)", note: "Only isolated trees and shrubs, pruned up and with gaps between crowns." },
  crownSpacingNearM: { value: 4, unit: "m", kind: "law", source: "despacho675", ref: "art. 14.º n.º 1 c)", note: "Within 10 m of the building, crowns more than 4 m apart." },
  crownToBuildingM: { value: 5, unit: "m", kind: "law", source: "despacho675", ref: "art. 14.º n.º 1 f)", note: "Tree and shrub crowns at least 5 m from the building and never over the roof." },
  hedgeToBuildingM: { value: 5, unit: "m", kind: "law", source: "despacho675", ref: "art. 14.º n.º 1 h)", note: "Avoid hedges; broken hedges only beyond 5 m and not lined up with the building." },
  crownSpacingHighM: { value: 10, unit: "m", kind: "municipal_guidance", source: "loures", note: "Gap between crowns of eucalyptus and maritime pine. Still cited by câmaras; not found in the Despacho 675/2026 text." },
  openFirebreakM: { value: 12, min: 10, max: 15, unit: "m", kind: "practitioner", source: "eden", note: "Open, mown or grazed strip next to eucalyptus or pine before any tree row." },
  greenFirebreakM: { value: 10, unit: "m", kind: "practitioner", source: "eden", note: "Low-flammability trees and shrubs only, pruned up and widely spaced." },
};

/** Pruning (desramação) rule, art. 14.º n.º 1 c) and d): lower 50% of the height until the tree is 8 m, then at least 4 m. */
export const PRUNE_RULE = { share: 0.5, untilHeightM: 8, minM: 4, kind: "law", source: "despacho675", ref: "art. 14.º n.º 1 c), d)" };

/**
 * Annex I: shrub cover (% of ground) and the average height above which shrubs must be cut back.
 * The official page lists "]60-80 %]" twice (0.30 m and 0.25 m); the second row is read here as "above 80 %".
 */
export const SHRUB_LIMITS = [
  { maxCoverPct: 20, maxHeightM: 1.25 },
  { maxCoverPct: 30, maxHeightM: 0.7 },
  { maxCoverPct: 40, maxHeightM: 0.6 },
  { maxCoverPct: 50, maxHeightM: 0.45 },
  { maxCoverPct: 60, maxHeightM: 0.35 },
  { maxCoverPct: 80, maxHeightM: 0.3 },
  { maxCoverPct: 100, maxHeightM: 0.25, note: "Official table repeats ]60-80 %]; read as above 80 %." },
];

/** Annex II (selection): land uses that already work as fuel breaks, and art. 14.º n.º 1 j) on deciduous species. */
export const FIRE_FRIENDLY_USES = [
  "Rock outcrops", "Terraces with crops", "Worked (tilled) soil", "Crops and trees irrigated in summer",
  "Vegetables, fruit trees and vines without continuous fuel", "Irrigated natural pasture",
  "Dry pasture grazed regularly (grass under 0.3 m)",
];
export const DECIDUOUS_NOTE = "Despacho 675/2026 art. 14.º n.º 1 j): where soil and climate allow, the zones around buildings should be planted and thickened with deciduous trees and shrubs, within the rules above.";

export const CHECK_NOTE = "Values from Despacho 675/2026 and Decreto-Lei 82/2021 as read on 17 Dec 2026. Confirm with the câmara municipal (GTF) before acting.";

// Starting flammability ratings for common species. Status "to_verify": a first pass from Iberian forestry practice that
// must be checked against ICNF material and published research before it is shown as anything more than a guide.
// Matching is by scientific name (genus-level entries cover the whole genus).
export const FLAMMABILITY = [
  { name: "eucalyptus", level: "high", status: "to_verify" },
  { name: "pinus pinaster", level: "high", status: "to_verify" },
  { name: "acacia", level: "high", status: "to_verify" },
  { name: "ulex", level: "high", status: "to_verify" },
  { name: "cistus", level: "high", status: "to_verify" },
  { name: "cytisus", level: "high", status: "to_verify" },
  { name: "quercus suber", level: "low", status: "to_verify" },
  { name: "quercus rotundifolia", level: "low", status: "to_verify" },
  { name: "quercus ilex", level: "low", status: "to_verify" },
  { name: "quercus faginea", level: "low", status: "to_verify" },
  { name: "quercus pyrenaica", level: "low", status: "to_verify" },
  { name: "quercus robur", level: "low", status: "to_verify" },
  { name: "castanea sativa", level: "low", status: "to_verify" },
  { name: "fraxinus angustifolia", level: "low", status: "to_verify" },
  { name: "celtis australis", level: "low", status: "to_verify" },
  { name: "ceratonia siliqua", level: "low", status: "to_verify" },
  { name: "arbutus unedo", level: "medium", status: "to_verify", note: "Debated: rated low by some sources, medium by others." },
];
