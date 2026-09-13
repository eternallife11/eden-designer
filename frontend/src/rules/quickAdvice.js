import { PLANTS, climateBandFromSiteMin } from "@/data/plantCatalog";

const COOL_MONTHS = new Set([9,10,11,12,1,2,3]);
const WOODY_MONTHS = new Set([10,11,12,1,2,3]);
const WARM_MONTHS = new Set([4,5,6,7]);

function n(v){ if(v===null||v===undefined||v==="") return null; const x=Number(v); return Number.isFinite(x)?x:null; }
function text(v){ return String(v||"").toLowerCase(); }
function hasAny(s, words){ return words.some(w=>s.includes(w)); }

export function mediterraneanSeason(month = new Date().getMonth()+1){
  if ([12,1,2].includes(month)) return "winter";
  if ([3,4,5].includes(month)) return "spring";
  if ([6,7,8].includes(month)) return "summer";
  return "autumn";
}

export function plantingWindow(plant, month){
  const s=text(plant?.seasonality);
  const establishment=text(plant?.establishment);
  const annual=hasAny(s,["annual","seasonal","tender"]);
  const warm=hasAny(s,["warm","summer","tender"]) || hasAny(establishment,["after frost","warm soil","spring"]);
  const cool=hasAny(s,["cool","winter"]) || hasAny(establishment,["autumn","wet season","winter"]);
  const woody=["tree","shrub","climber"].includes(plant?.symbol) && !annual;
  if (woody) return WOODY_MONTHS.has(month)?"plant-now":"prepare-next-window";
  if (warm) return WARM_MONTHS.has(month)?"plant-now":"wait-warm-season";
  if (cool) return COOL_MONTHS.has(month)?"plant-now":"wait-cool-season";
  if (annual) return COOL_MONTHS.has(month)?"check-local-calendar":"check-local-calendar";
  return COOL_MONTHS.has(month)?"plant-now":"prepare-next-window";
}

function climateFits(plant, siteMin){
  const p=n(plant?.minTempC);
  if (siteMin===null) return {ok:true, unknown:p===null};
  if (p===null) return {ok:false, unknown:true};
  return {ok:siteMin>=p, unknown:false};
}

function scorePlant(plant, state, month, opts){
  const climate=state?.intake?.climate||{};
  const siteMin=n(climate.min_winter_temp_c);
  const fit=climateFits(plant,siteMin);
  if (!fit.ok) return -999;
  let score=0;
  const goals=[...(state?.quick?.goals||[])].map(text);
  const functions=plant?.functions||[];
  const collections=plant?.collections||[];
  const window=plantingWindow(plant,month);
  if (window==="plant-now") score+=6;
  if (window==="prepare-next-window") score+=2;
  if (goals.includes("food") && functions.includes("FOOD")) score+=5;
  if (goals.includes("soil") && (functions.includes("BIOMASS")||functions.includes("N_FIX")||functions.includes("GROUND_COVER"))) score+=5;
  if (goals.includes("habitat") && (functions.includes("HABITAT")||functions.includes("POLLINATOR"))) score+=3;
  if (collections.includes("BENJI_PICK")) score+=2;
  if (collections.includes("MEDITERRANEAN_ABUNDANCE")) score+=2;
  if (collections.includes("SOIL_HEALTH")||collections.includes("SYNTROPIC")) score+=1;
  const irrigation=text(state?.intake?.capacity?.irrigation_appetite);
  if (irrigation.includes("low") && hasAny(text(plant?.water),["very low","low","rain-fed","none"])) score+=2;
  if ((opts?.existingTrees||0)>0 && ["herb","ground","shrub"].includes(plant?.symbol)) score+=1;
  return score;
}

function uniqueByCategory(scored, limit=10){
  const result=[]; const counts={};
  for (const item of scored){
    const cat=item.plant.category||item.plant.symbol||"other";
    if ((counts[cat]||0)>=3) continue;
    result.push(item); counts[cat]=(counts[cat]||0)+1;
    if (result.length>=limit) break;
  }
  return result;
}

