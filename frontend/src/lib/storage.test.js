import {
  api, createProject, getProject, updateProject, restoreDraft, readDraft, draftWhere, discardDraft, getToken, privateLink, isTokenPersisted,
  retryPersistToken, readRegistry, clearAllDeviceData, listProjectsWithAccess, parsePrivateLinkInput, cacheProject, readCache,
  exportProjectFile, mergeDraftIntoExport, TOKEN_HEADER, ConflictError, isVerified, forgetProject, storageProblem,
} from "./api";
import { buildExportFile, validateExport, ImportFileError, readProjectFile, MAX_IMPORT_BYTES } from "./projectFile";
import { saveFailKey } from "./saveErrors";

// ---- a size-limited fake localStorage, so "storage full" and "storage disabled" are real conditions ----
function installStorage({ limit = Infinity, disabled = false } = {}) {
  const data = new Map();
  const quota = () => Object.assign(new Error("full"), { name: "QuotaExceededError", code: 22 });
  const fake = {
    get length() { if (disabled) throw new Error("disabled"); return data.size; },
    key(i) { if (disabled) throw new Error("disabled"); return [...data.keys()][i] ?? null; },
    getItem(k) { if (disabled) throw new Error("disabled"); return data.has(k) ? data.get(k) : null; },
    setItem(k, v) {
      if (disabled) throw new Error("SecurityError");
      const used = [...data].reduce((n, [kk, vv]) => n + (kk === k ? 0 : kk.length + vv.length), 0);
      if (used + k.length + String(v).length > limit) throw quota();
      data.set(k, String(v));
    },
    removeItem(k) { if (disabled) throw new Error("disabled"); data.delete(k); },
    clear() { data.clear(); },
  };
  Object.defineProperty(window, "localStorage", { value: fake, configurable: true });
  return { fake, data, set limit(n) { limit = n; }, set disabled(v) { disabled = v; } };
}

// ---- a minimal revision-aware server behind axios ----
let server;
function respond(config, status, data) {
  if (status >= 400) { const err = new Error(`HTTP ${status}`); err.response = { status, data }; err.config = config; return Promise.reject(err); }
  return Promise.resolve({ status, data, headers: {}, config, statusText: "OK" });
}
function installServer() {
  server = { projects: {}, tokens: {}, down: false, reject: null, requests: [] };
  api.defaults.adapter = (config) => {
    const body = config.data ? JSON.parse(config.data) : undefined;
    server.requests.push({ method: config.method, url: config.url, headers: config.headers, body });
    if (server.down) return Promise.reject(Object.assign(new Error("Network Error"), { config }));
    if (server.reject) { const r = server.reject; return respond(config, r.status, r.data || {}); }
    if (config.method === "post" && config.url === "/projects") {
      const id = `p${Object.keys(server.projects).length + 1}`;
      server.projects[id] = { id, name: body.name, state: body.state || {}, revision: 1, updated_at: "2026-11-28T10:00:00Z", touched: {} };
      server.tokens[id] = `tok-${id}`;
      return respond(config, 200, { ...server.projects[id], edit_token: server.tokens[id] });
    }
    if (config.method === "post" && config.url === "/projects/lookup") {
      const found = body.items.filter(i => server.tokens[i.id] === i.token).map(i => ({ id: i.id, name: server.projects[i.id].name, updated_at: server.projects[i.id].updated_at, revision: server.projects[i.id].revision }));
      return respond(config, 200, found);
    }
    const m = config.url.match(/^\/projects\/([^/]+)(\/state|\/export)?$/);
    const p = m && server.projects[m[1]];
    const ok = p && config.headers?.[TOKEN_HEADER] === server.tokens[p.id];
    if (m && p && !ok) return respond(config, 403, { detail: "no" });
    if (config.method === "get" && p && !m[2]) return respond(config, 200, p);
    if (config.method === "get" && p && m[2] === "/export") return respond(config, 200, buildExportFile(p));
    if (config.method === "patch" && p) {
      const touched = Object.keys(body.set || {});
      if (body.base_revision < p.revision && touched.some(k => (p.touched[k] || 0) > body.base_revision)) return respond(config, 409, { detail: { conflicting_sections: touched, current_revision: p.revision } });
      p.state = { ...p.state, ...body.set }; (body.unset || []).forEach(k => delete p.state[k]);
      p.revision += 1; touched.forEach(k => { p.touched[k] = p.revision; }); p.updated_at = "2026-11-28T11:00:00Z";
      return respond(config, 200, { ...p, state: { ...p.state } });
    }
    return respond(config, 404, { detail: "not found" });
  };
}

