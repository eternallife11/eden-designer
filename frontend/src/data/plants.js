// Eden Designer plant catalog: original contest-proven Mediterranean core + Abundance packs.
// Evidence categories stay visible. Temperature values on abundance records are conservative
// DESIGN FILTERS, never lethal-temperature guarantees.
import { ABUNDANCE_PLANTS } from "@/data/abundancePlants";

export const STRATA = ["Emergent", "High", "Medium", "Low", "Ground"];
export const LIFECYCLES = ["Pioneer", "Secondary", "Climax"];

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
  FODDER: { key: "FODDER", label: "Fodder", tone: "#8A6B3F" },
  EROSION_CONTROL: { key: "EROSION_CONTROL", label: "Erosion support", tone: "#3B7B7E" },
  AROMATIC: { key: "AROMATIC", label: "Aromatic", tone: "#8B6D9A" },
};

const CORE_PLANTS = [
  { id: "p01", latin: "Olea europaea", common: "Olive", stratum: "High", lifecycle: "Climax", symbol: "tree", treeKind: "olive",
    uses: ["Food (oil)", "Windbreak"], functions: ["FOOD", "WINDBREAK", "SHADE"], water: "Low", sun: "Full sun",
    notes: "Regional staple; tolerates poor soils.", whyFit: "The productive climax anchor of a Central-Portugal design; old groves are the starting point of many regenerations here.",
    establishment: "Plant potted or bare-root trees in the wet season (autumn–winter). Water the first two summers, then wean off.",
    management: "Prune to an open vase for light and airflow. Old trees respond well to careful rejuvenation pruning over several years.",
    evidence: "Established", fire_role: "retardant" },
  { id: "p02", latin: "Ficus carica", common: "Fig", stratum: "Medium", lifecycle: "Secondary", symbol: "tree", treeKind: "fig",
    uses: ["Food", "Shade"], functions: ["FOOD", "SHADE"], water: "Low–Med", sun: "Full sun",
    notes: "Vigorous suckerer; prune for form.", whyFit: "Fast summer shade and reliable fruit in hot, dry ground with little care.",
    establishment: "Roots easily from hardwood cuttings in winter. Tolerates poor soil once established.",
    management: "Prune in late winter for form; remove excess suckers. Mulch to hold moisture.", evidence: "Established", fire_role: "retardant" },
  { id: "p03", latin: "Ceratonia siliqua", common: "Carob", stratum: "High", lifecycle: "Climax", symbol: "tree", treeKind: "carob",
    uses: ["Food (pods)", "Fodder"], functions: ["FOOD", "HABITAT", "WINDBREAK"], water: "Very low", sun: "Full sun",
    notes: "Slow, drought-hardy legume tree.", whyFit: "An exceptionally drought-hardy long-cycle tree for the driest edges; evergreen shelter and pods.",
    establishment: "Slow from seed; plant in the wet season and protect from hard frost when young.",
    management: "Very low input once established. Male and female trees are separate — plan for pollination.", evidence: "Established", fire_role: "retardant" },
  { id: "p04", latin: "Quercus suber", common: "Cork oak", stratum: "Emergent", lifecycle: "Climax", symbol: "tree", treeKind: "cork",
    uses: ["Cork (long-cycle)", "Habitat"], functions: ["HABITAT", "SHADE"], water: "Very low", sun: "Full sun",
    notes: "Protected in Portugal — legal check required.", whyFit: "The emergent long-cycle layer and keystone habitat tree of the region — build the design around existing ones.",
    establishment: "Very slow. Existing trees are protected; do not plan works nearby without legal advice.",
    management: "Minimal. Cork harvest is a long-cycle, regulated activity. Keep root zones undisturbed.", evidence: "Established", protected: true, fire_role: "retardant" },
  { id: "p05", latin: "Arbutus unedo", common: "Strawberry tree", stratum: "Medium", lifecycle: "Secondary", symbol: "tree", treeKind: "strawberry",
    uses: ["Food", "Pollinator"], functions: ["FOOD", "POLLINATOR", "HABITAT"], water: "Low", sun: "Sun/part shade",
    notes: "Late-autumn nectar source.", whyFit: "Native, evergreen fruit and habitat tree giving late-season nectar and fruit for people and wildlife.",
    establishment: "Plant in the wet season; tolerates part shade and acid soils. Slow but steady.", management: "Little needed. Light shaping only. Fruit and flowers appear together in autumn.", evidence: "Established", fire_role: "moderate" },
  { id: "p06", latin: "Punica granatum", common: "Pomegranate", stratum: "Medium", lifecycle: "Secondary", symbol: "shrub", treeKind: "pomegranate",
    uses: ["Food", "Hedge"], functions: ["FOOD"], water: "Low–Med", sun: "Full sun", notes: "Handles reflected heat well.", whyFit: "Thrives against warm walls and reflected heat; doubles as a productive hedge layer.",
    establishment: "Easy from cuttings. Plant in the wet season; fruits best with a warm, sunny position.", management: "Prune to a few main stems or grow as a hedge. Thin fruit for size.", evidence: "Established", fire_role: "retardant" },
  { id: "p07", latin: "Morus nigra", common: "Black mulberry", stratum: "High", lifecycle: "Secondary", symbol: "tree", treeKind: "mulberry",
    uses: ["Food", "Shade"], functions: ["FOOD", "SHADE", "BIOMASS"], water: "Med", sun: "Full sun", notes: "Deep summer shade; leaf-drop for soil.", whyFit: "Generous summer shade and fruit; heavy autumn leaf-drop feeds the soil beneath.",
    establishment: "Plant in the wet season with reliable first-summer water. Long-lived.", management: "Prune in full winter dormancy only (bleeds sap otherwise). Sweep or mulch leaf fall in place.", evidence: "Established", fire_role: "retardant" },
  { id: "p08", latin: "Vitis vinifera", common: "Grape vine", stratum: "Low", lifecycle: "Secondary", symbol: "climber",
    uses: ["Food"], functions: ["FOOD"], water: "Low", sun: "Full sun", notes: "Trellis or tree-supported (parreira).", whyFit: "Classic Iberian layer — climbs trellis or a supporting tree, giving fruit and summer shade.",
    establishment: "Plant dormant in winter against a support. Deep-rooting and drought-tolerant once set.", management: "Winter-prune to spurs or canes. Summer-trim for airflow to reduce mildew.", evidence: "Established", fire_role: "retardant" },
  { id: "p09", latin: "Rosmarinus officinalis", common: "Rosemary", stratum: "Low", lifecycle: "Pioneer", symbol: "herb",
    uses: ["Culinary", "Pollinator"], functions: ["POLLINATOR", "AROMATIC"], water: "Very low", sun: "Full sun", notes: "Winter nectar for bees. Keep away from structures — volatile oils.",
    whyFit: "Tough pioneer for dry edges and winter pollinator forage — sited away from buildings.", establishment: "Easy from cuttings. Needs sharp drainage and full sun; no summer water once set.", management: "Light trim after flowering. Do not plant as a fuel ladder against walls.", evidence: "Established", fire_role: "fuel_risk" },
  { id: "p10", latin: "Lavandula stoechas", common: "French lavender", stratum: "Low", lifecycle: "Pioneer", symbol: "herb",
    uses: ["Aromatic", "Pollinator"], functions: ["POLLINATOR", "AROMATIC"], water: "Very low", sun: "Full sun", notes: "Native cistus-lavender scrub companion. Volatile oils — keep clear of buildings.",
    whyFit: "Native scrub pioneer and strong pollinator draw for the dry, open layer — away from structures.", establishment: "From cuttings or plugs into free-draining soil. Full sun, no summer irrigation.", management: "Shear lightly after flowering to keep dense. Keep clear of building fuel zones.", evidence: "Established", fire_role: "fuel_risk" },
  { id: "p11", latin: "Cistus ladanifer", common: "Gum rockrose", stratum: "Low", lifecycle: "Pioneer", symbol: "shrub",
    uses: ["Cover", "Fire ecology"], functions: ["GROUND_COVER", "HABITAT"], water: "None once set", sun: "Full sun", notes: "Fire-adapted — highly flammable. Do not use near homes or ladder-fuel positions.", whyFit: "A native soil-holding pioneer for degraded ground — placed well away from homes and ladder-fuel positions.",
    establishment: "Self-seeds readily on disturbed, poor soil. No inputs needed.", management: "Treat as temporary cover; expect it to be succeeded. Keep out of defensible space.", evidence: "Practitioner Observation", fire_role: "fuel_risk" },
  { id: "p12", latin: "Medicago sativa", common: "Alfalfa (lucerne)", stratum: "Ground", lifecycle: "Pioneer", symbol: "ground",
    uses: ["N-fix", "Fodder"], functions: ["N_FIX", "BIOMASS", "GROUND_COVER", "FODDER"], water: "Med", sun: "Full sun", notes: "Deep taproot; cut-and-drop biomass. Manage dry residue in summer.", whyFit: "A deep-rooted nitrogen-fixing biomass engine — chop-and-drop fertility and living roots.",
    establishment: "Sow into prepared ground in the wet season. Deep taproot reaches summer moisture.", management: "Cut several times a year and drop as mulch. Manage dry residue around structures.", evidence: "Established", fire_role: "retardant" },
  { id: "p13", latin: "Trifolium subterraneum", common: "Subterranean clover", stratum: "Ground", lifecycle: "Pioneer", symbol: "ground",
    uses: ["N-fix", "Cover"], functions: ["N_FIX", "GROUND_COVER"], water: "Rain-fed", sun: "Sun/part shade", notes: "Self-seeding winter cover. Cure short in summer to reduce fine fuel.", whyFit: "Self-seeding winter living cover that fixes nitrogen and protects soil through the rains.",
    establishment: "Broadcast-sow in autumn; germinates with the rains and self-seeds thereafter.", management: "Let it set seed, then graze or cut short for summer to reduce fine fuel.", evidence: "Established", fire_role: "moderate" },
  { id: "p14", latin: "Vicia villosa", common: "Hairy vetch", stratum: "Ground", lifecycle: "Pioneer", symbol: "ground",
    uses: ["N-fix", "Biomass"], functions: ["N_FIX", "BIOMASS"], water: "Rain-fed", sun: "Full sun", notes: "Autumn-sown chop-and-drop. Manage residue in summer.", whyFit: "Fast autumn-sown nitrogen and biomass to prime soil before or between plantings.",
    establishment: "Sow in autumn, often with a cereal nurse. Scrambling habit.", management: "Chop-and-drop at flowering for a nitrogen-rich mulch. Manage dry residue in summer.", evidence: "Established", fire_role: "moderate" },
  { id: "p15", latin: "Cynara cardunculus", common: "Cardoon", stratum: "Low", lifecycle: "Secondary", symbol: "herb",
    uses: ["Food", "Biomass"], functions: ["FOOD", "BIOMASS", "POLLINATOR"], water: "Low", sun: "Full sun", notes: "Powerful biomass; monitor spread. Dries to high fuel load.", whyFit: "A dramatic biomass and edible/pollinator plant for the low layer — watched for spread and dry-season fuel.",
    establishment: "From seed or division. Very drought-tolerant once its deep roots are down.", management: "Cut spent stalks for biomass before they dry to fuel. Deadhead to limit self-seeding.", evidence: "Practitioner Observation", fire_role: "fuel_risk" },
  { id: "p16", latin: "Prunus dulcis", common: "Almond", stratum: "High", lifecycle: "Secondary", symbol: "tree", treeKind: "almond",
    uses: ["Food", "Pollinator"], functions: ["FOOD", "POLLINATOR"], water: "Low–Med", sun: "Full sun", notes: "Early spring nectar; frost-sensitive flower.", whyFit: "Early spring blossom for pollinators and an early nut crop on dry ground.",
    establishment: "Plant in the wet season. Very early flowering — avoid frost pockets.", management: "Prune in summer to reduce disease. Thin crowded branches for light.", evidence: "Established", fire_role: "retardant" },
  { id: "p17", latin: "Atriplex halimus", common: "Mediterranean saltbush", stratum: "Medium", lifecycle: "Pioneer", symbol: "shrub",
    uses: ["Living green edge", "Fodder", "Windbreak"], functions: ["WINDBREAK", "HABITAT", "NURSE", "FODDER"], water: "Very low", sun: "Full sun", notes: "Traditional Mediterranean living-edge plant; keep managed and do not treat any plant as a fire-safety guarantee.", whyFit: "A drought-hardy windbreak and nurse hedge for exposed Mediterranean edges.",
    establishment: "Fast from cuttings; thrives on poor, saline and dry soils. Quick nurse shelter.", management: "Clip to keep dense and green as a low hedge. Coppices well.", evidence: "Practitioner Observation", fire_role: "firebreak" },
  { id: "p18", latin: "Opuntia ficus-indica", common: "Prickly pear (spineless cvs)", stratum: "Medium", lifecycle: "Secondary", symbol: "shrub",
    uses: ["Living edge", "Food (fruit + pads)", "Fodder"], functions: ["FOOD", "WINDBREAK", "FODDER"], water: "Very low", sun: "Full sun", notes: "High-moisture pads; use spineless cultivars near people and check local invasiveness.", whyFit: "A drought-hardy Iberian edible hedge/succulent layer with fruit and high-moisture pads.",
    establishment: "Root a single pad laid on the soil. Extremely drought-tolerant.", management: "Contain spread; remove pads to control size. Check local invasiveness rules.", evidence: "Practitioner Observation", fire_role: "firebreak" },
];

