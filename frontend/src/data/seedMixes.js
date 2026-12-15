// Seed mixes by purpose and soil, and soil amendments, for Eden Designer.
//
// Truth rules (see knowledge/RESEARCH_AND_AI_RULES.md and the Awakening Eden source of truth):
// - Every mix carries an evidence label and the sources it leans on (ids in SEED_MIX_SOURCES below).
// - Sowing windows are written for winter-rain (Mediterranean, Köppen Cs) climates, the default for
//   Central Portugal. Other climates get them through climateProfiles.js, never by copying these dates.
// - Seeding rates are PLANNING RANGES for the species sown alone, kg/ha. In a mix, each species gets
//   a share of its own rate (see MIX_RATE_METHOD). Always confirm with the seed supplier, germination
//   and a soil test. A rate marked "verify" has not yet been checked against a primary source.
// - Portuguese names are the common names used by growers and seed suppliers in Portugal.

export const MIX_RATE_METHOD = {
  title: "How to work out a mix",
  steps: [
    "Find each species' rate when sown alone (soleRateKgHa).",
    "Give each species a share. A simple start: shares add up to about 100–130%, legumes kept at a larger share than cereals so the cereal does not smother them.",
    "Multiply: share × sole rate = kg/ha of that species in the mix. Scale to your area (1 ha = 10 000 m²; 100 m² = 1/100 ha).",
    "Broadcasting by hand needs the upper end of the range and a light cover (rake, mulch or rolling).",
  ],
  example: "Winter mix on 100 m² (shares add up to 125%): oats 25% × 110 kg/ha + rye 15% × 100 + vetch 35% × 60 + pea 25% × 120 + clover 15% × 20 + phacelia 10% × 10 ≈ 27.5+15+21+30+3+1 ≈ 98 kg/ha ≈ 1 kg for 100 m².",
  evidence: "Established",
  sources: ["sare-mccp"],
};

const sp = (common, pt, latin, role, soleRateKgHa, rateStatus = "planning range") => ({ common, pt, latin, role, soleRateKgHa, rateStatus });

