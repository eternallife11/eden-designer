// Curated Central-Portugal-appropriate plant records (editorial demonstration set).
// Evidence categories per Eden brief: Established, Practitioner Observation, Emerging Hypothesis.
// Inspector fields are derived from established horticultural knowledge for these well-known
// Mediterranean species; where a claim is uncertain it is marked by `evidence`. Nothing is invented.

export const STRATA = ["Emergent", "High", "Medium", "Low", "Ground"];
export const LIFECYCLES = ["Pioneer", "Secondary", "Climax"]; // simplified for MVP row

// Canonical function badges used across the app.
export const FUNCTION_BADGES = {
  FOOD: { key: "FOOD", label: "Food", tone: "#C97455" },
  BIOMASS: { key: "BIOMASS", label: "Biomass", tone: "#8A6B3F" },
  SHADE: { key: "SHADE", label: "Shade", tone: "#2F5D3A" },
  POLLINATOR: { key: "POLLINATOR", label: "Pollinator", tone: "#C88BA0" },
  HABITAT: { key: "HABITAT", label: "Habitat", tone: "#6B8F5A" },
  GROUND_COVER: { key: "GROUND_COVER", label: "Ground cover", tone: "#9DBE7E" },
  N_FIX: { key: "N_FIX", label: "Nitrogen fixation", tone: "#3B7B7E" },
  NURSE: { key: "NURSE", label: "Nurse / support", tone: "#6E8A5E" },
  WINDBREAK: { key: "WINDBREAK", label: "Windbreak", tone: "#4A6E3C" },
};

