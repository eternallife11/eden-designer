// Fit complete words into the available drawing space; keep the full value in
// the HTML legend/inspector. Tiny areas use their legend number instead.
export function fitCanvasLabel(text, width, maxLines, measure, fallback = "") {
  if (width <= 0 || maxLines < 1) return [];
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (measure(candidate) <= width) { line = candidate; continue; }
    if (line) lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  const result = lines.slice(0, maxLines).map((line, i) => {
    if (measure(line) <= width && !(i === maxLines - 1 && lines.length > maxLines)) return line;
    const chars = Array.from(line);
    while (chars.length && measure(`${chars.join("")}…`) > width) chars.pop();
    return chars.length ? `${chars.join("")}…` : "";
  });
  if (!result.length) return result;
  // A one-character fragment is less useful than a stable legend reference.
  if (!result[0] || (result.length === 1 && result[0].replace(/…/g, "").length < 4)) {
    return measure(fallback) <= width && fallback ? [fallback] : [];
  }
  return result;
}
