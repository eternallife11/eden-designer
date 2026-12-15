// Climate from place: Köppen–Geiger class, climate family and the facts the designer's intake already asks for.
//
// Used by the "Where is your land?" start (see docs/38_CLIMATE_AND_PLACE_START.md). The person types where their
// land is; the app looks up monthly climate normals for that point (for example Open-Meteo's free climate API, or a
// lookup in the Beck et al. 2023 1-km Köppen–Geiger maps) and passes 12 monthly mean temperatures (°C) and 12 monthly
// precipitation totals (mm) to summariseClimate(). Everything here is a pure function so it can be tested offline.
//
// Köppen rules follow Peel et al. (2007) and Beck et al. (2018, 2023): C/D boundary at 0 °C, summer = the warmer
// six months (April–September in the northern hemisphere).

const sum = (a) => a.reduce((s, x) => s + x, 0);
const NH_SUMMER = [3, 4, 5, 6, 7, 8]; // Apr–Sep, zero-based month index
const SH_SUMMER = [9, 10, 11, 0, 1, 2]; // Oct–Mar

/**
 * Köppen–Geiger code from 12 monthly mean temperatures (°C) and 12 monthly precipitation totals (mm).
 * @param {number[]} t monthly mean temperature, January first
 * @param {number[]} p monthly precipitation, January first
 * @param {"north"|"south"} hemisphere
 */
export function classifyKoppen(t, p, hemisphere = "north") {
  if (!Array.isArray(t) || !Array.isArray(p) || t.length !== 12 || p.length !== 12) throw new Error("need 12 monthly values for temperature and precipitation");
  const summerIdx = hemisphere === "south" ? SH_SUMMER : NH_SUMMER;
  const winterIdx = [...Array(12).keys()].filter((i) => !summerIdx.includes(i));
  const MAT = sum(t) / 12;
  const MAP = sum(p);
  const Tcold = Math.min(...t);
  const Thot = Math.max(...t);
  const Tmon10 = t.filter((x) => x >= 10).length;
  const Pdry = Math.min(...p);
  const ps = summerIdx.map((i) => p[i]);
  const pw = winterIdx.map((i) => p[i]);
  const Psdry = Math.min(...ps), Pswet = Math.max(...ps), Pwdry = Math.min(...pw), Pwwet = Math.max(...pw);
  const Pthresh = sum(pw) >= 0.7 * MAP ? 2 * MAT : sum(ps) >= 0.7 * MAP ? 2 * MAT + 28 : 2 * MAT + 14;

  if (Thot < 10) return Thot > 0 ? "ET" : "EF";
  if (MAP < 10 * Pthresh) return `${MAP < 5 * Pthresh ? "BW" : "BS"}${MAT >= 18 ? "h" : "k"}`;
  if (Tcold >= 18) {
    if (Pdry >= 60) return "Af";
    return Pdry >= 100 - MAP / 25 ? "Am" : "Aw";
  }
  const second = Psdry < 40 && Psdry < Pwwet / 3 ? "s" : Pwdry < Pswet / 10 ? "w" : "f";
  const third = Thot >= 22 ? "a" : Tmon10 >= 4 ? "b" : Tcold < -38 ? "d" : "c";
  return `${Tcold > 0 ? "C" : "D"}${second}${third}`;
}

