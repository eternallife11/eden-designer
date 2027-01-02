import axios from "axios";
import { buildExportFile, validateExport } from "@/lib/projectFile";

import { demoAdapter, DEMO } from "./demoBackend";
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";
export const API = `${BACKEND_URL}/api`;
export const TOKEN_HEADER = "X-Eden-Project-Token";

export const api = axios.create({ baseURL: API, timeout: 45000 });
if (DEMO) api.defaults.adapter = demoAdapter;

// ---------------------------------------------------------------------------
// Device storage. Every write reports whether it worked: the browser may be out of space or have
// storage disabled (private mode, policy). When a write fails the app keeps a copy in memory for
// this tab, tells the user plainly, and never claims something is "kept on this device" unless it is.
// ---------------------------------------------------------------------------
const REGISTRY_KEY = "eden.projects.v1";
const LS_KEY = (id) => `eden.project.${id}`;
const DRAFT_KEY = (id) => `eden.draft.v1.${id}`;

let lastStorageError = null; // "quota" | "unavailable" | null
const classify = (err) => (err && (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED" || err.code === 22 || err.code === 1014) ? "quota" : "unavailable");

function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
function safeSet(key, value) {
  try { localStorage.setItem(key, value); lastStorageError = null; return true; }
  catch (err) { lastStorageError = classify(err); return false; }
}
function safeRemove(key) { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } }
export const storageProblem = () => lastStorageError;

function emit(name, detail) { try { window.dispatchEvent(new CustomEvent(name, { detail })); } catch { /* non-browser */ } }
const notifyDraft = (id) => emit("eden-draft-change", { id });
const notifyStorage = (id) => emit("eden-storage-change", { id });

function parseJson(text) { try { return text ? JSON.parse(text) : null; } catch { return null; } }
function eachEdenKey(prefix) {
  const keys = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(prefix)) keys.push(k); } } catch { /* storage unavailable */ }
  return keys;
}
/** Free space by dropping cached project copies (a fallback for viewing only). Drafts and keys are never dropped. */
export function evictCaches(exceptId) {
  const keep = exceptId ? LS_KEY(exceptId) : null;
  const keys = eachEdenKey("eden.project.").filter(k => k !== keep);
  keys.forEach(safeRemove);
  return keys.length;
}

// ---------------------------------------------------------------------------
// Access keys. A key is a per-project secret (like a private link), not a user account: anyone who
// holds it can open and edit the project. It lives in localStorage and, for this tab, in memory, so a
// full or disabled browser store does not strand a project that was just created.
// ---------------------------------------------------------------------------
const memoryTokens = {};  // id -> { token, name }
const tokenPersisted = {}; // id -> boolean (only set when we tried to store it)

function readRegistryStored() { const parsed = parseJson(safeGet(REGISTRY_KEY)); return parsed && typeof parsed === "object" ? parsed : {}; }
export function readRegistry() {
  const stored = readRegistryStored();
  const merged = { ...stored };
  for (const [id, v] of Object.entries(memoryTokens)) merged[id] = { ...(stored[id] || {}), ...v };
  return merged;
}
/** Returns true only if the key was stored on this device. It is always kept in memory for this tab. */
export function rememberProject(id, token, name) {
  if (!id || !token) return false;
  const stored = readRegistryStored();
  memoryTokens[id] = { token, name: name || memoryTokens[id]?.name || stored[id]?.name || "Untitled Land" };
  const reg = { ...stored, [id]: { ...(stored[id] || {}), token, name: memoryTokens[id].name, rememberedAt: new Date().toISOString() } };
  let ok = safeSet(REGISTRY_KEY, JSON.stringify(reg));
  if (!ok) { evictCaches(); ok = safeSet(REGISTRY_KEY, JSON.stringify(reg)); }
  tokenPersisted[id] = ok;
  notifyStorage(id);
  return ok;
}
export const getToken = (id) => memoryTokens[id]?.token || readRegistryStored()[id]?.token || null;
/** False only when we know the key could not be stored on this device. */
export const isTokenPersisted = (id) => tokenPersisted[id] !== false;
export const retryPersistToken = (id) => { const m = memoryTokens[id]; return m ? rememberProject(id, m.token, m.name) : false; };

