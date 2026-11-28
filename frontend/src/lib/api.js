import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;
export const TOKEN_HEADER = "X-Eden-Project-Token";

export const api = axios.create({ baseURL: API, timeout: 45000 });

// ---------------------------------------------------------------------------
// Device registry: which projects this browser can open, and their edit tokens.
// A token is a per-project secret (like a private link), not a user account:
// anyone who holds it can open and edit the project; losing it means losing access
// unless the project was exported or the owner re-issues a token on the server.
// ---------------------------------------------------------------------------
const REGISTRY_KEY = "eden.projects.v1";
const LS_KEY = (id) => `eden.project.${id}`;
const DRAFT_KEY = (id) => `eden.draft.v1.${id}`;

function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
function safeSet(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }
function safeRemove(key) { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } }

export function readRegistry() {
  try { const parsed = JSON.parse(safeGet(REGISTRY_KEY) || "{}"); return parsed && typeof parsed === "object" ? parsed : {}; } catch { return {}; }
}
function writeRegistry(reg) { safeSet(REGISTRY_KEY, JSON.stringify(reg)); }
export function rememberProject(id, token, name) {
  if (!id || !token) return;
  const reg = readRegistry();
  reg[id] = { ...(reg[id] || {}), token, name: name || reg[id]?.name || "Untitled Land", rememberedAt: new Date().toISOString() };
  writeRegistry(reg);
}
export function getToken(id) { return readRegistry()[id]?.token || null; }
export function forgetProject(id) {
  const reg = readRegistry(); delete reg[id]; writeRegistry(reg);
  safeRemove(LS_KEY(id)); safeRemove(DRAFT_KEY(id)); delete bases[id];
  notifyDraft(id);
}
export function clearAllDeviceData() {
  const keys = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("eden.")) keys.push(k); } } catch { /* storage unavailable */ }
  keys.forEach(safeRemove);
  Object.keys(bases).forEach(k => delete bases[k]);
  return keys.length;
}
export function privateLink(id, origin = window.location.origin) {
  const token = getToken(id);
  return token ? `${origin}/open#p=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}` : null;
}
export function parsePrivateLinkHash(hash) {
  const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  const id = params.get("p"), token = params.get("t");
  return id && token ? { id, token } : null;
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
// Scoped saving. Each save sends only the top-level state sections that changed
// against the last copy loaded from the server, plus that copy's revision. The
// server keeps other sections saved elsewhere and returns 409 only when another
// tab or device changed one of the same sections.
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
  constructor(sections, currentRevision) {
    super("This part of the project changed in another tab or device.");
    this.name = "ConflictError"; this.sections = sections || []; this.currentRevision = currentRevision;
  }
}

function rememberBase(p) { if (p?.id) bases[p.id] = { revision: p.revision ?? 1, state: p.state || {}, name: p.name, project: p }; return p; }

export const createProject = (payload) => api.post("/projects", payload).then(r => {
  const { edit_token, ...project } = r.data;
  rememberProject(project.id, edit_token, project.name);
  return rememberBase(project);
});
export const getProject = (id) => api.get(`/projects/${id}`).then(r => rememberBase(r.data));

export async function updateProject(id, payload) {
  let base = bases[id];
  if (!base) { const cached = readCache(id); base = cached ? { revision: cached.revision ?? 1, state: cached.state || {}, name: cached.name } : null; }
  if (!base) { await getProject(id); base = bases[id]; }
  const { set, unset } = payload.state ? diffState(base.state, payload.state) : { set: {}, unset: [] };
  const name = payload.name !== undefined && payload.name !== base.name ? payload.name : undefined;
  if (!Object.keys(set).length && !unset.length && name === undefined) {
    return base.project || { ...(readCache(id) || {}), id, revision: base.revision, name: base.name, state: base.state };
  }
  const body = { base_revision: base.revision, set, unset, ...(name !== undefined ? { name } : {}) };
  try {
    const r = await api.patch(`/projects/${id}/state`, body);
    clearDraftSections(id, [...Object.keys(set), ...unset]);
    return rememberBase(r.data);
  } catch (err) {
    const status = err?.response?.status;
    if (status === 409) {
      const d = err.response.data?.detail || {};
      saveDraft(id, { set, unset, name, baseRevision: base.revision, reason: "conflict", sections: d.conflicting_sections });
      throw new ConflictError(d.conflicting_sections, d.current_revision);
    }
    if (!status || status >= 500 || status === 429) saveDraft(id, { set, unset, name, baseRevision: base.revision, reason: "offline" });
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Recoverable drafts: unsaved sections kept on this device until saved or discarded.
// ---------------------------------------------------------------------------
function notifyDraft(id) { try { window.dispatchEvent(new CustomEvent("eden-draft-change", { detail: { id } })); } catch { /* non-browser */ } }
export function readDraft(id) { try { return JSON.parse(safeGet(DRAFT_KEY(id)) || "null"); } catch { return null; } }
export function saveDraft(id, { set = {}, unset = [], name, baseRevision, reason, sections }) {
  const prev = readDraft(id) || { set: {}, unset: [] };
  const merged = {
    set: { ...prev.set, ...set },
    unset: [...new Set([...(prev.unset || []).filter(k => !(k in set)), ...unset])],
    ...(name !== undefined ? { name } : prev.name !== undefined ? { name: prev.name } : {}),
    baseRevision, reason, sections: sections || Object.keys({ ...prev.set, ...set }),
    savedAt: new Date().toISOString(),
  };
  const ok = safeSet(DRAFT_KEY(id), JSON.stringify(merged));
  notifyDraft(id);
  return ok;
}
function clearDraftSections(id, keys) {
  const d = readDraft(id); if (!d) return;
  keys.forEach(k => { delete d.set[k]; d.unset = (d.unset || []).filter(x => x !== k); });
  if (!Object.keys(d.set).length && !(d.unset || []).length && d.name === undefined) safeRemove(DRAFT_KEY(id));
  else safeSet(DRAFT_KEY(id), JSON.stringify(d));
  notifyDraft(id);
}
export function discardDraft(id) { safeRemove(DRAFT_KEY(id)); notifyDraft(id); }
/** Apply this device's unsaved sections over the latest saved project ("keep mine"). */
export async function restoreDraft(id) {
  const d = readDraft(id); if (!d) return null;
  const latest = await getProject(id);
  const r = await api.patch(`/projects/${id}/state`, { base_revision: latest.revision, set: d.set || {}, unset: d.unset || [], ...(d.name !== undefined ? { name: d.name } : {}) });
  discardDraft(id);
  cacheProject(r.data);
  return rememberBase(r.data);
}

// ---------------------------------------------------------------------------
// Lists, export/import, Mentor
// ---------------------------------------------------------------------------
export async function listProjects() {
  const items = Object.entries(readRegistry()).map(([id, v]) => ({ id, token: v.token })).filter(x => x.token);
  if (!items.length) return [];
  return api.post("/projects/lookup", { items }).then(r => r.data);
}
export const exportProject = (id) => api.get(`/projects/${id}/export`).then(r => r.data);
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

// Device copy of the last loaded project, used only when the server is unreachable.
export const cacheProject = (p) => { if (p?.id) safeSet(LS_KEY(p.id), JSON.stringify(p)); };
export const readCache = (id) => { try { const r = safeGet(LS_KEY(id)); return r ? JSON.parse(r) : null; } catch { return null; } };
