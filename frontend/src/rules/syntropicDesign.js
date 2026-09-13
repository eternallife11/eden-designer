import { PLANT_MAP } from "@/data/plants";
import { SYSTEM_MAP } from "@/data/systems";
import { spacingForPlant } from "@/data/plantSpacing";

export const SYNTROPIC_SUPPORT_IDS = ["a40","p14","p13","p12","a45","a47","a46","a51","a103","a104","a48"];

export const SYNTHROPIC_DESIGN_SOURCES = [
  {
    title:"Agenda Götsch · Life cycle, stratification and succession",
    href:"https://agendagotsch.com/en/life-cycle-stratification-and-succession/",
    evidence:"Foundational practitioner framework",
    note:"Supports designing species in time (life cycle/succession) and space (strata), not as a static planting list.",
  },
  {
    title:"Ernst Götsch · Design for the Mediterranean, enriching an olive grove",
    href:"https://agendagotsch.com/en/design-mediterranean-enriching-olive-grove/",
    evidence:"Site-specific practitioner design",
    note:"Portugal example showing dense enrichment, multiple strata, succession, local spacing and a strong warning against copying recipes between sites.",
  },
  {
    title:"Agenda Götsch · Multi-story tree lines in Portugal",
    href:"https://agendagotsch.com/en/multi-story-tree-lines/",
    evidence:"Practitioner project example",
    note:"Shows that different strata can be distributed among different rows to improve management and harvest rather than forcing every stratum into every line.",
  },
  {
    title:"ShadOT · tree-row orientation and shading",
    href:"https://doi.org/10.1016/j.mex.2023.102282",
    evidence:"Peer-reviewed agroforestry modelling method",
    note:"Supports treating row orientation as a real shading variable. North-south rows can reduce persistent one-sided alley shade, but orientation must be balanced with contour, access and other design constraints.",
  },
];

function n(v, fallback=null){
  if(v===""||v===null||v===undefined)return fallback;
  const x=Number(v); return Number.isFinite(x)?x:fallback;
}
function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
function uniq(arr){return Array.from(new Set(arr));}

export function roleForPlant(plant){
  if(!plant)return "Open role";
  const f=plant.functions||[];
  if(plant.symbol==="ground")return "Ground cover / living roots";
  if((f.includes("BIOMASS")||f.includes("N_FIX")||f.includes("NURSE")) && plant.lifecycle==="Pioneer")return "Biomass + support";
  if(f.includes("FOOD") && plant.lifecycle==="Climax")return "Main long-term crop";
  if(f.includes("FOOD") && plant.lifecycle==="Secondary")return "Productive secondary crop";
  if(f.includes("FOOD") && plant.lifecycle==="Pioneer")return "Early / seasonal crop";
  if(f.includes("BIOMASS")||f.includes("N_FIX")||f.includes("NURSE"))return "Support / fertility";
  if(plant.stratum==="Emergent"||plant.stratum==="High")return "Structural long-cycle plant";
  return "Diversity / ecological function";
}

function isHardFrost(state={}){
  const profile=String(state.intake?.climate?.climate_profile||"").toLowerCase();
  const frost=String(state.intake?.climate?.frost_pattern||"").toLowerCase();
  const min=n(state.intake?.climate?.min_winter_temp_c);
  return /cold mediterranean|hard frost/.test(`${profile} ${frost}`)||(min!==null&&min<=-5);
}

const COOL_IDS=new Set(["p13","p14","a43","a44","a45","a49","a105","a106","a107","a109","a110","a112"]);
const WARM_IDS=new Set(["a46","a48","a50","a51","a52","a103","a104","a108"]);