beforeEach(() => { installStorage(); installServer(); clearAllDeviceData(); });

describe("access keys when the browser cannot store them", () => {
  test("storage full: the project is still usable in this tab, and the user can retry once space is free", async () => {
    const st = installStorage({ limit: 5 }); // too small for even the key registry
    const p = await createProject({ name: "Sample", state: { a: 1 } });
    expect(isTokenPersisted(p.id)).toBe(false);
    expect(storageProblem()).toBe("quota");
    expect(getToken(p.id)).toBe("tok-p1");
    expect(privateLink(p.id, "https://x.test")).toContain("t=tok-p1");
    await getProject(p.id);
    expect(server.requests.at(-1).headers[TOKEN_HEADER]).toBe("tok-p1");
    st.limit = Infinity;
    expect(retryPersistToken(p.id)).toBe(true);
    expect(isTokenPersisted(p.id)).toBe(true);
    expect(JSON.parse(window.localStorage.getItem("eden.projects.v1")).p1.token).toBe("tok-p1");
  });

  test("storage disabled (every access throws): create, read and save still work for this tab", async () => {
    installStorage({ disabled: true });
    const p = await createProject({ name: "Sample", state: { canvas: { v: 0 } } });
    expect(isTokenPersisted(p.id)).toBe(false);
    expect(readRegistry()[p.id].token).toBe("tok-p1");
    const saved = await updateProject(p.id, { state: { canvas: { v: 1 } } });
    expect(saved.state.canvas.v).toBe(1);
    expect(cacheProject(saved)).toBe(false); // not fatal
  });

  test("cached copies are dropped to make room for the key registry", async () => {
    const st = installStorage({ limit: 400 });
    window.localStorage.setItem("eden.project.old", "x".repeat(300));
    const p = await createProject({ name: "Sample", state: {} });
    expect(isTokenPersisted(p.id)).toBe(true);
    expect(st.data.has("eden.project.old")).toBe(false);
  });
});

