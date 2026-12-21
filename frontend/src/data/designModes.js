export const DESIGN_MODES = [
  {
    id: "syntropic",
    label: "Permaculture & Syntropic Food Forest",
    description: "Gardens, market garden beds, tree rows with support species, orchards, paths and fences on one plan, with lengths, plants and mulch counted.",
    groups: ["systems", "plants", "observe", "water", "soil", "animals", "land"],
    links: [["studio", "Draw gardens, rows, paths and fences"], ["syntropic", "Size planting rows"], ["contour-row", "Design a contour row"]],
  },
  {
    id: "water",
    label: "Water Retention Landscape",
    description: "Read how water moves, then explore ways to protect soil, slow runoff and store rain.",
    groups: ["observe", "water", "soil", "land", "plants", "systems", "animals"],
    links: [["map", "Read the land in Map Mode"], ["visual-plan", "Sketch water movement"]],
  },
  {
    id: "general",
    label: "General Eden Designer",
    description: "Bring gardens, access, shelter, animals and habitat together on one plan.",
    groups: ["land", "plants", "animals", "soil", "water", "observe", "systems"],
    links: [["map", "Open property map"], ["visual-plan", "Sketch on a photo"], ["studio", "Open the design studio"]],
  },
];

export function getDesignMode(id) {
  return DESIGN_MODES.find(mode => mode.id === id) || DESIGN_MODES[2];
}
