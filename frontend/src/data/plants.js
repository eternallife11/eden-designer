// 16 curated Central-Portugal-appropriate plant records (editorial demonstration set).
// Evidence categories per Eden brief: Established, Practitioner Observation, Emerging Hypothesis.

export const STRATA = ["Emergent", "High", "Medium", "Low", "Ground"];
export const LIFECYCLES = ["Pioneer", "Secondary", "Climax"]; // simplified for MVP row

export const PLANTS = [
  { id: "p01", latin: "Olea europaea", common: "Olive", stratum: "High", lifecycle: "Climax", uses: ["Food (oil)", "Windbreak"], water: "Low", sun: "Full sun", notes: "Regional staple; tolerates poor soils.", evidence: "Established" },
  { id: "p02", latin: "Ficus carica", common: "Fig", stratum: "Medium", lifecycle: "Secondary", uses: ["Food", "Shade"], water: "Low–Med", sun: "Full sun", notes: "Vigorous suckerer; prune for form.", evidence: "Established" },
  { id: "p03", latin: "Ceratonia siliqua", common: "Carob", stratum: "High", lifecycle: "Climax", uses: ["Food (pods)", "Fodder"], water: "Very low", sun: "Full sun", notes: "Slow, drought-hardy legume tree.", evidence: "Established" },
  { id: "p04", latin: "Quercus suber", common: "Cork oak", stratum: "Emergent", lifecycle: "Climax", uses: ["Cork (long-cycle)", "Habitat"], water: "Very low", sun: "Full sun", notes: "Protected in Portugal — legal check required.", evidence: "Established", protected: true },
  { id: "p05", latin: "Arbutus unedo", common: "Strawberry tree", stratum: "Medium", lifecycle: "Secondary", uses: ["Food", "Pollinator"], water: "Low", sun: "Sun/part shade", notes: "Late-autumn nectar source.", evidence: "Established" },
  { id: "p06", latin: "Punica granatum", common: "Pomegranate", stratum: "Medium", lifecycle: "Secondary", uses: ["Food", "Hedge"], water: "Low–Med", sun: "Full sun", notes: "Handles reflected heat well.", evidence: "Established" },
  { id: "p07", latin: "Morus nigra", common: "Black mulberry", stratum: "High", lifecycle: "Secondary", uses: ["Food", "Shade"], water: "Med", sun: "Full sun", notes: "Deep summer shade; leaf-drop for soil.", evidence: "Established" },
  { id: "p08", latin: "Vitis vinifera", common: "Grape vine", stratum: "Low", lifecycle: "Secondary", uses: ["Food"], water: "Low", sun: "Full sun", notes: "Trellis or tree-supported (parreira).", evidence: "Established" },
  { id: "p09", latin: "Rosmarinus officinalis", common: "Rosemary", stratum: "Low", lifecycle: "Pioneer", uses: ["Culinary", "Pollinator"], water: "Very low", sun: "Full sun", notes: "Winter nectar for bees.", evidence: "Established" },
  { id: "p10", latin: "Lavandula stoechas", common: "French lavender", stratum: "Low", lifecycle: "Pioneer", uses: ["Aromatic", "Pollinator"], water: "Very low", sun: "Full sun", notes: "Native cistus-lavender scrub companion.", evidence: "Established" },
  { id: "p11", latin: "Cistus ladanifer", common: "Gum rockrose", stratum: "Low", lifecycle: "Pioneer", uses: ["Cover", "Fire ecology"], water: "None once set", sun: "Full sun", notes: "Fire-adapted — check local fire strategy.", evidence: "Practitioner Observation" },
  { id: "p12", latin: "Medicago sativa", common: "Alfalfa (lucerne)", stratum: "Ground", lifecycle: "Pioneer", uses: ["N-fix", "Fodder"], water: "Med", sun: "Full sun", notes: "Deep taproot; cut-and-drop biomass.", evidence: "Established" },
  { id: "p13", latin: "Trifolium subterraneum", common: "Subterranean clover", stratum: "Ground", lifecycle: "Pioneer", uses: ["N-fix", "Cover"], water: "Rain-fed", sun: "Sun/part shade", notes: "Self-seeding winter cover for Mediterranean.", evidence: "Established" },
  { id: "p14", latin: "Vicia villosa", common: "Hairy vetch", stratum: "Ground", lifecycle: "Pioneer", uses: ["N-fix", "Biomass"], water: "Rain-fed", sun: "Full sun", notes: "Autumn-sown chop-and-drop.", evidence: "Established" },
  { id: "p15", latin: "Cynara cardunculus", common: "Cardoon", stratum: "Low", lifecycle: "Secondary", uses: ["Food", "Biomass"], water: "Low", sun: "Full sun", notes: "Powerful biomass; monitor spread.", evidence: "Practitioner Observation" },
  { id: "p16", latin: "Prunus dulcis", common: "Almond", stratum: "High", lifecycle: "Secondary", uses: ["Food", "Pollinator"], water: "Low–Med", sun: "Full sun", notes: "Early spring nectar; frost-sensitive flower.", evidence: "Established" },
];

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
