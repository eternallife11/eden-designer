#!/usr/bin/env node
// Writes every UI string as CSV (key, en, pt, pt-BR, pt-PT) for a native reader to review.
//   node scripts/export-translations.mjs > translations.csv
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const dir = resolve("frontend/src/i18n/areas");
// area files are ES modules importing "../core"; bundle-free trick: evaluate them with a stub for defineStrings.
const out = [["key", "en", "pt (shared)", "pt-BR override", "pt-PT override"]];
for (const f of readdirSync(dir).filter(f => f.endsWith(".js")).sort()) {
  const src = readFileSync(join(dir, f), "utf8").replace(/^import .*$/gm, "const defineStrings = (x) => x;").replace("export default", "globalThis.__area =");
  new Function(src)();
  const a = globalThis.__area;
  for (const k of Object.keys(a.en)) out.push([k, a.en[k], a.pt?.[k] ?? "", a["pt-BR"]?.[k] ?? "", a["pt-PT"]?.[k] ?? ""]);
}
const q = s => `"${String(s).replace(/"/g, '""')}"`;
process.stdout.write(out.map(r => r.map(q).join(",")).join("\n") + "\n");
