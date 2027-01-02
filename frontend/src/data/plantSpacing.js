// Planning spacing metadata for Eden Designer.
// These are editable design starting points, not biological or legal prescriptions.
// Cultivar/rootstock, mature canopy, pruning style, irrigation, machinery, fire context,
// soil, slope and the intended successional role can all justify wider or tighter spacing.

const OVERRIDES = {
  p01:{alongM:6,range:[5,8],basis:"Mediterranean orchard planning range",mode:"count"},
  p02:{alongM:5,range:[4,7],basis:"Fig canopy planning range",mode:"count"},
  p03:{alongM:7,range:[6,10],basis:"Long-cycle carob planning range",mode:"count"},
  p04:{alongM:10,range:[8,14],basis:"Long-cycle cork-oak planning range; legal/root-zone checks apply",mode:"count"},
  p05:{alongM:4,range:[3,5],basis:"Strawberry-tree planning range",mode:"count"},
  p06:{alongM:3,range:[2.5,4],basis:"Pomegranate shrub/tree planning range",mode:"count"},
  p07:{alongM:6,range:[5,8],basis:"Mulberry canopy planning range",mode:"count"},
  p08:{alongM:2.5,range:[1.5,3],basis:"Managed grape-vine planning range",mode:"count"},
  p09:{alongM:0.8,range:[0.6,1.2],basis:"Managed aromatic edge planning range",mode:"count"},
  p10:{alongM:0.7,range:[0.5,1],basis:"Lavender planning range",mode:"count"},
  p11:{alongM:1.2,range:[1,1.8],basis:"Temporary scrub/support spacing",mode:"count"},
  p12:{alongM:0.3,range:[0.2,0.4],basis:"Broadcast/drilled stand; use area/seeding rate for real orders",mode:"area"},
  p13:{alongM:0.2,range:[0.15,0.3],basis:"Living-cover equivalent only; use area/seeding rate for real orders",mode:"area"},
  p14:{alongM:0.2,range:[0.15,0.3],basis:"Green-manure equivalent only; use area/seeding rate for real orders",mode:"area"},
  p15:{alongM:1.2,range:[1,1.5],basis:"Cardoon biomass/food spacing",mode:"count"},
  p16:{alongM:5,range:[4,7],basis:"Almond orchard/food-forest planning range",mode:"count"},
  p17:{alongM:1.5,range:[1,2],basis:"Managed saltbush hedge/support spacing",mode:"count"},
  p18:{alongM:1.5,range:[1,2],basis:"Prickly-pear hedge/island planning range",mode:"count"},

  a40:{alongM:0.7,range:[0.5,1],basis:"Comfrey cut-and-drop clump spacing",mode:"count"},
  a41:{alongM:0.45,range:[0.3,0.6],basis:"Yarrow herb-layer spacing",mode:"count"},
  a42:{alongM:0.4,range:[0.3,0.6],basis:"Chicory/deep-rooted herb spacing",mode:"count"},
  a43:{alongM:0.2,range:[0.15,0.3],basis:"Cover-crop equivalent; use area/seeding rate for real orders",mode:"area"},
  a44:{alongM:0.2,range:[0.15,0.3],basis:"Cover-crop equivalent; use area/seeding rate for real orders",mode:"area"},
  a45:{alongM:0.25,range:[0.15,0.35],basis:"Fava-row equivalent; field seeding rate varies",mode:"area"},
  a46:{alongM:1.5,range:[1,2],basis:"Managed pigeon-pea support spacing",mode:"count"},
  a47:{alongM:2.5,range:[2,4],basis:"Heavily pruned tagasaste/support-tree spacing",mode:"count"},
  a48:{alongM:0.2,range:[0.1,0.3],basis:"Sunn-hemp stand equivalent; use area/seeding rate for real orders",mode:"area"},
  a49:{alongM:0.2,range:[0.15,0.3],basis:"Phacelia stand equivalent; use area/seeding rate for real orders",mode:"area"},
  a50:{alongM:0.2,range:[0.15,0.3],basis:"Buckwheat stand equivalent; use area/seeding rate for real orders",mode:"area"},
  a51:{alongM:0.5,range:[0.3,0.8],basis:"Sunflower biomass/pollinator spacing",mode:"count"},
  a52:{alongM:0.25,range:[0.15,0.4],basis:"Sorghum stand equivalent; use area/seeding rate for real orders",mode:"area"},
  a53:{alongM:0.2,range:[0.15,0.3],basis:"Vetiver hedge planning spacing; sterile material only where appropriate",mode:"count"},
  a103:{alongM:0.2,range:[0.15,0.35],basis:"Cowpea stand equivalent; use area/seeding rate for real orders",mode:"area"},
  a104:{alongM:0.25,range:[0.15,0.4],basis:"Sorghum-sudangrass stand equivalent; use area/seeding rate for real orders",mode:"area"},
  a105:{alongM:0.2,range:[0.15,0.3],basis:"Oat cover-crop equivalent; use area/seeding rate",mode:"area"},
  a106:{alongM:0.2,range:[0.15,0.3],basis:"Triticale cover-crop equivalent; use area/seeding rate",mode:"area"},
  a107:{alongM:0.2,range:[0.15,0.3],basis:"Rye cover-crop equivalent; use area/seeding rate",mode:"area"},
  a108:{alongM:0.5,range:[0.3,0.8],basis:"Lablab support/climber planning equivalent",mode:"area"},
  a109:{alongM:0.25,range:[0.15,0.35],basis:"White-lupin stand equivalent; use area/seeding rate",mode:"area"},
  a110:{alongM:0.2,range:[0.15,0.3],basis:"Burr-medic cover equivalent; use area/seeding rate",mode:"area"},
  a111:{alongM:0.35,range:[0.25,0.5],basis:"Sainfoin stand equivalent; use area/seeding rate",mode:"area"},
  a112:{alongM:0.2,range:[0.15,0.3],basis:"Italian-ryegrass stand equivalent; use area/seeding rate",mode:"area"},
};

