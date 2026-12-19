// The versioned design document (state.design). One model, many views. Lengths are metres.
// Older projects have no design section; ensureDesign() adds an empty one without touching anything else.
export const DESIGN_VERSION = 1;
export const ORIGINS = ["client", "consultant", "experimental"];
export const ORIGIN_COLOURS = { client: "#4f8a3c", consultant: "#b8862f", experimental: "#7b5aa6" }; // green / ochre / purple

export function emptyScenario(id, name = "") {
  return { id, name, zones: [], elements: [], rows: [], plants: [], seedAreas: [] };
}
export function emptyDesign() {
  return { version: DESIGN_VERSION, units: "m", basemaps: [], species: {}, scenarios: { A: emptyScenario("A") }, activeScenario: "A" };
}
export function ensureDesign(state = {}) {
  const d = state.design;
  if (!d || typeof d !== "object") return emptyDesign();
  return { ...emptyDesign(), ...d, basemaps: d.basemaps || [], species: d.species || {}, scenarios: d.scenarios && Object.keys(d.scenarios).length ? d.scenarios : { A: emptyScenario("A") } };
}

/** Species keys: a catalogue plant uses its id; a plant not in the catalogue gets custom:<name>. */
export const slugName = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const speciesKey = (plantId, customName) => (plantId ? plantId : `custom:${slugName(customName)}`);

/**
 * Add confirmed wishlist entries to the species registry. Existing entries are kept; a new quantity is ADDED to the
 * requested quantity unless mode is "replace". The client's original text is kept on every entry, never overwritten.
 */
export function addSpecies(design, entries, { mode = "add" } = {}) {
  const species = { ...(design.species || {}) };
  for (const e of entries) {
    const key = speciesKey(e.plantId, e.customName);
    const prev = species[key];
    const qty = e.requestedQty == null ? null : Number(e.requestedQty);
    const requestedQty = prev && mode === "add" && prev.requestedQty != null && qty != null ? prev.requestedQty + qty : qty ?? prev?.requestedQty ?? null;
    species[key] = {
      key, plantId: e.plantId || null, customName: e.plantId ? null : e.customName,
      origin: e.origin || prev?.origin || "client", requestedQty,
      clientText: [...(prev?.clientText || []), ...(e.clientText ? [e.clientText] : [])],
      notes: e.notes || prev?.notes || "", source: e.source || prev?.source || "wishlist",
      code: prev?.code || null,
    };
  }
  return { ...design, species };
}
export function updateSpecies(design, key, patch) {
  if (!design.species?.[key]) return design;
  return { ...design, species: { ...design.species, [key]: { ...design.species[key], ...patch } } };
}
export function removeSpecies(design, key) {
  const species = { ...(design.species || {}) }; delete species[key]; return { ...design, species };
}
