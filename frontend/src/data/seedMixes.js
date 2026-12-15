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

  // ── Common regenerative mixtures (added 15 Dec 2026) ─────────────────────────────────────────────────────
  {
    id: "multispecies_cocktail",
    title: "Multi-species cover 'cocktail' · cereals, legumes, brassicas and flowers together",
    titlePt: "Mistura multiespécies ('cocktail')",
    season: "Autumn → spring",
    sowWindow: "With the first good autumn rains, like the winter mix. Mix large and small seeds separately or sow in two passes so the small seeds are not buried.",
    terminate: "Mid to late spring at cereal flowering: roll, crimp or cut and leave on the surface; graze it if animals are part of the system.",
    evidence: "Context dependent",
    purpose: "Many plant families at once: different root shapes and depths, nitrogen from legumes, flowers for insects, and feed for grazing. Popularised by Gabe Brown and the North American soil-health movement.",
    purposeTags: ["cover", "nitrogen", "biomass", "mulch", "pollinators", "grazing"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Broadly tolerant. On acid sandy soils swap barley and pea for more rye and lupin; on limestone leave lupin out." },
    climateFamilies: ["mediterranean", "oceanic", "continental"],
    species: [
      sp("Oats", "aveia", "Avena sativa", "cereal: quick cover, fibrous roots", [90, 140]),
      sp("Barley", "cevada", "Hordeum vulgare", "cereal: fast, tolerates some salinity and lime", [90, 140]),
      sp("Cereal rye", "centeio", "Secale cereale", "cereal: deepest roots, hardy", [70, 150]),
      sp("Common vetch", "ervilhaca", "Vicia sativa", "legume: nitrogen", [50, 90], "verify"),
      sp("Forage pea", "ervilha forrageira", "Pisum sativum subsp. arvense", "legume: nitrogen, soft biomass", [80, 150], "verify"),
      sp("Fava", "fava", "Vicia faba", "legume: big biomass", [120, 250]),
      sp("Crimson clover", "trevo encarnado", "Trifolium incarnatum", "legume: low cover, flowers", [15, 30]),
      sp("Daikon / forage radish", "rabanete forrageiro", "Raphanus sativus", "brassica: taproot through compaction", [8, 15]),
      sp("White mustard", "mostarda branca", "Sinapis alba", "brassica: fast cover, early flowers", [8, 15], "verify"),
      sp("Phacelia", "facélia", "Phacelia tanacetifolia", "flower: bees, fine roots", [7, 12]),
      sp("Linseed / flax", "linho", "Linum usitatissimum", "different family and root type", [30, 60], "verify"),
    ],
    management: "Use the rate method: with ten or more species, each one gets only a small share (often 5–15% of its sole rate) so that no single species dominates. Watch which species thrive on your land and shift the shares over the years.",
    cautions: [
      "A systematic review (Florence & McGuire 2020) found diverse mixtures rarely beat the best single species for biomass or weed suppression; they are more about insurance across seasons, grazing value and diversity. Choose them for those reasons, not for guaranteed extra yield.",
      "More species means more seed cost and harder sowing depth. In a small garden a 4–6 species mix is usually enough.",
      "Dry standing straw is fire fuel: roll or cut it before summer near buildings and tracks.",
    ],
    sources: ["brown-dirt-to-soil", "florence-mcguire-2020", "sare-mccp"],
  },
  {
    id: "summer_cover_with_water",
    title: "Summer cover where there is water · buckwheat, cowpea, sorghum, sunn hemp, millet",
    titlePt: "Cobertura de verão com água · trigo-sarraceno, feijão-frade, sorgo, crotalária, milho-painço",
    season: "Late spring → late summer (needs water)",
    sowWindow: "Mediterranean: only on irrigated ground, wet valley bottoms or beds under drip, once the soil is above about 15 °C (May–June). Summer-rain climates: at the start of the rains.",
    terminate: "Buckwheat at flowering (6–8 weeks, before it seeds); the others at flowering or before the first frost; cut and leave as mulch.",
    evidence: "Established",
    purpose: "Fast warm-season cover and biomass between spring and autumn crops: buckwheat smothers weeds and feeds bees, cowpea and sunn hemp fix nitrogen, sorghum and millet give deep roots and carbon.",
    purposeTags: ["cover", "biomass", "weeds", "pollinators", "nitrogen", "irrigated"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Buckwheat tolerates poor and acid soils. Sorghum tolerates heat and some drought once established." },
    climateFamilies: ["humid_subtropical", "tropical", "semi_arid_summer_rain", "continental"],
    species: [
      sp("Buckwheat", "trigo-sarraceno", "Fagopyrum esculentum", "fast smother crop, bee flower, takes up phosphorus", [50, 90]),
      sp("Cowpea", "feijão-frade", "Vigna unguiculata", "warm-season legume, nitrogen", [50, 100], "verify"),
      sp("Sorghum-sudangrass", "sorgo forrageiro", "Sorghum bicolor × S. sudanense", "deep roots, big biomass, regrows after cutting", [25, 45], "verify"),
      sp("Sunn hemp", "crotalária", "Crotalaria juncea", "warm-season legume, fast tall biomass", [30, 50], "verify"),
      sp("Pearl or foxtail millet", "milho-painço", "Pennisetum glaucum / Setaria italica", "fast grass cover", [15, 30], "verify"),
    ],
    management: "In a Mediterranean summer, sow this only where water is already being given (vegetable beds, young-tree strips under drip). Cutting sorghum once at knee height makes it tiller and root more.",
    cautions: [
      "Without summer water this mix fails in a Mediterranean climate and the bare soil is worse off. On dry ground, keep the spring mulch instead.",
      "Young sorghum and sorghum-sudangrass can poison grazing animals (prussic acid) when young, stressed or after frost. Ask a vet before grazing it.",
      "Crotalaria species contain alkaloids that are toxic to livestock; do not graze or feed sunn hemp.",
    ],
    sources: ["sare-mccp"],
  },
  {
    id: "biofumigation_brassicas",
    title: "Biofumigant brassicas · brown mustard, oilseed radish, rocket",
    titlePt: "Brássicas biofumigantes · mostarda-castanha, rabanete oleaginoso, rúcula",
    season: "Autumn → spring, or spring → early summer with water",
    sowWindow: "Autumn rains for a spring incorporation; or early spring on beds that can be watered.",
    terminate: "At early to mid flowering: chop finely, work it into the moist topsoil at once and seal the surface (rolling, light irrigation or a cover) so the gases stay in the soil. Wait 2–3 weeks before sowing.",
    evidence: "Context dependent",
    purpose: "A targeted tool for vegetable or market-garden soil with a known soil-borne problem (some nematodes, fungal wilts). Crushed brassica tissue releases isothiocyanates, the natural compounds behind the mustard bite.",
    purposeTags: ["soil_health", "vegetable_beds", "biomass"],
    soilFit: { ph: ["neutral", "alkaline", "acid"], texture: ["loam", "sandy", "clay"], notes: "Needs fertile, moist soil to make enough biomass; poor results on dry, poor ground." },
    climateFamilies: ["mediterranean", "oceanic", "humid_subtropical", "continental"],
    species: [
      sp("Brown or Indian mustard", "mostarda-castanha", "Brassica juncea (high-glucosinolate varieties)", "main biofumigant", [6, 12], "verify"),
      sp("Oilseed / fodder radish", "rabanete oleaginoso", "Raphanus sativus var. oleiformis", "biomass and taproot; some varieties reduce beet cyst nematode", [15, 25], "verify"),
      sp("Rocket", "rúcula", "Eruca sativa", "biofumigant, fast", [8, 12], "verify"),
    ],
    management: "This is the one mix here that is incorporated into the soil, so it is not no-dig. Use it once, on the beds that need it, then go back to surface mulch and living roots.",
    cautions: [
      "Field results are variable: the effect depends on biomass, chopping, soil moisture and sealing. Laboratory results are stronger than field results. Treat it as one tool among several, not a cure.",
      "Isothiocyanates also hit beneficial soil life for a short time. Do not use it routinely or on healthy soil.",
      "All are brassicas: keep them out of a rotation where clubroot is present.",
    ],
    sources: ["matthiessen-kirkegaard-2006", "biofumigation-variability", "sare-mccp"],
  },
  {
    id: "herbal_ley_grazing",
    title: "Herbal ley for rotational grazing · chicory, plantain, sainfoin, sulla, clovers, burnet, cocksfoot",
    titlePt: "Pastagem herbácea diversa para pastoreio rotativo",
    season: "Autumn sowing; lasts 3–6 years",
    sowWindow: "Early autumn rains, into a fine, firm seedbed or by direct drill; keep animals off until the plants root well (first light grazing in spring).",
    terminate: "Not terminated: grazed in rotation with long rests. Renew or over-sow when the herbs thin out.",
    evidence: "Context dependent",
    purpose: "A diverse permanent pasture for rotational ('adaptive' or holistic planned) grazing: deep-rooted herbs and legumes for drought tolerance, nitrogen without fertiliser, mineral-rich forage and better soil structure.",
    purposeTags: ["pasture", "grazing", "nitrogen", "soil_health", "drought"],
    soilFit: { ph: ["neutral", "alkaline", "acid"], texture: ["loam", "clay", "sandy"], notes: "Sainfoin and sulla want neutral to alkaline, well-drained soil. On acid granite soils lean on subterranean clover, chicory, plantain and cocksfoot, and lime only after a soil test." },
    climateFamilies: ["mediterranean", "oceanic", "continental"],
    species: [
      sp("Chicory", "chicória", "Cichorium intybus", "deep taproot, summer-green herb", [3, 8], "verify"),
      sp("Ribwort plantain", "corrijó / tanchagem", "Plantago lanceolata", "drought-tolerant herb, minerals", [3, 8], "verify"),
      sp("Sainfoin", "sanfeno", "Onobrychis viciifolia", "legume, bloat-safe, for lime soils", [40, 80], "verify"),
      sp("Sulla", "sula", "Hedysarum coronarium (Sulla coronaria)", "Mediterranean legume for clay and lime", [20, 40], "verify"),
      sp("Subterranean and other clovers", "trevos", "Trifolium spp.", "legume base", [10, 30]),
      sp("Salad burnet", "pimpinela", "Sanguisorba minor", "drought-tolerant herb", [5, 15], "verify"),
      sp("Cocksfoot (Mediterranean summer-dormant types)", "panasco", "Dactylis glomerata", "perennial grass that survives dry summers", [8, 15], "verify"),
    ],
    management: "The grazing matters as much as the seed: short grazing periods, long recovery (often 40–90 days in a Mediterranean spring, longer in summer), and never grazing the herbs to the crown. Ask a Portuguese supplier for summer-dormant grass and clover varieties matched to your rainfall.",
    cautions: [
      "Most herbal-ley research comes from wetter temperate climates. In a Mediterranean summer many perennials go dormant or die on shallow soils; expect the annual clovers to carry the pasture.",
      "Evidence for soil carbon and structure gains is promising but short-term and mixed: a 2022 review found likely benefits, a 2023 two-year field study found no measurable soil change yet.",
      "Fast-growing clover-rich pasture can cause bloat in cattle; introduce animals gradually.",
    ],
    sources: ["jordon-2022-herbal-leys", "cooledge-2023-herbal-leys", "ahdb-multispecies", "eu-cap-biodiverse-pastures"],
  },
  {
    id: "native_flower_meadow",
    title: "Native flower meadow · local wild species of local origin",
    titlePt: "Prado florido de flora autóctone, de origem local",
    season: "Autumn sowing; annuals each spring, perennials build up over years",
    sowWindow: "Autumn, with the rains, onto a bare, weed-poor surface (scrape off rich topsoil or use poor ground). Press the seed in; do not bury it.",
    terminate: "Cut once after the seeds ripen (late spring to early summer), leave the hay a few days to drop seed, then remove it. Removing the hay keeps fertility low, which wildflowers need.",
    evidence: "Established",
    purpose: "Long-term habitat for native pollinators and other insects, birds and soil life, using plants that already belong to this place, along edges, under orchards or on poor ground.",
    purposeTags: ["pollinators", "beneficial_insects", "biodiversity", "cover", "fire_safety"],
    soilFit: { ph: ["acid", "neutral", "alkaline"], texture: ["sandy", "loam", "clay"], notes: "Choose the species for the soil: native flora of granite and schist differs from the flora of limestone. Low fertility is an advantage." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain"],
    species: [
      sp("Corn poppy", "papoila", "Papaver rhoeas", "annual, early colour", null, "verify"),
      sp("Crown daisy", "pampilho", "Glebionis coronaria", "annual, long flowering", null, "verify"),
      sp("Field marigold", "erva-vaqueira", "Calendula arvensis", "annual, flowers in winter", null, "verify"),
      sp("Purple viper's bugloss", "soagem", "Echium plantagineum", "annual, rich in nectar (toxic to grazing animals)", null, "verify"),
      sp("Bird's-foot trefoil", "cornichão", "Lotus corniculatus", "perennial legume", null, "verify"),
      sp("Kidney vetch", "vulnerária", "Anthyllis vulneraria", "legume for poor and lime soils", null, "verify"),
      sp("Wild carrot", "cenoura-brava", "Daucus carota", "umbels for hoverflies and small wasps", null, "verify"),
    ],
    management: "Buy seed of Iberian, ideally regional, origin and ask the supplier where it was collected or grown. Typical native meadow mixes are sown at about 1–3 g per m² for the whole mix, often bulked with sand for even spreading; follow the supplier's rate.",
    cautions: [
      "Most 'wildflower' packets sold in garden centres contain non-native or cultivated species from other countries. They are not a native meadow and some can spread. Check each species' status on Flora-On (flora-on.pt).",
      "Do not dig up or collect seed from wild populations in protected areas.",
      "Echium is toxic to horses and cattle: leave it out of grazed land.",
      "The species list is a starting set to discuss with a native-seed supplier; Portuguese common names vary by region.",
    ],
    sources: ["semillas-silvestres-mediterranean", "iniav-flore", "flora-on"],
  },
  {
    id: "perennial_biomass_strip",
    title: "Perennial chop-and-drop strip · lucerne, chicory and sainfoin between the trees",
    titlePt: "Faixa perene de biomassa · luzerna, chicória e sanfeno",
    season: "Autumn sowing; lasts 4–8 years",
    sowWindow: "Early autumn rains into a fine seedbed, or early spring where it can be watered once or twice.",
    terminate: "Not terminated: cut 2–5 times a year and lay the cuttings on the tree row as mulch.",
    evidence: "Practitioner-based",
    purpose: "A permanent support strip beside a syntropic or orchard row: deep perennial roots that bring up water and nutrients, nitrogen from lucerne and sainfoin, and repeated cuttings of mulch for the trees without resowing every year.",
    purposeTags: ["biomass", "mulch", "nitrogen", "syntropic_row", "drought"],
    soilFit: { ph: ["neutral", "alkaline"], texture: ["loam", "clay"], notes: "Lucerne needs deep, well-drained soil with pH above about 6.2; it fails on acid granite and in waterlogging. On acid soils use the acid-soil mix and perennial grasses instead, or lime first after a soil test." },
    climateFamilies: ["mediterranean", "semi_arid_winter_rain", "continental"],
    species: [
      sp("Lucerne / alfalfa", "luzerna", "Medicago sativa (Mediterranean, non-dormant to semi-dormant types)", "very deep taproot, nitrogen, regrows after cutting", [15, 25], "verify"),
      sp("Chicory", "chicória", "Cichorium intybus", "deep taproot, biomass", [3, 8], "verify"),
      sp("Sainfoin", "sanfeno", "Onobrychis viciifolia", "legume for lime soils, bee flower", [40, 80], "verify"),
      sp("Cocksfoot (Mediterranean types)", "panasco", "Dactylis glomerata", "perennial grass, carbon", [8, 15], "verify"),
    ],
    management: "Keep the strip 1–3 m from young trunks at first so it does not compete for spring water; cut it before it sets seed and lay the cuttings on the tree row. Lucerne seed needs the right rhizobia (inoculant for alfalfa) on new ground.",
    cautions: [
      "Lucerne is a strong water user in summer. In a 3–5 month dry season, cut it in late spring and let it go dormant rather than irrigating it to compete with young trees.",
      "Practitioner method in Mediterranean syntropic and agroforestry projects; controlled trials of this exact strip design are few.",
    ],
    sources: ["agenda-gotsch-freixo-do-meio", "sare-mccp", "awakening-eden-field"],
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
  "brown-dirt-to-soil": { title: "Gabe Brown (2018) Dirt to Soil: One Family's Journey into Regenerative Agriculture, Chelsea Green (practitioner account)", url: null },
  "florence-mcguire-2020": { title: "Florence & McGuire (2020) Do diverse cover crop mixtures perform better than monocultures? A systematic review. Agronomy Journal 112(5) (WSU Extension summary)", url: "https://pubs.extension.wsu.edu/?p=15961" },
  "matthiessen-kirkegaard-2006": { title: "Matthiessen & Kirkegaard (2006) Biofumigation and enhanced biodegradation. Critical Reviews in Plant Sciences 25: 235–265", url: null },
  "biofumigation-variability": { title: "Motisi et al.: Dealing with the variability in biofumigation efficacy through an epidemiological framework", url: "https://hal.archives-ouvertes.fr/hal-01173205" },
  "jordon-2022-herbal-leys": { title: "Review of herbal leys and multispecies swards, Frontiers of Agricultural Science and Engineering (2022)", url: "https://doaj.org/article/35cca52f76d944b882a1f3bc158c792a" },
  "cooledge-2023-herbal-leys": { title: "Cooledge (2023) Agronomic and environmental effects of herbal leys on lowland sheep production, PhD thesis, Bangor University", url: "https://research.bangor.ac.uk/portal/files/71069182/Exploring_the_agronomic_and_environmental_effects_of_herbal_leys_on_lowland_sheep_production_-_revised_PhD_thesis_-_E.Cooledge_2023_-_high-res.pdf" },
  "ahdb-multispecies": { title: "AHDB: What is a multi-species sward and is it right for your farm?", url: "https://ahdb.org.uk/knowledge-library/what-is-a-multi-species-sward-and-is-it-right-for-your-farm" },
  "semillas-silvestres-mediterranean": { title: "Semillas Silvestres (Córdoba): native Iberian revegetation mix for Mediterranean climate", url: "https://semillassilvestres.com/mezclas-de-revegetacion/clima-mediterraneo/" },
  "iniav-flore": { title: "INIAV FLoRE project: ecological restoration with native wild seed of local origin", url: "https://www.iniav.pt/images/projetos/fichas-divulgacao/FLoRE.pdf" },
  "flora-on": { title: "Flora-On: Flora de Portugal interactiva (native status and distribution)", url: "https://flora-on.pt" },
  "agenda-gotsch-freixo-do-meio": { title: "Agenda Gotsch and Herdade do Freixo do Meio: syntropic agriculture in the Mediterranean", url: null },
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
