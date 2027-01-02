import { PLANT_MAP } from "@/data/plants";

// Beginner-friendly editable patterns. These are concept starters, never surveyed layouts.
// Spatial guides are deliberately schematic. On real sloping land, rows/edges must be adapted to
// contour, access, mature canopy, water movement, fire context and actual field observations.

let counter = 0;
function uid(prefix) { counter += 1; return `${prefix}-${Date.now()}-${counter}`; }
function plantFeature(systemId, item, cx, cy) {
  const p = PLANT_MAP[item.plantId];
  return { id: uid(systemId), type: "plant", kind: p?.symbol || "shrub", treeKind: p?.treeKind, plantId: item.plantId, cx: cx + item.dx, cy: cy + item.dy, label: p?.common || "Plant", system: systemId, fireChecked: true };
}

export const ABUNDANCE_SYSTEMS = [
  {
    id: "abundant_edge",
    family: "abundance_edge",
    stage: "Seed",
    title: "The Abundant Edge",
    simpleTitle: "Make the edge productive",
    truthLabel: "Highly useful starting pattern where an edge genuinely exists. Adapt species, width and density to place.",
    description: "Turn a fence, path edge or boundary into a layered strip of food, flowers, biomass, habitat and seasonal harvest instead of leaving it as a single-function line.",
    bestFor: "Boundaries, paths, community gardens and the first manageable piece of a larger property.",
    evidence: "Established functions + practitioner synthesis",
    soilTags: ["sand","loam","clay"], climateBands: ["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],
    checks: ["Confirm the edge is not required for vehicle/fire access.","Check boundary rules and neighbours before planting large trees.","Keep volatile/dry fuel away from buildings.","Adjust plant choice to actual winter minimum, soil and establishment water."],
    strata: "Fruit anchor + productive shrub + climber + culinary/pollinator herbs + living ground cover + biomass support.",
    howToBuild: [
      {step:1,text:"Choose a real edge you walk past often, not the whole property."},
      {step:2,text:"Keep access and future canopy width visible before planting."},
      {step:3,text:"Place one or two productive anchors, then fill lower layers by function."},
      {step:4,text:"Add living cover and a manageable biomass source."},
      {step:5,text:"Observe one dry season, prune, simplify and only then repeat the edge elsewhere."},
    ],
    spec: {
      zones:[{label:"Abundant Edge · concept strip",dx:-165,dy:-42,w:330,h:84}],
      ground:[{label:"living ground + seasonal herbs",dx:-150,dy:15,w:300,h:30}],
      plants:[
        {plantId:"p02",dx:-130,dy:-12},{plantId:"a01",dx:-75,dy:5},{plantId:"p06",dx:-20,dy:4},
        {plantId:"a27",dx:25,dy:-5},{plantId:"a40",dx:72,dy:15},{plantId:"a98",dx:112,dy:21},{plantId:"a43",dx:145,dy:28},
      ],
    },
  },
  {
    id: "soil_health_layer",
    family: "soil_health",
    stage: "Seed",
    title: "Soil Health Layer",
    simpleTitle: "Cover and feed the soil",
    truthLabel: "Living-root and biomass concept. Species and residue management must match the season and fire context.",
    description: "A living layer of deep roots, nitrogen fixation, flowers and chop-and-drop biomass that can sit under orchard or food-forest structure.",
    bestFor: "Bare or tired soil, orchard alleys, new food-forest ground layers and learning plots.",
    evidence: "Established soil-cover principles + practitioner management",
    soilTags:["sand","loam","clay"],climateBands:["COLD_MED","COOL_MED","MILD_MED"],
    checks:["Do not assume one cover mix fits every soil or rainfall pattern.","Manage summer dry residues as fire fuel.","Avoid invasive or persistent species where they cannot be controlled."],
    strata:"Ground and low layer: clovers + chicory + yarrow + comfrey + phacelia, chosen by moisture and season.",
    howToBuild:[
      {step:1,text:"Protect bare soil before chasing amendments."},{step:2,text:"Use cool-season rain for living cover where possible."},
      {step:3,text:"Add deep-rooted and biomass plants only where their moisture needs fit."},{step:4,text:"Cut and return biomass while green; do not create a dry-fuel blanket in summer."},{step:5,text:"Watch infiltration, cover, root vigour and soil smell/structure over time."},
    ],
    spec:{
      zones:[{label:"Soil health learning patch",dx:-120,dy:-55,w:240,h:110}],
      ground:[{label:"mixed living cover",dx:-108,dy:-8,w:216,h:50}],
      plants:[{plantId:"a40",dx:-78,dy:-4},{plantId:"a41",dx:-38,dy:18},{plantId:"a42",dx:0,dy:-2},{plantId:"a43",dx:40,dy:22},{plantId:"a49",dx:78,dy:4}],
    },
  },
  {
    id: "raised_bed_abundance",
    family: "raised_bed",
    stage: "Seed",
    title: "Warm-Season Raised Bed",
    simpleTitle: "Plant an abundant summer bed",
    truthLabel: "Seasonal kitchen-garden starter. Crop timing, spacing and irrigation still need local adjustment.",
    description: "A simple productive bed combining fruiting vegetables, edible ground cover and flowers without pretending companion folklore guarantees yield.",
    bestFor: "Kitchen gardens, community gardens and a first high-care zone near the house.",
    evidence: "Established crop functions + practical garden pattern",
    soilTags:["loam"],climateBands:["COOL_MED","MILD_MED","WARM_MED"],
    checks:["Use after frost danger for tender crops.","Ensure dependable irrigation in summer.","Rotate crop families and compost residues rather than repeating the same bed forever."],
    strata:"Medium/low annual crops + edible ground cover + pollinator flowers.",
    howToBuild:[{step:1,text:"Put the bed close to daily access and water."},{step:2,text:"Fill with mature, clean soil/compost rather than raw manure."},{step:3,text:"Plant tall fruiting crops so they do not shade everything else."},{step:4,text:"Use herbs/flowers as diversity and harvest layers, not pest-control guarantees."},{step:5,text:"Mulch, irrigate deeply, harvest often and rotate the next season."}],
    spec:{
      zones:[{label:"Warm-season raised bed",dx:-125,dy:-45,w:250,h:90}],
      ground:[{label:"mulched / living soil surface",dx:-112,dy:0,w:224,h:30}],
      plants:[{plantId:"a69",dx:-85,dy:-12},{plantId:"a70",dx:-42,dy:5},{plantId:"a72",dx:2,dy:12},{plantId:"a101",dx:42,dy:13},{plantId:"a98",dx:80,dy:18},{plantId:"a99",dx:108,dy:22}],
    },
  },
  {
    id: "cool_season_raised_bed",
    family: "raised_bed",
    stage: "Seed",
    title: "Cool-Season Abundance Bed",
    simpleTitle: "Grow through the cool season",
    truthLabel: "Seasonal Mediterranean bed concept. Exact sowing windows depend on elevation, frost and local weather.",
    description: "A cool-season bed with leafy greens, roots, alliums and a nitrogen-fixing pulse for autumn-to-spring productivity.",
    bestFor: "Mediterranean gardens that want winter and spring food instead of a summer-only season.",
    evidence:"Established crop functions + practical garden pattern",
    soilTags:["sand","loam","clay"],climateBands:["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],
    checks:["Match sowing date to local frost and heat.","Heavy soils may need improved drainage and bed structure.","Rotate crop families through future seasons."],
    strata:"Leafy crops + roots + alliums + pulse + edible flowers.",
    howToBuild:[{step:1,text:"Use the return of autumn moisture as the main planting window where local climate allows."},{step:2,text:"Mix quick leaves with slower roots and bulbs."},{step:3,text:"Include a pulse where spacing and rotation allow."},{step:4,text:"Keep harvest access easy and succession-sow rather than planting everything on one day."},{step:5,text:"Clear or compost tired crops before summer disease/fuel problems accumulate."}],
    spec:{zones:[{label:"Cool-season abundance bed",dx:-125,dy:-45,w:250,h:90}],ground:[{label:"covered soil",dx:-112,dy:0,w:224,h:30}],plants:[{plantId:"a75",dx:-88,dy:-8},{plantId:"a76",dx:-50,dy:8},{plantId:"a78",dx:-12,dy:18},{plantId:"a79",dx:25,dy:15},{plantId:"a82",dx:62,dy:10},{plantId:"a45",dx:98,dy:-4},{plantId:"a98",dx:110,dy:22}]},
  },
  {
    id:"five_row_food_forest",
    family:"food_forest_simple",
    stage:"Grow",
    title:"Five-Row Food Forest Starter",
    simpleTitle:"Build a five-row food forest",
    truthLabel:"Five conceptual rows for clarity, not five straight lines to copy onto a slope. Redraw to contour/access on the real land.",
    description:"A beginner-friendly five-row pattern that makes structure, food, understory, staples and soil-support roles visible before you fine-tune species and spacing.",
    bestFor:"People who know they want a food forest but need a clear first structure instead of a blank canvas.",
    evidence:"Forest-garden principles + practitioner synthesis",
    soilTags:["sand","loam","clay"],climateBands:["COLD_MED","COOL_MED","MILD_MED","WARM_MED"],
    checks:["These are role rows, not surveyed planting lines.","On sloping land, placement must respond to contour, access and water movement.","Mature canopy size and management capacity decide spacing.","Use the Plant Palette to swap every species for your climate/soil."],
    strata:"Row 1 long-cycle anchors · Row 2 productive fruit · Row 3 shrubs/climbers · Row 4 perennial/seasonal food · Row 5 biomass, flowers and living ground.",
    howToBuild:[{step:1,text:"Read the land and keep existing useful trees."},{step:2,text:"Draw five role bands only as a thinking scaffold."},{step:3,text:"Use the Plant Palette to replace each example with a site-fit species."},{step:4,text:"Redraw the bands to actual contour/access instead of forcing straight geometry."},{step:5,text:"Plant a pilot section first, establish through summer, then extend."}],
    spec:{
      zones:[
        {label:"1 · long-cycle anchors",dx:-165,dy:-78,w:330,h:25},{label:"2 · productive fruit",dx:-165,dy:-45,w:330,h:25},
        {label:"3 · shrubs + vertical",dx:-165,dy:-12,w:330,h:25},{label:"4 · perennial + seasonal food",dx:-165,dy:21,w:330,h:25},
        {label:"5 · soil health + biomass",dx:-165,dy:54,w:330,h:25},
      ],
      ground:[{label:"continuous living soil cover",dx:-155,dy:58,w:310,h:18}],
      plants:[
        {plantId:"p01",dx:-120,dy:-66},{plantId:"a23",dx:0,dy:-66},{plantId:"p03",dx:120,dy:-66},
        {plantId:"p02",dx:-95,dy:-33},{plantId:"a06",dx:0,dy:-33},{plantId:"p06",dx:95,dy:-33},
        {plantId:"a01",dx:-90,dy:0},{plantId:"a13",dx:0,dy:0},{plantId:"p08",dx:90,dy:0},
        {plantId:"a54",dx:-90,dy:33},{plantId:"a58",dx:0,dy:33},{plantId:"a45",dx:90,dy:33},
        {plantId:"a40",dx:-105,dy:66},{plantId:"a43",dx:-35,dy:66},{plantId:"a49",dx:35,dy:66},{plantId:"a41",dx:105,dy:66},
      ],
    },
  },
];

export const ABUNDANCE_SYSTEM_MAP = Object.fromEntries(ABUNDANCE_SYSTEMS.map(s => [s.id,s]));
export const ABUNDANCE_SYSTEM_FAMILIES = [
  {id:"food_forest_simple",label:"Food forest"},{id:"abundance_edge",label:"Abundant edge"},{id:"soil_health",label:"Soil health"},{id:"raised_bed",label:"Raised beds"},
];

export function instantiateAbundanceSystem(systemId,cx=400,cy=250){
  const s=ABUNDANCE_SYSTEM_MAP[systemId]; if(!s)return[];
  const x=Math.max(190,Math.min(610,cx)),y=Math.max(110,Math.min(390,cy)); const out=[];
  (s.spec?.zones||[]).forEach(z=>out.push({id:uid(systemId),type:"zone",label:z.label,x:x+z.dx,y:y+z.dy,w:z.w,h:z.h,system:systemId,fireChecked:true}));
  (s.spec?.ground||[]).forEach(g=>out.push({id:uid(systemId),type:"groundcoverArea",label:g.label,x:x+g.dx,y:y+g.dy,w:g.w,h:g.h,system:systemId}));
  (s.spec?.plants||[]).forEach(p=>out.push(plantFeature(systemId,p,x,y)));
  return out;
}