export function forgetProject(id) {
  const reg = readRegistryStored(); delete reg[id]; safeSet(REGISTRY_KEY, JSON.stringify(reg));
  delete memoryTokens[id]; delete tokenPersisted[id]; delete memoryDrafts[id]; delete bases[id];
  safeRemove(LS_KEY(id)); safeRemove(DRAFT_KEY(id));
  notifyDraft(id); notifyStorage(id);
}
export function clearAllDeviceData() {
  const keys = eachEdenKey("eden.");
  keys.forEach(safeRemove);
  const ids = new Set([...Object.keys(memoryTokens), ...Object.keys(memoryDrafts), ...Object.keys(bases)]);
  [memoryTokens, tokenPersisted, memoryDrafts, bases].forEach(o => Object.keys(o).forEach(k => delete o[k]));
  ids.forEach(id => { notifyDraft(id); notifyStorage(id); });
  notifyDraft(); notifyStorage();
  return keys.length;
}
export function privateLink(id, origin = window.location.origin) {
  if (DEMO) return null; // the test version keeps projects on this device only; a link would open nothing elsewhere
  const token = getToken(id);
  return token ? `${origin}/open#p=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}` : null;
}
export function parsePrivateLinkHash(hash) {
  const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  const id = params.get("p"), token = params.get("t");
  return id && token ? { id, token } : null;
}
/** Accepts a full private link, just its #fragment, or "p=...&t=..." pasted by the user. */
export function parsePrivateLinkInput(text) {
  const s = String(text || "").trim();
  const frag = s.includes("#") ? s.slice(s.indexOf("#")) : s;
  return parsePrivateLinkHash(frag);
}

