// The visual DESIGN LIBRARY (palette). Small, beautiful, curated — not hundreds of objects.
// Each item is a "stamp": select it, then click the canvas to place.
import { PLANTS } from "@/data/plants";
import { SYSTEMS } from "@/data/systems";

// Plant stamps grouped by role, derived from the curated plant set.
function plantsBy(pred) {
  return PLANTS.filter(pred).map(p => ({
    id: `plant:${p.id}`, label: p.common, kind: p.symbol || "tree", plantId: p.id, gate: "fire", family: "plants",
  }));
}

export const PLANT_GROUPS = [
  { id: "trees", label: "Trees", items: plantsBy(p => p.symbol === "tree") },
  { id: "shrubs", label: "Shrubs", items: plantsBy(p => p.symbol === "shrub") },
  { id: "herbs", label: "Herbs", items: plantsBy(p => p.symbol === "herb") },
  { id: "climbers", label: "Climbers", items: plantsBy(p => p.symbol === "climber") },
  { id: "ground", label: "Ground & biomass", items: plantsBy(p => p.symbol === "ground") },
];

export const SYSTEM_ITEMS = SYSTEMS.map(s => ({
  id: `system:${s.id}`, label: s.title, kind: "system", systemId: s.id, gate: "fire", family: "systems",
}));

// Water + land stamps. Water/earthwork items are gated behind the safety acknowledgement.
export const LAND_ITEMS = [
  { id: "land:pond", label: "Pond concept", kind: "pond", gate: "water", family: "land" },
  { id: "land:swale", label: "Swale / infiltration", kind: "swale", gate: "water", family: "land" },
  { id: "land:keyline", label: "Keyline / rip-line", kind: "keyline", gate: "water", family: "land" },
  { id: "land:tank", label: "Water tank", kind: "tank", family: "land" },
  { id: "land:path", label: "Path", kind: "path", family: "land" },
  { id: "land:compost", label: "Compost", kind: "compost", family: "land" },
  { id: "land:building", label: "Building / structure", kind: "building", family: "land" },
  { id: "land:zone", label: "Zone", kind: "zone", gate: "fire", family: "land" },
  { id: "land:groundcover", label: "Ground cover area", kind: "groundcoverArea", family: "land" },
];

export const OBSERVATION_ITEM = { id: "obs", label: "Field observation", kind: "observation", family: "observe" };