const DEFAULTS = {
  tree_emergent:{alongM:10,range:[8,14],basis:"Generic emergent-tree planning range",mode:"count"},
  tree_high:{alongM:6,range:[5,8],basis:"Generic high-canopy planning range",mode:"count"},
  tree_medium:{alongM:4,range:[3,5],basis:"Generic medium-tree planning range",mode:"count"},
  shrub_medium:{alongM:2,range:[1.5,3],basis:"Generic productive/support shrub planning range",mode:"count"},
  shrub_low:{alongM:1.2,range:[0.8,1.8],basis:"Generic low-shrub planning range",mode:"count"},
  climber:{alongM:2.5,range:[1.5,3],basis:"Generic managed-climber planning range",mode:"count"},
  herb:{alongM:0.6,range:[0.3,1],basis:"Generic herbaceous planning range",mode:"count"},
  ground:{alongM:0.25,range:[0.15,0.4],basis:"Ground-cover equivalent; real orders should use area/seeding rate where relevant",mode:"area"},
};

function genericKey(plant={}) {
  if (plant.symbol === "climber") return "climber";
  if (plant.symbol === "ground") return "ground";
  if (plant.symbol === "herb") return "herb";
  if (plant.symbol === "shrub") return plant.stratum === "Low" ? "shrub_low" : "shrub_medium";
  if (plant.stratum === "Emergent") return "tree_emergent";
  if (plant.stratum === "High") return "tree_high";
  return "tree_medium";
}

export function spacingForPlant(plant) {
  if (!plant) return { ...DEFAULTS.herb, source:"generic" };
  const specific = OVERRIDES[plant.id];
  if (specific) return { ...specific, source:"species-planning" };
  return { ...DEFAULTS[genericKey(plant)], source:"growth-form-planning" };
}

export function spacingLabel(plant) {
  const s = spacingForPlant(plant);
  const [lo, hi] = s.range;
  if (s.mode === "area") return `${lo}-${hi} m equivalent; usually plan/sow by area`;
  return `${s.alongM} m starting point (${lo}-${hi} m context range)`;
}

export function spacingTruth(plant) {
  const s = spacingForPlant(plant);
  return `${s.basis}. Adjust for cultivar/rootstock, final canopy, pruning intensity, desired succession, machinery, access, water and fire context.`;
}
