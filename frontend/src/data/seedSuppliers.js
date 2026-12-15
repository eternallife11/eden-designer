// Regenerative and organic seed sources, nearest first for Central Portugal.
//
// Not an endorsement and not paid placement. Checked by web search on 15 Dec 2026 against each organisation's own
// pages where they could be found; ranges, certificates and prices change, so the person checks the current organic
// certificate, seed origin, germination and price before buying. `organic` says honestly what is known:
//   "organic only"   the organisation says all its seed is certified organic (some also biodynamic)
//   "organic range"  an organic line inside a wider conventional range: ask for the organic or untreated lots
//   "ask"            certified seed, organic status not confirmed: ask
//   "not a shop"     a network, archive or database

export const SUPPLIER_KINDS = {
  cover: "Cover crops and green manures",
  pasture: "Pasture and forage mixes",
  vegetables: "Vegetables, herbs and flowers",
  native: "Native wild species",
  network: "Seed-saving network",
  database: "Organic seed database",
};

export const SEED_SUPPLIERS = [
  // Portugal
  {
    id: "fertiprado", name: "Fertiprado", country: "Portugal", countryCode: "PT", place: "Vaiamonte (Monforte), Alentejo",
    url: "https://fertiprado.pt/", kinds: ["pasture", "cover"], organic: "ask", scale: "farm",
    what: "Portuguese breeder of legume-rich biodiverse pasture, forage and cover mixtures (annual, temporary and long-term; Ferticover for orchard and vineyard cover). Legume seed is pre-inoculated with the company's own rhizobia.",
    notes: "The reference source for the 'pastagens biodiversas' model. Ask for a mix matched to your soil pH and rainfall, and ask whether organic or untreated lots are available.",
    source: "fertiprado.pt product pages; EU CAP Network good practice on Portuguese biodiverse pastures",
  },
  {
    id: "sementes-vivas", name: "Sementes Vivas (Living Seeds)", country: "Portugal", countryCode: "PT", place: "Idanha-a-Nova (Ladoeiro), Castelo Branco",
    url: "https://sementesvivas.bio/", kinds: ["vegetables"], organic: "organic only", scale: "both",
    what: "Certified organic and biodynamic seed: over 300 vegetable, herb and flower varieties, including traditional Portuguese varieties, grown on its own farm and by a network of local growers.",
    notes: "Closest certified-organic seed house to Central Portugal. Mainly vegetables, herbs and flowers rather than farm-scale cover crops.",
    source: "sementesvivas.bio about and shop pages; Idanha-a-Nova municipality",
  },
  {
    id: "colher-para-semear", name: "Colher para Semear: Rede Portuguesa de Variedades Tradicionais", country: "Portugal", countryCode: "PT", place: "Figueiró dos Vinhos, Leiria",
    url: "https://colherparasemear.wordpress.com/", kinds: ["network", "vegetables"], organic: "not a shop", scale: "garden",
    what: "Association conserving Portuguese traditional varieties: a yearly members' catalogue, a seed bank, and 'seed guardians' who multiply a variety and return part of the harvest.",
    notes: "Join to receive and keep local varieties alive. Not for buying cover-crop seed. Some pages are several years old: check current activity.",
    source: "colherparasemear.wordpress.com (sobre, regulamento, contactos)",
  },
  // Spain
  {
    id: "semillas-silvestres", name: "Semillas Silvestres", country: "Spain", countryCode: "ES", place: "Córdoba, Andalucía",
    url: "https://semillassilvestres.com/", kinds: ["native"], organic: "ask", scale: "both",
    what: "Producer of native Iberian wild-species seed for over 25 years: revegetation mixes for Mediterranean climate, flower meadows, wet soils and green roofs, plus advice on species choice.",
    notes: "The closest established source of native Iberian meadow seed. Ask where each lot was grown or collected.",
    source: "semillassilvestres.com; Society for Ecological Restoration (2017)",
  },
  {
    id: "rocalba", name: "Rocalba", country: "Spain", countryCode: "ES", place: "Girona, Catalonia",
    url: "https://www.rocalba.es/", kinds: ["vegetables", "cover"], organic: "organic range", scale: "both",
    what: "Seed company with an organic (ecológica) vegetable line and green manures such as phacelia.",
    notes: "Wider range is conventional: choose the items marked ecológica.",
    source: "rocalba.es 2024 catalogue",
  },
  {
    id: "les-refardes", name: "Les Refardes", country: "Spain", countryCode: "ES", place: "Mura (Bages), Catalonia",
    url: null, kinds: ["vegetables"], organic: "organic only", scale: "garden",
    what: "Non-profit cooperative of eighteen Catalan growers multiplying organic seed of local and traditional varieties.",
    notes: "Mediterranean-adapted local varieties. Website not confirmed in this check; found through retailers and Catalan extension services.",
    source: "Catalan extension and retail listings (2024)",
  },
  {
    id: "red-de-semillas", name: "Red de Semillas 'Resembrando e Intercambiando'", country: "Spain", countryCode: "ES", place: "Spain-wide network of local seed networks",
    url: "https://www.redsemillas.info/", kinds: ["network"], organic: "not a shop", scale: "garden",
    what: "Network of local seed networks that keep agricultural biodiversity in farmers' hands through exchange, multiplication and on-farm trials.",
    notes: "A way to find a local seed network and seed fairs.",
    source: "Red de Semillas bulletins; Spanish Ministry of Agriculture publications",
  },
  // Rest of Europe
  {
    id: "kokopelli", name: "Association Kokopelli", country: "France", countryCode: "FR", place: "Ariège",
    url: "https://kokopelli-semences.fr/en/", kinds: ["vegetables"], organic: "organic only", scale: "garden",
    what: "Association selling organic, open-pollinated, royalty-free heirloom seed (well over 1,700 species and varieties) since 1999.",
    notes: "In France its royalty-free seed may be sold only to non-professional users. Large range of Mediterranean-friendly heirlooms.",
    source: "kokopelli-semences.fr (who we are; 2025 catalogue)",
  },
  {
    id: "germinance", name: "Germinance", country: "France", countryCode: "FR", place: "Maine-et-Loire (Anjou)",
    url: "https://germinance.com/", kinds: ["vegetables"], organic: "organic only", scale: "both",
    what: "Organic seed (some biodynamic), almost all open-pollinated and grown in France, by a network of producers since 1985.",
    notes: "",
    source: "Germinance catalogue; French organic seed bulletins (2025)",
  },
  {
    id: "bingenheimer", name: "Bingenheimer Saatgut", country: "Germany", countryCode: "DE", place: "Echzell-Bingenheim, Hesse",
    url: "https://www.bingenheimersaatgut.de/en", kinds: ["vegetables", "cover"], organic: "organic only", scale: "both",
    what: "Certified organic and biodynamic seed: almost 500 open-pollinated vegetable varieties, plus organic green manures and cover mixes.",
    notes: "Ships across the EU. Its green manure mixes are written for central European winters: adapt sowing dates to Mediterranean rains.",
    source: "bingenheimersaatgut.de",
  },
  {
    id: "sativa-rheinau", name: "Sativa Rheinau", country: "Switzerland", countryCode: "CH", place: "Rheinau, Zürich",
    url: "https://www.sativa-rheinau.ch/", kinds: ["vegetables", "cover"], organic: "organic only", scale: "both",
    what: "Organic and biodynamic seed from a 145 ha biodynamic farm, with a farm range of organic green manures (mustard, oilseed radish, buckwheat, phacelia, vetches, peas, clovers) and mixtures.",
    notes: "Says openly that many green-manure varieties are conventionally bred and then multiplied organically.",
    source: "sativa-rheinau.ch green manure pages",
  },
  {
    id: "reinsaat", name: "ReinSaat", country: "Austria", countryCode: "AT", place: "Lower Austria",
    url: "https://www.reinsaat.at/", kinds: ["vegetables"], organic: "organic only", scale: "both",
    what: "Organic and biodynamic vegetable, herb and flower seed, open-pollinated.",
    notes: "",
    source: "reinsaat.at partner pages",
  },
  {
    id: "arche-noah", name: "Arche Noah", country: "Austria", countryCode: "AT", place: "Schiltern, Lower Austria",
    url: "https://www.arche-noah.at/", kinds: ["vegetables", "network"], organic: "organic only", scale: "garden",
    what: "Seed-conservation association with a seed archive and an online shop of organic rare and heirloom varieties.",
    notes: "Small lots only; larger agricultural orders are referred elsewhere.",
    source: "arche-noah.at shop and seed archive pages",
  },
  {
    id: "camena", name: "Camena Samen", country: "Germany", countryCode: "DE", place: "Lauenau, Lower Saxony",
    url: "https://www.camena-samen.de/", kinds: ["cover", "pasture"], organic: "organic range", scale: "farm",
    what: "Farm seed house specialising in organically multiplied green manures, clover-grass and biodiversity mixtures (some 100% organic components).",
    notes: "Written for German conditions; useful for organic vetch, clover and phacelia lots.",
    source: "camena-samen.de; Saxony agri-environment data sheets",
  },
  // Tool
  {
    id: "organicxseeds", name: "organicXseeds (FiBL)", country: "EU", countryCode: "EU", place: "Online database",
    url: "https://www.organicxseeds.com/", kinds: ["database"], organic: "not a shop", scale: "farm",
    what: "The availability database for organic seed under Article 26 of EU Regulation 2018/848, run by FiBL and used by several countries.",
    notes: "Certified organic growers check it before asking their certifier for a derogation to use non-organic untreated seed.",
    source: "FiBL news and 2026 relaunch announcement",
  },
];

