// Which plants cover the ground and make biomass, and where they fit. Checked on 2 January 2027 against Mediterranean
// syntropic farms, a survey of nine syntropic farms in Portugal and published trials. Notes are in our own words.
// zones: D dry, M medium, W moist or watered. hardFrost: fine with hard frost (annuals: sown in the right season).
// evidence: trial = measured in a study; farm = used on a named farm; garden = general growing guidance; eden = our own practice.
import { PLANTS } from "@/data/plants";

export const GUIDE_SOURCES = {
 "puglia": {
  "title": "Andrade & Pasini, syntropic olive groves, Puglia (Life in Syntropy, 2026)",
  "url": "https://lifeinsyntropy.substack.com/p/an-olive-grove-that-mimics-a-mediterranean"
 },
 "pugliafilm": {
  "title": "Felipe Pasini, farm walk, Puglia (film)",
  "url": "https://www.youtube.com/watch?v=AlZGjNGhNa0"
 },
 "byronpt": {
  "title": "Byron Grows, syntropic farms in Portugal (film)",
  "url": "https://www.youtube.com/watch?v=P0KP6t_k0Io"
 },
 "byronnz": {
  "title": "Byron Grows, food forest in New Zealand (film)",
  "url": "https://www.youtube.com/watch?v=8y12JoDPvYE"
 },
 "leitao": {
  "title": "Leitão, survey of nine syntropic farms in Portugal (thesis, Coimbra)",
  "url": "https://comum.rcaap.pt/bitstreams/2558650e-848d-4c68-acdd-c9f4b6e8c9b8/download"
 },
 "guerra": {
  "title": "Guerra et al. 2022, living mulches in irrigated vineyards, Madrid region",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9329902/"
 },
 "scavo": {
  "title": "Scavo et al. 2020, subterranean clover in Sicily",
  "url": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7694751/"
 },
 "prostrate": {
  "title": "Groundcovers on mulch in a Mediterranean climate (2015)",
  "url": "https://www.sciencedirect.com/science/article/abs/pii/S1618866715300455"
 },
 "diver": {
  "title": "Diverfarming, thyme between dryland almonds, Murcia",
  "url": "https://www.eurekalert.org/news-releases/964639"
 },
 "suerte": {
  "title": "Suerte del Molino, inland Andalusia (film)",
  "url": "https://www.youtube.com/watch?v=Ujy5WPLlCcs"
 },
 "sare": {
  "title": "SARE, Managing Cover Crops Profitably",
  "url": "https://www.sare.org/wp-content/uploads/Managing-Cover-Crops-Profitably.pdf"
 },
 "mcgowan": {
  "title": "McGowan & Mathews 1992, tree lucerne hedges, Australia",
  "url": "https://publish.csiro.au/an/EA9920633"
 },
 "eden": {
  "title": "Awakening Eden field practice",
  "url": null
 }
};

/** Two circles, three petals each. role: what the plant does in a planned row (see design/rowBuilder). */
export const CIRCLES = [
  { id: "support", groups: ["trees", "shrubs", "soft"] },
  { id: "cover", groups: ["living", "winter", "summer"] },
];
export const GROUP_ROLE = { trees: "support", shrubs: "companion", soft: "biomass", living: "ground", winter: "strip", summer: "strip" };
export const GROUPS = Object.keys(GROUP_ROLE);

