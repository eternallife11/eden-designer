// Legal / invasive-species status of a catalogue plant for a project's jurisdiction.
//
// Rules this module follows (decided with the owners):
//  * Matching is by exact scientific name (plus a small, sourced synonym table), never by plant id or common name.
//  * Only Portugal (mainland) has a loaded list. Any other country, or an unknown country, is "not checked":
//    that is NOT the same as "no restrictions", and no other country's law is ever applied by guesswork.
//  * An unresolved synonym is never read as "permitted".
//  * "Legal restriction", "ecological caution" and "not checked" are different things and are reported separately.
import { LEGAL_ENTRIES_PT, LEGAL_SOURCE_PT } from "@/data/legalRegistry.pt";

export const JURISDICTIONS = ["PT-mainland", "other", "unknown"];
export const LEGAL_STATUS = ["restricted", "genus_partial", "synonym_unconfirmed", "not_in_list", "not_checked"];
/** Statuses for which the pilot does not offer the plant. */
export const BLOCKING = new Set(["restricted", "genus_partial", "synonym_unconfirmed"]);

/** "Opuntia ficus-indica" -> "opuntia ficus-indica"; "Amaranthus spp." -> genus only; hybrids keep their first binomial. */
export function normalizeName(latin) {
  const s = String(latin || "").replace(/[×]/g, " x ").replace(/\s+/g, " ").trim().toLowerCase();
  const tokens = s.split(" ");
  if (!tokens[0]) return { genus: "", binomial: "", genusLevel: false };
  const genusLevel = tokens[1] === "spp." || tokens[1] === "spp" || tokens.length === 1;
  return { genus: tokens[0], binomial: genusLevel ? tokens[0] : `${tokens[0]} ${tokens[1]}`, genusLevel };
}

// Names in the catalogue that the official list may cover under another name. Each needs a source before it is resolved.
// "unresolved" means we could not confirm the equivalence, so the plant is NOT treated as permitted.
export const SYNONYM_NOTES_PT = [
  { catalogue: "opuntia ficus-indica", listedAs: "opuntia maxima", status: "unresolved",
    note: "Opuntia maxima is on the list. Whether it is the same taxon as O. ficus-indica must be confirmed with ICNF; until then the plant is not offered." },
];

// Ecological cautions: advice from Eden's editors, NOT law. Shown separately from legal status.
export const ECOLOGICAL_CAUTIONS_PT = [
  { match: "sorghum", level: "genus", id: "sorghum",
    note: "Sorghum halepense (a different species) is on the national list, and sorghum hybrids can spread or cross with it. Use sterile or non-seeding material only." },
  { match: "cytisus proliferus", level: "species", id: "tagasaste",
    note: "A vigorous exotic shrub. Related brooms are listed as invasive in Madeira. Check local behaviour and fire context." },
  { match: "elaeagnus", level: "genus", id: "elaeagnus",
    note: "Elaeagnus species can spread. No Elaeagnus is on the national list checked here; check local invasiveness." },
];

const LISTED = LEGAL_ENTRIES_PT.map(e => ({ ...e, key: normalizeName(e.name) }));

/**
 * Legal status of one catalogue plant.
 * @returns {{status: string, matched?: object, species?: string[], madeiraOnly?: boolean, synonym?: object, caution?: object, source: object}}
 */
export function legalStatusFor(plant, jurisdiction) {
  const name = normalizeName(plant?.latin);
  const caution = ECOLOGICAL_CAUTIONS_PT.find(c => (c.level === "genus" ? name.genus === c.match : name.binomial === c.match));
  if (jurisdiction !== "PT-mainland") return { status: "not_checked", reason: jurisdiction === "other" ? "other_country" : "unknown_country", caution: undefined };

  const base = { source: LEGAL_SOURCE_PT, ...(caution ? { caution } : {}) };
  if (name.genusLevel) {
    const inGenus = LISTED.filter(e => e.scope === "PT-listed" && e.key.genus === name.genus);
    if (inGenus.length) return { ...base, status: "genus_partial", species: inGenus.map(e => e.name) };
    return { ...base, status: "not_in_list" };
  }
  const exact = LISTED.find(e => e.key.binomial === name.binomial);
  if (exact) {
    if (exact.scope === "PT-listed") return { ...base, status: "restricted", matched: exact };
    return { ...base, status: "not_in_list", madeiraOnly: true, matched: exact };
  }
  const syn = SYNONYM_NOTES_PT.find(s => s.catalogue === name.binomial && LISTED.some(e => e.key.binomial === s.listedAs && e.scope === "PT-listed"));
  if (syn && syn.status === "unresolved") return { ...base, status: "synonym_unconfirmed", synonym: syn };
  return { ...base, status: "not_in_list" };
}

/** Which jurisdiction a pilot row is in, from the user's own country answer (never from language). */
export function jurisdictionOf(row) {
  const c = row?.answers?.place?.country;
  return c === "Portugal (mainland)" ? "PT-mainland" : c === "another country" ? "other" : "unknown";
}
