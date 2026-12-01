// Canonical identifiers for items that the design table and photo sketch both support.
// Existing view-specific IDs and geometry are preserved by the adapters.
const poultryGuidance = "Provide shade, ventilation and fresh water. Protect hens from predators, manage manure and rest ground between rotations.";
export const LAND_ELEMENTS = {
  pond: { label: "Pond concept", symbol: "pond", kind: "pond", gate: "water" },
  swale: { label: "Level contour swale", symbol: "swale", kind: "swale", gate: "water" },
  tank: { label: "Water tank", symbol: "tank", kind: "tank" },
  compost: { label: "Compost", symbol: "compost", kind: "compost" },
  house: { label: "Building / structure", symbol: "building", kind: "building" },
  well: { label: "Well", symbol: "well", kind: "landmark", collection: "water", guidance: "Mark a known or candidate location. Verify local permissions, protection and water quality with appropriate specialists." },
  borehole: { label: "Borehole", symbol: "borehole", kind: "landmark", collection: "water", guidance: "Mark a known or candidate location. Verify local permissions, protection and water quality with appropriate specialists." },
  chicken_coop: { label: "Chicken coop with run", symbol: "coop", kind: "landmark", collection: "animals", guidance: poultryGuidance },
  chicken_tractor: { label: "Mobile chicken tractor", symbol: "tractor", kind: "landmark", collection: "animals", movable: true, guidance: poultryGuidance },
  raised_coop: { label: "Raised chicken coop with run", symbol: "raised_coop", kind: "landmark", collection: "animals", guidance: poultryGuidance },
};

export function visualLandElement(id, overrides) {
  const { label, symbol, movable, gate } = LAND_ELEMENTS[id];
  return { id, label, symbol, ...(movable && { movable }), ...(gate && { caution: gate }), ...overrides };
}

export function canvasLandElement(elementId, alias = elementId, label = LAND_ELEMENTS[elementId].label) {
  const { kind, gate, collection } = LAND_ELEMENTS[elementId];
  return { id: `land:${alias}`, elementId, label, kind, gate, collection, family: "land" };
}