describe("failed saves and drafts: the UI may only claim what is true", () => {
  test("server down + working storage: draft kept on the device", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    server.down = true;
    const err = await updateProject(p.id, { state: { canvas: { v: 2 } } }).catch(e => e);
    expect(err.draftKept).toBe(true); expect(err.draftWhere).toBe("device");
    expect(draftWhere(p.id)).toBe("device");
    expect(saveFailKey(err)).toBe("save.failed.device");
  });

  test("server down + storage full: the draft exists only in memory and the message says so", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    installStorage({ limit: 5 }); server.down = true;
    const err = await updateProject(p.id, { state: { canvas: { v: 2 } } }).catch(e => e);
    expect(err.draftKept).toBe(false); expect(err.draftWhere).toBe("memory");
    expect(draftWhere(p.id)).toBe("memory");
    expect(readDraft(p.id).set.canvas.v).toBe(2); // not lost
    expect(saveFailKey(err)).toBe("save.failed.memory");
  });

  test("cached copies are evicted so a draft can still be kept on the device", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    const st = installStorage({ limit: 500 });
    window.localStorage.setItem("eden.project.other", "y".repeat(400));
    server.down = true;
    const err = await updateProject(p.id, { state: { canvas: { v: 2 } } }).catch(e => e);
    expect(err.draftKept).toBe(true);
    expect(st.data.has("eden.project.other")).toBe(false);
  });

  test("an invalid change (422) is not written to device storage and says it was not accepted", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    server.reject = { status: 422 };
    const err = await updateProject(p.id, { state: { canvas: { v: 2 } } }).catch(e => e);
    expect(err.draftKept).toBe(false);
    expect(window.localStorage.getItem(`eden.draft.v1.${p.id}`)).toBeNull();
    expect(saveFailKey(err)).toBe("save.failed.invalid");
    expect(readDraft(p.id)).not.toBeNull(); // still downloadable from memory
  });

  test("a refused key (403) keeps the draft on the device and uses the access message", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    server.reject = { status: 403 };
    const err = await updateProject(p.id, { state: { canvas: { v: 2 } } }).catch(e => e);
    expect(err.draftKept).toBe(true);
    expect(readDraft(p.id).reason).toBe("access");
    expect(saveFailKey(err)).toBe("save.failed.access");
  });

  test("'saved' is never reported for a project loaded only from the device copy while the server is unreachable", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    cacheProject(p);
    clearAllDeviceData(); // forget in-memory bases; re-seed the key and cache as a fresh page load would
    window.localStorage.setItem("eden.projects.v1", JSON.stringify({ [p.id]: { token: "tok-p1", name: "S" } }));
    cacheProject(p);
    server.down = true;
    await expect(updateProject(p.id, { state: p.state })).rejects.toBeTruthy();
    expect(isVerified(p.id)).toBe(false);
    server.down = false;
    await expect(updateProject(p.id, { state: p.state })).resolves.toBeTruthy();
    expect(isVerified(p.id)).toBe(true);
  });

  test("reverting an edit to the saved value clears the stale draft", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    server.down = true;
    await updateProject(p.id, { state: { canvas: { v: 9 } } }).catch(() => {});
    expect(readDraft(p.id)).not.toBeNull();
    server.down = false;
    await updateProject(p.id, { state: { canvas: { v: 0 } } });
    expect(readDraft(p.id)).toBeNull();
  });
});

describe("conflicts are explicit", () => {
  async function conflicted() {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    // another tab saves the same section first
    server.projects[p.id].state.canvas = { v: "newer" }; server.projects[p.id].revision = 2; server.projects[p.id].touched.canvas = 2;
    const err = await updateProject(p.id, { state: { canvas: { v: "mine" } } }).catch(e => e);
    return { p, err };
  }
  test("a stale save is a ConflictError that keeps the user's edit as a draft and does not touch the newer version", async () => {
    const { p, err } = await conflicted();
    expect(err).toBeInstanceOf(ConflictError);
    expect(err.draftKept).toBe(true);
    expect(server.projects[p.id].state.canvas.v).toBe("newer");
    expect(readDraft(p.id).reason).toBe("conflict");
  });
  test("'Save them now' uses the draft's own revision, so it conflicts again instead of overwriting", async () => {
    const { p } = await conflicted();
    await expect(restoreDraft(p.id)).rejects.toBeInstanceOf(ConflictError);
    expect(server.projects[p.id].state.canvas.v).toBe("newer");
    expect(readDraft(p.id)).not.toBeNull();
  });
  test("only an explicit overwrite replaces the newer version, and then the draft is gone", async () => {
    const { p } = await conflicted();
    await restoreDraft(p.id, { overwrite: true });
    expect(server.projects[p.id].state.canvas.v).toBe("mine");
    expect(readDraft(p.id)).toBeNull();
  });
});

describe("a refused key is never forgotten", () => {
  test("lookup reports unconfirmed projects, which stay in the registry for a retry or a corrected link", async () => {
    const p = await createProject({ name: "S", state: {} });
    server.tokens[p.id] = "replaced-on-server";
    const r = await listProjectsWithAccess();
    expect(r.found).toEqual([]); expect(r.unconfirmed.map(x => x.id)).toEqual([p.id]);
    expect(readRegistry()[p.id].token).toBe("tok-p1"); // still remembered
    // the corrected link works
    const link = parsePrivateLinkInput(`https://eden.test/open#p=${p.id}&t=replaced-on-server`);
    expect(link).toEqual({ id: p.id, token: "replaced-on-server" });
  });
  test("private links are parsed from a full URL, a fragment or bare parameters, and rejected otherwise", () => {
    expect(parsePrivateLinkInput("https://x/open#p=a&t=b")).toEqual({ id: "a", token: "b" });
    expect(parsePrivateLinkInput("#p=a&t=b")).toEqual({ id: "a", token: "b" });
    expect(parsePrivateLinkInput("p=a&t=b")).toEqual({ id: "a", token: "b" });
    expect(parsePrivateLinkInput("hello")).toBeNull();
    expect(parsePrivateLinkInput("https://x/open#p=a")).toBeNull();
  });
});

