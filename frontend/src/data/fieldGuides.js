// Field guides for the questions people ask most: winter, heavy rain, and water on tracks and roads.
// Every guide has the same shape: Design (where and why), What to do (now), How to implement (by hand or machine),
// Safety and permissions, and Sources. Text lives in the i18n area "guides" (keys fg.<id>.<section>.<n>); this file
// holds the structure, how strong the evidence is for each section, and the published sources (titles as published).
//
// Evidence labels follow the Awakening Eden truth protocol:
//   established  – engineering or soil-science guidance with wide agreement
//   practice     – long-term practitioner observation, widely shared
//   local        – depends on your site; observe before deciding

export const EVIDENCE = ["established", "practice", "local"];
export const SECTIONS = ["design", "do", "impl", "safety"];

export const FIELD_GUIDES = [
  {
    id: "winter",
    icon: "❄",
    sections: { design: 4, do: 6, impl: 4, safety: 3 },
    evidence: { design: "practice", do: "practice", impl: "established", safety: "established" },
    related: ["rain"],
    sources: [
      { label: "Christine Jones, Light Farming: Restoring Carbon, Organic Matter and Biological Activity to Agricultural Soils (2018)", url: "https://www.amazingcarbon.com/" },
      { label: "Martin Crawford, Creating a Forest Garden (Green Books, 2010): frost pockets and site microclimate", url: "https://www.agroforestry.co.uk/" },
      { label: "USDA NRCS, Soil Quality – Agronomy Technical Note 17: Soil Compaction (2003)", url: "https://www.nrcs.usda.gov/" },
      { label: "Agenda Gotsch: syntropic pruning and management", url: "https://agendagotsch.com/en/" },
    ],
  },
  {
    id: "rain",
    icon: "☔",
    sections: { design: 4, do: 5, impl: 5, safety: 4 },
    evidence: { design: "established", do: "practice", impl: "practice", safety: "established" },
    related: ["roads", "winter"],
    sources: [
      { label: "Brad Lancaster, Rainwater Harvesting for Drylands and Beyond, Vol. 1: start at the top, spread and slow, plan the overflow", url: "https://www.harvestingrainwater.com/" },
      { label: "IPMA: weather warnings for Portugal", url: "https://www.ipma.pt/pt/" },
      { label: "US National Weather Service: Turn Around Don't Drown", url: "https://www.weather.gov/safety/flood-turn-around-dont-drown" },
      { label: "Agência Portuguesa do Ambiente (APA): licensing works in or near water lines", url: "https://apambiente.pt/" },
    ],
  },
  {
    id: "roads",
    icon: "〰",
    sections: { design: 5, do: 5, impl: 6, safety: 4 },
    evidence: { design: "established", do: "practice", impl: "established", safety: "established" },
    related: ["rain"],
    // Keller & Sherar (2003), Table 7.1: maximum distance between rolling dips or cross-drain culverts, in metres.
    spacing: {
      source: "keller",
      rows: [
        { grade: "0–3", stable: 120, erodible: 75 },
        { grade: "4–6", stable: 90, erodible: 50 },
        { grade: "7–9", stable: 75, erodible: 40 },
        { grade: "10–12", stable: 60, erodible: 35 },
        { grade: "12+", stable: 50, erodible: 30 },
      ],
    },
    sources: [
      { id: "keller", label: "Keller, G. & Sherar, J. (2003), Low-Volume Roads Engineering: Best Management Practices Field Guide, USDA Forest Service / USAID, ch. 7 Drainage (Table 7.1)", url: "https://www.fs.usda.gov/t-d/programs/forest_mgmt/projects/lowvolroads/ch7.pdf" },
      { label: "World Bank (2021), Green Roads for Water: Guidelines for Road Infrastructure in Support of Water Management and Climate Resilience (van Steenbergen et al.)", url: "https://openknowledge.worldbank.org/entities/publication/6436d0cc-b9b0-5614-b231-8994fe9d6c44" },
      { label: "Roads for Water: use basic road-surface drainage", url: "https://roadsforwater.org/guideline/water-harvesting-and-drainage-from-unpaved-roads/use-basic-road-surface-drainage/" },
      { label: "Kocher, Gerstein & Harris (2007), Rural Roads: A Construction and Maintenance Guide for California Landowners, UC ANR Publication 8262", url: "https://ucanr.edu/sites/default/files/2011-04/88233.pdf" },
      { label: "Oregon Department of Forestry, Forest Practices Note: Water bars", url: "https://www.oregon.gov/odf/Documents/workingforests/waterbarsfpnote1.pdf" },
    ],
  },
];

export const GUIDE_MAP = Object.fromEntries(FIELD_GUIDES.map(g => [g.id, g]));

/** Section texts of one guide in the current language, in order. */
export function guideSections(id, t) {
  const g = GUIDE_MAP[id];
  if (!g) return [];
  return SECTIONS.map(s => ({
    id: s, title: t(`fg.sec.${s}`), evidence: g.evidence[s],
    items: Array.from({ length: g.sections[s] }, (_, i) => t(`fg.${id}.${s}.${i + 1}`)),
  }));
}

/** Free text → a field guide, matched on English and Portuguese words (accents ignored). */
export const GUIDE_KEYWORDS = {
  roads: ["rolling dip", "water bar", "waterbar", "track", "road", "driveway", "lane", "ramp", "culvert", "gully", "rut", "turnout", "mitre",
    "caminho", "estrada", "estradao", "acesso", "lomba", "corta-agua", "corta agua", "valeta", "aqueduto", "manilha", "ravina", "rampa", "sulco"],
  rain: ["heavy rain", "storm", "downpour", "flood", "deluge", "cloudburst", "lots of rain", "overflow", "spillway",
    "chuva forte", "chuvada", "tempestade", "temporal", "enxurrada", "cheia", "inundac", "muita chuva", "descarregador", "transbord"],
  winter: ["winter", "frost", "cold", "dormant", "bare root", "bare-root", "inverno", "geada", "frio", "raiz nua", "dormencia"],
};
const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function guideForText(text) {
  const f = fold(text);
  for (const id of ["roads", "rain", "winter"]) if (GUIDE_KEYWORDS[id].some(k => f.includes(fold(k)))) return id;
  return null;
}
