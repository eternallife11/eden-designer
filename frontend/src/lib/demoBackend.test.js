// The browser-only beta backend keeps projects in IndexedDB, migrates the old localStorage copy once,
// and never reports a save that did not happen. A tiny in-memory IndexedDB stands in for the browser's.

const clone = v => JSON.parse(JSON.stringify(v));
function fakeIndexedDB({ failWrites = null } = {}) {
  const data = new Map();
  const later = fn => setTimeout(fn, 0);
  const objectStore = (tx) => ({
    getAll() { const req = {}; later(() => { req.result = [...data.values()].map(v => clone(v)); req.onsuccess?.(); }); return req; },
    put(doc) { tx.ops.push(() => data.set(doc.id, clone(doc))); },
    delete(id) { tx.ops.push(() => data.delete(id)); },
  });
  const db = {
    objectStoreNames: { contains: () => true },
    transaction() {
      const tx = { ops: [] };
      tx.objectStore = () => objectStore(tx);
      later(() => {
        const err = failWrites && tx.ops.length ? failWrites() : null;
        if (err) { tx.error = err; tx.onabort?.(); return; }
        tx.ops.forEach(op => op()); tx.oncomplete?.();
      });
      return tx;
    },
  };
  return { data, open() { const req = {}; later(() => { req.result = db; req.onsuccess?.(); }); return req; } };
}

const KEY = "eden.demo.db.v1";
async function boot(idb) {
  let mod;
  jest.isolateModules(() => {
    if (idb) globalThis.indexedDB = idb; else delete globalThis.indexedDB;
    mod = require("./demoBackend");
  });
  const call = (method, url, data, headers = {}) => mod.demoAdapter({ method, url, data: data && JSON.stringify(data), headers }).then(r => r.data);
  return call;
}
const auth = p => ({ "X-Eden-Project-Token": p.edit_token });

beforeEach(() => { localStorage.clear(); delete globalThis.indexedDB; });

test("a project saved on the device is there again after a reload", async () => {
  const idb = fakeIndexedDB();
  let call = await boot(idb);
  const p = await call("post", "/api/projects", { name: "Test land", state: { notes: { text: "south slope" } } });
  expect(idb.data.get(p.id).name).toBe("Test land");
  call = await boot(idb); // a new page load reads from IndexedDB
  const again = await call("get", `/api/projects/${p.id}`, null, auth(p));
  expect(again.state.notes.text).toBe("south slope");
  expect(localStorage.getItem(KEY)).toBeNull(); // nothing written to the small localStorage store
});

test("projects from the old localStorage store move to IndexedDB once, and the old copy is kept", async () => {
  const old = { a1: { id: "a1", name: "Old land", pathway: "guided", state: { notes: {} }, revision: 3, tokenValue: "k", stateMeta: { notes: 3 }, nameRevision: 0 } };
  localStorage.setItem(KEY, JSON.stringify(old));
  const idb = fakeIndexedDB();
  const call = await boot(idb);
  const listed = await call("post", "/api/projects/lookup", { items: [{ id: "a1", token: "k" }] });
  expect(listed.map(p => p.name)).toEqual(["Old land"]);
  expect(idb.data.get("a1").revision).toBe(3);
  expect(JSON.parse(localStorage.getItem(KEY)).a1.name).toBe("Old land"); // recovery copy untouched
  expect(localStorage.getItem(KEY + ".migrated")).toBeTruthy();
});

test("a migrated project deleted later does not come back from the old copy", async () => {
  localStorage.setItem(KEY, JSON.stringify({ a1: { id: "a1", name: "Old", state: {}, revision: 1, tokenValue: "k", stateMeta: {} } }));
  const idb = fakeIndexedDB();
  let call = await boot(idb);
  await call("delete", "/api/projects/a1", null, { "X-Eden-Project-Token": "k" });
  call = await boot(idb);
  expect(await call("post", "/api/projects/lookup", { items: [{ id: "a1", token: "k" }] })).toEqual([]);
});

test("when the device is full the change is refused and the saved project is unchanged", async () => {
  let full = false;
  const idb = fakeIndexedDB({ failWrites: () => (full ? Object.assign(new Error("full"), { name: "QuotaExceededError" }) : null) });
  const call = await boot(idb);
  const p = await call("post", "/api/projects", { name: "Land", state: { notes: { text: "v1" } } });
  full = true;
  await expect(call("patch", `/api/projects/${p.id}/state`, { base_revision: 1, set: { notes: { text: "v2" } } }, auth(p)))
    .rejects.toMatchObject({ response: { status: 413 } });
  full = false;
  const now = await call("get", `/api/projects/${p.id}`, null, auth(p));
  expect(now.state.notes.text).toBe("v1");
  expect(now.revision).toBe(1);
});

test("without IndexedDB the beta still works from localStorage", async () => {
  const call = await boot(null);
  const p = await call("post", "/api/projects", { name: "Fallback", state: {} });
  expect(JSON.parse(localStorage.getItem(KEY))[p.id].name).toBe("Fallback");
});
