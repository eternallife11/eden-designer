// Editable STARTER SYSTEMS — illustrative regenerative patterns, never surveyed plans.
// Each system drops a labelled concept zone plus botanical plant symbols the user can move,
// edit, duplicate or delete individually. Mediterranean-first (Central Portugal).
import { PLANT_MAP } from "@/data/plants";

let _sysCounter = 0;
function uid(sysId) { _sysCounter += 1; return `${sysId}-${Date.now()}-${_sysCounter}`; }

function plantFeature(sysId, plantId, cx, cy) {
  const p = PLANT_MAP[plantId];
  return {
    id: uid(sysId), type: "plant", kind: p?.symbol || "tree", treeKind: p?.treeKind,
    plantId, cx, cy, label: p?.common || "Plant", fireChecked: true, system: sysId,
  };
}

// Build a system's features around a drop point (cx,cy).
function buildFromSpec(sysId, spec, cx, cy) {
  const feats = [];
  if (spec.zone) {
    feats.push({
      id: uid(sysId), type: "zone", label: spec.zone.label,
      x: cx + spec.zone.dx, y: cy + spec.zone.dy, w: spec.zone.w, h: spec.zone.h,
      fireChecked: true, system: sysId,
    });
  }
  if (spec.ground) {
    spec.ground.forEach(g => feats.push({
      id: uid(sysId), type: "groundcoverArea", label: g.label,
      x: cx + g.dx, y: cy + g.dy, w: g.w, h: g.h, system: sysId,
    }));
  }
  (spec.plants || []).forEach(pl => feats.push(plantFeature(sysId, pl.plantId, cx + pl.dx, cy + pl.dy)));
  return feats;
}