const ROWS = [
  {"latin": "Cytisus proliferus", "pt": "Tagasaste", "group": "trees", "zones": "DM", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["byronpt", "mcgowan", "eden"], "note": {"en": "Warm, drained slopes. Plant after the hard frosts and water the first summer. Cut at least twice a year, before it seeds.", "pt": "Encostas quentes e drenadas. Plante depois das geadas fortes e regue no primeiro verão. Corte pelo menos duas vezes por ano, antes da semente."}},
  {"latin": "custom:giesta-cytisus-striatus", "pt": "Giesta-amarela", "group": "trees", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "eden", "sources": ["eden"], "note": {"en": "Native broom for cold, dry hills. Cut it green after flowering. Never leave it standing dry near a house.", "pt": "Giesta nativa para serras frias e secas. Corte-a verde depois da flor. Nunca a deixe seca perto de casa."}},
  {"latin": "Populus nigra", "pt": "Choupo-negro", "group": "trees", "zones": "W", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["leitao", "byronpt", "puglia"], "note": {"en": "Valley floors and watered rows. Every metre for a biomass start, every 2 to 3 m in a mixed row. Keep away from pipes and wells.", "pt": "Vales e linhas regadas. A cada metro para arrancar com biomassa, a cada 2 a 3 m numa linha mista. Longe de canos e poços."}},
  {"latin": "Sambucus nigra", "pt": "Sabugueiro", "group": "trees", "zones": "MW", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao"], "note": {"en": "Half shade and deeper soil. Grows from cuttings and comes back after a hard cut.", "pt": "Meia-sombra e solo mais fundo. Pega de estaca e rebenta depois de um corte forte."}},
  {"latin": "Salix alba", "pt": "Salgueiro-branco", "group": "trees", "zones": "W", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["leitao"], "note": {"en": "Streams, pond edges, wet corners. Plant cuttings in winter.", "pt": "Ribeiros, margens de charcas, cantos húmidos. Plante estacas no inverno."}},
  {"latin": "Morus nigra", "pt": "Amoreira-negra", "group": "trees", "zones": "MW", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao", "byronpt"], "note": {"en": "Sunny, deeper soil. Fruit, summer shade and a big leaf fall. Prune in winter.", "pt": "Sol e solo mais fundo. Fruto, sombra de verão e muita folha. Pode no inverno."}},
  {"latin": "custom:freixo-fraxinus-angustifolia", "pt": "Freixo", "group": "trees", "zones": "MW", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao"], "note": {"en": "Native ash for field edges and valley ground. Cut the leafy branches for mulch or fodder.", "pt": "Freixo nativo para bordas e terras de vale. Corte os ramos com folha para cobertura ou forragem."}},
  {"latin": "Retama sphaerocarpa", "pt": "Piorno-amarelo", "group": "trees", "zones": "D", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao", "suerte"], "note": {"en": "The driest inland ground, full sun. Slow at first, then nearly carefree. Keep away from houses.", "pt": "O interior mais seco, sol pleno. Lenta no início, depois quase sem cuidados. Longe das casas."}},
  {"latin": "Salvia officinalis", "pt": "Salva", "group": "shrubs", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["pugliafilm", "puglia"], "note": {"en": "Sunny edges. The first plant Felipe Pasini uses against creeping grass. It regrew within about ten days of a hard cut.", "pt": "Bordas ao sol. A primeira planta que Felipe Pasini usa contra a grama. Rebentou cerca de dez dias depois de um corte forte."}},
  {"latin": "Rosmarinus officinalis", "pt": "Alecrim", "group": "shrubs", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["puglia", "byronpt"], "note": {"en": "Hot, dry, stony edges. Trim lightly after flowering. Keep away from buildings.", "pt": "Bordas quentes, secas e com pedra. Apare depois da flor. Longe de edifícios."}},
  {"latin": "Salvia elegans", "pt": "Sálvia-ananás", "group": "shrubs", "zones": "MW", "hardFrost": false, "summerWater": true, "evidence": "eden", "sources": ["eden"], "note": {"en": "Sheltered, moist gaps. Frost cuts it to the ground; it returns in mild places.", "pt": "Intervalos abrigados e húmidos. A geada corta-a até ao chão; volta em locais amenos."}},
  {"latin": "Artemisia absinthium", "pt": "Losna", "group": "shrubs", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["puglia"], "note": {"en": "Dry, open rows. Grows fast and takes pruning. Keep it off small seedlings.", "pt": "Linhas secas e abertas. Cresce depressa e aceita poda. Longe de plântulas pequenas."}},
  {"latin": "Helichrysum italicum", "pt": "Perpétua-das-areias", "group": "shrubs", "zones": "D", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["puglia"], "note": {"en": "The poorest, driest, best-drained edge. Oil crop as well as cover.", "pt": "A borda mais pobre, seca e drenada. Dá óleo essencial e cobertura."}},
  {"latin": "Atriplex halimus", "pt": "Salgadeira", "group": "shrubs", "zones": "D", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["pugliafilm", "puglia"], "note": {"en": "Wind, salt and heat. Stays green in summer and bounces back from pruning.", "pt": "Vento, sal e calor. Fica verde no verão e recupera bem da poda."}},
  {"latin": "Pistacia lentiscus", "pt": "Aroeira", "group": "shrubs", "zones": "DM", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["leitao", "puglia"], "note": {"en": "Native evergreen for warm slopes. Slow, so plant fast shrubs beside it.", "pt": "Aroeira nativa para encostas quentes. É lenta: plante arbustos rápidos ao lado."}},
  {"latin": "Medicago arborea", "pt": "Luzerna-arbórea", "group": "shrubs", "zones": "DM", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["puglia"], "note": {"en": "Mild, drained ground that isn't very acidic. Brings nitrogen.", "pt": "Solo ameno, drenado e não muito ácido. Traz azoto."}},
  {"latin": "Symphytum officinale", "pt": "Confrei", "group": "soft", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["byronnz", "eden"], "note": {"en": "Moist edges and half shade. Cut several times a year. Give it its own line, so nobody cuts a young tree.", "pt": "Bordas húmidas e meia-sombra. Corte várias vezes por ano. Dê-lhe uma linha própria, para ninguém cortar uma árvore jovem."}},
  {"latin": "Cynara cardunculus", "pt": "Cardo", "group": "soft", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "eden", "sources": ["eden"], "note": {"en": "Deep soil, full sun. Huge leaves from autumn to spring, then it rests in the dry summer. Cut before seed.", "pt": "Solo fundo, sol pleno. Folhas enormes do outono à primavera, depois descansa no verão seco. Corte antes da semente."}},
  {"latin": "Cynara cardunculus var. scolymus", "pt": "Alcachofra", "group": "soft", "zones": "M", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["puglia", "suerte"], "note": {"en": "Like cardoon, with food. Rodents ate the roots on one Puglia farm, so watch them.", "pt": "Como o cardo, mas com alimento. Numa quinta da Puglia os roedores comeram as raízes: vigie."}},
  {"latin": "Helianthus tuberosus", "pt": "Tupinambo", "group": "soft", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["byronnz"], "note": {"en": "Tall summer biomass where there is water. Spreads from every tuber, so give it a place of its own.", "pt": "Biomassa alta de verão onde há água. Espalha-se por cada tubérculo: dê-lhe um lugar próprio."}},
  {"latin": "Foeniculum vulgare", "pt": "Funcho", "group": "soft", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["puglia", "suerte"], "note": {"en": "Dry, sunny edges. Arrives by itself on many farms. Cut before seed if you want less of it.", "pt": "Bordas secas e ao sol. Aparece sozinho em muitas quintas. Corte antes da semente se quiser menos."}},
  {"latin": "Borago officinalis", "pt": "Borragem", "group": "soft", "zones": "MW", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["pugliafilm", "suerte"], "note": {"en": "Autumn to spring, self-sown. Soft leaves that rot fast and feed bees.", "pt": "Do outono à primavera, semeia-se sozinha. Folhas tenras que se decompõem depressa e alimentam abelhas."}},
  {"latin": "Chrysopogon zizanioides", "pt": "Vetiver", "group": "soft", "zones": "MW", "hardFrost": false, "summerWater": true, "evidence": "farm", "sources": ["suerte"], "note": {"en": "Banks and swale edges in mild places. Use the sterile type and cut it in the growing season.", "pt": "Taludes e bordas de valas em locais amenos. Use o tipo estéril e corte na época de crescimento."}},
  {"latin": "Plantago lanceolata", "pt": "Língua-de-ovelha", "group": "living", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "trial", "sources": ["guerra"], "note": {"en": "Native. Cut weeds by 93 to 95% over three years in irrigated vine rows near Madrid. Sow in autumn on clean soil.", "pt": "Nativa. Reduziu as ervas em 93 a 95% em três anos, em linhas de vinha regadas perto de Madrid. Semeie no outono em solo limpo."}},
  {"latin": "Festuca ovina", "pt": "Festuca-ovina", "group": "living", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "trial", "sources": ["guerra"], "note": {"en": "Fine, low grass. Cut weeds by 61 to 93% in the same trial. Keep a clear mulched circle around young trees.", "pt": "Erva fina e baixa. Reduziu as ervas em 61 a 93% no mesmo ensaio. Deixe um círculo com cobertura à volta das árvores jovens."}},
  {"latin": "Salvia rosmarinus Prostratus Group", "pt": "Alecrim rasteiro", "group": "living", "zones": "DM", "hardFrost": false, "summerWater": false, "evidence": "trial", "sources": ["prostrate", "puglia"], "note": {"en": "Hot, drained edges. Covered more than 80% within three months in one trial. In Puglia it's planted every 0.75 m between olives.", "pt": "Bordas quentes e drenadas. Cobriu mais de 80% em três meses num ensaio. Na Puglia planta-se a cada 0,75 m entre oliveiras."}},
  {"latin": "Thymus vulgaris", "pt": "Tomilho", "group": "living", "zones": "D", "hardFrost": true, "summerWater": false, "evidence": "trial", "sources": ["diver"], "note": {"en": "Thin, dry, sunny soil. In Murcia, winter thyme between dryland almonds raised soil carbon. Weed by hand the first year.", "pt": "Solo fino, seco e ao sol. Em Múrcia, tomilho entre amendoeiras de sequeiro aumentou o carbono do solo. Monde à mão no primeiro ano."}},
  {"latin": "Origanum vulgare", "pt": "Orégãos", "group": "living", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["puglia"], "note": {"en": "Sunny, drained edges. Spreads into a mat. In Puglia it's one of the aromatic side lines, every 0.4 m.", "pt": "Bordas ao sol e drenadas. Forma um tapete. Na Puglia é uma das linhas aromáticas laterais, a cada 0,4 m."}},
  {"latin": "Euryops chrysanthemoides", "pt": "Margarida-africana", "group": "living", "zones": "DM", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["byronpt"], "note": {"en": "Mild places. On a farm in Portugal a dense bush daisy cut weeding in the tree line to almost nothing. Confirm the species with your nursery.", "pt": "Locais amenos. Numa quinta em Portugal, uma margarida arbustiva densa quase acabou com a monda na linha. Confirme a espécie no viveiro."}},
  {"latin": "Melissa officinalis", "pt": "Erva-cidreira", "group": "living", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["byronpt", "byronnz"], "note": {"en": "Half shade under fruit trees, with moisture. Plant it close. It works best once support trees give shade.", "pt": "Meia-sombra debaixo das fruteiras, com humidade. Plante junto. Funciona melhor quando as árvores de apoio já dão sombra."}},
  {"latin": "Trifolium repens", "pt": "Trevo-branco", "group": "living", "zones": "W", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare"], "note": {"en": "Watered paths and alleys. Brings nitrogen. Dries out without summer water.", "pt": "Caminhos e entrelinhas regados. Traz azoto. Seca sem água no verão."}},
  {"latin": "Achillea millefolium", "pt": "Milefólio", "group": "living", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "garden", "sources": ["eden"], "note": {"en": "Sunny edges, poor soil. Creeps slowly and stays low when mown.", "pt": "Bordas ao sol, solo pobre. Alastra devagar e fica baixa quando cortada."}},
  {"latin": "Avena sativa", "pt": "Aveia", "group": "winter", "zones": "DMW", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao", "sare"], "note": {"en": "Carbon and quick cover. Sow with the first autumn rain and cut at flowering.", "pt": "Carbono e cobertura rápida. Semeie com as primeiras chuvas de outono e corte na floração."}},
  {"latin": "Secale cereale", "pt": "Centeio", "group": "winter", "zones": "DMW", "hardFrost": true, "summerWater": false, "evidence": "garden", "sources": ["sare"], "note": {"en": "Cold, poor or acidic ground. Long-lasting straw. Cut before it drinks the spring water.", "pt": "Solo frio, pobre ou ácido. Palha que dura. Corte antes que beba a água da primavera."}},
  {"latin": "Vicia villosa", "pt": "Ervilhaca-peluda", "group": "winter", "zones": "DMW", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao", "sare"], "note": {"en": "Nitrogen and a dense mat. Climbs the oats or rye. Keep it off young trees.", "pt": "Azoto e um tapete denso. Sobe pela aveia ou pelo centeio. Longe das árvores jovens."}},
  {"latin": "Vicia faba", "pt": "Fava", "group": "winter", "zones": "DMW", "hardFrost": true, "summerWater": false, "evidence": "farm", "sources": ["leitao", "puglia"], "note": {"en": "The most used green manure in the Portuguese farm survey. Cut at first flower for mulch.", "pt": "O adubo verde mais usado no estudo das quintas portuguesas. Corte na primeira flor para cobertura."}},
  {"latin": "Raphanus sativus var. longipinnatus", "pt": "Rábano daikon", "group": "winter", "zones": "DMW", "hardFrost": false, "summerWater": false, "evidence": "garden", "sources": ["sare"], "note": {"en": "Opens compacted soil. Sow early in autumn. Hard frost kills it, which is fine.", "pt": "Abre solo compactado. Semeie cedo no outono. A geada forte mata-o, e está bem assim."}},
  {"latin": "Trifolium subterraneum", "pt": "Trevo-subterrâneo", "group": "winter", "zones": "DM", "hardFrost": true, "summerWater": false, "evidence": "trial", "sources": ["scavo"], "note": {"en": "Winter cover that leaves a dry mat in summer. Cut weed growth in a five-year Sicilian trial. Let it seed in spring.", "pt": "Cobertura de inverno que deixa um tapete seco no verão. Reduziu as ervas num ensaio de cinco anos na Sicília. Deixe-o dar semente."}},
  {"latin": "Lupinus luteus", "pt": "Tremocilha", "group": "winter", "zones": "DM", "hardFrost": false, "summerWater": false, "evidence": "farm", "sources": ["leitao"], "note": {"en": "Sandy, acidic granite ground. Brings nitrogen where other legumes fail.", "pt": "Solo de granito, arenoso e ácido. Traz azoto onde outras leguminosas falham."}},
  {"latin": "Ornithopus compressus", "pt": "Serradela", "group": "winter", "zones": "D", "hardFrost": false, "summerWater": false, "evidence": "garden", "sources": ["sare", "eden"], "note": {"en": "Native, low, for poor acidic sand. Comes back from its own seed.", "pt": "Nativa, baixa, para areias pobres e ácidas. Volta da própria semente."}},
  {"latin": "Phacelia tanacetifolia", "pt": "Facélia", "group": "winter", "zones": "DMW", "hardFrost": true, "summerWater": false, "evidence": "garden", "sources": ["sare"], "note": {"en": "Fast, ferny cover and food for bees. Sow in autumn or early spring.", "pt": "Cobertura rápida e alimento para abelhas. Semeie no outono ou no início da primavera."}},
  {"latin": "Vigna unguiculata", "pt": "Feijão-frade", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare", "eden"], "note": {"en": "Warm soil and water to start, then it stands heat well. Nitrogen and food.", "pt": "Solo quente e água para arrancar, depois aguenta bem o calor. Azoto e alimento."}},
  {"latin": "Sorghum bicolor × S. sudanense", "pt": "Sorgo-sudão", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["leitao", "sare"], "note": {"en": "The most summer mulch where you can water. Cut it at waist height and it grows again.", "pt": "A maior massa de verão onde pode regar. Corte à altura da cintura e volta a crescer."}},
  {"latin": "Helianthus annuus", "pt": "Girassol", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare"], "note": {"en": "Deep root, quick shade for young trees. Cut before the stems turn woody.", "pt": "Raiz funda e sombra rápida para árvores jovens. Corte antes de os caules ficarem lenhosos."}},
  {"latin": "Fagopyrum esculentum", "pt": "Trigo-sarraceno", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare"], "note": {"en": "Covers in a few weeks in late spring. Likes cooler, moister corners.", "pt": "Cobre em poucas semanas no fim da primavera. Gosta de cantos mais frescos e húmidos."}},
  {"latin": "Crotalaria juncea", "pt": "Crotalária", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare"], "note": {"en": "Hot, watered ground. Tall and rich in nitrogen. Try a small patch first.", "pt": "Solo quente e regado. Alta e rica em azoto. Experimente primeiro um canteiro pequeno."}},
  {"latin": "Cenchrus americanus", "pt": "Milheto", "group": "summer", "zones": "M", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare"], "note": {"en": "Needs less water than sorghum. Carbon-rich straw.", "pt": "Precisa de menos água do que o sorgo. Palha rica em carbono."}},
  {"latin": "Cucurbita maxima", "pt": "Abóbora", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "farm", "sources": ["suerte"], "note": {"en": "One plant shades several square metres. Feed it compost and let it run along the row.", "pt": "Uma planta faz sombra a vários metros quadrados. Dê-lhe composto e deixe-a correr pela linha."}},
  {"latin": "Ipomoea batatas", "pt": "Batata-doce", "group": "summer", "zones": "MW", "hardFrost": true, "summerWater": true, "evidence": "garden", "sources": ["sare"], "note": {"en": "Dense, edible carpet in warm, watered soil. Frost ends it.", "pt": "Tapete denso e comestível em solo quente e regado. A geada acaba com ela."}}
];
const byLatin = Object.fromEntries(PLANTS.map(p => [p.latin, p.id]));
/** key: catalogue id, or custom:<name> for a named plant that is not in the catalogue yet. */
export const COVER_GUIDE = ROWS.map(({ latin, ...r }) => ({ ...r, key: latin.startsWith("custom:") ? latin : byLatin[latin] }));
export const GUIDE_BY_KEY = Object.fromEntries(COVER_GUIDE.map(g => [g.key, g]));

/** Does it fit this ground and frost? Returns the reasons it may struggle (empty = a good fit). */
export function fitReasons(entry, ground, frost) {
  if (!entry) return [];
  const out = [];
  if (!entry.zones.includes(ground)) out.push(ground === "D" ? "dry" : ground === "W" ? "wet" : "medium");
  if (frost === "hard" && !entry.hardFrost) out.push("frost");
  return out;
}

const k = (latin) => (latin.startsWith("custom:") ? latin : byLatin[latin]);
const WINTER = ["Avena sativa", "Secale cereale", "Vicia villosa", "Raphanus sativus var. longipinnatus"];
const GIESTA = "custom:giesta-cytisus-striatus";
const SUGGEST = {
  D: { light: { fruit: "Ficus carica", trees: ["Cytisus proliferus"], shrubs: ["Salvia officinalis", "Rosmarinus officinalis"], soft: [], living: ["Plantago lanceolata"] },
       hard: { fruit: "Prunus dulcis", trees: [GIESTA], shrubs: ["Salvia officinalis", "Rosmarinus officinalis"], soft: [], living: ["Plantago lanceolata"] } },
  M: { light: { fruit: "Ficus carica", trees: ["Cytisus proliferus", "Sambucus nigra"], shrubs: ["Salvia officinalis", "Rosmarinus officinalis"], soft: ["Cynara cardunculus"], living: ["Plantago lanceolata", "Origanum vulgare"] },
       hard: { fruit: "Malus domestica", trees: [GIESTA, "Sambucus nigra"], shrubs: ["Salvia officinalis", "Artemisia absinthium"], soft: ["Cynara cardunculus"], living: ["Plantago lanceolata", "Origanum vulgare"] } },
  W: { light: { fruit: "Cydonia oblonga", trees: ["Populus nigra"], shrubs: ["Salvia elegans"], soft: ["Symphytum officinale"], living: ["Melissa officinalis", "Trifolium repens"] },
       hard: { fruit: "Cydonia oblonga", trees: ["Populus nigra", "Sambucus nigra"], shrubs: ["Ribes rubrum"], soft: ["Symphytum officinale"], living: ["Melissa officinalis", "Trifolium repens"] } },
};
/** A starting choice for this ground and frost: one or two per petal, always with a winter green manure. */
export function suggestedPicks(ground, frost) {
  const s = SUGGEST[ground][frost];
  const all = (a) => a.map(k).filter(Boolean);
  return { fruit: k(s.fruit), picks: { trees: all(s.trees), shrubs: all(s.shrubs), soft: all(s.soft), living: all(s.living), winter: all(WINTER), summer: [] } };
}