export const CLIMATE_FAMILIES = {
  mediterranean: {
    label: "Mediterranean: dry summer, wet winter",
    koppen: ["Csa", "Csb", "Csc"],
    examples: "Central and Southern Portugal, most of Spain, Southern France, Italy, Greece, California, central Chile, the Western Cape, southwest Australia",
    growingSeasons: "The main green season is autumn to spring with the rains. Summer is the hard season: water, shade and fire safety.",
    coverCropSeason: "Sow with the first autumn rains; finish in spring before the soil dries.",
    water: "Catch and sink winter rain (swales, berms, ponds, mulch, living roots) so the land carries itself through 3–5 dry months.",
    cautions: ["Plan for summer fire: fuel breaks, short green zones near buildings, managed dry biomass.", "Plant trees in autumn–early winter, not spring."],
    defaultMixes: ["benjy_winter_mix", "compaction_breaker", "orchard_alley_self_reseeding", "native_flower_meadow"],
  },
  semi_arid_winter_rain: {
    label: "Semi-arid with winter rain",
    koppen: ["BSk", "BSh", "BWk", "BWh"],
    examples: "Murcia, Almería, inland Alentejo edges in dry years, parts of Morocco, Israel and Jordan",
    growingSeasons: "A short, uncertain rainy season. Everything depends on catching rain where it falls.",
    coverCropSeason: "Autumn sowing only after rain has wetted the soil; drought-hardy medics and barley over vetch and pea.",
    water: "Water harvesting first: micro-catchments, half-moons, mulch basins, check dams; plants second.",
    cautions: ["Bare soil after sowing is a risk: sow into mulch or stubble.", "Favour native dryland trees and shrubs as the support layer."],
    defaultMixes: ["alkaline_clay", "slope_quick_cover", "native_flower_meadow"],
  },
  semi_arid_summer_rain: {
    label: "Semi-arid with summer rain",
    koppen: ["BSk", "BSh"],
    examples: "Sahel, parts of India, northern Mexico, inland eastern Australia",
    growingSeasons: "Grow with the summer rains; the winter is the dry season.",
    coverCropSeason: "Warm-season legumes and grasses at the start of the rains.",
    water: "Water harvesting and zaï/half-moon pits; protect from runoff at storm onset.",
    cautions: ["Mediterranean sowing dates do not apply here."],
    defaultMixes: ["summer_cover_with_water"],
  },
  oceanic: {
    label: "Oceanic: mild, rain all year",
    koppen: ["Cfb", "Cfc"],
    examples: "Galicia, the Minho coast in some maps, Brittany, the UK and Ireland, New Zealand",
    growingSeasons: "Long, cool growing season; summer is not dry enough to stop growth.",
    coverCropSeason: "Autumn-sown winter covers; summer covers possible without irrigation.",
    water: "Drainage and soil structure often matter more than storage; still slow water on slopes.",
    cautions: ["Waterlogging and fungal disease are bigger risks than drought."],
    defaultMixes: ["benjy_winter_mix", "compaction_breaker", "flowering_beneficials"],
  },
  humid_subtropical: {
    label: "Humid subtropical: hot, wet summers",
    koppen: ["Cfa", "Cwa", "Cwb"],
    examples: "Southeast USA, southern Brazil, eastern China, Buenos Aires",
    growingSeasons: "Two seasons for cover: warm-season in summer, cool-season in winter.",
    coverCropSeason: "Summer: cowpea, sunn hemp, sorghum-sudangrass. Winter: oats, rye, vetch, clover.",
    water: "Manage heavy storms and runoff; store for short summer droughts.",
    cautions: ["Tropical syntropic species lists work better here than in the Mediterranean, but check frost."],
    defaultMixes: ["summer_cover_with_water", "compaction_breaker", "flowering_beneficials"],
  },
  continental: {
    label: "Continental: cold winters",
    koppen: ["Dfa", "Dfb", "Dfc", "Dsa", "Dsb", "Dwa", "Dwb"],
    examples: "Central and Eastern Europe, the northern USA and Canada, much of Russia",
    growingSeasons: "Frost-free summer season; winter dormancy.",
    coverCropSeason: "Late-summer sowing so covers establish before frost; rye overwinters, oats and radish winter-kill.",
    water: "Snowmelt and spring runoff; keep soil covered through the thaw.",
    cautions: ["Choose fully frost-hardy trees; the Mediterranean plant list mostly does not apply."],
    defaultMixes: ["compaction_breaker", "flowering_beneficials"],
  },
  tropical: {
    label: "Tropical",
    koppen: ["Af", "Am", "Aw"],
    examples: "The Amazon, Bahia (where Ernst Götsch developed syntropic farming), West Africa, Southeast Asia",
    growingSeasons: "Growth all year where rain allows; a dry season in Aw climates.",
    coverCropSeason: "Continuous: biomass grasses, legumes and banana as support species.",
    water: "Heavy rain: protect soil from erosion; in Aw, store for the dry season.",
    cautions: ["This is where most syntropic recipes come from; they are the reference here, not elsewhere."],
    defaultMixes: ["summer_cover_with_water"],
  },
  polar_alpine: {
    label: "Polar or high alpine",
    koppen: ["ET", "EF"],
    examples: "High mountains and the far north",
    growingSeasons: "Very short or none.",
    coverCropSeason: "Not applicable in the usual sense.",
    water: "Not the limiting factor.",
    cautions: ["Out of scope for the current plant library."],
    defaultMixes: [],
  },
};

/** Climate family for a Köppen code, using the rain season to split the dry (B) climates. */
export function familyForKoppen(code, winterRainShare = null) {
  if (!code) return null;
  if (code.startsWith("Cs")) return "mediterranean";
  if (code.startsWith("B")) return winterRainShare !== null && winterRainShare < 0.5 ? "semi_arid_summer_rain" : "semi_arid_winter_rain";
  if (code === "Cfb" || code === "Cfc") return "oceanic";
  if (code.startsWith("C")) return "humid_subtropical";
  if (code.startsWith("D")) return "continental";
  if (code.startsWith("A")) return "tropical";
  return "polar_alpine";
}

/** Bagnouls–Gaussen dry month: precipitation (mm) no more than twice the mean temperature (°C). */
export const dryMonthCount = (t, p) => t.reduce((n, ti, i) => n + (p[i] <= 2 * ti ? 1 : 0), 0);

/** The existing intake's broad Mediterranean profile, from the coldest month. A heuristic, labelled as one. */
export function mediterraneanProfile(coldestMonthC) {
  if (coldestMonthC < 6) return "cold Mediterranean / inland frost";
  if (coldestMonthC < 9) return "cool Mediterranean";
  if (coldestMonthC < 12) return "mild Mediterranean";
  return "warm Mediterranean / subtropical edge";
}

/**
 * Everything the designer can prefill from a place's monthly climate normals.
 * Returns intake-ready values plus the Köppen code and family; the person confirms or corrects them.
 */
export function summariseClimate(t, p, hemisphere = "north") {
  const koppen = classifyKoppen(t, p, hemisphere);
  const summerIdx = hemisphere === "south" ? SH_SUMMER : NH_SUMMER;
  const MAP = sum(p);
  const winterRainShare = MAP > 0 ? sum(p.filter((_, i) => !summerIdx.includes(i))) / MAP : null;
  const family = familyForKoppen(koppen, winterRainShare);
  const coldest = Math.min(...t);
  return {
    koppen,
    family,
    familyLabel: CLIMATE_FAMILIES[family]?.label || null,
    rainfall_mm: Math.round(MAP),
    dry_season_months: dryMonthCount(t, p),
    coldest_month_mean_c: Math.round(coldest * 10) / 10,
    hottest_month_mean_c: Math.round(Math.max(...t) * 10) / 10,
    climate_profile: family === "mediterranean" ? mediterraneanProfile(coldest) : null,
    note: "Monthly means smooth out frost. The coldest night of the year is usually several degrees below the coldest month's mean: ask the person, or look up local frost records.",
  };
}