export function soilCareAdvice(state={}, opts={}){
  const soil=state?.intake?.soil||{};
  const comp=text(soil.compaction);
  const drainage=text(soil.drainage);
  const contamination=text(soil.contamination);
  const items=[
    {id:"cover",title:"Keep soil covered",status:"usually useful",text:"Prefer living roots and/or clean mulch. Keep mulch off trunks and stems, avoid creating pest habitat, and manage dry fine material around buildings before fire season."},
    {id:"compost",title:"Mature compost",status:"context-dependent",text:"A useful surface fertility tool around establishment zones when it is mature and from a trusted source. Eden does not prescribe a universal depth or rate without soil, crop and material context."},
    {id:"manure",title:"Manure",status:"source + maturity first",text:"Use only well-aged or properly composted manure from a known source. Consider salinity, persistent herbicides, pathogens and food-safety timing before using it around edible crops."},
    {id:"minerals",title:"Mineral amendments",status:"test before buying",text:"Gypsum, lime/dolomite, basalt and other mineral inputs solve specific problems, not generic soil. Use a soil test or clear field diagnosis before recommending them."},
    {id:"biochar",title:"Biochar / charcoal",status:"small trial",text:"Only clean, traceable material. Charge or blend it into biologically active compost/material first and test a small comparison area before scaling."},
  ];
  if (comp.includes("confirmed")) items.unshift({id:"loosening",title:"Confirmed restrictive layer",status:"targeted intervention candidate",text:"Because a restrictive layer was field-confirmed, targeted broadfork/subsoiling or ripping can enter the design conversation. Match depth, soil moisture, equipment and line geometry to the actual profile. Do not rip automatically everywhere."});
  else items.unshift({id:"roots-first",title:"No confirmed hard layer",status:"cover + roots first",text:"Build aggregation with living roots, surface organic matter and biology before reaching for deep mechanical disturbance. Investigate any suspected restriction in the field first."});
  if (drainage.includes("poor")) items.push({id:"drainage",title:"Poor drainage noted",status:"do not bury the symptom",text:"Avoid automatically adding deep amendments or machinery. Read why water is staying, protect soil structure, and separate drainage diagnosis from fertility amendments."});
  if (contamination.includes("possible")) items.push({id:"contamination",title:"Possible contamination",status:"pause edible expansion",text:"Test or clarify the contamination risk before importing soil, disturbing fill or expanding edible production in the affected area."});
  return items;
}

export function buildQuickAdvice(state={}, opts={}){
  const month=opts.month||new Date().getMonth()+1;
  const scored=PLANTS.map(plant=>({plant,score:scorePlant(plant,state,month,opts),window:plantingWindow(plant,month)}))
    .filter(x=>x.score>-900)
    .sort((a,b)=>b.score-a.score || String(a.plant.common).localeCompare(String(b.plant.common)));
  const now=uniqueByCategory(scored.filter(x=>x.window==="plant-now"),10);
  const next=uniqueByCategory(scored.filter(x=>x.window!=="plant-now"),6);
  const climate=state?.intake?.climate||{};
  const siteMin=n(climate.min_winter_temp_c);
  const band=siteMin===null?null:climateBandFromSiteMin(siteMin);
  const existingTrees=Math.max(0,Number(opts.existingTrees||0));
  const area=n(opts.areaM2);
  const photoNote=state?.visualPlan?.underlay || state?.canvas?.underlay
    ? "A project image is available. These recommendations use your recorded project facts, not silent image recognition. Place or sketch them on the image in Visual Planner."
    : "Add a field photo, drone image, lawful aerial or hand sketch in Visual Planner if you want to place these ideas visually.";
  return {
    month, season:mediterraneanSeason(month), climateBand:band?.label||"site climate not yet resolved", siteMin,
    existingTrees, areaM2:area, photoNote,
    headline: existingTrees>0
      ? `Start by improving the living system around your ${existingTrees} recorded existing tree${existingTrees===1?"":"s"}.`
      : "Start with one small, measurable planting area and learn before scaling.",
    now, next,
    soilCare:soilCareAdvice(state,opts),
    truth:[
      "‘Plant now’ is a Mediterranean / Northern-Hemisphere seasonal design cue, not a guarantee that today is suitable.",
      "Wait for appropriate soil moisture, local frost/heat conditions and establishment water before planting.",
      "Final species, cultivar/rootstock, spacing and nursery quantities need local verification.",
      "A photo can guide placement, but it does not reveal soil depth, compaction, hydrology, legal boundaries or underground services.",
    ],
  };
}