describe("export is an explicit choice", () => {
  const file = buildExportFile({ id: "p1", name: "S", pathway: "guided", state: { canvas: { v: 0 }, intake: { a: 1 } }, revision: 3, created_at: "x", updated_at: "y" });
  test("merging unsaved sections is pure, validated and labelled", () => {
    const merged = mergeDraftIntoExport(file, { set: { canvas: { v: 9 } }, unset: ["intake"], savedAt: "2026-11-28T12:00:00Z", name: "Renamed" });
    expect(merged.project.state).toEqual({ canvas: { v: 9 } });
    expect(merged.project.name).toBe("Renamed");
    expect(merged.unsaved_draft).toEqual({ included: true, savedAt: "2026-11-28T12:00:00Z", sections: ["canvas", "intake"] });
    expect(file.project.state.canvas.v).toBe(0); // input untouched
    expect(() => mergeDraftIntoExport({ ...file, format: "other" }, { set: {} })).toThrow(ImportFileError);
  });
  test("saved-only export omits the draft; the include choice adds it", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    server.down = true; await updateProject(p.id, { state: { canvas: { v: 5 } } }).catch(() => {}); server.down = false;
    const saved = await exportProjectFile(p.id);
    expect(saved.includedDraft).toBe(false); expect(saved.file.project.state.canvas.v).toBe(0);
    const withDraft = await exportProjectFile(p.id, { includeDraft: true });
    expect(withDraft.includedDraft).toBe(true); expect(withDraft.file.project.state.canvas.v).toBe(5);
  });
  test("with the server unreachable, the file is built from the device copy plus the draft and says so", async () => {
    const p = await createProject({ name: "S", state: { canvas: { v: 0 } } });
    cacheProject(p);
    server.down = true; await updateProject(p.id, { state: { canvas: { v: 7 } } }).catch(() => {});
    const r = await exportProjectFile(p.id, { includeDraft: true });
    expect(r.fromDevice).toBe(true); expect(r.file.project.state.canvas.v).toBe(7);
    await expect(exportProjectFile(p.id)).rejects.toBeTruthy(); // no silent substitute for the saved version
  });
  test("the exported file contains no access key", async () => {
    const p = await createProject({ name: "S", state: { a: 1 } });
    expect(JSON.stringify((await exportProjectFile(p.id)).file)).not.toContain("tok-p1");
  });
});

describe("import validation", () => {
  const fileOf = (obj) => ({ size: JSON.stringify(obj).length, text: async () => JSON.stringify(obj) });
  test("measures the compact size, not the pretty-printed file", async () => {
    const ok = { format: "eden-designer-project", version: 1, project: { state: { a: "x".repeat(1000) } } };
    await expect(readProjectFile({ size: 5 * MAX_IMPORT_BYTES / 2, text: async () => JSON.stringify(ok) })).rejects.toMatchObject({ code: "tooLarge" });
    await expect(readProjectFile(fileOf(ok))).resolves.toBeTruthy();
    expect(() => validateExport({ ...ok, project: { state: null } })).toThrow(/no project data/);
  });
  test("invalid JSON is reported with a stable code", async () => {
    await expect(readProjectFile({ size: 3, text: async () => "{no" })).rejects.toMatchObject({ code: "notJson" });
  });
});

test("forgetProject is only for the user's explicit removal and clears every copy", async () => {
  const p = await createProject({ name: "S", state: {} });
  server.down = true; await updateProject(p.id, { state: { z: 1 } }).catch(() => {});
  forgetProject(p.id);
  expect(readRegistry()[p.id]).toBeUndefined(); expect(readDraft(p.id)).toBeNull(); expect(readCache(p.id)).toBeNull(); expect(getToken(p.id)).toBeNull();
  discardDraft(p.id);
});
