// Companions + guild builder. Roles are based on plant FUNCTION, not folklore.
// Confidence is stated honestly. Uses the existing curated plant set + feature model.
import { PLANTS, PLANT_MAP } from "@/data/plants";

const has = (p, fn) => (p.functions || []).includes(fn);
const bySymbol = (s) => PLANTS.filter(p => p.symbol === s);

const ROLE_DEFS = [
  { role: "support", label: "Nitrogen-fixing / support", confidence: "Well established (function)",
    pick: (p) => has(p, "N_FIX") },
  { role: "biomass", label: "Biomass (chop & drop)", confidence: "Practitioner-based",
    pick: (p) => has(p, "BIOMASS") },
  { role: "pollinator", label: "Pollinator / aromatic", confidence: "Well established (function)",
    pick: (p) => has(p, "POLLINATOR") },
  { role: "ground", label: "Ground cover", confidence: "Practitioner-based",
    pick: (p) => p.symbol === "ground" || has(p, "GROUND_COVER") },
  { role: "understory", label: "Productive understory", confidence: "Context dependent",
    pick: (p) => p.symbol === "shrub" && has(p, "FOOD") },
  { role: "climber", label: "Climber / vertical crop", confidence: "Traditional (parreira)",
    pick: (p) => p.symbol === "climber" },
  { role: "habitat", label: "Habitat / nurse", confidence: "Practitioner-based",
    pick: (p) => has(p, "HABITAT") || has(p, "NURSE") },
];

// Companions for a plant: for each role, list candidate curated plants (excluding itself).
export function companionsFor(plantId) {
  const anchor = PLANT_MAP[plantId];
  if (!anchor) return [];
  return ROLE_DEFS.map(r => ({
    role: r.role, label: r.label, confidence: r.confidence,
    options: PLANTS.filter(p => p.id !== plantId && r.pick(p)).slice(0, 3),
  })).filter(r => r.options.length > 0);
}

let _gc = 0;
function uid(id) { _gc += 1; return `guild-${id}-${Date.now()}-${_gc}`; }
function feat(guildId, plantId, cx, cy) {
  const p = PLANT_MAP[plantId];
  return { id: uid(guildId), type: "plant", kind: p?.symbol || "shrub", treeKind: p?.treeKind,
    plantId, cx, cy, label: p?.common, fireChecked: true, guild: guildId };
}
function firstOf(pred, exclude) {
  return PLANTS.find(p => !exclude.has(p.id) && pred(p))?.id;
}

// Build a guild AROUND an anchor plant, positioned near (cx,cy).
export function buildGuild(anchorPlantId, cx, cy) {
  const anchor = PLANT_MAP[anchorPlantId];
  if (!anchor) return { features: [], members: [] };
  const guildId = anchorPlantId;
  const used = new Set([anchorPlantId]);
  const members = [{ role: "anchor", plantId: anchorPlantId }];

  const support = firstOf(p => has(p, "N_FIX"), used); if (support) { used.add(support); members.push({ role: "support", plantId: support }); }
  const biomass = firstOf(p => has(p, "BIOMASS"), used); if (biomass) { used.add(biomass); members.push({ role: "biomass", plantId: biomass }); }
  const pollin = firstOf(p => has(p, "POLLINATOR"), used); if (pollin) { used.add(pollin); members.push({ role: "pollinator", plantId: pollin }); }
  const ground = firstOf(p => p.symbol === "ground" || has(p, "GROUND_COVER"), used); if (ground) { used.add(ground); members.push({ role: "ground", plantId: ground }); }
  const under = firstOf(p => p.symbol === "shrub" && has(p, "FOOD"), used); if (under) { used.add(under); members.push({ role: "understory", plantId: under }); }
  const bigTree = anchor.symbol === "tree";
  const climber = bigTree ? firstOf(p => p.symbol === "climber", used) : null; if (climber) { used.add(climber); members.push({ role: "climber", plantId: climber }); }

  const px = Math.max(150, Math.min(650, cx));
  const py = Math.max(120, Math.min(380, cy));
  const ring = members.slice(1);
  const features = [feat(guildId, anchorPlantId, px, py)];
  const R = 62;
  ring.forEach((m, i) => {
    const a = (i / Math.max(1, ring.length)) * Math.PI * 2;
    features.push(feat(guildId, m.plantId, px + Math.cos(a) * R, py + Math.sin(a) * R * 0.7));
  });
  return { features, members, guildId };
}

export function guildTitle(anchorPlantId) {
  const p = PLANT_MAP[anchorPlantId];
  return p ? `${p.common} guild` : "Guild";
}