export const PLANTS = [
  { id: "p01", latin: "Olea europaea", common: "Olive", stratum: "High", lifecycle: "Climax", symbol: "tree", treeKind: "olive",
    uses: ["Food (oil)", "Windbreak"], functions: ["FOOD", "WINDBREAK", "SHADE"], water: "Low", sun: "Full sun",
    notes: "Regional staple; tolerates poor soils.", whyFit: "The productive climax anchor of a Central-Portugal design; old groves are the starting point of most regenerations here.",
    establishment: "Plant potted or bare-root trees in the wet season (autumn\u2013winter). Water the first two summers, then wean off.",
    management: "Prune to an open vase for light and airflow. Old trees respond well to careful rejuvenation pruning over several years.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p02", latin: "Ficus carica", common: "Fig", stratum: "Medium", lifecycle: "Secondary", symbol: "tree", treeKind: "fig",
    uses: ["Food", "Shade"], functions: ["FOOD", "SHADE"], water: "Low\u2013Med", sun: "Full sun",
    notes: "Vigorous suckerer; prune for form.", whyFit: "Fast summer shade and reliable fruit in hot, dry ground with little care.",
    establishment: "Roots easily from hardwood cuttings in winter. Tolerates poor soil once established.",
    management: "Prune in late winter for form; remove excess suckers. Mulch to hold moisture.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p03", latin: "Ceratonia siliqua", common: "Carob", stratum: "High", lifecycle: "Climax", symbol: "tree", treeKind: "carob",
    uses: ["Food (pods)", "Fodder"], functions: ["FOOD", "HABITAT", "WINDBREAK"], water: "Very low", sun: "Full sun",
    notes: "Slow, drought-hardy legume tree.", whyFit: "An exceptionally drought-hardy long-cycle tree for the driest edges; evergreen shelter and pods.",
    establishment: "Slow from seed; plant in the wet season and protect from hard frost when young.",
    management: "Very low input once established. Male and female trees are separate \u2014 plan for pollination.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p04", latin: "Quercus suber", common: "Cork oak", stratum: "Emergent", lifecycle: "Climax", symbol: "tree", treeKind: "cork",
    uses: ["Cork (long-cycle)", "Habitat"], functions: ["HABITAT", "SHADE"], water: "Very low", sun: "Full sun",
    notes: "Protected in Portugal \u2014 legal check required.", whyFit: "The emergent long-cycle layer and keystone habitat tree of the region \u2014 build the design around existing ones.",
    establishment: "Very slow. Existing trees are protected; do not plan works nearby without legal advice.",
    management: "Minimal. Cork harvest is a long-cycle, regulated activity. Keep root zones undisturbed.",
    evidence: "Established", protected: true, fire_role: "retardant" },
  { id: "p05", latin: "Arbutus unedo", common: "Strawberry tree", stratum: "Medium", lifecycle: "Secondary", symbol: "tree", treeKind: "strawberry",
    uses: ["Food", "Pollinator"], functions: ["FOOD", "POLLINATOR", "HABITAT"], water: "Low", sun: "Sun/part shade",
    notes: "Late-autumn nectar source.", whyFit: "Native, fire-milder evergreen giving late-season nectar and fruit for people and wildlife.",
    establishment: "Plant in the wet season; tolerates part shade and acid soils. Slow but steady.",
    management: "Little needed. Light shaping only. Fruit and flowers appear together in autumn.",
    evidence: "Established", fire_role: "moderate" },
  { id: "p06", latin: "Punica granatum", common: "Pomegranate", stratum: "Medium", lifecycle: "Secondary", symbol: "shrub", treeKind: "pomegranate",
    uses: ["Food", "Hedge"], functions: ["FOOD"], water: "Low\u2013Med", sun: "Full sun",
    notes: "Handles reflected heat well.", whyFit: "Thrives against warm walls and reflected heat; doubles as a productive hedge layer.",
    establishment: "Easy from cuttings. Plant in the wet season; fruits best with a warm, sunny position.",
    management: "Prune to a few main stems or grow as a hedge. Thin fruit for size.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p07", latin: "Morus nigra", common: "Black mulberry", stratum: "High", lifecycle: "Secondary", symbol: "tree", treeKind: "mulberry",
    uses: ["Food", "Shade"], functions: ["FOOD", "SHADE", "BIOMASS"], water: "Med", sun: "Full sun",
    notes: "Deep summer shade; leaf-drop for soil.", whyFit: "Generous summer shade and fruit; heavy autumn leaf-drop feeds the soil beneath.",
    establishment: "Plant in the wet season with reliable first-summer water. Long-lived.",
    management: "Prune in full winter dormancy only (bleeds sap otherwise). Sweep or mulch leaf fall in place.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p08", latin: "Vitis vinifera", common: "Grape vine", stratum: "Low", lifecycle: "Secondary", symbol: "climber",
    uses: ["Food"], functions: ["FOOD"], water: "Low", sun: "Full sun",
    notes: "Trellis or tree-supported (parreira).", whyFit: "Classic Iberian layer \u2014 climbs trellis or a supporting tree, giving fruit and summer shade.",
    establishment: "Plant dormant in winter against a support. Deep-rooting and drought-tolerant once set.",
    management: "Winter-prune to spurs or canes. Summer-trim for airflow to reduce mildew.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p09", latin: "Rosmarinus officinalis", common: "Rosemary", stratum: "Low", lifecycle: "Pioneer", symbol: "herb",
    uses: ["Culinary", "Pollinator"], functions: ["POLLINATOR"], water: "Very low", sun: "Full sun",
    notes: "Winter nectar for bees. Keep away from structures \u2014 volatile oils.",
    whyFit: "Tough pioneer for dry edges and winter pollinator forage \u2014 sited away from buildings.",
    establishment: "Easy from cuttings. Needs sharp drainage and full sun; no summer water once set.",
    management: "Light trim after flowering. Do not plant as a fuel ladder against walls.",
    evidence: "Established", fire_role: "fuel_risk" },
  { id: "p10", latin: "Lavandula stoechas", common: "French lavender", stratum: "Low", lifecycle: "Pioneer", symbol: "herb",
    uses: ["Aromatic", "Pollinator"], functions: ["POLLINATOR"], water: "Very low", sun: "Full sun",
    notes: "Native cistus-lavender scrub companion. Volatile oils \u2014 keep clear of buildings.",
    whyFit: "Native scrub pioneer and strong pollinator draw for the dry, open layer \u2014 away from structures.",
    establishment: "From cuttings or plugs into free-draining soil. Full sun, no summer irrigation.",
    management: "Shear lightly after flowering to keep dense. Keep clear of building fuel zones.",
    evidence: "Established", fire_role: "fuel_risk" },
  { id: "p11", latin: "Cistus ladanifer", common: "Gum rockrose", stratum: "Low", lifecycle: "Pioneer", symbol: "shrub",
    uses: ["Cover", "Fire ecology"], functions: ["GROUND_COVER", "HABITAT"], water: "None once set", sun: "Full sun",
    notes: "Fire-adapted \u2014 highly flammable. Do not use near homes or ladder-fuel positions.",
    whyFit: "A native soil-holding pioneer for degraded ground \u2014 placed well away from homes and ladder-fuel positions.",
    establishment: "Self-seeds readily on disturbed, poor soil. No inputs needed.",
    management: "Treat as temporary cover; expect it to be succeeded. Keep out of defensible space.",
    evidence: "Practitioner Observation", fire_role: "fuel_risk" },
  { id: "p12", latin: "Medicago sativa", common: "Alfalfa (lucerne)", stratum: "Ground", lifecycle: "Pioneer", symbol: "ground",
    uses: ["N-fix", "Fodder"], functions: ["N_FIX", "BIOMASS", "GROUND_COVER"], water: "Med", sun: "Full sun",
    notes: "Deep taproot; cut-and-drop biomass. Kept green, acts as a moist low fuel-load ground.",
    whyFit: "A deep-rooted nitrogen-fixing biomass engine \u2014 chop-and-drop fertility and a moist, low-fuel green layer.",
    establishment: "Sow into prepared ground in the wet season. Deep taproot reaches summer moisture.",
    management: "Cut several times a year and drop as mulch. Keep green near structures to lower fuel load.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p13", latin: "Trifolium subterraneum", common: "Subterranean clover", stratum: "Ground", lifecycle: "Pioneer", symbol: "ground",
    uses: ["N-fix", "Cover"], functions: ["N_FIX", "GROUND_COVER"], water: "Rain-fed", sun: "Sun/part shade",
    notes: "Self-seeding winter cover. Cure short in summer to reduce fine fuel.",
    whyFit: "Self-seeding winter living cover that fixes nitrogen and protects soil through the rains.",
    establishment: "Broadcast-sow in autumn; germinates with the rains and self-seeds thereafter.",
    management: "Let it set seed, then graze or cut short for summer to reduce fine fuel.",
    evidence: "Established", fire_role: "moderate" },
  { id: "p14", latin: "Vicia villosa", common: "Hairy vetch", stratum: "Ground", lifecycle: "Pioneer", symbol: "ground",
    uses: ["N-fix", "Biomass"], functions: ["N_FIX", "BIOMASS"], water: "Rain-fed", sun: "Full sun",
    notes: "Autumn-sown chop-and-drop. Manage residue in summer.",
    whyFit: "Fast autumn-sown nitrogen and biomass to prime soil before or between plantings.",
    establishment: "Sow in autumn, often with a cereal nurse. Scrambling habit.",
    management: "Chop-and-drop at flowering for a nitrogen-rich mulch. Manage dry residue in summer.",
    evidence: "Established", fire_role: "moderate" },
  { id: "p15", latin: "Cynara cardunculus", common: "Cardoon", stratum: "Low", lifecycle: "Secondary", symbol: "herb",
    uses: ["Food", "Biomass"], functions: ["FOOD", "BIOMASS", "POLLINATOR"], water: "Low", sun: "Full sun",
    notes: "Powerful biomass; monitor spread. Dries to high fuel load.",
    whyFit: "A dramatic biomass and edible/pollinator plant for the low layer \u2014 watched for spread and dry-season fuel.",
    establishment: "From seed or division. Very drought-tolerant once its deep roots are down.",
    management: "Cut spent stalks for biomass before they dry to fuel. Deadhead to limit self-seeding.",
    evidence: "Practitioner Observation", fire_role: "fuel_risk" },
  { id: "p16", latin: "Prunus dulcis", common: "Almond", stratum: "High", lifecycle: "Secondary", symbol: "tree", treeKind: "almond",
    uses: ["Food", "Pollinator"], functions: ["FOOD", "POLLINATOR"], water: "Low\u2013Med", sun: "Full sun",
    notes: "Early spring nectar; frost-sensitive flower.", whyFit: "Early spring blossom for pollinators and an early nut crop on dry ground.",
    establishment: "Plant in the wet season. Very early flowering \u2014 avoid frost pockets.",
    management: "Prune in summer to reduce disease. Thin crowded branches for light.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p17", latin: "Atriplex halimus", common: "Mediterranean saltbush", stratum: "Medium", lifecycle: "Pioneer", symbol: "shrub",
    uses: ["Firebreak hedge", "Fodder", "Windbreak"], functions: ["WINDBREAK", "HABITAT", "NURSE"], water: "Very low", sun: "Full sun",
    notes: "Traditional Mediterranean living firebreak; salty leaves stay moist through summer. Kept short and dense as a green hedge on the windward edge.",
    whyFit: "A traditional living-firebreak and windbreak hedge \u2014 salty, moisture-holding leaves on the windward edge.",
    establishment: "Fast from cuttings; thrives on poor, saline and dry soils. Quick nurse shelter.",
    management: "Clip to keep dense and green as a low hedge. Coppices well.",
    evidence: "Practitioner Observation", fire_role: "firebreak" },
  { id: "p18", latin: "Opuntia ficus-indica", common: "Prickly pear (spineless cvs)", stratum: "Medium", lifecycle: "Secondary", symbol: "shrub",
    uses: ["Firebreak hedge", "Food (fruit + pads)", "Fodder"], functions: ["FOOD", "WINDBREAK"], water: "Very low", sun: "Full sun",
    notes: "Classical Iberian firebreak. Very high moisture pads. Use spineless cultivars near people; check invasiveness locally.",
    whyFit: "A classical Iberian living firebreak with very high moisture pads, plus fruit \u2014 use spineless cultivars.",
    establishment: "Root a single pad laid on the soil. Extremely drought-tolerant.",
    management: "Contain spread; remove pads to control size. Check local invasiveness rules.",
    evidence: "Practitioner Observation", fire_role: "firebreak" },
];

