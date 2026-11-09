// Shared truth/evidence vocabulary for Eden Designer.
// Keep different kinds of knowing visible rather than blending them together.

export const EVIDENCE_META = {
  Established: {
    label: "Established evidence",
    short: "Evidence",
    tone: "#2F5D3A",
    description: "Supported by established horticultural, ecological or scientific knowledge for the claim being made.",
  },
  "Scientific guidance": {
    label: "Scientific guidance",
    short: "Science",
    tone: "#2F5D3A",
    description: "Guidance grounded in current ecological or agricultural evidence, with site-specific limits kept explicit.",
  },
  "Practitioner Observation": {
    label: "Practitioner observation",
    short: "Field practice",
    tone: "#3B7B7E",
    description: "Repeated field experience from regenerative practitioners. Useful, but not automatically universal.",
  },
  "Practitioner-based": {
    label: "Practitioner observation",
    short: "Field practice",
    tone: "#3B7B7E",
    description: "A functional pattern used by experienced practitioners; adapt it to climate, site and management.",
  },
  "Traditional Practice": {
    label: "Traditional practice",
    short: "Tradition",
    tone: "#A66C3A",
    description: "A traditional or local practice. Valuable cultural knowledge, but not presented as a controlled scientific result.",
  },
  Traditional: {
    label: "Traditional practice",
    short: "Tradition",
    tone: "#A66C3A",
    description: "A traditional or local practice. Valuable cultural knowledge, but not presented as a controlled scientific result.",
  },
  "Context dependent": {
    label: "Context dependent",
    short: "Context",
    tone: "#E5A64C",
    description: "Likely useful only under certain site, climate, timing or management conditions. Observe and verify locally.",
  },
  "Emerging Hypothesis": {
    label: "Emerging hypothesis",
    short: "Emerging",
    tone: "#C88BA0",
    description: "A promising idea with incomplete or mixed evidence. Treat it as a hypothesis to test, not a fact.",
  },
  Worldview: {
    label: "Worldview / meaning",
    short: "Worldview",
    tone: "#7E6A91",
    description: "A cultural, spiritual or meaning-making lens. It may guide relationship and intention, but is not a scientific claim.",
  },
};

export function evidenceMeta(value) {
  if (!value) return EVIDENCE_META["Context dependent"];
  if (EVIDENCE_META[value]) return EVIDENCE_META[value];
  const v = String(value).toLowerCase();
  if (v.includes("established") || v.includes("well established")) return EVIDENCE_META.Established;
  if (v.includes("scient")) return EVIDENCE_META["Scientific guidance"];
  if (v.includes("practitioner") || v.includes("field")) return EVIDENCE_META["Practitioner Observation"];
  if (v.includes("traditional") || v.includes("folk")) return EVIDENCE_META["Traditional Practice"];
  if (v.includes("emerg")) return EVIDENCE_META["Emerging Hypothesis"];
  if (v.includes("worldview") || v.includes("spiritual")) return EVIDENCE_META.Worldview;
  return EVIDENCE_META["Context dependent"];
}

export const TRUTH_NOTE = "Measured, observed, practitioner-tested, traditional and emerging knowledge can all be useful. Eden labels them so they are never quietly treated as the same thing.";