export const SEED_BUYING_NOTES = [
  { title: "Certified organic land", text: "Use organic seed when it is available. If it is not, your certifier can allow non-organic, untreated seed (a derogation); check availability in the organic seed database first. EU rules plan to end these derogations from 2036.", evidence: "Scientific guidance" },
  { title: "Not certified, but regenerative", text: "Organic seed first; otherwise untreated seed (no fungicide or insecticide coating). For big-seeded covers (oats, rye, vetch, fava, pea) a local agricultural cooperative is often the cheapest source: ask for untreated seed.", evidence: "Practitioner Observation" },
  { title: "Legumes and their bacteria", text: "On ground without a recent history of that legume, use seed inoculated with the right rhizobia (clover, vetch and pea, lupin, and lucerne each need their own).", evidence: "Established" },
  { title: "Save your own", text: "Let part of each mix ripen and keep the seed. Over the years it adapts to your land, and the cost falls.", evidence: "Traditional Practice" },
];

/** Suppliers for a country code, nearest first: that country, then its neighbours, then the rest. */
export function suppliersFor(countryCode) {
  const near = { PT: ["PT", "ES"], ES: ["ES", "PT"] }[countryCode] || [countryCode];
  const rank = (s) => { const i = near.indexOf(s.countryCode); return i === -1 ? (s.countryCode === "EU" ? near.length + 1 : near.length) : i; };
  return [...SEED_SUPPLIERS].sort((a, b) => rank(a) - rank(b));
}