function projectIdFromUrl(url = "") {
  const m = String(url).match(/\/projects\/([^/?#]+)/);
  return m && !["lookup", "import"].includes(m[1]) ? decodeURIComponent(m[1]) : null;
}

api.interceptors.request.use((config) => {
  let id = projectIdFromUrl(config.url);
  if (!id && config.url && config.url.startsWith("/mentor/chat")) id = config.data?.project_id;
  const token = id ? getToken(id) : null;
  if (token) config.headers = { ...(config.headers || {}), [TOKEN_HEADER]: token };
  return config;
});

// ---------------------------------------------------------------------------
// Scoped saving. Each save sends only the top-level state sections that changed against the last
// copy loaded from the server, plus that copy's revision. The server keeps other sections saved
// elsewhere and returns 409 only when another tab or device changed one of the same sections.
// ---------------------------------------------------------------------------
const bases = {};

function stableJson(v) { return JSON.stringify(v === undefined ? null : v); }
export function diffState(baseState = {}, nextState = {}) {
  const set = {}, unset = [];
  for (const [k, v] of Object.entries(nextState || {})) if (stableJson(v) !== stableJson((baseState || {})[k])) set[k] = v;
  for (const k of Object.keys(baseState || {})) if (!(k in (nextState || {}))) unset.push(k);
  return { set, unset };
}

export class ConflictError extends Error {
  constructor(sections, currentRevision, draftWhere) {
    super("This part of the project changed in another tab or device.");
    this.name = "ConflictError"; this.sections = sections || []; this.currentRevision = currentRevision;
    this.draftWhere = draftWhere || null; this.draftKept = draftWhere === "device";
  }
}

function projectBase(p, verified) {
  return { revision: p.revision ?? 1, state: p.state || {}, name: p.name, project: p, verified };
}

function rememberBase(p, verified = true) {
  if (p?.id) bases[p.id] = projectBase(p, verified);
  return p;
}
/** True when the page shows a project that was loaded from the server (not only from this device's copy). */
export const isVerified = (id) => !!bases[id]?.verified;

export const createProject = (payload) => api.post("/projects", payload).then(r => {
  const { edit_token, ...project } = r.data;
  rememberProject(project.id, edit_token, project.name);
  return rememberBase(project);
});
export const getProject = (id) => api.get(`/projects/${id}`).then(r => rememberBase(r.data));

/**
 * Save changed sections. On failure the edits become a draft: on this device if the browser allows it,
 * otherwise only in memory. The thrown error carries `draftWhere` ("device" | "memory") and `draftKept`
 * (true only when the draft really is on this device), so the UI never claims more than is true.
 */
export async function updateProject(id, payload, { loadedProject, verified = true } = {}) {
  // An editor with queued changes can pin the revision it actually displayed.
  // A separate read (such as the draft review dialog) must not rebase those edits.
  let base = loadedProject?.id === id ? projectBase(loadedProject, verified) : bases[id];
  if (!base) {
    const cached = readCache(id);
    if (cached) { rememberBase(cached, false); base = bases[id]; }
  }
  if (!base) { await getProject(id); base = bases[id]; }
  const { set, unset } = payload.state ? diffState(base.state, payload.state) : { set: {}, unset: [] };
  const name = payload.name !== undefined && payload.name !== base.name ? payload.name : undefined;
  if (!Object.keys(set).length && !unset.length && name === undefined) {
    // Nothing differs from what we loaded. If that copy only came from this device, check the server is reachable
    // before reporting "saved", and drop draft sections the user has since reverted to the saved value.
    if (!base.verified) { await api.get(`/projects/${id}`); base.verified = true; }
    const draft = readDraft(id);
    if (draft && payload.state) clearDraftSections(id, Object.keys(draft.set || {}).filter(k => stableJson(payload.state[k]) === stableJson(base.state[k])));
    return base.project || { ...(readCache(id) || {}), id, revision: base.revision, name: base.name, state: base.state };
  }
  const body = { base_revision: base.revision, set, unset, ...(name !== undefined ? { name } : {}) };
  try {
    const r = await api.patch(`/projects/${id}/state`, body);
    clearDraftSections(id, [...Object.keys(set), ...unset]);
    return rememberBase(r.data);
  } catch (err) {
    const status = err?.response?.status;
    const draftBits = { set, unset, name, baseRevision: base.revision };
    if (status === 409) {
      const d = err.response.data?.detail || {};
      const where = saveDraft(id, { ...draftBits, reason: "conflict", sections: d.conflicting_sections });
      throw new ConflictError(d.conflicting_sections, d.current_revision, where);
    }
    const retryable = !status || status >= 500 || status === 429;
    const access = status === 401 || status === 403;
    const where = saveDraft(id, { ...draftBits, reason: access ? "access" : retryable ? "offline" : status === 413 ? "too_large" : "invalid" }, { persist: retryable || access });
    err.draftWhere = where; err.draftKept = where === "device";
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Recoverable drafts: unsaved sections kept on this device until saved or discarded.
// ---------------------------------------------------------------------------
const memoryDrafts = {};
export function readDraft(id) { return parseJson(safeGet(DRAFT_KEY(id))) || memoryDrafts[id] || null; }
/** "device" when the draft is stored in this browser, "memory" when it exists only in this tab, null when none. */
export function draftWhere(id) { return parseJson(safeGet(DRAFT_KEY(id))) ? "device" : memoryDrafts[id] ? "memory" : null; }

function writeDraft(id, draft, persist = true) {
  memoryDrafts[id] = draft;
  if (persist) {
    let ok = safeSet(DRAFT_KEY(id), JSON.stringify(draft));
    if (!ok) { evictCaches(id); ok = safeSet(DRAFT_KEY(id), JSON.stringify(draft)); }
    if (ok) delete memoryDrafts[id];
    notifyDraft(id);
    return ok ? "device" : "memory";
  }
  safeRemove(DRAFT_KEY(id));
  notifyDraft(id);
  return "memory";
}
/** Returns "device" or "memory" so callers know where the draft really is. */
export function saveDraft(id, { set = {}, unset = [], name, baseRevision, reason, sections }, { persist = true } = {}) {
  const prev = readDraft(id) || { set: {}, unset: [] };
  const merged = {
    set: { ...prev.set, ...set },
    unset: [...new Set([...(prev.unset || []).filter(k => !(k in set)), ...unset])],
    ...(name !== undefined ? { name } : prev.name !== undefined ? { name: prev.name } : {}),
    baseRevision: prev.baseRevision ?? baseRevision, reason, sections: sections || Object.keys({ ...prev.set, ...set }),
    savedAt: new Date().toISOString(),
  };
  return writeDraft(id, merged, persist);
}
function clearDraftSections(id, keys) {
  const d = readDraft(id); if (!d || !keys.length) return;
  const where = draftWhere(id);
  keys.forEach(k => { delete d.set[k]; d.unset = (d.unset || []).filter(x => x !== k); });
  if (!Object.keys(d.set).length && !(d.unset || []).length && d.name === undefined) discardDraft(id);
  else writeDraft(id, d, where === "device");
}
export function discardDraft(id) { delete memoryDrafts[id]; safeRemove(DRAFT_KEY(id)); notifyDraft(id); }

/**
 * Save this device's unsaved sections. By default they are saved against the revision they were made on, so a
 * newer change to the same sections comes back as a conflict. `overwrite: true` (explicit, after a confirmation)
 * saves them over the newest saved version.
 */
export async function restoreDraft(id, { overwrite = false } = {}) {
  const d = readDraft(id); if (!d) return null;
  let baseRevision = d.baseRevision;
  if (overwrite || baseRevision === undefined || baseRevision === null) baseRevision = (await getProject(id)).revision;
  try {
    const r = await api.patch(`/projects/${id}/state`, { base_revision: baseRevision, set: d.set || {}, unset: d.unset || [], ...(d.name !== undefined ? { name: d.name } : {}) });
    discardDraft(id);
    cacheProject(r.data);
    return rememberBase(r.data);
  } catch (err) {
    if (err?.response?.status === 409) {
      const det = err.response.data?.detail || {};
      const where = saveDraft(id, { set: d.set, unset: d.unset, name: d.name, baseRevision: d.baseRevision, reason: "conflict", sections: det.conflicting_sections });
      throw new ConflictError(det.conflicting_sections, det.current_revision, where);
    }
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Lists, export/import, Mentor
// ---------------------------------------------------------------------------
/** Projects this device holds a key for, split into those the server confirms and those it does not. */
export async function listProjectsWithAccess() {
  const held = Object.entries(readRegistry()).filter(([, v]) => v?.token).map(([id, v]) => ({ id, token: v.token, name: v.name }));
  if (!held.length) return { found: [], unconfirmed: [] };
  const found = await api.post("/projects/lookup", { items: held.map(({ id, token }) => ({ id, token })) }).then(r => r.data);
  const ok = new Set(found.map(p => p.id));
  return { found, unconfirmed: held.filter(h => !ok.has(h.id)).map(({ id, name }) => ({ id, name })) };
}
export const listProjects = () => listProjectsWithAccess().then(r => r.found);

/** Merge unsaved sections into an export file. Pure and validated; the result says it includes a draft. */
export function mergeDraftIntoExport(file, draft) {
  const state = { ...(file.project?.state || {}), ...(draft.set || {}) };
  (draft.unset || []).forEach(k => { delete state[k]; });
  const merged = {
    ...file,
    project: { ...file.project, state, ...(draft.name !== undefined ? { name: draft.name } : {}) },
    unsaved_draft: { included: true, savedAt: draft.savedAt || null, sections: [...new Set([...Object.keys(draft.set || {}), ...(draft.unset || [])])] },
  };
  return validateExport(merged);
}
/**
 * Build the export file. With includeDraft the user's unsaved sections are merged in (never silently: callers
 * ask first). If the server cannot be reached, the file is built from this device's copy and says so.
 * Returns { file, includedDraft, fromDevice }.
 */
export async function exportProjectFile(id, { includeDraft = false } = {}) {
  const draft = includeDraft ? readDraft(id) : null;
  let file, fromDevice = false;
  try { file = (await api.get(`/projects/${id}/export`)).data; }
  catch (err) {
    const local = bases[id]?.project || readCache(id);
    if (!draft || !local) throw err;
    file = buildExportFile(local); fromDevice = true;
  }
  if (!draft) return { file, includedDraft: false, fromDevice };
  return { file: mergeDraftIntoExport(file, draft), includedDraft: true, fromDevice };
}
export const exportProject = (id) => exportProjectFile(id).then(r => r.file);
export const importProject = (data) => api.post("/projects/import", data).then(r => {
  const { edit_token, ...project } = r.data;
  rememberProject(project.id, edit_token, project.name);
  return rememberBase(project);
});
export const submitFeedback = (payload) => api.post("/feedback", payload).then(r => r.data);
export const feedbackSummary = () => api.get("/feedback/summary").then(r => r.data);
export const requestExpert = (payload) => api.post("/expert-requests", payload).then(r => r.data);
export const askMentor = (payload) => api.post("/mentor/chat", payload).then(r => r.data);
export const mentorStatus = () => api.get("/mentor/status").then(r => r.data);
export const appVersion = () => api.get("/version").then(r => r.data);

// Device copy of the last loaded project: a fallback for viewing when the server is unreachable. It is not offline use.
// Returns false when the browser could not store it (that is not fatal).
export const cacheProject = (p) => (p?.id ? safeSet(LS_KEY(p.id), JSON.stringify(p)) : false);
export const readCache = (id) => parseJson(safeGet(LS_KEY(id)));
