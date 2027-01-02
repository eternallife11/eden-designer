// Shared helpers for the e2e checks. Configure with APP and API (defaults match serve-static.js + a local API).
const { chromium, devices } = require("playwright");
const fs = require("fs");

const APP = process.env.APP || "http://127.0.0.1:3100";
const API = process.env.API || "http://127.0.0.1:8101/api";
const OUT = process.env.OUT || "out";
fs.mkdirSync(OUT, { recursive: true });

const LOCAL_STYLE = { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#e8e4d8" } }] };

function reporter() {
  const results = [];
  const R = (ok, check, evidence = "") => { const status = ok ? "PASS" : "FAIL"; results.push({ status, check, evidence }); console.log(status.padEnd(5), check, evidence ? `— ${evidence}` : ""); };
  const NT = (check, why) => { results.push({ status: "NOT TESTED", check, evidence: why }); console.log("NOT TESTED".padEnd(5), check, `— ${why}`); };
  const save = (name) => fs.writeFileSync(`${OUT}/${name}-results.json`, JSON.stringify(results, null, 1));
  return { R, NT, results, save, failed: () => results.filter(r => r.status === "FAIL").length };
}

async function newContext(browser, { phone = false, lang, storage, tips = false, serviceWorkers = false } = {}) {
  const opts = phone ? { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } : { viewport: { width: 1280, height: 900 } };
  // The beta's offline worker would answer requests the checks route themselves (map styles, axe), so it is
  // blocked by default; pwa.js turns it on to test the worker itself.
  const ctx = await browser.newContext({ ...opts, acceptDownloads: true, locale: lang || "en-GB", serviceWorkers: serviceWorkers ? "allow" : "block" });
  if (lang) await ctx.addInitScript((l) => { try { localStorage.setItem("eden.lang", l); } catch {} }, lang);
  // First-visit welcome and tips are off for older checks; onboarding checks pass tips: true to see them as a new visitor.
  if (!tips) await ctx.addInitScript(() => { try { if (!localStorage.getItem("eden.tips.v1")) localStorage.setItem("eden.tips.v1", JSON.stringify({ off: true, welcomed: true, seen: [] })); } catch {} });
  if (storage === "full") await ctx.addInitScript(fullStorageScript);
  if (storage === "disabled") await ctx.addInitScript(disabledStorageScript);
  if (storage === "draftfull") await ctx.addInitScript(draftFullScript);
  return ctx;
}
async function prep(page, { realTiles = false } = {}) {
  if (!realTiles) await page.route(/tiles\.openfreemap\.org\/styles\/bright/, r => r.fulfill({ contentType: "application/json", body: JSON.stringify(LOCAL_STYLE) }));
  await page.route(/posthog|emergent\.sh/, r => r.abort());
}
// Browser storage that rejects writes to eden.* keys as if the quota were exhausted (reads still work).
const fullStorageScript = () => {
  const orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (String(k).startsWith("eden.") && !String(k).startsWith("eden.lang")) throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
    return orig.call(this, k, v);
  };
};
// Storage that works, except that drafts cannot be written (so a failed save has nowhere to keep its draft).
const draftFullScript = () => {
  const orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (String(k).startsWith("eden.draft")) throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
    return orig.call(this, k, v);
  };
};
// Browser storage that throws on any access (private mode / blocked by policy).
const disabledStorageScript = () => {
  const boom = () => { throw new DOMException("The operation is insecure.", "SecurityError"); };
  Object.defineProperty(window, "localStorage", { get: boom, configurable: true });
};

async function apiCreate(state = {}, name = "e2e sample") {
  const r = await (await fetch(`${API}/projects`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, state }) })).json();
  return r;
}
const apiGet = async (id, token) => (await fetch(`${API}/projects/${id}`, { headers: { "X-Eden-Project-Token": token } })).json();
const registryOf = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("eden.projects.v1") || "{}"); } catch { return {}; } });
const tokenIn = async (page, id) => (await registryOf(page))[id]?.token;
const seedAccess = (ctx, id, token, name = "x") => ctx.addInitScript(([i, t, n]) => { try { const r = JSON.parse(localStorage.getItem("eden.projects.v1") || "{}"); r[i] = { token: t, name: n }; localStorage.setItem("eden.projects.v1", JSON.stringify(r)); } catch {} }, [id, token, name]);

module.exports = { chromium, devices, APP, API, OUT, LOCAL_STYLE, reporter, newContext, prep, apiCreate, apiGet, registryOf, tokenIn, seedAccess, fs };