export function plantingWindowFor(plant,state={},month=(new Date()).getMonth()+1){
  const hard=isHardFrost(state);
  let months=[],label="",note="";
  if(COOL_IDS.has(plant?.id)||/cool-season/i.test(plant?.seasonality||"")){
    months=[9,10,11,12,1,2]; label="Autumn to winter establishment";
    note="In Mediterranean climates, sow with reliable autumn moisture rather than the calendar alone. Finish/terminate in time to avoid unnecessary spring water competition and summer fire fuel.";
  } else if(WARM_IDS.has(plant?.id)||/warm-season/i.test(plant?.seasonality||"")){
    months=[4,5,6]; label="Spring to early-summer warm-season window";
    note="Wait until frost risk has passed and soil is genuinely warm. High biomass still needs establishment moisture.";
  } else if(plant?.id==="a47"){
    months=hard?[2,3,4]:[10,11,12,2,3]; label=hard?"Late winter to spring on harder-frost sites":"Wet-season planting, avoiding severe frost";
    note="Tree lucerne/tagasaste is a prunable support tree, not an automatic fit. Confirm local invasiveness, fire context and winter survival.";
  } else if(plant?.symbol==="tree"||plant?.symbol==="shrub"||plant?.symbol==="climber"){
    months=hard?[11,12,1,2,3]:[10,11,12,1,2,3]; label="Cool/wet-season perennial planting";
    note="Plant woody perennials when soil moisture is dependable and extreme heat is absent. Tender species may need to wait until after hard-frost risk.";
  } else {
    months=[9,10,11,2,3,4]; label="Cool shoulder-season establishment";
    note="Use local moisture and temperature as the trigger. Avoid establishing thirsty plants into the start of Mediterranean summer.";
  }
  return {months,label,note,isNow:months.includes(month)};
}

export function orientationAdvice({bearingDeg=0,onContour=false,slopePct=0,hemisphere="north"}={}){
  let b=n(bearingDeg,0)%180; if(b<0)b+=180;
  const ns=Math.min(b,180-b);
  const ew=Math.abs(90-b);
  const nearNS=ns<=20,nearEW=ew<=20;
  const north=hemisphere!=="south";
  const tallSide=north?"northern":"southern";
  const lightSide=north?"southern":"northern";
  const checks=[];
  let title="Intermediate row orientation";
  let body="Expect mixed morning/afternoon shade. Model mature canopy and keep pruning access visible.";

  if(nearNS){
    title="Near north-south";
    body="This usually distributes tree-row shade more evenly across alleys through the day than an east-west row. It is often useful where crop light is the priority.";
  } else if(nearEW){
    title="Near east-west";
    body=`Expect more persistent one-sided shade. In a northern-hemisphere Mediterranean design, the ${lightSide} side is generally brighter and shadows extend more toward the ${tallSide} side.`;
    checks.push(`Keep the most light-demanding lower crops toward the brighter ${lightSide} side where the site layout allows.`);
    checks.push(`Use wider spacing, deciduous species, hard pruning/thinning or alternating strata rows if mature shade becomes excessive.`);
  }

  if(onContour){
    checks.unshift("The row follows contour. Do not rotate a water/access/erosion-sensitive line merely to chase a north-south ideal.");
    checks.push(`Where cross-row placement is possible, bias taller/emergent long-cycle elements toward the ${tallSide} side of a planting band and lower light-demanding crops toward the ${lightSide} side, then verify with real seasonal shade.`);
    checks.push("Contour geometry can change along the slope. Treat bearing as a segment-by-segment field observation rather than one perfect line.");
  }
  if(n(slopePct,0)>=8)checks.push("Meaningful slope recorded: field-check erosion, machinery safety and water movement before fixing any row geometry.");

  return {
    bearing:b,title,body,checks,
    evidence:"Established solar geometry + agroforestry modelling; contour/pruning response is practitioner design judgement",
    truth:"North-south is not a universal syntropic commandment. When contour, safe access or hydrology conflict with solar orientation, keep the land pattern and manage light with strata, species choice, spacing, pruning and row-to-row arrangement.",
  };
}

function effectiveRows(rowCount,layoutMode,plant){
  if(rowCount<=1)return 1;
  if(layoutMode!=="alternating")return rowCount;
  if(plant.symbol==="ground")return rowCount;
  if(plant.stratum==="Emergent"||plant.stratum==="Medium")return Math.max(1,Math.floor(rowCount/2));
  return Math.max(1,Math.ceil(rowCount/2));
}

function speciesFromTemplate(templateId){
  const sys=SYSTEM_MAP[templateId]||SYSTEM_MAP.syntropic_10;
  return uniq((sys?.spec?.plants||[]).map(x=>x.plantId)).map(id=>PLANT_MAP[id]).filter(Boolean);
}

function supportSpecies(){return SYNTROPIC_SUPPORT_IDS.map(id=>PLANT_MAP[id]).filter(Boolean);}
function paletteSpecies(state={}){return uniq(state.plantPaletteSelections||[]).map(id=>PLANT_MAP[id]).filter(Boolean);}

