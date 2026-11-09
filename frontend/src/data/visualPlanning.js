// Visual planning vocabulary for Eden Designer.
// These are editable concept symbols, not surveyed construction drawings or universal recipes.

export const VISUAL_LAYERS = [
  { id: "food_row", label: "Food-forest / syntropic row", tone: "#2F5D3A", width: 6 },
  { id: "biomass", label: "Biomass / support strip", tone: "#8A6B3F", width: 10 },
  { id: "water", label: "Water / infiltration concept", tone: "#3B7B7E", width: 5, caution: "concept-only" },
  { id: "conveyance", label: "Graded water-conveyance concept", tone: "#527F9A", width: 4, caution: "survey before construction" },
  { id: "path", label: "Path / access", tone: "#C9A26B", width: 8 },
  { id: "fence", label: "Fence / managed boundary", tone: "#6D5A45", width: 4 },
  { id: "habitat", label: "Habitat / wild edge", tone: "#6B8F5A", width: 9 },
  { id: "note", label: "Free sketch / note", tone: "#664C3C", width: 3 },
];

export const ELEMENT_CATEGORIES = [
  {
    id: "food",
    label: "Food + growing",
    items: [
      { id: "tree_guild", label: "Tree guild / island", symbol: "island" },
      { id: "raised_bed", label: "Raised bed", symbol: "bed" },
      { id: "nursery", label: "Nursery / propagation", symbol: "nursery" },
      { id: "greenhouse", label: "Greenhouse / tunnel", symbol: "greenhouse" },
      { id: "trellis", label: "Trellis / climber frame", symbol: "trellis" },
    ],
  },
  {
    id: "animals",
    label: "Animals + fertility",
    items: [
      { id: "chicken_coop", label: "Chicken coop", symbol: "coop" },
      { id: "chicken_tractor", label: "Mobile chicken tractor", symbol: "tractor", movable: true },
      { id: "duck_shelter", label: "Duck shelter / night house", symbol: "duck" },
      { id: "paddock", label: "Managed paddock", symbol: "paddock" },
      { id: "beehives", label: "Beehives / pollinator station", symbol: "hives" },
    ],
  },
  {
    id: "water",
    label: "Water + earth",
    caution: "Concepts must be field-checked before ground is changed. Level infiltration and graded conveyance are different tools.",
    items: [
      { id: "pond", label: "Pond / basin concept", symbol: "pond", caution: "water" },
      { id: "tank", label: "Water tank", symbol: "tank" },
      { id: "swale", label: "Level contour swale", symbol: "swale", caution: "water" },
      { id: "graded_diversion", label: "Graded diversion / conveyance", symbol: "overflow", caution: "water" },
      { id: "half_moon", label: "Half-moon planting basin", symbol: "halfmoon", caution: "water" },
      { id: "overflow", label: "Safe overflow / spillway concept", symbol: "overflow", caution: "water" },
    ],
  },
  {
    id: "access",
    label: "Access + infrastructure",
    items: [
      { id: "house", label: "House / building", symbol: "building" },
      { id: "shed", label: "Shed / tool store", symbol: "shed" },
      { id: "compost", label: "Compost area", symbol: "compost" },
      { id: "worm_farm", label: "Worm farm", symbol: "worms" },
      { id: "gate", label: "Gate", symbol: "gate" },
      { id: "parking", label: "Parking / turning area", symbol: "parking" },
    ],
  },
  {
    id: "ecology",
    label: "Ecology + resilience",
    items: [
      { id: "windbreak", label: "Windbreak / shelterbelt", symbol: "windbreak" },
      { id: "hedgerow", label: "Edible / habitat hedgerow", symbol: "hedge" },
      { id: "pollinator", label: "Pollinator patch", symbol: "flowers" },
      { id: "biomass_bank", label: "Biomass bank", symbol: "biomass" },
      { id: "wild_zone", label: "Wild / low-disturbance zone", symbol: "wild" },
      { id: "fire_access", label: "Fire-aware access / maintenance zone", symbol: "fire_access", caution: "fire" },
    ],
  },
];

