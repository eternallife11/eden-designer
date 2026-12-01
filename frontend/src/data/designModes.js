export const DESIGN_MODES = [
  {
    id: "syntropic",
    label: "Syntropic Food Forest",
    description: "Plan productive rows and islands with layers of food, support plants and living cover.",
    groups: ["systems", "plants", "observe", "water", "soil", "animals", "land"],
    links: [["contour-row", "Design a contour row"], ["syntropic", "Size planting rows"]],
  },
  {
    id: "water",
    label: "Permaculture & Water Retention",
    description: "Read how water moves, then explore ways to protect soil, slow runoff and store rain.",
    groups: ["observe", "water", "soil", "land", "plants", "systems", "animals"],
    links: [["map", "Read the land in Map Mode"], ["visual-plan", "Sketch water movement"]],
  },
  {
    id: "general",
    label: "General Eden Designer",
    description: "Bring gardens, access, shelter, animals and habitat together on one plan.",
    groups: ["land", "plants", "animals", "soil", "water", "observe", "systems"],
    links: [["map", "Open property map"], ["visual-plan", "Sketch on a photo"]],
  },
];

export function getDesignMode(id) {
  return DESIGN_MODES.find(mode => mode.id === id) || DESIGN_MODES[2];
}