export function calculateSyntropicDesign(input={},state={},month=(new Date()).getMonth()+1){
  const length=clamp(n(input.lengthM,0),0,5000);
  const width=clamp(n(input.widthM,0),0,5000);
  const rowSpacing=clamp(n(input.rowSpacingM,4),0.8,30);
  const stripWidth=clamp(n(input.biomassStripWidthM,0.8),0.2,4);
  const rowCount=width>0?Math.max(1,Math.floor(width/rowSpacing)+1):1;
  const totalLineM=length*rowCount;
  const areaM2=length*(width||rowSpacing);
  const layoutMode=input.layoutMode||"integrated";
  const templateId=input.templateId||"syntropic_10";
  const permanent=speciesFromTemplate(templateId);
  const chosen=input.includePaletteSelections===false?[]:paletteSpecies(state);
  const includeSupport=input.includeSupport!==false;
  const plants=[...permanent,...chosen,...(includeSupport?supportSpecies():[])].filter((p,i,a)=>a.findIndex(x=>x.id===p.id)===i);
  const spacingOverrides=input.spacingOverrides||{};

  const items=plants.map(plant=>{
    const spacing=spacingForPlant(plant);
    const along=clamp(n(spacingOverrides[plant.id],spacing.alongM),0.1,30);
    const rows=effectiveRows(rowCount,layoutMode,plant);
    const window=plantingWindowFor(plant,state,month);
    const role=roleForPlant(plant);
    if(spacing.mode==="area"){
      return {plantId:plant.id,common:plant.common,latin:plant.latin,stratum:plant.stratum,lifecycle:plant.lifecycle,role,spacingM:along,spacingRange:spacing.range,spacingBasis:spacing.basis,quantityMode:"area",effectiveRows:rows,areaM2:Math.round(length*rows*stripWidth*10)/10,window};
    }
    const perRow=length>0?Math.max(1,Math.ceil(length/along)):0;
    return {plantId:plant.id,common:plant.common,latin:plant.latin,stratum:plant.stratum,lifecycle:plant.lifecycle,role,spacingM:along,spacingRange:spacing.range,spacingBasis:spacing.basis,quantityMode:"count",effectiveRows:rows,perRow,total:perRow*rows,window};
  });

  const orientation=orientationAdvice({bearingDeg:input.bearingDeg,onContour:!!input.onContour,slopePct:n(input.slopePct,state.intake?.landform?.slope_avg_pct||0),hemisphere:input.hemisphere||"north"});
  const warnings=[];
  if(length<=0)warnings.push("Measure the actual row/food-forest length before using quantities.");
  if(width<=0)warnings.push("Width is blank, so Eden is calculating one measured planting row rather than a multi-row block.");
  if(chosen.length>0)warnings.push(`${chosen.length} plant choice${chosen.length===1?"":"s"} from your Plant Palette are included. Return to Plants if you want to change those species before ordering.`);
  if(n(state.intake?.climate?.min_winter_temp_c)===null && !state.intake?.climate?.climate_profile)warnings.push("Climate/frost context is still thin. Planting windows and species fit become stronger after recording a realistic winter minimum or climate profile.");
  if(layoutMode==="alternating")warnings.push("Alternating strata rows are a management strategy, not a universal syntropic rule. Eden divides row roles for planning only; adjust from actual shade and harvest access.");
  warnings.push("Woody-plant quantities use evenly distributed planning counts within the measured line. End setbacks, existing trees, gates, bends and real field geometry can change a count by one or more plants.");
  warnings.push("Dense syntropic establishment counts are not mature-retention counts. Pruning, selection, thinning and succession are part of the design.");

  return {templateId,lengthM:length,widthM:width,rowSpacingM:rowSpacing,rowCount,totalLineM,areaM2:Math.round(areaM2*10)/10,biomassStripWidthM:stripWidth,layoutMode,items,orientation,warnings,month,chosenPlantIds:chosen.map(p=>p.id)};
}

export function seasonalGroups(result){
  const groups={now:[],cool:[],warm:[],perennial:[]};
  for(const item of result?.items||[]){
    if(item.window?.isNow)groups.now.push(item);
    if(COOL_IDS.has(item.plantId)||/Autumn|winter/i.test(item.window?.label||""))groups.cool.push(item);
    else if(WARM_IDS.has(item.plantId)||/Spring|summer/i.test(item.window?.label||""))groups.warm.push(item);
    else groups.perennial.push(item);
  }
  return groups;
}
