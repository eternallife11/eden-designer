import {
  api, diffState, createProject, getProject, updateProject, ConflictError, readDraft, discardDraft, restoreDraft,
  getToken, privateLink, parsePrivateLinkHash, forgetProject, clearAllDeviceData, readRegistry, TOKEN_HEADER,
} from "./api";

// A tiny in-memory server behind axios, so tests exercise the real request code.
let server, requests;
function respond(config, status, data) {
  if (status >= 400) { const err = new Error(`HTTP ${status}`); err.response = { status, data }; err.config = config; return Promise.reject(err); }
  return Promise.resolve({ status, data, headers: {}, config, statusText: "OK" });
}
beforeEach(() => {
  localStorage.clear();
  requests = [];
  server = { projects: {}, failNext: null };
  api.defaults.adapter = (config) => {
    const body = config.data ? JSON.parse(config.data) : undefined;
    requests.push({ method: config.method, url: config.url, headers: config.headers, body });
    if (server.failNext) { const f = server.failNext; server.failNext = null; return respond(config, f.status, f.data); }
    if (config.method === "post" && config.url === "/projects") {
      const p = { id: `p${Object.keys(server.projects).length + 1}`, name: body.name, state: body.state || {}, revision: 1 };
      server.projects[p.id] = p; return respond(config, 200, { ...p, edit_token: `tok-${p.id}` });
    }
    const m = config.url.match(/^\/projects\/([^/]+)(\/state)?$/);
    const p = m && server.projects[m[1]];
    if (config.method === "get" && p) return respond(config, 200, p);
    if (config.method === "patch" && p) {
      p.state = { ...p.state, ...body.set }; (body.unset || []).forEach(k => delete p.state[k]);
      if (body.name) p.name = body.name; p.revision += 1; return respond(config, 200, { ...p, state: { ...p.state } });
    }
    return respond(config, 404, { detail: "not found" });
  };
});

test("diffState sends only changed and removed top-level sections", () => {
  const base = { canvas: { a: 1 }, mapPlan: { b: 1 }, intake: { c: 1 } };
  const next = { canvas: { a: 2 }, mapPlan: { b: 1 } };
  expect(diffState(base, next)).toEqual({ set: { canvas: { a: 2 } }, unset: ["intake"] });
  expect(diffState(base, base)).toEqual({ set: {}, unset: [] });
});

test("creating a project remembers its token on this device and sends it on later requests", async () => {
  const p = await createProject({ name: "Sample", state: {} });
  expect(p.edit_token).toBeUndefined();
  expect(getToken(p.id)).toBe(`tok-${p.id}`);
  await getProject(p.id);
  expect(requests.at(-1).headers[TOKEN_HEADER]).toBe(`tok-${p.id}`);
});

test("a page save patches only its own section with the loaded revision", async () => {
  const p = await createProject({ name: "Sample", state: { canvas: { v: 0 }, mapPlan: { v: 0 } } });
  await updateProject(p.id, { state: { canvas: { v: 1 }, mapPlan: { v: 0 } } });
  const patch = requests.at(-1);
  expect(patch.method).toBe("patch");
  expect(patch.body).toEqual({ base_revision: 1, set: { canvas: { v: 1 } }, unset: [] });
});

test("a queued editor can pin its loaded revision after a draft review reads the server", async () => {
  const p = await createProject({ name: "Sample", state: { canvas: { v: 0 } } });
  const loadedProject = { ...p, state: { ...p.state } };
  server.projects[p.id] = { ...p, revision: 2, state: { canvas: { v: "other" }, shortlist: ["p01"] } };
  await getProject(p.id);
  server.failNext = { status: 409, data: { detail: { conflicting_sections: ["canvas"], current_revision: 2 } } };
  await expect(updateProject(p.id, { state: { canvas: { v: "mine" } } }, { loadedProject })).rejects.toBeInstanceOf(ConflictError);
  expect(requests.at(-1).body).toEqual({ base_revision: 1, set: { canvas: { v: "mine" } }, unset: [] });
  expect(readDraft(p.id).set).toEqual({ canvas: { v: "mine" } });
});

test("a conflicting save keeps the user's edits as a draft and raises ConflictError", async () => {
  const p = await createProject({ name: "Sample", state: { canvas: { v: 0 } } });
  server.failNext = { status: 409, data: { detail: { conflicting_sections: ["canvas"], current_revision: 3 } } };
  await expect(updateProject(p.id, { state: { canvas: { v: "mine" } } })).rejects.toBeInstanceOf(ConflictError);
  const d = readDraft(p.id);
  expect(d.reason).toBe("conflict");
  expect(d.set).toEqual({ canvas: { v: "mine" } });
});

test("an offline failure keeps a recoverable draft that survives a reload and can be restored", async () => {
  const p = await createProject({ name: "Sample", state: { canvas: { v: 0 } } });
  server.failNext = { status: 503, data: {} };
  await expect(updateProject(p.id, { state: { canvas: { v: "unsaved" } } })).rejects.toBeTruthy();
  expect(JSON.parse(localStorage.getItem(`eden.draft.v1.${p.id}`)).set.canvas.v).toBe("unsaved");
  await restoreDraft(p.id);
  expect(server.projects[p.id].state.canvas.v).toBe("unsaved");
  expect(readDraft(p.id)).toBeNull();
});

test("a later successful save of the same section clears that part of the draft", async () => {
  const p = await createProject({ name: "Sample", state: { canvas: { v: 0 } } });
  server.failNext = { status: 500, data: {} };
  await expect(updateProject(p.id, { state: { canvas: { v: 1 } } })).rejects.toBeTruthy();
  await updateProject(p.id, { state: { canvas: { v: 2 } } });
  expect(readDraft(p.id)).toBeNull();
  discardDraft(p.id);
});

test("private links round-trip and device data can be removed", async () => {
  const p = await createProject({ name: "Sample", state: {} });
  const link = privateLink(p.id, "https://eden.example");
  expect(link).toBe(`https://eden.example/open#p=${p.id}&t=tok-${p.id}`);
  expect(parsePrivateLinkHash(new URL(link).hash)).toEqual({ id: p.id, token: `tok-${p.id}` });
  expect(parsePrivateLinkHash("#p=only")).toBeNull();
  forgetProject(p.id);
  expect(getToken(p.id)).toBeNull();
  await createProject({ name: "Another", state: {} });
  expect(clearAllDeviceData()).toBeGreaterThan(0);
  expect(readRegistry()).toEqual({});
});