export const DESIGN_CONCEPTS = [
  {
    id: "one_row",
    title: "Start with one row",
    subtitle: "The smallest useful food-forest experiment",
    truth: "Best when you want learning before scale.",
    marks: [
      { type: "stroke", layer: "food_row", points: [[120,330],[250,310],[380,320],[510,295],[650,305],[820,285]] },
      { type: "stroke", layer: "biomass", points: [[120,360],[250,340],[380,350],[510,325],[650,335],[820,315]] },
    ],
  },
  {
    id: "contour_bands",
    title: "Contour-following bands",
    subtitle: "Rows responding to landform instead of a ruler",
    truth: "Useful where slope and access suggest contour-aligned planting. Water implications still need field checking.",
    marks: [
      { type: "stroke", layer: "food_row", points: [[80,220],[210,190],[360,205],[520,180],[700,205],[900,175]] },
      { type: "stroke", layer: "food_row", points: [[70,345],[220,315],[370,330],[535,305],[710,328],[920,300]] },
      { type: "stroke", layer: "path", points: [[70,455],[220,430],[390,440],[560,420],[740,445],[930,420]] },
    ],
  },
  {
    id: "island_guilds",
    title: "Food-forest islands",
    subtitle: "Regenerate around existing trees or care points",
    truth: "Useful when water, labour or existing trees favour concentrated islands rather than full-field planting.",
    elements: [
      { type: "tree_guild", x: 250, y: 250 },
      { type: "tree_guild", x: 510, y: 360 },
      { type: "tree_guild", x: 760, y: 225 },
    ],
  },
  {
    id: "half_moons",
    title: "Half-moon planting concepts",
    subtitle: "Curved catchment forms around plants",
    truth: "Visual concept only. Any earth-shaping or altered runoff needs site-specific field review.",
    elements: [
      { type: "half_moon", x: 260, y: 270 },
      { type: "half_moon", x: 520, y: 360 },
      { type: "half_moon", x: 760, y: 245 },
    ],
  },
  {
    id: "kitchen_garden",
    title: "Kitchen garden + raised beds",
    subtitle: "Compact access, compost and daily harvest",
    truth: "Keep high-care crops close to the paths and resources you actually use.",
    elements: [
      { type: "raised_bed", x: 330, y: 240 },
      { type: "raised_bed", x: 500, y: 240 },
      { type: "raised_bed", x: 330, y: 365 },
      { type: "raised_bed", x: 500, y: 365 },
      { type: "compost", x: 680, y: 330 },
    ],
  },
  {
    id: "chicken_alley",
    title: "Syntropic row + mobile chickens",
    subtitle: "A movable fertility and disturbance layer",
    truth: "Chicken tractors can support cycling and weed/pest management, but timing, stocking, shade, predator safety and plant protection matter.",
    marks: [
      { type: "stroke", layer: "food_row", points: [[100,260],[260,250],[430,255],[600,245],[790,250],[920,240]] },
      { type: "stroke", layer: "food_row", points: [[100,430],[260,420],[430,425],[600,415],[790,420],[920,410]] },
    ],
    elements: [ { type: "chicken_tractor", x: 500, y: 335 } ],
  },
  {
    id: "swale_cascade",
    title: "Contour swale cascade",
    subtitle: "Level infiltration with deliberate safe overflows",
    truth: "A permaculture infiltration swale is level on contour. Overflow routes are separate design decisions and must be field-checked.",
    marks: [
      { type: "stroke", layer: "water", points: [[90,190],[230,160],[390,175],[545,150],[710,170],[910,145]] },
      { type: "stroke", layer: "conveyance", points: [[835,150],[790,235],[735,300]] },
      { type: "stroke", layer: "water", points: [[80,330],[230,300],[400,315],[565,292],[735,310],[920,286]] },
    ],
  },
  {
    id: "swale_pond_overflow",
    title: "Swale → pond → lower spread",
    subtitle: "Capture, store and give excess water a planned path",
    truth: "Ponds, embankments and spillways are high-consequence works. This is a relationship diagram, never construction approval.",
    marks: [
      { type: "stroke", layer: "water", points: [[80,180],[220,155],[365,165],[505,145]] },
      { type: "stroke", layer: "conveyance", points: [[505,145],[590,220],[650,285]] },
      { type: "stroke", layer: "conveyance", points: [[730,310],[790,390],[870,440]] },
      { type: "stroke", layer: "water", points: [[540,470],[700,450],[885,460]] },
    ],
    elements: [ { type: "pond", x: 690, y: 300 } ],
  },
  {
    id: "zigzag_spreading",
    title: "Zig-zag water-spreading idea",
    subtitle: "A visual sequence, not a universal grade",
    truth: "Each segment must be identified as level infiltration, graded conveyance, access drainage or overflow before construction.",
    marks: [
      { type: "stroke", layer: "conveyance", points: [[120,150],[760,210],[250,315],[840,395],[340,510]] },
    ],
  },
];

export const VISUAL_PLANNING_TRUTH = [
  "A sketch is a thinking tool, not a survey.",
  "A permaculture infiltration swale is level/on contour; a deliberately graded feature is a diversion or conveyance line and needs a verified outlet.",
  "Photos and aerials can hide slope, drainage, soil depth, utilities and seasonal water.",
  "Water and earthworks remain concept-only until field checked, surveyed where needed and professionally reviewed when risk or regulation requires it.",
  "Planting patterns are adapted to climate, succession, access, fire context and management capacity.",
  "Use imagery you own or are licensed to use and keep required map/imagery attribution visible.",
];

export function findElement(id) {
  for (const category of ELEMENT_CATEGORIES) {
    const found = category.items.find(x => x.id === id);
    if (found) return { ...found, category: category.id };
  }
  return null;
}
