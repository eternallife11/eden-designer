// Fire-safe design defaults for mainland Portugal.
//
// Every value is an EDITABLE DEFAULT, never a statement of current law: the app shows its kind and source and asks the
// person to confirm it with the câmara municipal and the regulation in force. Kinds:
//   "law_summary"        — an official summary of the law (not the annex text itself)
//   "municipal_guidance" — a câmara's public guidance leaflet
//   "practitioner"       — Awakening Eden field practice
// The regulation in force for fuel-management strips is Decreto-Lei 82/2021 with its technical regulation
// (Despacho 4223/2025, revised by Despacho 675/2026). The annex values were NOT checked line by line for this file.

export const FIRE_SOURCES = {
  anepc: { label: "ANEPC summary of Decreto-Lei 82/2021", url: "https://prociv.gov.pt/media/ahofecar/dl-82-quadro-geral.pdf" },
  despacho675: { label: "Despacho 675/2026 (fuel-management regulation, revised)", url: "https://diariodarepublica.pt/dr/detalhe/despacho/675-2026-1016754080" },
  loures: { label: "Câmara Municipal de Loures, fuel-management leaflet", url: "https://www.cm-loures.pt/media/pdf/PDF20220331101227111.pdf" },
  resende: { label: "Câmara Municipal de Resende, measures around buildings", url: "https://cm-resende.pt/wp-content/uploads/2019/10/CMRMEDIDASCONTENCAOPOSSIVEISFONTESIGNICAOINCENDIOSEDIFICIOELOGRADOURO.pdf" },
  eden: { label: "Awakening Eden field practice (forestry buffers)", url: null },
};

export const FIRE_RULES_PT = {
  buildingZoneM: { value: 50, unit: "m", kind: "law_summary", source: "anepc", note: "Fuel-management strip around buildings in rural areas." },
  crownToBuildingM: { value: 5, unit: "m", kind: "municipal_guidance", source: "resende", note: "Tree and shrub crowns kept at least this far from the building." },
  crownSpacingHighM: { value: 10, unit: "m", kind: "municipal_guidance", source: "loures", note: "Minimum gap between crowns of eucalyptus and maritime pine." },
  crownSpacingOtherM: { value: null, unit: "m", kind: "not_checked", source: "despacho675", note: "Not checked yet: read the annex of the regulation in force." },
  openFirebreakM: { value: 12, min: 10, max: 15, unit: "m", kind: "practitioner", source: "eden", note: "Open, mown or grazed strip next to eucalyptus or pine before any tree row." },
  greenFirebreakM: { value: 10, unit: "m", kind: "practitioner", source: "eden", note: "Low-flammability trees and shrubs only, pruned up and widely spaced." },
};

export const CHECK_NOTE = "Check with the câmara municipal and the regulation in force (Decreto-Lei 82/2021, Despacho 675/2026).";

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
