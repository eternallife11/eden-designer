// Irrigation reference data: design guidance, supplier links and editable pipe and dripline defaults.
// Supplier links are for further reading and product choice; Eden Designer is not affiliated with these companies.

export const IRRIGATION_LINKS = [
  { id: "rainbird", name: "Rain Bird", url: "https://www.rainbird.com", what: "Drip, valves, controllers, design guides" },
  { id: "rainbird_tips", name: "Rain Bird design tip: 1.5 m/s velocity limit", url: "https://rainbird.com/media/4214", what: "Why main pipes are sized by water speed" },
  { id: "hunter", name: "Hunter Industries", url: "https://www.hunterindustries.com", what: "Drip, valves, controllers, design handbook" },
  { id: "hunter_handbook", name: "Hunter irrigation technical manual", url: "https://redesign.hunterindustries.com/sites/default/files/BR_IrrigationTechManual_dom.pdf", what: "Main-line sizing, looped mains, friction tables" },
  { id: "netafim", name: "Netafim", url: "https://www.netafim.com", what: "Driplines and pressure-compensating drippers" },
  { id: "bc_manual", name: "BC Trickle Irrigation Manual, ch. 7", url: "https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/water/irrigation/trickle-irrigation-manual/chapter7.pdf", what: "Lateral and submain design (public engineering manual)" },
  { id: "ufifas", name: "UF/IFAS: sizing irrigation pipelines", url: "https://edis.ifas.ufl.edu/publication/CH156/pdf", what: "Velocity rule of thumb and friction" },
];

/** Velocity limit for main and supply pipes (standard rule of thumb: Rain Bird, Hunter, UF/IFAS). */
export const MAX_VELOCITY_MS = 1.5;

/** Hazen-Williams roughness coefficient: typical textbook value for polyethylene. Editable. */
export const HW_C_PE = 140;

/**
 * Polyethylene pipe outside diameters sold in Portugal (PEAD). Inside diameter depends on the wall (SDR):
 * ID = OD × (1 − 2/SDR). SDR 11 is a common pressure class for mains; check the supplier's chart for the exact ID.
 */
export const PE_OD_MM = [20, 25, 32, 40, 50, 63, 75];
export const DEFAULT_SDR = 11;

/** Typical 16 mm dripline inside diameter (thin/medium wall); check the product sheet. */
export const DRIPLINE_ID_MM = 13.8;
