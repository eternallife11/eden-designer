// Checks the Knowledge Garden files: JSON parses, every tip has labels, no planting of invasives.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url));
const LABELS = new Set(["evidence", "practitioner", "emerging", "tradition", "worldview", "portugal-law"]);
let problems = 0;
const fail = (m) => { problems++; console.error("✗ " + m); };
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(root).filter((p) => p.endsWith(".json"))) {
  let j; try { j = JSON.parse(readFileSync(f, "utf8")); } catch (e) { fail(`${f}: ${e.message}`); continue; }
  if (!j.status) fail(`${f}: missing status`);
}
const tips = JSON.parse(readFileSync(join(root, "tips/tips.en.json"), "utf8")).tips;
for (const [k, t] of Object.entries(tips)) {
  if (!t.labels?.length) fail(`tip ${k}: no labels`);
  for (const l of t.labels || []) if (!LABELS.has(l)) fail(`tip ${k}: unknown label ${l}`);
}
const rows = JSON.parse(readFileSync(join(root, "patterns/mediterranean-fruit-row.draft.json"), "utf8"));
const banned = /eucalypt|acacia/i;
for (const r of rows.along_row) for (const e of r.examples || []) if (banned.test(e)) fail(`row pattern plants a banned species: ${e}`);
const edges = JSON.parse(readFileSync(join(root, "methods/edges.json"), "utf8"));
if (!/both sides/i.test(edges.rule)) fail("edges.json: rule must say both sides of every tree row");
console.log(problems ? `${problems} problem(s)` : "Knowledge Garden OK");
process.exit(problems ? 1 : 0);