export const PLANT_MAP = Object.fromEntries(PLANTS.map(p => [p.id, p]));

export function functionsFor(plant) {
  return (plant?.functions || []).map(k => FUNCTION_BADGES[k]).filter(Boolean);
}

// Derived, honest "what happens later" from life-cycle role.
const LATER = {
  Pioneer: "Fast and early \u2014 meant to do its work then be cut back, thinned or shaded out as the system matures. Do not expect it to last.",
  Secondary: "Fills the mid-succession for many productive years, then is gradually thinned or shaded as the climax layer rises above it.",
  Climax: "A long-term anchor of the mature system \u2014 slow to establish, then present for decades.",
};
export function whatLater(plant) {
  return LATER[plant?.lifecycle] || LATER.Secondary;
}

// Alternatives = other curated plants sharing the same stratum (computed, never invented).
export function alternativesFor(plant, limit = 4) {
  if (!plant) return [];
  return PLANTS.filter(p => p.id !== plant.id && p.stratum === plant.stratum).slice(0, limit);
}

export const DEFAULT_SYNTROPIC_ROW = {
  name: "Mediterranean orchard row (demo)",
  spacing_m: 4,
  length_m: 24,
  members: [
    { plantId: "p04", role: "Emergent long-cycle", spacing: 12, note: "Legal check for cork oak" },
    { plantId: "p01", role: "High productive", spacing: 6, note: "Main yield" },
    { plantId: "p06", role: "Medium fruit", spacing: 3, note: "Fill lower canopy" },
    { plantId: "p09", role: "Low aromatic", spacing: 1, note: "Pollinator + pest confusion" },
    { plantId: "p13", role: "Ground cover", spacing: 0.2, note: "Winter nitrogen + biomass" },
  ],
};