const CORE_META = {
  p01:{category:"FRUIT_NUT",collections:["BENJI_PICK","MEDITERRANEAN_ABUNDANCE","PERMACULTURE"],climateBands:["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],minTempC:-12,soil:["sand","loam","clay","well_drained"],seasonality:"perennial"},
  p02:{category:"FRUIT_NUT",collections:["BENJI_PICK","MEDITERRANEAN_ABUNDANCE","PERMACULTURE"],climateBands:["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],minTempC:-12,soil:["sand","loam","well_drained"],seasonality:"perennial"},
  p03:{category:"STRUCTURAL",collections:["MEDITERRANEAN_ABUNDANCE","STAPLE_RESILIENCE"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-7,soil:["sand","loam","well_drained"],seasonality:"perennial"},
  p04:{category:"NATIVE",collections:["NATIVE_SUPPORT","COLD_MED"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],minTempC:-10,soil:["acid","sand","loam","well_drained"],seasonality:"perennial"},
  p05:{category:"SHRUB_BERRY",collections:["NATIVE_SUPPORT","MEDITERRANEAN_ABUNDANCE","PERMACULTURE"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],minTempC:-12,soil:["acid","sand","loam","well_drained"],seasonality:"perennial"},
  p06:{category:"SHRUB_BERRY",collections:["MEDITERRANEAN_ABUNDANCE","PERMACULTURE"],climateBands:["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],minTempC:-12,soil:["sand","loam","clay","well_drained"],seasonality:"perennial"},
  p07:{category:"FRUIT_NUT",collections:["PERMACULTURE","MEDITERRANEAN_ABUNDANCE","STAPLE_RESILIENCE"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],minTempC:-18,soil:["loam","clay","deep"],seasonality:"perennial"},
  p08:{category:"CLIMBER",collections:["MEDITERRANEAN_ABUNDANCE","COMMUNITY_GARDEN"],climateBands:["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],minTempC:-15,soil:["sand","loam","well_drained"],seasonality:"perennial"},
  p09:{category:"HERB",collections:["BENJI_PICK","PERMACULTURE","MEDITERRANEAN_ABUNDANCE","POLLINATOR"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-10,soil:["sand","loam","well_drained"],seasonality:"perennial"},
  p10:{category:"HERB",collections:["MEDITERRANEAN_ABUNDANCE","NATIVE_SUPPORT","POLLINATOR"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-8,soil:["acid","sand","well_drained"],seasonality:"perennial"},
  p11:{category:"NATIVE",collections:["NATIVE_SUPPORT","SOIL_HEALTH"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-8,soil:["acid","sand","well_drained"],seasonality:"perennial"},
  p12:{category:"BIOMASS_SUPPORT",collections:["BENJI_PICK","PERMACULTURE","SOIL_HEALTH","SYNTROPIC"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],minTempC:-20,soil:["loam","clay","deep"],seasonality:"perennial"},
  p13:{category:"GROUND_COVER",collections:["PERMACULTURE","SOIL_HEALTH"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-8,soil:["loam","clay"],seasonality:"cool-season annual / self-seeding"},
  p14:{category:"BIOMASS_SUPPORT",collections:["PERMACULTURE","SOIL_HEALTH","SYNTROPIC"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],minTempC:-12,soil:["loam","well_drained"],seasonality:"cool-season annual"},
  p15:{category:"PERENNIAL_FOOD",collections:["MEDITERRANEAN_ABUNDANCE","BIOMASS","POLLINATOR"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-8,soil:["sand","loam","well_drained"],seasonality:"perennial"},
  p16:{category:"FRUIT_NUT",collections:["MEDITERRANEAN_ABUNDANCE","COLD_MED"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],minTempC:-15,soil:["sand","loam","well_drained"],seasonality:"perennial"},
  p17:{category:"NATIVE",collections:["MEDITERRANEAN_ABUNDANCE","NATIVE_SUPPORT","WATER_RESILIENCE"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],minTempC:-8,soil:["sand","loam","saline"],seasonality:"perennial"},
  p18:{category:"PERENNIAL_FOOD",collections:["MEDITERRANEAN_ABUNDANCE","SPECIALTY","WARM_MED"],climateBands:["MILD_MED","WARM_MED"],minTempC:-5,soil:["sand","loam","well_drained"],seasonality:"perennial"},
};

function defaultUses(p) {
  if (p.uses?.length) return p.uses;
  const map={FOOD:"Food",BIOMASS:"Biomass",SHADE:"Shade",POLLINATOR:"Pollinator",HABITAT:"Habitat",GROUND_COVER:"Ground cover",N_FIX:"Nitrogen fixation",NURSE:"Nurse / support",WINDBREAK:"Windbreak",FODDER:"Fodder",EROSION_CONTROL:"Erosion support",AROMATIC:"Aromatic"};
  return (p.functions||[]).map(k=>map[k]).filter(Boolean);
}
function defaultEstablishment(p){
  if(p.establishment)return p.establishment;
  if(/annual|seasonal|tender/i.test(p.seasonality||""))return "Sow or plant in the local seasonal window that matches this crop's temperature needs. Confirm soil temperature, frost timing and irrigation locally.";
  if(p.symbol==="tree"||p.symbol==="shrub")return "Establish in the cool/wet planting season where appropriate, protect the root zone, and provide reliable establishment water through the first dry seasons. Confirm local cultivar/rootstock performance.";
  return "Establish when soil moisture and temperature suit the species. Keep soil covered and water consistently until roots are established.";
}
function defaultManagement(p){
  if(p.management)return p.management;
  if((p.functions||[]).includes("BIOMASS"))return "Cycle useful biomass through pruning/cutting while preventing unmanaged dry material from accumulating in fire season.";
  if(/annual|seasonal|tender/i.test(p.seasonality||""))return "Use as a seasonal crop layer. Harvest, cut or compost residues, then rotate or follow with the next crop.";
  return "Prune, harvest and thin according to species/cultivar needs. Keep mature size, access, water and fire context visible.";
}

export const PLANTS = [
  ...CORE_PLANTS.map(p=>({...p,...CORE_META[p.id],sourceKeys:["eden_horticultural_synthesis"],temperatureNote:"Approximate established-plant winter design filter, not a guaranteed survival threshold. Verify cultivar/rootstock and local microclimate."})),
  ...ABUNDANCE_PLANTS.map(p=>({...p,uses:defaultUses(p),establishment:defaultEstablishment(p),management:defaultManagement(p),notes:p.notes||"Mediterranean Abundance library plant. Verify cultivar, local performance and final placement before planting.",temperatureNote:p.temperatureNote||"Approximate established-plant winter design filter, not a guaranteed survival threshold. Verify cultivar/rootstock and local microclimate."})),
];

export const PLANT_MAP = Object.fromEntries(PLANTS.map(p => [p.id, p]));
export function functionsFor(plant){return (plant?.functions||[]).map(k=>FUNCTION_BADGES[k]).filter(Boolean);}
const LATER={Pioneer:"Fast and early. Use it to cover, feed, protect or produce, then prune, harvest, thin or allow succession to change its role.",Secondary:"A mid-succession worker or producer. Keep it while it serves the system, then thin or reshape as canopy and goals change.",Climax:"A long-cycle anchor. Give it mature space and design shorter-lived layers around its future canopy."};
export function whatLater(plant){if(/annual/i.test(plant?.seasonality||""))return "A seasonal layer. Harvest, cut or compost residues at the right time, then rotate or follow with the next crop.";return LATER[plant?.lifecycle]||LATER.Secondary;}
export function alternativesFor(plant,limit=5){if(!plant)return[];const same=PLANTS.filter(p=>p.id!==plant.id&&p.category===plant.category);const stratum=PLANTS.filter(p=>p.id!==plant.id&&p.stratum===plant.stratum&&p.category!==plant.category);return[...same,...stratum].slice(0,limit);}

export const DEFAULT_SYNTROPIC_ROW={name:"Mediterranean orchard row (demo)",spacing_m:4,length_m:24,members:[
  {plantId:"p04",role:"Emergent long-cycle",spacing:12,note:"Legal check for cork oak"},
  {plantId:"p01",role:"High productive",spacing:6,note:"Main yield"},
  {plantId:"p06",role:"Medium fruit",spacing:3,note:"Fill lower canopy"},
  {plantId:"p09",role:"Low aromatic",spacing:1,note:"Pollinator + aromatic role"},
  {plantId:"p13",role:"Ground cover",spacing:0.2,note:"Winter nitrogen + biomass"},
]};
