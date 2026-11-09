// CREATE MY PLANT PALETTE: deterministic, context-aware matching across the full Eden plant catalog.
// Uses only project facts the user supplied. Unknown site facts stay unknown. No LLM guesses.
import { PLANTS, PLANT_MAP } from "@/data/plants";
import { ABUNDANCE_GROUPS } from "@/data/abundancePlants";

export const PALETTE_GROUPS = ABUNDANCE_GROUPS;
const FOOD_CATS = ["FRUIT_NUT","SHRUB_BERRY","PERENNIAL_FOOD","STAPLE","COMMUNITY_GARDEN","CLIMBER"];

function normaliseRegion(intake, state) {
  return [intake?.locate?.region,intake?.locate?.country,intake?.locate?.municipality,state?.quick?.location,state?.demo?"Portugal":""].filter(Boolean).join(" ").toLowerCase();
}
function known(v){const s=String(v??"").trim().toLowerCase();return !!s&&!['unknown',"i don't know",'not sure',''].includes(s);}
function numberOrNull(v){if(v===''||v===null||v===undefined)return null;const n=Number(v);return Number.isFinite(n)?n:null;}
function textureKey(value){const s=String(value||"").toLowerCase();if(/sand/.test(s))return"sand";if(/clay/.test(s))return"clay";if(/loam/.test(s))return"loam";return null;}
function isSeasonalCrop(p){return /annual|seasonal|tender perennial \/ annual|warm-season|cool-season/i.test(p?.seasonality||"");}

function siteContext(intake, quick, state) {
  const dryMonths=numberOrNull(intake?.climate?.dry_season_months);
  const region=normaliseRegion(intake,state);
  const mediterraneanKnown=/portugal|mediterr|iberia|spain/.test(region);
  const minWinter=numberOrNull(intake?.climate?.min_winter_temp_c);
  const maxSummer=numberOrNull(intake?.climate?.max_summer_temp_c);
  const frostPattern=String(intake?.climate?.frost_pattern||"").toLowerCase();
  const climateProfile=String(intake?.climate?.climate_profile||"").toLowerCase();
  const dry=dryMonths!==null?dryMonths>=3:mediterraneanKnown;
  const irrigation=String(intake?.capacity?.irrigation_appetite||"").toLowerCase();
  const soilTexture=textureKey(intake?.soil?.texture);
  const drainage=String(intake?.soil?.drainage||"").toLowerCase();
  return {
    dry,dryMonths,mediterraneanKnown,locationKnown:!!region,region,
    minWinter,maxSummer,frostPattern,climateProfile,
    lowIrr:irrigation.startsWith('low'),irrigationKnown:known(irrigation),
    soilTexture,drainage,quickOnly:!!quick&&!region&&minWinter===null,
  };
}

function climateAssessment(plant,ctx){
  const reasons=[],cautions=[];let score=0;let blocked=false;
  const tolerance=numberOrNull(plant.minTempC);
  const seasonal=isSeasonalCrop(plant);
  if(tolerance!==null&&ctx.minWinter!==null){
    if(seasonal){
      reasons.push(`Your recorded winter minimum is ${ctx.minWinter}°C; this is treated as a seasonal crop rather than a winter-surviving perennial.`);
    } else if(ctx.minWinter < tolerance-1){
      score-=4;blocked=true;cautions.push(`Recorded winter minimum (${ctx.minWinter}°C) is colder than this plant's approximate ${tolerance}°C design filter.`);
    } else if(ctx.minWinter >= tolerance+2){
      score+=2;reasons.push(`Your recorded winter minimum sits inside this plant's approximate cold-tolerance filter.`);
    } else {
      cautions.push(`Your recorded winter minimum is close to this plant's approximate cold filter; shelter, cultivar and cold duration matter.`);
    }
  } else if(!seasonal && (plant.climateBands||[]).some(b=>b==='WARM_MED'||b==='FROST_FREE')){
    if(/regular hard frost|hard frost/.test(ctx.frostPattern)||/cold mediterranean/.test(ctx.climateProfile)){
      score-=3;blocked=true;cautions.push('This warm-climate perennial conflicts with the frost profile you recorded.');
    } else if(ctx.minWinter===null){
      cautions.push('Tender/warm-climate plant: record your realistic winter minimum before treating this as a strong fit.');
    }
  }
  return{score,reasons,cautions,blocked};
}

