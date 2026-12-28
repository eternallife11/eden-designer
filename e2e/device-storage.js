// Durable device storage in the beta (IndexedDB): a design survives a reload, a project larger than the old
// ~5 MB localStorage limit imports and reopens, and projects from the old store are migrated once.
// Synthetic data only.
const fs = require("fs");
const path = require("path");
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");

const url = p => APP.replace(/#?\/?$/, "") + "/#" + p;
const idbRecords = page => page.evaluate(() => new Promise((resolve, reject) => {
  const req = indexedDB.open("eden-designer");
  req.onsuccess = () => {
    const all = req.result.transaction("projects").objectStore("projects").getAll();
    all.onsuccess = () => resolve(all.result.map(d => ({ id: d.id, name: d.name, bytes: JSON.stringify(d.state).length })));
    all.onerror = () => reject(all.error);
  };
  req.onerror = () => reject(req.error);
}));

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };

  // 1 · A design is kept on the device and is there again after a reload.
  {
    const ctx = await newContext(browser, { lang: "en" });
    const page = await ctx.newPage(); await prep(page);
    const errs = []; page.on("pageerror", e => errs.push(e.message));
    const T = id => page.getByTestId(id);
    await guard("a design survives a reload", async () => {
      await page.goto(url("/design")); await T("studio-tool-element").waitFor({ timeout: 20000 });
      await T("studio-tool-element").click(); await T("studio-element-type").selectOption("raised_bed");
      const plan = T("studio-plan"); const b = await plan.boundingBox();
      await plan.click({ position: { x: b.width * 0.4, y: b.height * 0.5 } }); await T("studio-element-panel").waitFor();
      await page.waitForFunction(() => document.querySelector("[data-testid=studio-status]")?.textContent.trim() === "Saved", null, { timeout: 10000 });
      const before = await page.locator('[data-element-type="raised_bed"]').count();
      const recs = await idbRecords(page);
      R(recs.length >= 1, "the project is stored in IndexedDB", `${recs.length} record(s)`);
      R(await page.evaluate(() => localStorage.getItem("eden.demo.db.v1")) === null, "nothing is written to the small localStorage store");
      await page.reload(); await T("studio-plan").waitFor({ timeout: 20000 });
      await page.locator('[data-element-type="raised_bed"]').first().waitFor({ timeout: 10000 });
      const after = await page.locator('[data-element-type="raised_bed"]').count();
      R(before >= 1 && after === before, "the raised bed is still there after a reload", `${before} → ${after}`);
    });
    R(!errs.length, "no page errors", errs.join(" | "));
    await ctx.close();
  }

  // 2 · A project far larger than the old ~5 MB limit imports, is stored and reopens.
  {
    const ctx = await newContext(browser, { lang: "en" });
    const page = await ctx.newPage(); await prep(page);
    page.on("dialog", d => d.accept());
    const T = id => page.getByTestId(id);
    const file = path.join(OUT, "large-synthetic-project.json");
    const big = "Synthetic field note. ".repeat(Math.ceil(7.5e6 / 22)).slice(0, 7.5e6);
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ format: "eden-designer-project", version: 1, exported_at: new Date().toISOString(),
      project: { id: "synthetic", name: "Large synthetic test land", pathway: "guided", state: { notes: { text: big } }, revision: 1 } }));
    await guard("a 7.5 MB project imports and reopens", async () => {
      await page.goto(url("/projects")); await T("project-import").waitFor({ timeout: 20000 });
      await T("project-import-input").setInputFiles(file);
      await page.waitForFunction(() => /Large synthetic test land/.test(document.body.innerText), null, { timeout: 20000 });
      const recs = await idbRecords(page);
      const rec = recs.find(r => r.name === "Large synthetic test land");
      R(!!rec && rec.bytes > 7e6, "the large project is stored whole", rec ? `${(rec.bytes / 1e6).toFixed(1)} MB` : "missing");
      await page.goto(url("/projects")); await page.reload();
      await page.waitForFunction(() => /Large synthetic test land/.test(document.body.innerText), null, { timeout: 20000 });
      R(true, "it is listed again after a reload");
    });
    await ctx.close();
  }

  // 3 · Projects saved by the previous version (one localStorage key) move to IndexedDB and stay openable.
  {
    const ctx = await newContext(browser, { lang: "en" });
    const page = await ctx.newPage(); await prep(page);
    await guard("an old-version project is migrated", async () => {
      // A fresh browser profile with only the previous version's data, written before the app first loads.
      await page.addInitScript(() => {
        if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1");
        const doc = { id: "old-version-1", name: "Saved by the old version", pathway: "guided", state: { notes: { text: "old" } }, revision: 2,
          created_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T10:00:00Z", tokenValue: "oldtoken", stateMeta: { notes: 2 }, nameRevision: 0 };
        localStorage.setItem("eden.demo.db.v1", JSON.stringify({ [doc.id]: doc }));
        localStorage.setItem("eden.projects.v1", JSON.stringify({ [doc.id]: { token: "oldtoken", name: doc.name } }));
      });
      await page.goto(url("/projects"));
      await page.waitForFunction(() => /Saved by the old version/.test(document.body.innerText), null, { timeout: 20000 });
      const recs = await idbRecords(page);
      R(recs.some(r => r.id === "old-version-1"), "the old project is now in IndexedDB");
      R(await page.evaluate(() => !!localStorage.getItem("eden.demo.db.v1")), "the old copy is kept as a recovery copy");
    });
    await ctx.close();
  }

  await browser.close();
  save("device-storage");
  process.exit(failed() ? 1 : 0);
})();
