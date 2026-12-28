// Browser-only test backend: answers the same API calls as the server, keeping each project in this browser's
// own storage. Used only for the shareable test build (REACT_APP_DEMO=1); the real app always uses the server.
// Each visitor's projects live on their own device. Nothing is sent anywhere.
import { companionReply } from "@/lib/companion";
import { openDeviceStore, readAll, write, isQuotaError, askPersistence } from "@/lib/deviceStore";

const KEY = "eden.demo.db.v1";
const FORMAT = "eden-designer-project";
const MAX_BYTES = 12 * 1024 * 1024;
const VERSION = { app: "eden-designer", version: process.env.REACT_APP_EDEN_VERSION || "test", commit: process.env.REACT_APP_EDEN_COMMIT || "unknown",
  built_at: process.env.REACT_APP_EDEN_BUILT_AT || "unknown", mode: process.env.REACT_APP_BETA === "1" ? "beta" : "demo", hosted_ai: false };

const now = () => new Date().toISOString();
const uuid = () => (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`);
const token = () => Array.from(window.crypto?.getRandomValues ? window.crypto.getRandomValues(new Uint8Array(24)) : Array.from({ length: 24 }, () => Math.random() * 256 | 0), b => b.toString(16).padStart(2, "0")).join("");

// Projects live in IndexedDB (lib/deviceStore.js), one record each, held in memory for fast reads.
// Older versions kept everything under one localStorage key; that copy is migrated once and then left in
// place untouched as a recovery copy. If IndexedDB is unavailable the old localStorage store is used, and
// if that is blocked too the projects live in this tab only (the access-key banner already warns then).
const MIGRATED = KEY + ".migrated";
let cache = null, mode = "idb", idb = null, starting = null;

function readLocal() { try { return JSON.parse(window.localStorage.getItem(KEY) || "{}") || {}; } catch { return null; } }
function ready() {
  if (cache) return Promise.resolve();
  if (!starting) starting = (async () => {
    try {
      idb = await openDeviceStore();
      cache = await readAll(idb);
      let migratedAlready = false;
      try { migratedAlready = !!window.localStorage.getItem(MIGRATED); } catch { /* storage blocked */ }
      if (!Object.keys(cache).length && !migratedAlready) {
        const old = readLocal() || {};
        if (Object.keys(old).length) { await write(idb, { put: Object.values(old) }); cache = { ...old }; }
        try { window.localStorage.setItem(MIGRATED, now()); } catch { /* keep going */ }
      }
      mode = "idb"; askPersistence();
    } catch {
      const old = readLocal();
      cache = old || {}; mode = old ? "local" : "memory";
    }
  })();
  return starting;
}
function load() { return cache; }
/** Saves the named projects; resolves true, or "full" when the device has no room. Never reports a save that did not happen. */
async function store(db, { put = [], remove = [] } = {}) {
  if (mode === "idb") {
    try { await write(idb, { put: put.map(id => db[id]).filter(Boolean), remove }); return true; }
    catch (e) { if (isQuotaError(e)) return "full"; throw new HttpError(507, "This device could not save the project. Download a backup now."); }
  }
  if (mode === "local") {
    try { window.localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { if (isQuotaError(e)) return "full"; mode = "memory"; return true; }
  }
  return true; // tab-only: the access-key banner tells the person to download a backup
}
const pub = (doc) => { const { tokenValue, stateMeta, nameRevision, ...rest } = doc; return rest; };
const size = (state) => new Blob([JSON.stringify(state)]).size;
const VALID_KEY = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;

class HttpError extends Error { constructor(status, detail) { super(typeof detail === "string" ? detail : detail?.message || `HTTP ${status}`); this.status = status; this.detail = detail; } }

function checkSections(state) {
  const need = (c, n, w) => { if (!c) throw new HttpError(422, `Section '${n}' is not valid: ${w}.`); };
  const d = state.design;
  if (d !== undefined && d !== null) {
    need(typeof d === "object", "design", "expected an object");
    for (const [sid, sc] of Object.entries(d.scenarios || {})) for (const part of ["zones", "elements", "rows", "plants", "seedAreas"]) need(Array.isArray(sc?.[part] ?? []), "design", `scenario ${sid}: ${part} must be a list`);
  }
  for (const k of Object.keys(state)) if (!VALID_KEY.test(k)) throw new HttpError(422, `Invalid state section name: ${k}`);
}
async function insert(name, pathway, state) {
  checkSections(state); if (size(state) > MAX_BYTES) throw new HttpError(413, "This project is too large.");
  const db = load(); const t = token(); const ts = now();
  const doc = { id: uuid(), name: String(name || "Untitled Land").slice(0, 200), pathway: pathway || "guided", state, revision: 1, created_at: ts, updated_at: ts, tokenValue: t,
    stateMeta: Object.fromEntries(Object.keys(state).map(k => [k, 1])), nameRevision: 0 };
  db[doc.id] = doc;
  if (await store(db, { put: [doc.id] }) === "full") { delete db[doc.id]; throw new HttpError(413, "This browser's storage is full. Remove photos or old test projects."); }
  return { ...pub(doc), edit_token: t };
}
function authorized(id, headers) {
  const doc = load()[id];
  if (!doc) throw new HttpError(404, "Project not found");
  const t = headers?.["X-Eden-Project-Token"] || headers?.["x-eden-project-token"];
  if (!t || t !== doc.tokenValue) throw new HttpError(403, "This device does not hold the key for this project.");
  return doc;
}

async function route(method, url, body, headers) {
  await ready();
  const path = url.replace(/^https?:\/\/[^/]+/, "").replace(/^\/api/, "").split("?")[0];
  let m;
  if (method === "get" && (path === "/version")) return VERSION;
  if (method === "get" && path === "/mentor/status") return { hosted_key_present: false, hosted_enabled: false, model: null, default_mode: "local-rules" };
  if (method === "post" && path === "/projects") return await insert(body?.name, body?.pathway, body?.state || {});
  if (method === "post" && path === "/projects/lookup") {
    const db = load();
    return (body?.items || []).map(i => db[i.id]).filter((d, k) => d && d.tokenValue === body.items[k].token)
      .map(d => ({ id: d.id, name: d.name, pathway: d.pathway, updated_at: d.updated_at, revision: d.revision })).sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""));
  }
  if (method === "post" && path === "/projects/import") {
    if (body?.format !== FORMAT) throw new HttpError(422, "This file is not an Eden Designer project export.");
    if (body?.version !== 1) throw new HttpError(422, `Unsupported export version ${body?.version}.`);
    const st = body.project?.state; if (!st || typeof st !== "object") throw new HttpError(422, "The export has no project state.");
    return await insert(body.project.name || "Imported land", body.project.pathway, st);
  }
  if ((m = path.match(/^\/projects\/([^/]+)$/))) {
    const doc = authorized(m[1], headers);
    if (method === "get") return pub(doc);
    if (method === "delete") { const db = load(); const prev = db[doc.id]; delete db[doc.id]; try { await store(db, { remove: [doc.id] }); } catch (e) { db[doc.id] = prev; throw e; } return { deleted: 1 }; }
    if (method === "put") {
      if (body?.base_revision != null && body.base_revision !== doc.revision) throw new HttpError(409, { message: "This project changed elsewhere.", current_revision: doc.revision });
      const db = load(); const prev = { ...db[doc.id] }; const d = { ...prev }; d.revision += 1; d.updated_at = now();
      if (body?.name != null) d.name = body.name; if (body?.state) { checkSections(body.state); d.state = body.state; d.stateMeta = Object.fromEntries(Object.keys(body.state).map(k => [k, d.revision])); }
      db[doc.id] = d;
      let ok; try { ok = await store(db, { put: [doc.id] }); } catch (e) { db[doc.id] = prev; throw e; }
      if (ok === "full") { db[doc.id] = prev; throw new HttpError(413, "This browser's storage is full."); } return pub(d);
    }
  }
  if ((m = path.match(/^\/projects\/([^/]+)\/state$/)) && method === "patch") {
    authorized(m[1], headers);
    const db = load(); const d = db[m[1]]; const set = body?.set || {}, unset = body?.unset || [];
    checkSections(set); for (const k of unset) if (!VALID_KEY.test(k)) throw new HttpError(422, `Invalid state section name: ${k}`);
    const touched = new Set([...Object.keys(set), ...unset]);
    if (body.base_revision > d.revision) throw new HttpError(409, { message: "Unknown base revision.", current_revision: d.revision, conflicting_sections: [...touched].sort() });
    if (body.base_revision < d.revision) {
      const changed = new Set(Object.entries(d.stateMeta || {}).filter(([, v]) => v > body.base_revision).map(([k]) => k));
      if (body.name != null && d.nameRevision > body.base_revision) changed.add("__name__");
      const overlap = [...changed].filter(k => touched.has(k) || (k === "__name__" && body.name != null)).sort();
      if (overlap.length) throw new HttpError(409, { message: "Another tab or device changed the same part of this project.", current_revision: d.revision, conflicting_sections: overlap });
    }
    const state = { ...d.state, ...set }; for (const k of unset) delete state[k];
    if (size(state) > MAX_BYTES) throw new HttpError(413, "This project is too large.");
    const rev = d.revision + 1;
    const prev = { ...d, stateMeta: { ...(d.stateMeta || {}) } };
    d.state = state; d.revision = rev; d.updated_at = now(); d.stateMeta = { ...(d.stateMeta || {}) };
    for (const k of touched) d.stateMeta[k] = rev;
    if (body.name != null) { d.name = body.name; d.nameRevision = rev; }
    let ok; try { ok = await store(db, { put: [d.id] }); } catch (e) { Object.assign(d, prev); throw e; }
    if (ok === "full") { Object.assign(d, prev); throw new HttpError(413, "This browser's storage is full. Remove photos or old test projects."); }
    return pub(d);
  }
  if ((m = path.match(/^\/projects\/([^/]+)\/export$/)) && method === "get") {
    const d = authorized(m[1], headers);
    return { format: FORMAT, version: 1, exported_at: now(), note: "Portable Eden Designer project (test version). Keep it private. It contains no access token.",
      project: { id: d.id, name: d.name, pathway: d.pathway, state: d.state, revision: d.revision, created_at: d.created_at, updated_at: d.updated_at } };
  }
  if (method === "post" && path === "/mentor/chat") {
    // The Companion answers in the browser from written rules (lib/companion.js); the project never leaves the device.
    let project = {};
    try { project = authorized(body?.project_id, headers); } catch { /* answer without project facts */ }
    return companionReply({ project, message: body?.message || "", intent: body?.intent, lang: body?.lang || "en" });
  }
  if (method === "post" && (path === "/feedback" || path === "/expert-requests")) return { id: uuid(), created_at: now(), ...(body || {}) };
  if (method === "get" && path === "/feedback/summary") return { total: 0, items: [] };
  if (method === "get" && path === "/expert-requests/count") return { count: 0 };
  throw new HttpError(404, "Not available in the test version");
}

/** axios adapter: resolves like a server response, rejects with an axios-style error carrying response.status. */
export function demoAdapter(config) {
  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      let body = config.data;
      try { if (typeof body === "string") body = JSON.parse(body); } catch { /* keep raw */ }
      try {
        const data = JSON.parse(JSON.stringify(await route(String(config.method || "get").toLowerCase(), config.url || "", body, config.headers || {})));
        resolve({ data, status: 200, statusText: "OK", headers: {}, config, request: null });
      } catch (e) {
        const status = e instanceof HttpError ? e.status : 500;
        const err = new Error(e.message || "Request failed");
        err.isAxiosError = true; err.config = config;
        err.response = { status, data: { detail: e instanceof HttpError ? e.detail : String(e) }, headers: {}, config };
        reject(err);
      }
    }, 0);
  });
}
export const DEMO = process.env.REACT_APP_DEMO === "1";
