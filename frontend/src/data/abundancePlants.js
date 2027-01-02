import { FRUIT_NUT_PLANTS } from "@/data/plantPacks/fruitNut";
import { BERRY_SUPPORT_PLANTS } from "@/data/plantPacks/berriesSupport";
import { PERENNIAL_SPECIALTY_PLANTS } from "@/data/plantPacks/perennialsSpecialty";
import { COMMUNITY_STAPLE_PLANTS } from "@/data/plantPacks/communityStaples";
import { HERB_PLANTS } from "@/data/plantPacks/herbs";
import { LIVING_COVER_PLANTS } from "@/data/plantPacks/livingCovers";
import { BIOMASS_ENGINE_PLANTS } from "@/data/plantPacks/biomassEngines";

// Mediterranean Abundance Palette
//
// Temperature numbers are conservative editorial DESIGN FILTERS, not lethal-temperature promises.
// Actual survival depends on cultivar/rootstock, plant age, cold duration, wind, soil moisture,
// drainage, shelter, acclimation and the exact microclimate. Annual crops use the number mainly
// to signal the temperature at which that season's crop should no longer be expected to perform.
//
// This first pack is Central/South Portugal-aware but remains useful as a general Mediterranean
// library. Location never substitutes for actual site observation.

export const CLIMATE_BANDS = {
  COLD_MED: {
    id: "COLD_MED",
    label: "Cold Mediterranean / inland frost",
    short: "Cold Med",
    minC: -12,
    maxC: -5,
    portugal: "Interior, elevation and frost-pocket contexts; parts of Central/North inland Portugal.",
    note: "Design for regular winter frost and occasional harder cold. Choose cultivar/rootstock from local evidence.",
  },
  COOL_MED: {
    id: "COOL_MED",
    label: "Cool Mediterranean",
    short: "Cool Med",
    minC: -6,
    maxC: -1,
    portugal: "Many Central Portugal sites outside the hardest frost pockets.",
    note: "Winter frost is possible; heat and summer drought can still be strong.",
  },
  MILD_MED: {
    id: "MILD_MED",
    label: "Mild Mediterranean",
    short: "Mild Med",
    minC: -2,
    maxC: 3,
    portugal: "Sheltered central/coastal sites and many mild low-elevation areas.",
    note: "Light frost can occur. Tender subtropicals still need local shelter assessment.",
  },
  WARM_MED: {
    id: "WARM_MED",
    label: "Warm Mediterranean / subtropical edge",
    short: "Warm Med",
    minC: 2,
    maxC: 7,
    portugal: "Warm Algarve, sheltered coastal or urban microclimates, and exceptional warm pockets.",
    note: "Tender subtropicals become more realistic, but cold snaps remain possible in many sites.",
  },
  FROST_FREE: {
    id: "FROST_FREE",
    label: "Frost-free / protected trial",
    short: "Frost-free",
    minC: 5,
    maxC: 12,
    portugal: "Exceptional protected microclimates, greenhouse/protected culture, or truly frost-free sites.",
    note: "Do not infer frost-free conditions from a postcode. Confirm the actual site.",
  },
};

export const ABUNDANCE_GROUPS = [
  { id: "FRUIT_NUT", label: "Fruit + nut trees", short: "Fruit + nuts" },
  { id: "SHRUB_BERRY", label: "Berries + productive shrubs", short: "Berries" },
  { id: "PERENNIAL_FOOD", label: "Perennial foods", short: "Perennials" },
  { id: "STAPLE", label: "Staples + resilient calories", short: "Staples" },
  { id: "COMMUNITY_GARDEN", label: "Community garden crops", short: "Garden crops" },
  { id: "CLIMBER", label: "Climbers + vertical crops", short: "Climbers" },
  { id: "HERB", label: "Herbs + flowers", short: "Herbs" },
  { id: "GROUND_COVER", label: "Living ground covers", short: "Ground cover" },
  { id: "BIOMASS_SUPPORT", label: "Biomass + support plants", short: "Support" },
  { id: "NATIVE", label: "Native / ecological support", short: "Ecological" },
  { id: "STRUCTURAL", label: "Structural trees", short: "Structure" },
  { id: "SPECIALTY_EXOTIC", label: "Specialty + warm-climate exotics", short: "Specialty" },
];