function assess(plant,ctx){
  const reasons=[],cautions=[];let score=2;
  const fns=plant.functions||[];
  const lowWater=/very low|none|^low/i.test(plant.water||"");
  const highWater=/high/i.test(plant.water||"");
  const climate=climateAssessment(plant,ctx);score+=climate.score;reasons.push(...climate.reasons);cautions.push(...climate.cautions);

  if(ctx.dry||ctx.lowIrr){
    if(lowWater){score+=1;reasons.push('Low water demand once established supports a dry-site or low-irrigation strategy.');}
    else if(highWater){score-=2;cautions.push('Higher water demand: only use where establishment and ongoing summer water are genuinely available.');}
    else if(/med/i.test(plant.water||"")){score-=0.5;cautions.push('Moderate water demand: confirm establishment water and summer access.');}
  }
  if(ctx.goals.includes('food')&&fns.includes('FOOD')){score+=1;reasons.push('Produces food, one of your stated goals.');}
  if(ctx.goals.includes('shade')&&fns.includes('SHADE')){score+=1;reasons.push('Contributes shade and summer cooling.');}
  if(ctx.goals.includes('soil')&&(fns.includes('BIOMASS')||fns.includes('N_FIX')||fns.includes('GROUND_COVER'))){score+=1;reasons.push('Supports soil-building through roots, cover, biomass and/or nitrogen fixation.');}
  if(ctx.goals.includes('habitat')&&(fns.includes('HABITAT')||fns.includes('POLLINATOR'))){score+=1;reasons.push('Adds habitat structure or pollinator resources.');}
  if(ctx.goals.includes('beauty')&&fns.includes('POLLINATOR')){score+=1;reasons.push('Adds flowering resources and seasonal beauty.');}
  if(ctx.foodFocus&&fns.includes('FOOD')){score+=1;reasons.push('Supports your extra food-abundance focus.');}

  if(ctx.soilTexture&&plant.soil?.length){
    if(plant.soil.includes(ctx.soilTexture)){score+=1;reasons.push(`Compatible with the ${ctx.soilTexture} soil texture you recorded as a first filter.`);}
    else if(!plant.soil.includes('loam')){score-=1;cautions.push(`Your recorded ${ctx.soilTexture} texture is not among this plant's current preferred-soil tags.`);}
  }
  if(ctx.drainage==='poor'&&plant.soil?.includes('well_drained')){score-=1;cautions.push('This plant prefers good drainage; your site is recorded as poorly drained.');}
  if(ctx.drainage==='good'&&plant.soil?.includes('well_drained')){score+=0.5;}

  const existing=String(ctx.existingTreesText||'').toLowerCase();
  const firstName=(plant.common||'').toLowerCase().split(/[ /]/)[0];
  if(firstName&&existing.includes(firstName)){score+=1;reasons.push('You recorded this plant on site, so healthy existing specimens are worth designing around.');}

  if(plant.protected){score=Math.min(score,2);cautions.push('Protected in Portugal: check current legal requirements before works that could affect it.');}
  if(plant.fire_role==='fuel_risk')cautions.push('Can contribute dry/volatile fuel: keep fire context and seasonal management visible.');
  (plant.cautions||[]).forEach(c=>cautions.push(c));

  if(reasons.length===0)reasons.push(ctx.mediterraneanKnown?'Present in Eden’s Mediterranean catalog; verify the exact microclimate, soil and cultivar before final placement.':'Catalog candidate only: location and site conditions still need checking.');

  let fit='GOOD';
  if(score>=5)fit='EXCELLENT';
  if(score<=1||climate.blocked)fit='CONTEXT';
  if(!ctx.locationKnown&&ctx.minWinter===null&&fit==='EXCELLENT')fit='GOOD';
  if(ctx.quickOnly&&reasons.length<=1)fit='CONTEXT';
  return{fit,score,reasons:reasons.slice(0,4),cautions:Array.from(new Set(cautions)),climateBlocked:climate.blocked};
}

export const FIT_META={
  EXCELLENT:{label:'Excellent starting fit',tone:'#2F5D3A'},
  GOOD:{label:'Good starting fit',tone:'#6B8F5A'},
  CONTEXT:{label:'Context dependent',tone:'#E5A64C'},
};

export function computePalette(state,opts={}){
  const intake=state?.intake||{},quick=state?.quick;
  const base=siteContext(intake,quick,state);
  const goalText=[...(quick?.goals||[]),quick?.vision,intake?.goals?.ranked_text,intake?.goals?.three_years,intake?.welcome?.goal].filter(Boolean).join(' ').toLowerCase();
  const goalKeys=[
    /food|fruit|nut|vegetable|crop|resilien|abundan|harvest|staple/.test(goalText)&&'food',
    /shade|cool/.test(goalText)&&'shade',/soil|organic matter|fertil|biomass/.test(goalText)&&'soil',
    /water|drought|dry/.test(goalText)&&'water',/habitat|biodivers|wildlife|bird|insect|pollinator/.test(goalText)&&'habitat',
    /beaut|flower|colour|color/.test(goalText)&&'beauty',...(quick?.goals||[]),
  ].filter(Boolean);
  const ctx={...base,foodFocus:!!opts.foodFocus,goals:Array.from(new Set(goalKeys)),existingTreesText:intake?.life?.existing_trees_text||''};
  const selectedCollection=opts.collection&&opts.collection!=='ALL'?opts.collection:null;
  const items=PLANTS
    .filter(p=>!selectedCollection||(p.collections||[]).includes(selectedCollection))
    .map(p=>({plant:p,cat:p.category||'NATIVE',...assess(p,ctx)}))
    .filter(it=>opts.explore||!it.climateBlocked);
  const order={EXCELLENT:0,GOOD:1,CONTEXT:2};
  const groups=PALETTE_GROUPS.map(g=>({...g,items:items.filter(it=>it.cat===g.id).sort((a,b)=>(order[a.fit]-order[b.fit])||(b.score-a.score))})).filter(g=>g.items.length);
  if(opts.foodFocus)groups.sort((a,b)=>(FOOD_CATS.includes(b.id)?1:0)-(FOOD_CATS.includes(a.id)?1:0));

  const unknownNotes=[];
  if(!ctx.locationKnown)unknownNotes.push('Location / region is not confirmed. Eden will not pretend this is a site-specific plant prescription yet.');
  if(ctx.minWinter===null)unknownNotes.push('Realistic winter minimum temperature is not recorded. Add it to distinguish cold-Mediterranean plants from tender subtropicals.');
  if(!intake?.soil?.texture)unknownNotes.push('Soil texture is not described. Verify soil depth, texture, drainage and pH where relevant before final planting.');
  if(!intake?.water||intake?.water?.rights==='unknown')unknownNotes.push('Water availability is not fully confirmed. Verify establishment water before planting water-dependent species.');
  if(!intake?.landform?.aspect)unknownNotes.push('Sun / aspect is not recorded. Verify exposure and frost pockets before final placement.');
  return{groups,ctx,unknownNotes,totalPlants:items.length};
}
export function plantById(id){return PLANT_MAP[id];}
