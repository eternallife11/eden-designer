// Durable device storage for the browser-only beta: one IndexedDB record per project.
// IndexedDB holds far more than localStorage (usually hundreds of MB instead of ~5 MB), so large base maps
// and photos fit, and a write only counts as saved once its transaction has committed.
const DB_NAME = "eden-designer";
const DB_VERSION = 1;
const STORE = "projects";

let opening = null;

/** Opens the database, or rejects when the browser has no usable IndexedDB (old browser, blocked storage). */
export function openDeviceStore(idb = globalThis.indexedDB) {
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    if (!idb) { reject(new Error("IndexedDB unavailable")); return; }
    let req;
    try { req = idb.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
    req.onblocked = () => reject(new Error("IndexedDB blocked"));
  });
  opening.catch(() => { opening = null; });
  return opening;
}

/** All project records, as an object keyed by id. */
export async function readAll(db) {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    req.onsuccess = () => resolve(Object.fromEntries((req.result || []).map(d => [d.id, d])));
    req.onerror = () => reject(req.error);
  });
}

/** Writes and deletes in one transaction; resolves only after the transaction commits. */
export async function write(db, { put = [], remove = [] } = {}) {
  return new Promise((resolve, reject) => {
    let tx;
    try { tx = db.transaction(STORE, "readwrite"); } catch (e) { reject(e); return; }
    const os = tx.objectStore(STORE);
    try { for (const doc of put) os.put(doc); for (const id of remove) os.delete(id); } catch (e) { reject(e); return; }
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error("Write aborted"));
  });
}

export const isQuotaError = e => e?.name === "QuotaExceededError" || /quota/i.test(String(e?.message || ""));

/** Ask the browser to keep this site's data under storage pressure (best effort; some browsers decide alone). */
export function askPersistence() {
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* not supported */ }
}

export function resetDeviceStoreForTests() { opening = null; }