export const SYSTEMS = [
  {
    id: "med_food_forest",
    title: "Mediterranean Food Forest",
    truthLabel: "Starting pattern — adapt to your land.",
    description: "A layered, drought-aware planting: structural trees, mid-canopy fruit, aromatic and biomass layers over living ground cover.",
    learning: ["food_forest", "stratification"],
    strata: "High: olive, carob, mulberry · Medium: pomegranate, strawberry tree · Low: cardoon · Ground: clover, alfalfa.",
    howToBuild: [
      { step: 1, text: "Observe and mark the area — sun, slope and existing life first." },
      { step: 2, text: "Understand how water arrives and moves before planting anything." },
      { step: 3, text: "Cover and protect the soil with a living or mulched ground layer." },
      { step: 4, text: "Place the structural trees (olive, carob, mulberry) at wide spacing." },
      { step: 5, text: "Add biomass and support plants (alfalfa, clover) between them." },
      { step: 6, text: "Fill with shrubs, herbs and ground covers across the lower strata." },
      { step: 7, text: "Mulch well; establish water only as a reviewed concept if needed." },
      { step: 8, text: "Observe, prune, chop-and-drop and adapt each season." },
    ],
    spec: {
      zone: { label: "Food forest — concept", dx: -130, dy: -75, w: 260, h: 150 },
      ground: [{ label: "living ground cover", dx: -115, dy: 20, w: 230, h: 45 }],
      plants: [
        { plantId: "p01", dx: -85, dy: -35 }, { plantId: "p07", dx: 0, dy: -48 }, { plantId: "p03", dx: 90, dy: -35 },
        { plantId: "p06", dx: -45, dy: 5 }, { plantId: "p05", dx: 50, dy: 5 },
        { plantId: "p15", dx: 5, dy: 30 },
        { plantId: "p13", dx: -80, dy: 42 }, { plantId: "p12", dx: 80, dy: 42 },
      ],
    },
  },
  {
    id: "olive_orchard_regen",
    title: "Olive Orchard Regeneration",
    truthLabel: "Starting pattern — adapt to your land.",
    description: "Bring a tired or semi-abandoned olive grove back to life with living ground cover, nitrogen and biomass, and a green windward edge.",
    learning: ["living_roots", "biomass"],
    strata: "Keep existing olives · add clover + alfalfa beneath · saltbush hedge on the windward edge.",
    howToBuild: [
      { step: 1, text: "Read each existing olive — condition, spacing, past care. Fell nothing on a guess." },
      { step: 2, text: "Stop bare-soil cultivation; let living ground cover return or sow it." },
      { step: 3, text: "Sow clover and alfalfa beneath the trees for nitrogen and mulch." },
      { step: 4, text: "Chop-and-drop the ground layer through the season to feed the soil." },
      { step: 5, text: "Plant a dense, green saltbush hedge on the windward / fire edge." },
      { step: 6, text: "Rejuvenation-prune the olives gradually over several winters." },
    ],
    spec: {
      zone: { label: "Olive regeneration — concept", dx: -130, dy: -70, w: 260, h: 140 },
      ground: [{ label: "clover + alfalfa understorey", dx: -110, dy: -10, w: 220, h: 60 }],
      plants: [
        { plantId: "p01", dx: -80, dy: -35 }, { plantId: "p01", dx: 0, dy: -40 }, { plantId: "p01", dx: 80, dy: -35 },
        { plantId: "p12", dx: -40, dy: 20 }, { plantId: "p13", dx: 40, dy: 20 },
        { plantId: "p17", dx: -105, dy: 45 }, { plantId: "p17", dx: -65, dy: 48 }, { plantId: "p17", dx: -25, dy: 50 },
      ],
    },
  },
  {
    id: "syntropic_10",
    title: "10 m Syntropic Row",
    truthLabel: "Starting pattern — adapt to your land.",
    description: "A short, dense, stratified row that behaves like a mini forest in time — pioneers and support carry the early years, climax trees anchor the end.",
    learning: ["syntropy", "succession", "stratification"],
    strata: "Emergent (cork oak, legal check) · High (olive) · Medium (pomegranate) · Low (rosemary, away from walls) · Ground (clover).",
    howToBuild: [
      { step: 1, text: "Mark a line across the slope, on gentle ground, near existing trees if any." },
      { step: 2, text: "Plant ground cover first — living roots before anything else." },
      { step: 3, text: "Set the planting order by strata: emergent, high, medium, low, ground." },
      { step: 4, text: "Plant densely — syntropy expects competition and heavy pruning." },
      { step: 5, text: "Chop-and-drop support species as biomass through the season." },
      { step: 6, text: "Prune hard and regularly to drive light and growth down the strata." },
      { step: 7, text: "Thin pioneers as the climax layer rises — the row keeps changing." },
    ],
    spec: {
      zone: { label: "10 m syntropic row — concept", dx: -110, dy: -35, w: 220, h: 70 },
      ground: [{ label: "ground cover", dx: -100, dy: 8, w: 200, h: 22 }],
      plants: [
        { plantId: "p04", dx: -85, dy: -12 }, { plantId: "p01", dx: -35, dy: -8 },
        { plantId: "p06", dx: 20, dy: -4 }, { plantId: "p09", dx: 65, dy: 0 },
      ],
    },
  },
  {
    id: "syntropic_30",
    title: "30 m Syntropic Row",
    truthLabel: "Starting pattern — adapt to your land.",
    description: "A longer syntropic row with repeated strata blocks — more biomass, more diversity, more resilience through time.",
    learning: ["syntropy", "succession", "biomass"],
    strata: "Repeated blocks of emergent + high + medium + low over continuous ground cover, with pioneers between.",
    howToBuild: [
      { step: 1, text: "Mark a long line across the slope; check spacing for your machinery/hands." },
      { step: 2, text: "Establish continuous ground cover the season before, if you can." },
      { step: 3, text: "Repeat the strata block along the row: emergent → high → medium → low." },
      { step: 4, text: "Interplant fast pioneers/biomass densely between the keepers." },
      { step: 5, text: "Chop-and-drop and prune on a rhythm you can actually sustain." },
      { step: 6, text: "Thin and select over the years — favour the strongest climax trees." },
    ],
    spec: {
      zone: { label: "30 m syntropic row — concept", dx: -175, dy: -35, w: 350, h: 70 },
      ground: [{ label: "continuous ground cover", dx: -165, dy: 8, w: 330, h: 22 }],
      plants: [
        { plantId: "p04", dx: -150, dy: -12 }, { plantId: "p01", dx: -110, dy: -8 }, { plantId: "p06", dx: -70, dy: -4 }, { plantId: "p14", dx: -35, dy: 2 },
        { plantId: "p03", dx: 5, dy: -12 }, { plantId: "p07", dx: 45, dy: -10 }, { plantId: "p05", dx: 90, dy: -4 }, { plantId: "p09", dx: 135, dy: 0 },
      ],
    },
  },
];

export const SYSTEM_MAP = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));

export function instantiateSystem(sysId, cx, cy) {
  const s = SYSTEM_MAP[sysId];
  if (!s) return [];
  // clamp drop point so the footprint stays roughly on-canvas
  const px = Math.max(190, Math.min(610, cx));
  const py = Math.max(110, Math.min(400, cy));
  return buildFromSpec(sysId, s.spec, px, py);
}
