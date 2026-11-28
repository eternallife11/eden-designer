// Stable lookup keys derived from stored English values, so saved answers never change when labels are translated.
export const slug = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 70);

/** Translate a stored/catalogue English text by prefix + slug; falls back to the text itself (never to a blank). */
export function tx(t, prefix, text) {
  if (text === undefined || text === null || text === "") return "";
  const key = `${prefix}.${slug(text)}`;
  return t.has && t.has(key) ? t(key) : String(text);
}