export const SEED_MIX_LIBRARY = [
  {
    id: "benjy_winter_mix",
    title: "Benjy's winter mix · aveia, centeio, ervilhaca, ervilha forrageira, trevo, facélia",
    titlePt: "Mistura de inverno do Benjy",
    season: "Autumn → spring",
    sowWindow: "With the first good autumn rains (Central Portugal: usually late September to November). Earlier sowing gives more root and biomass before the cold.",
    terminate: "Mid to late spring: cut, roll or crimp when the cereals flower and the legumes are in full bloom, and leave it lying as mulch. Do it before the soil dries and before seed set if you do not want it to come back.",
    evidence: "Established",
    purpose: "All-round winter cover: living roots through the rainy season, nitrogen from the legumes, carbon and structure from the cereals, flowers for insects, and a thick spring mulch for the dry season.",
    purposeTags: ["cover", "nitrogen", "biomass", "mulch", "pollinators", "weeds"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Works on most soils. Rye carries poor, acid and sandy ground; peas and vetch dislike waterlogging." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain", "oceanic"],
    species: [
      sp("Oats", "aveia", "Avena sativa", "cereal: fast cover, fibrous roots, straw", [90, 140]),
      sp("Cereal rye", "centeio", "Secale cereale", "cereal: deepest roots, hardiest on poor or acid soil", [70, 150]),
      sp("Common vetch", "ervilhaca", "Vicia sativa", "legume: nitrogen, climbs the cereals", [50, 90], "verify"),
      sp("Forage pea", "ervilha forrageira", "Pisum sativum subsp. arvense", "legume: nitrogen and soft biomass", [80, 150], "verify"),
      sp("Clover (crimson or subterranean)", "trevo (encarnado ou subterrâneo)", "Trifolium incarnatum / T. subterraneum", "legume: low cover, flowers; subterranean clover can reseed itself", [10, 30]),
      sp("Phacelia", "facélia", "Phacelia tanacetifolia", "flower: pollinators, fine roots, soil crumb", [7, 12]),
    ],
    management: "Sow into a lightly scratched surface or straight into cut stubble, cover lightly, and let the rains do the rest. Leave the cut mulch on the surface; plant trees or the next crop through it.",
    cautions: [
      "Legumes fix more when the right rhizobia are present. On ground without a legume history, use inoculated seed.",
      "Dry standing straw is fire fuel. Cut or roll it in spring and keep it short and lying flat near buildings and tracks before summer.",
      "In a 3–4 month dry season, terminate early enough that the mix does not drink the spring moisture the trees need.",
    ],
    sources: ["sare-mccp", "iniav-forage-mixes", "awakening-eden-field"],
  },
  {
    id: "compaction_breaker",
    title: "Compaction breaker · daikon radish with cereals and vetch",
    titlePt: "Descompactação biológica · rabanete daikon",
    season: "Early autumn → spring",
    sowWindow: "As early in autumn as moisture allows (September–October), so the taproots grow before the cold.",
    terminate: "In mild Mediterranean winters daikon often survives, flowers and seeds. Cut it at flowering. The cereal and vetch keep the soil covered after the radish is cut.",
    evidence: "Established",
    purpose: "Living roots that push through compacted layers and leave channels the next roots and the rain can follow ('biodrilling'), with no machine.",
    purposeTags: ["compaction", "cover", "nutrients"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["loam", "clay"], notes: "Use where a spade or rod test finds a hard layer within about 30 cm. Radish needs reasonable moisture and fertility to make big roots." },
    climateFamilies: ["mediterranean", "oceanic", "humid_subtropical", "continental"],
    species: [
      sp("Daikon / forage radish", "rabanete daikon / rabanete forrageiro", "Raphanus sativus var. longipinnatus", "taproot: pierces compacted layers", [8, 15]),
      sp("Oats or cereal rye", "aveia ou centeio", "Avena sativa / Secale cereale", "cereal: fibrous roots and cover after the radish", [70, 150]),
      sp("Common vetch", "ervilhaca", "Vicia sativa", "legume: nitrogen", [50, 90], "verify"),
      sp("Chicory (optional, perennial)", "chicória", "Cichorium intybus", "deep perennial taproot for a multi-year fix", [4, 8]),
    ],
    management: "Test first: push a spade or a steel rod in moist soil and note where it stops. Sow the mix over the problem area. For a deeper or older pan, add perennial taproots (chicory, lucerne) and give it two or three seasons.",
    cautions: [
      "Radish does not fix a hard layer deeper than its roots reach, or one caused by ongoing traffic. Stop the traffic first.",
      "Do not let daikon set seed where you do not want it to spread.",
      "Brassicas share pests and diseases with cabbage-family crops. Do not follow it straight with brassicas.",
    ],
    sources: ["chen-weil-radish", "sare-mccp"],
  },
  {
    id: "acid_sandy_granite",
    title: "Acid, sandy or granite soil · tremocilha, serradela, trevo subterrâneo, centeio",
    titlePt: "Solos ácidos, arenosos ou graníticos",
    season: "Autumn → spring",
    sowWindow: "With the autumn rains.",
    terminate: "Spring, at flowering of the lupin and serradella. Subterranean clover can be grazed or mown and left to set seed so it returns next autumn.",
    evidence: "Established",
    purpose: "Nitrogen and cover on the poor, acid, sandy soils common on granite and schist in Central and Northern Portugal, using legumes that tolerate low pH instead of first liming the whole area.",
    purposeTags: ["nitrogen", "cover", "acid_soil", "pasture"],
    soilFit: { ph: ["acid"], texture: ["sandy", "loam"], notes: "Yellow lupin and serradella are adapted to acid sandy soils and dislike lime and high pH. Rye is the most acid-tolerant cereal." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain"],
    species: [
      sp("Yellow lupin", "tremocilha", "Lupinus luteus", "legume: deep taproot, nitrogen, acid-tolerant", [80, 120], "verify"),
      sp("Serradella", "serradela", "Ornithopus sativus / O. compressus", "legume: tolerates low pH and aluminium", [10, 25], "verify"),
      sp("Subterranean clover", "trevo subterrâneo", "Trifolium subterraneum", "legume: self-reseeding low cover", [10, 30]),
      sp("Cereal rye", "centeio", "Secale cereale", "cereal: carries the mix on poor ground", [70, 150]),
    ],
    management: "Sow lightly covered. On very acid soil (pH below about 5) or where phosphorus is very low, legumes may still struggle: test pH and phosphorus, and consider a modest lime and phosphate correction for the long-term trees, not a blanket treatment.",
    cautions: [
      "Do not lime areas meant for acid-loving plants (lupins, chestnut, blueberries, heathers).",
      "Use inoculated seed: lupin and serradella need their own rhizobia, different from clover's.",
    ],
    sources: ["iniav-forage-mixes", "dpi-nsw-serradella", "iniav-fertilisation-manual"],
  },
  {
    id: "alkaline_clay",
    title: "Alkaline, limestone or heavy clay soil · luzernas anuais, sula, sanfeno, cevada, ervilhaca",
    titlePt: "Solos alcalinos, calcários ou argilosos",
    season: "Autumn → spring (sainfoin is perennial)",
    sowWindow: "With the autumn rains; sainfoin can also go in early spring where winters are cold.",
    terminate: "Spring: cut barley and vetch at flowering. Leave annual medics to set seed if you want them back each autumn.",
    evidence: "Established",
    purpose: "Cover and nitrogen on calcareous and clay soils (limestone areas such as the Algarve barrocal, Estremadura, Spanish interior) where lupins and serradella fail.",
    purposeTags: ["nitrogen", "cover", "alkaline_soil", "pasture", "structure"],
    soilFit: { ph: ["neutral", "alkaline"], texture: ["clay", "loam"], notes: "Annual medics prefer neutral to alkaline soils and suit low rainfall. Sulla is the classic legume of calcareous clays in the western Mediterranean." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain"],
    species: [
      sp("Annual medics (burr, barrel)", "luzernas anuais", "Medicago polymorpha / M. truncatula", "legume: self-reseeding, drought-tolerant", [8, 20]),
      sp("Sulla", "sula", "Hedysarum coronarium", "legume: deep-rooted, for calcareous clay", [20, 30], "verify"),
      sp("Sainfoin", "sanfeno", "Onobrychis viciifolia", "perennial legume: drought-tolerant, needs alkaline, well-drained soil", [40, 80]),
      sp("Barley", "cevada", "Hordeum vulgare", "cereal: tolerates alkaline and somewhat saline soil", [80, 140], "verify"),
      sp("Common vetch", "ervilhaca", "Vicia sativa", "legume: nitrogen", [50, 90], "verify"),
    ],
    management: "On heavy clay sow into a crumbly surface after the first rains, not into wet sticky soil. Keep the soil covered all year so the clay does not crust and crack.",
    cautions: [
      "Avoid lupins and serradella here: they fail on lime.",
      "If clay is dispersive (cloudy halo in the slake test) or sodic, see gypsum in SOIL_AMENDMENTS.",
    ],
    sources: ["grdc-pastures-for-purpose", "sare-mccp"],
  },
  {
    id: "orchard_alley_self_reseeding",
    title: "Orchard and olive alleys · biodiverse self-reseeding legume pasture",
    titlePt: "Entrelinhas de pomar e olival · pastagem biodiversa rica em leguminosas",
    season: "Autumn → spring, returns by itself each autumn",
    sowWindow: "Once, with the autumn rains. Then it regrows from its own seed.",
    terminate: "Mow, graze or roll in spring after seed set; keep it short and lying in summer for fire safety.",
    evidence: "Established",
    purpose: "A permanent, low, self-reseeding legume-rich cover between tree rows: soil protection and nitrogen every winter without resowing, and little competition with the trees in summer.",
    purposeTags: ["cover", "nitrogen", "pasture", "orchard", "fire_safety"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Choose the species set for the soil: subterranean clover and serradella for acid soils, annual medics for neutral to alkaline soils." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain"],
    species: [
      sp("Subterranean clovers (several varieties)", "trevos subterrâneos", "Trifolium subterraneum", "legume: buries its own seed, reseeds", [10, 30]),
      sp("Other annual clovers", "outros trevos anuais", "Trifolium spp. (e.g. T. resupinatum, T. michelianum)", "legume: flowers, cover", null, "verify"),
      sp("Annual medics", "luzernas anuais", "Medicago spp.", "legume: for neutral and alkaline soils", [8, 20]),
      sp("Serradella", "serradela", "Ornithopus spp.", "legume: for acid sandy soils", [10, 25], "verify"),
      sp("A small share of grasses", "gramíneas (pequena proporção)", "e.g. Lolium rigidum, Dactylis glomerata", "structure and cover", null, "verify"),
    ],
    management: "This is the model behind the Portuguese 'pastagens biodiversas ricas em leguminosas' widely used in montado. Ask a Portuguese seed supplier for a mix matched to your soil pH and rainfall rather than inventing one.",
    cautions: [
      "Keep a clear, mulched circle around young trees: pasture competes with them for water in spring.",
      "Most of these mixes respond strongly to phosphorus on poor soils. Test before adding anything.",
    ],
    sources: ["eu-cap-biodiverse-pastures", "afinet-legume-pastures", "biolivar-covers"],
  },
  {
    id: "fava_nitrogen_bank",
    title: "Fast nitrogen bank · fava with oats and lupin",
    titlePt: "Banco de azoto · fava, aveia e tremoço",
    season: "Autumn → spring",
    sowWindow: "October–November with the rains; big seeds can be pushed in by hand along the tree row.",
    terminate: "At early flowering (most nitrogen in the plant, stems still soft); chop and drop on the row.",
    evidence: "Established",
    purpose: "Large-seeded, easy-to-hand-sow legumes that make a lot of soft biomass and nitrogen fast, right beside young trees or the next vegetable bed.",
    purposeTags: ["nitrogen", "biomass", "mulch", "syntropic_row"],
    soilFit: { ph: ["neutral", "alkaline", "acid"], texture: ["loam", "clay", "sandy"], notes: "Fava prefers loam to clay, neutral pH. White lupin suits lighter, acid to neutral soils; avoid lupin on limestone." },
    climateFamilies: ["mediterranean", "oceanic"],
    species: [
      sp("Broad bean / fava", "fava", "Vicia faba", "legume: big biomass, nitrogen", [120, 250]),
      sp("Oats", "aveia", "Avena sativa", "cereal: support and carbon", [90, 140]),
      sp("White lupin", "tremoço", "Lupinus albus", "legume: deep taproot (not for limestone)", [100, 180]),
    ],
    management: "In a syntropic row, sow it thickly in the strip beside the tree line; cut and lay it on the tree row at flowering. The roots stay in the soil.",
    cautions: ["Fava can carry chocolate spot and aphids in damp years. Diversity in the strip lowers the risk."],
    sources: ["sare-mccp", "awakening-eden-field"],
  },
  {
    id: "flowering_beneficials",
    title: "Flowers for pollinators and helpful insects · phacelia, crimson clover, borage, mustard, coriander",
    titlePt: "Faixa florida para polinizadores e auxiliares",
    season: "Autumn → spring (a second sowing in early spring where there is moisture)",
    sowWindow: "Autumn rains; a spring sowing only where it can be watered or the soil stays moist.",
    terminate: "Leave it until flowering is over, then cut and lay it down.",
    evidence: "Established",
    purpose: "Nectar and pollen across a long flowering season, shelter for predatory insects, and quick cover. Edge it along rows and beds.",
    purposeTags: ["pollinators", "beneficial_insects", "cover"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Undemanding. White mustard also helps break up soil and suppress weeds." },
    climateFamilies: ["mediterranean", "oceanic", "humid_subtropical", "continental"],
    species: [
      sp("Phacelia", "facélia", "Phacelia tanacetifolia", "bee flower, fine roots", [7, 12]),
      sp("Crimson clover", "trevo encarnado", "Trifolium incarnatum", "legume, red flowers", [15, 30]),
      sp("Borage", "borragem", "Borago officinalis", "bee flower, self-seeds", null, "verify"),
      sp("White mustard", "mostarda branca", "Sinapis alba", "quick cover, flowers early", [8, 15], "verify"),
      sp("Coriander", "coentros", "Coriandrum sativum", "umbels for small helpful wasps and hoverflies", null, "verify"),
    ],
    management: "Sow in strips 1–2 m wide along the rows or round the beds. Keep a little of it flowering as long as possible.",
    cautions: ["Mustard is a brassica: keep it away from brassica crops if clubroot is a concern."],
    sources: ["sare-mccp", "biolivar-covers"],
  },
  {
    id: "slope_quick_cover",
    title: "Bare slope, quick protection · rye, oats, barley, ryegrass and vetch",
    titlePt: "Encosta nua · proteção rápida",
    season: "Autumn → spring",
    sowWindow: "As soon as the soil is moist in autumn, before the heavy rains, ideally after laying branches or logs along the contour.",
    terminate: "Leave it standing into spring; cut and lay it along the contour before the dry season.",
    evidence: "Established",
    purpose: "Fast, dense, fibrous roots to hold the soil on a burnt, cleared or eroding slope through the first winter.",
    purposeTags: ["erosion", "cover", "water_retention"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Cereals and ryegrass establish fastest; vetch adds nitrogen." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain", "oceanic"],
    species: [
      sp("Cereal rye", "centeio", "Secale cereale", "fast deep roots", [70, 150]),
      sp("Oats or barley", "aveia ou cevada", "Avena sativa / Hordeum vulgare", "fast cover", [90, 140]),
      sp("Annual or Italian ryegrass", "azevém", "Lolium multiflorum / L. rigidum", "dense fibrous roots", [15, 35]),
      sp("Common vetch", "ervilhaca", "Vicia sativa", "nitrogen", [50, 90], "verify"),
    ],
    management: "Combine with structure: brush or log lines on contour first, then seed above each line. Do not cultivate the slope to sow; scatter onto the scratched surface and cover with straw or chipped branches.",
    cautions: [
      "After a wildfire, check the municipal and ICNF rules before working burnt ground, and favour native regrowth where it is coming.",
      "Ryegrass can become a persistent weed in cropland; leave it out near vegetable beds.",
    ],
    sources: ["nwrm-catalogue", "sare-mccp"],
  },
];

export const SOIL_AMENDMENTS = [
  {
    id: "agricultural_lime",
    title: "Agricultural lime (calcário agrícola)",
    does: "Raises the pH of acid soils and adds calcium.",
    useWhen: "A soil test shows acidity below what your plants need (many crops and fruit trees do best around pH 6–7; INIAV gives 6.0–7.5 as favourable for many crops).",
    how: "Spread in autumn, ideally months before planting, on the surface or lightly worked in. Finely ground lime acts faster. Rates come from the soil test's lime requirement, not from a rule of thumb.",
    avoid: "Do not lime blindly, on neutral or alkaline soils, or where acid-loving plants grow (chestnut, lupins, blueberries, heathers). Over-liming locks up iron, manganese, zinc and boron.",
    evidence: "Established",
    sources: ["iniav-fertilisation-manual"],
  },
  {
    id: "dolomitic_lime",
    title: "Dolomitic lime (calcário dolomítico)",
    does: "Raises pH like lime and adds magnesium.",
    useWhen: "The soil is acid and the soil test also shows low magnesium.",
    how: "As for agricultural lime.",
    avoid: "Do not use where magnesium is already high: it can worsen the structure of some clays.",
    evidence: "Established",
    sources: ["iniav-fertilisation-manual"],
  },
  {
    id: "gypsum",
    title: "Gypsum (gesso agrícola)",
    does: "Adds calcium and sulfur WITHOUT raising pH. Improves structure and infiltration in sodic, dispersive clays by replacing sodium with calcium.",
    useWhen: "The clay disperses (a crumb dropped in rainwater makes a cloudy halo), the soil is sodic, or a crop needs calcium or sulfur while the pH should stay as it is. Together with lime, it can help reduce aluminium toxicity in acid SUBSOILS; field results are mixed.",
    how: "Surface-applied; it is far more soluble than lime and moves down with the rain. Rates from a soil test (exchangeable sodium) or an adviser.",
    avoid: "Gypsum is not a fix for acid soil: it does not raise pH, and on acid soils it can even lower pH slightly. It does not loosen compaction in non-sodic soils.",
    evidence: "Context dependent",
    sources: ["grdc-gypsum-acidity", "anderson-2020-lime-gypsum"],
  },
  {
    id: "wood_ash",
    title: "Wood ash (cinza de madeira)",
    does: "Acts like a mild, fast lime and adds potassium.",
    useWhen: "Small areas of acid soil, using clean ash from untreated wood.",
    how: "A thin dusting, worked into compost or spread before rain. Treat it as lime: it raises pH.",
    avoid: "Never on alkaline or limestone soils, never ash from painted or treated wood, and not around acid-loving plants. It is caustic when fresh.",
    evidence: "Practitioner Observation",
    sources: ["awakening-eden-field"],
  },
  {
    id: "compost_organic_matter",
    title: "Mature compost and organic matter",
    does: "Feeds soil life, buffers pH swings, holds water and nutrients.",
    useWhen: "Almost always useful around establishment zones, at modest depth, from a trusted source.",
    how: "On the surface under mulch, not dug in deep.",
    avoid: "Immature or contaminated material; manure with herbicide residues.",
    evidence: "Established",
    sources: ["sare-mccp"],
  },
  {
    id: "rock_dust",
    title: "Basalt and other rock dust",
    does: "A slow source of minerals; studied for carbon capture by enhanced weathering.",
    useWhen: "Only as a small, measured trial; benefits depend strongly on the rock, the particle size and the soil.",
    how: "Compare a treated and an untreated strip.",
    avoid: "Buying large amounts on promises. Check the rock's analysis for heavy metals.",
    evidence: "Emerging Hypothesis",
    sources: [],
  },
];

// Simple field checks the designer can ask for before recommending a mix or an amendment.
export const SOIL_FIELD_CHECKS = [
  { id: "ph", title: "pH", how: "A cheap pH kit or meter on a few mixed samples; a lab test before buying lime or gypsum." },
  { id: "jar", title: "Texture jar test", how: "Soil, water and a pinch of salt in a jar; shake and let settle. Sand drops in a minute, silt in hours, clay stays cloudy for a day." },
  { id: "slake", title: "Slake and dispersion test", how: "A dry crumb in a glass of rainwater: crumbling fast means weak structure; a cloudy halo that stays means dispersive (often sodic) clay." },
  { id: "spade", title: "Spade and rod test for compaction", how: "In moist soil, push a steel rod or dig a spade-deep hole and note where resistance or flattened roots start." },
  { id: "infiltration", title: "Infiltration ring", how: "A tin open at both ends pushed into the soil; time how long 2–3 cm of water takes to soak in." },
];

export const SEED_MIX_SOURCES = {
  "sare-mccp": { title: "Managing Cover Crops Profitably, 3rd ed. (SARE, free PDF)", url: "https://www.sare.org/wp-content/uploads/Managing-Cover-Crops-Profitably.pdf" },
  "iniav-forage-mixes": { title: "INIAV: autumn–winter forage mixtures (oats with vetch or yellow lupin)", url: "https://www.iniav.pt/component/flexicontent/weblink/49/5254/1" },
  "iniav-fertilisation-manual": { title: "Manual de Fertilização das Culturas, 3rd ed. 2022 (INIAV/LQARS), section 4.5 soil acidity", url: "https://iniav.pt/component/flexicontent/weblink/49/2567/1" },
  "chen-weil-radish": { title: "Chen G. (2009) Alleviation of Soil Compaction by Brassica Cover Crops, University of Maryland", url: "https://drum.lib.umd.edu/items/43b060e1-0af3-4da7-b2c2-8f7f1468386d" },
  "dpi-nsw-serradella": { title: "NSW DPI factsheet: yellow serradella", url: "https://www.dpi.nsw.gov.au/agriculture/pastures-and-rangelands/species-varieties/pf/factsheets/yellow-serradella-272" },
  "grdc-pastures-for-purpose": { title: "GRDC Update: Pastures for purpose (medics and soil pH)", url: "https://grdc.com.au/Research-and-Development/GRDC-Update-Papers/2015/02/Pastures-for-purpose" },
  "eu-cap-biodiverse-pastures": { title: "EU CAP Network good practice: Portuguese biodiverse pastures rich in legumes", url: "https://eu-cap-network.ec.europa.eu/sites/default/files/2023-06/gp_pt_biodiverse-pastures_web.pdf" },
  "afinet-legume-pastures": { title: "AFINET/EURAF factsheet: instalação de pastagens ricas em leguminosas (PT)", url: "https://zenodo.org/records/3480129" },
  "biolivar-covers": { title: "Biolivar: cubiertas vegetales en olivares (CIAG, 2024)", url: "https://chaparrillo.castillalamancha.es/sites/default/files/2025-06/CIAG_cubiertasvegetales_olivares_2024_0.pdf" },
  "grdc-gypsum-acidity": { title: "GRDC GroundCover: research on gypsum's role in tackling soil acidity", url: "https://groundcover.grdc.com.au/agronomy/soil-and-nutrition/research-sheds-light-on-gypsums-role-in-tackling-soil-acidity" },
  "anderson-2020-lime-gypsum": { title: "Anderson et al. 2020, Agronomy: lime and gypsum on subsoil aluminium (Western Australia)", url: "https://doaj.org/article/213062d5e24548f3b40c01fb0a6b8888" },
  "nwrm-catalogue": { title: "European Natural Water Retention Measures catalogue (agriculture A01–A10)", url: "https://www.nwrm.eu/measures-catalogue" },
  "awakening-eden-field": { title: "Awakening Eden field practice, Central Portugal (practitioner observation)", url: null },
};

const SOIL_TO_PH = (ph) => {
  const n = Number(ph);
  if (ph === "" || ph === null || ph === undefined || !Number.isFinite(n)) return null;
  if (n < 6) return "acid";
  if (n <= 7.3) return "neutral";
  return "alkaline";
};

/**
 * Rank the mixes for a site. Inputs are what the user knows; anything unknown simply does not filter.
 * @param {{ph?:number|string, texture?:string, compaction?:boolean, purpose?:string[], climateFamily?:string}} site
 */
export function recommendSeedMixes(site = {}) {
  const phClass = SOIL_TO_PH(site.ph);
  const texture = site.texture || null;
  const purposes = new Set(site.purpose || []);
  if (site.compaction) purposes.add("compaction");
  return SEED_MIX_LIBRARY
    .map((mix) => {
      const reasons = [];
      const warnings = [];
      let score = 0;
      if (phClass) {
        if (mix.soilFit.ph.includes(phClass)) { score += 2; reasons.push(`suits ${phClass} soil`); }
        else { score -= 5; warnings.push(`not suited to ${phClass} soil`); }
      }
      if (texture) {
        if (mix.soilFit.texture.includes(texture)) score += 1;
        else warnings.push(`less suited to ${texture} soil`);
      }
      if (site.climateFamily) {
        if (mix.climateFamilies.includes(site.climateFamily)) score += 1;
        else { score -= 3; warnings.push("sowing dates written for another climate"); }
      }
      for (const p of purposes) if (mix.purposeTags.includes(p)) { score += 3; reasons.push(`meets: ${p.replace(/_/g, " ")}`); }
      return { mix, score, reasons, warnings };
    })
    .sort((a, b) => b.score - a.score);
}

/** The amendments worth discussing for a soil, never a prescription: each one still needs a soil test. */
export function amendmentsFor(site = {}) {
  const phClass = SOIL_TO_PH(site.ph);
  const out = [];
  if (phClass === "acid") out.push("agricultural_lime", "dolomitic_lime");
  if (site.dispersive || site.sodic) out.push("gypsum");
  out.push("compost_organic_matter");
  return out.map((id) => SOIL_AMENDMENTS.find((a) => a.id === id));
}

/** The same mixes in the card shape the Foundations page already renders (BIOMASS_MIXES). */
export const SEED_MIX_CARDS = SEED_MIX_LIBRARY.map((m) => ({
  id: m.id,
  title: m.title,
  season: m.season,
  evidence: m.evidence,
  purpose: `${m.purpose} Sow: ${m.sowWindow}`,
  species: m.species.map((s) => `${s.common} (${s.pt})`),
  management: `${m.management} Finish: ${m.terminate}`,
  cautions: m.cautions,
}));