export const ABUNDANCE_COLLECTIONS = [
  { id: "BENJI_PICK", label: "Permie-picked by Benji", description: "A practical field-minded shortlist of plants Benji repeatedly reaches for in regenerative gardens, food forests and syntropic support layers." },
  { id: "PERMACULTURE", label: "Permaculture classics", description: "Widely used multifunctional plants. Function is shown before folklore companion claims." },
  { id: "MEDITERRANEAN_ABUNDANCE", label: "Mediterranean Abundance", description: "Fruit, nuts, herbs, pulses and resilient crops suited to Mediterranean seasons and dry summers." },
  { id: "COLD_MED", label: "Cold Mediterranean", description: "Plants that can enter the conversation for frostier inland/elevated Mediterranean sites." },
  { id: "WARM_MED", label: "Warm Mediterranean + exotics", description: "Tender fruits and warm-season species for sheltered mild sites, southern Portugal or protected culture." },
  { id: "COMMUNITY_GARDEN", label: "Community garden favourites", description: "Productive, teachable crops that make shared gardens generous and legible." },
  { id: "RAISED_BED", label: "Raised-bed favourites", description: "Crops and flowers that fit intensive kitchen-garden and raised-bed systems." },
  { id: "STAPLE_RESILIENCE", label: "Staples + resilience", description: "Calories, proteins and long-storage crops to move beyond garnish-level abundance." },
  { id: "SOIL_HEALTH", label: "Soil-health layer", description: "Living roots, nitrogen fixers, deep roots, cover and biomass for soil regeneration." },
  { id: "SYNTROPIC", label: "Syntropic support", description: "Fast-cycle biomass and support species for managed succession and chop-and-drop systems." },
  { id: "POLLINATOR", label: "Pollinator layer", description: "Flowering species that provide nectar/pollen and seasonal beauty." },
  { id: "NATIVE_SUPPORT", label: "Mediterranean ecological support", description: "Regional or Mediterranean ecological plants that can support habitat and resilience." },
  { id: "SPECIALTY", label: "Specialty crops", description: "Interesting high-value or unusual crops that need the right microclimate and management." },
  { id: "BIOMASS", label: "Biomass engines", description: "Plants chosen partly for rapid organic-matter production and cycling." },
  { id: "N_FIX", label: "Nitrogen-fixing support", description: "Plants used for biological nitrogen fixation or support roles, subject to actual soil and management context." },
  { id: "WATER_RESILIENCE", label: "Water + erosion support", description: "Plants that may help cover, infiltration or erosion-control strategies without replacing hydrological assessment." },
];

export const ABUNDANCE_SOURCE_NOTES = {
  rhs_verified: {
    label: "RHS spot verification",
    type: "Established horticultural guidance",
    url: "https://www.rhs.org.uk/",
    note: "Used for spot-checking hardiness/growing information on selected plants such as elder and comfrey. The app still treats temperature as an approximate site-design filter.",
  },
  pfaf_verified: {
    label: "Plants For A Future spot verification",
    type: "Public plant reference",
    url: "https://pfaf.org/",
    note: "Used for spot-checking selected less-common species such as cranberry hibiscus. No PFAF database has been copied or scraped into Eden.",
  },
  eden_horticultural_synthesis: {
    label: "Awakening Eden horticultural synthesis",
    type: "Editorial synthesis",
    url: "",
    note: "Conservative synthesis of common horticultural ranges and Mediterranean practice. Temperature values are approximate filters and require local cultivar/nursery verification before final planting.",
  },
};

export const ABUNDANCE_PLANTS = [
  ...FRUIT_NUT_PLANTS,
  ...BERRY_SUPPORT_PLANTS,
  ...PERENNIAL_SPECIALTY_PLANTS,
  ...COMMUNITY_STAPLE_PLANTS,
  ...HERB_PLANTS,
  ...BIOMASS_ENGINE_PLANTS,
  ...LIVING_COVER_PLANTS,
];

export const ABUNDANCE_PLANT_MAP = Object.fromEntries(ABUNDANCE_PLANTS.map(p => [p.id, p]));

export function abundanceCollection(id) {
  return ABUNDANCE_COLLECTIONS.find(c => c.id === id);
}

export function abundanceGroup(id) {
  return ABUNDANCE_GROUPS.find(g => g.id === id);
}
