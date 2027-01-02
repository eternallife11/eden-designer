#!/usr/bin/env node
// Copies the Knowledge Garden into the app: JSON into frontend/src/knowledge (imported at build time) and the
// example drawings into frontend/public/knowledge. The app never reads ../knowledge directly (CRA cannot import it).
//   node scripts/sync-knowledge.mjs          copy
//   node scripts/sync-knowledge.mjs --check  fail if the app copy is out of date (used by a unit test and CI)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const src = join(root, "knowledge/garden");
const pairs = [];
for (const dir of ["methods", "rules", "tips", "patterns", "sources", "guides"]) {
  for (const f of readdirSync(join(src, dir)).filter(f => f.endsWith(".json"))) pairs.push([join(src, dir, f), join(root, "frontend/src/knowledge", dir, f)]);
}
for (const f of readdirSync(join(src, "images")).filter(f => f.endsWith(".svg"))) pairs.push([join(src, "images", f), join(root, "frontend/public/knowledge", f)]);
const check = process.argv.includes("--check");
let stale = 0;
for (const [from, to] of pairs) {
  const body = readFileSync(from);
  if (check) { if (!existsSync(to) || !readFileSync(to).equals(body)) { stale++; console.error(`out of date: ${to}`); } continue; }
  mkdirSync(join(to, ".."), { recursive: true });
  writeFileSync(to, body);
}
if (check && stale) { console.error(`${stale} file(s) out of date: run node scripts/sync-knowledge.mjs`); process.exit(1); }
console.log(check ? "Knowledge copy is current" : `Copied ${pairs.length} Knowledge Garden files into the app`);
