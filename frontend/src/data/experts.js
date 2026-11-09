// FIND REGENERATIVE HELP — curated directory architecture (grows later).
// Verified status is TRUE only when explicitly confirmed. No invented credentials.
import { LINKS } from "@/data/links";

export const EXPERT_SPECIALISMS = [
  "Whole-property regenerative design", "Permaculture", "Syntropic agroforestry",
  "Food forests", "Water-retention landscaping", "Contour / keyline-informed design",
  "Soil regeneration", "Orchard regeneration", "Market gardens", "Agroforestry",
  "Habitat / biodiversity", "Natural building", "Project implementation", "Project management",
];

// status: "verified" (Verified Eden Network) | "directory" (Directory listing / community professional)
export const EXPERTS = [
  {
    id: "benjy",
    name: "Benjy — Awakening Eden",
    status: "verified",
    location: "Central Portugal",
    country: "Portugal",
    region: "Mediterranean",
    remote: true,
    languages: ["English", "Português"],
    specialisms: ["Whole-property regenerative design", "Food forests", "Syntropic agroforestry", "Orchard regeneration", "Water-retention landscape concepts", "Contour-informed planning", "Implementation guidance"],
    bio: "Regenerative land clarity, food forests, syntropic agroforestry and orchard regeneration — helping people move from vision to a living, phased design. Remote consultation available.",
    website: LINKS.workWithBenjy,
    badges: ["VERIFIED EDEN NETWORK", "REMOTE AVAILABLE", "PORTUGAL", "MEDITERRANEAN", "SYNTROPIC", "FOOD FOREST", "WATER + LANDSCAPE"],
    note: "Water / earthworks remain conceptual unless supported by appropriately qualified professionals.",
  },
  {
    id: "ae-network",
    name: "Awakening Eden regenerative network",
    status: "directory",
    location: "Remote / Europe",
    country: "",
    region: "Mediterranean",
    remote: true,
    languages: ["English"],
    specialisms: ["Permaculture", "Food forests", "Soil regeneration", "Habitat / biodiversity"],
    bio: "An early, growing directory of regenerative practitioners connected through Awakening Eden. Listings are being added and verified over time.",
    website: LINKS.community,
    badges: ["DIRECTORY LISTING", "REMOTE AVAILABLE"],
    note: "Community professionals — not yet independently verified. Confirm experience directly.",
  },
];

export const STATUS_META = {
  verified: { label: "Verified Eden Network", tone: "#2F5D3A" },
  directory: { label: "Directory listing", tone: "#E5A64C" },
};

// Simple region/country proximity sort against the project location string.
export function matchExperts(locationStr = "") {
  const loc = (locationStr || "").toLowerCase();
  const scored = EXPERTS.map(e => {
    let score = 0;
    if (e.country && loc.includes(e.country.toLowerCase())) score += 3;
    if (e.region && loc.includes(e.region.toLowerCase())) score += 2;
    if (loc.includes("portugal") && (e.country === "Portugal" || e.region === "Mediterranean")) score += 2;
    if (e.remote) score += 1;
    return { ...e, _score: score };
  });
  const near = scored.filter(e => e._score >= 2 && !(e.status === "directory" && e._score < 3)).sort((a, b) => b._score - a._score);
  const remote = scored.filter(e => e.remote && !near.includes(e));
  return { near, remote, all: scored.sort((a, b) => b._score - a._score) };
}
