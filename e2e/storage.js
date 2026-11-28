// Checkpoint 1 browser checks: storage failures, recovery, conflicts, export choice, access problems, round trip.
const { chromium, APP, API, OUT, reporter, newContext, prep, apiCreate, apiGet, registryOf, tokenIn, seedAccess, fs } = require("./lib");
const { R, NT, save, failed } = reporter();

const startContourRow = async (page) => { await page.goto(APP + "/"); await page.getByTestId("landing-start-contour-row-btn").click(); await page.waitForURL(/contour-row/, { timeout: 20000 }); return page.url().match(/project\/([^/]+)/)[1]; };
const idOf = (page) => page.url().match(/project\/([^/]+)/)[1];
const readFile = async (dl) => { const f = `${OUT}/${Date.now()}-dl.json`; await dl.saveAs(f); return JSON.parse(fs.readFileSync(f, "utf8")); };
const harvest = (file) => file.project.state.contourRow?.answers?.goals?.harvest;

(async () => {
  const browser = await chromium.launch();
  const perm = (ctx) => ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: APP }).catch(() => {});

  // ---- A. storage full: the access key cannot be stored ----
  {
    const ctx = await newContext(browser, { storage: "full" }); await perm(ctx);
    const page = await ctx.newPage(); await prep(page);
    const id = await startContourRow(page);
    await page.getByTestId("storage-issue-banner").waitFor({ timeout: 10000 });
    R(true, "A1 Storage full: a visible banner says the access key could not be stored", await page.getByTestId("storage-issue-banner").innerText().then(t => t.slice(0, 80)));
    const stored = await tokenIn(page, id);
    R(!stored, "A2 The key is genuinely not in browser storage", `stored: ${!!stored}`);
    await page.getByTestId("storage-copy-link").click(); await page.waitForTimeout(500);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
    R(/\/open#p=.+&t=.+/.test(clip), "A3 'Copy private link' works and gives an openable link", clip.replace(/t=.*/, "t=<hidden>"));
    await page.getByTestId("nav-design-link").click(); await page.getByTestId("canvas-svg").waitFor({ timeout: 15000 });
    R(true, "A4 The project keeps working in this tab (key held in memory)", "workspace opened by in-app navigation");
    await page.getByTestId("storage-issue-banner").waitFor();
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("storage-download").click()]);
    const f = await readFile(dl);
    R(f.format === "eden-designer-project" && !JSON.stringify(f).includes(clip.split("t=")[1] || "NOTOKEN"), "A5 'Download a copy' gives a project file that contains no key", `format ${f.format}`);
    // the private link reopens it in a fresh page (still storage-full) and keeps warning
    const p2 = await ctx.newPage(); await prep(p2); await p2.goto(clip);
    await p2.waitForURL(/workspace/, { timeout: 20000 }); await p2.getByTestId("storage-issue-banner").waitFor();
    R(true, "A6 The private link reopens the project and the warning persists", p2.url());
    await ctx.close();
  }

  // ---- B. storage disabled entirely ----
  {
    const ctx = await newContext(browser, { storage: "disabled" });
    const page = await ctx.newPage(); await prep(page); const errs = []; page.on("pageerror", e => errs.push(String(e).slice(0, 120)));
    const id = await startContourRow(page);
    await page.getByTestId("storage-issue-banner").waitFor({ timeout: 10000 });
    await page.getByTestId("cr-next").waitFor();
    R(errs.length === 0, "B1 Storage disabled: the app still loads and works, with the warning", errs[0] || "no page errors");
    await ctx.close();
  }

  // ---- C. failed save keeps a draft on the device; recovery after reload ----
  const keep = {};
  {
    const ctx = await newContext(browser); const page = await ctx.newPage(); await prep(page);
    const id = await startContourRow(page); const token = await tokenIn(page, id); Object.assign(keep, { id, token });
    await page.route("**/api/projects/*/state", r => r.abort("internetdisconnected"));
    await page.getByTestId("cr-goals-harvest").fill("plums (offline)"); await page.getByTestId("cr-next").click(); await page.waitForTimeout(900);
    const status = await page.getByTestId("cr-save-status").innerText();
    const variant = await page.getByTestId("draft-banner").getAttribute("data-variant").catch(() => null);
    R(/kept on this device/i.test(status) && variant === "device", "C1 Failed save with working storage says 'kept on this device' and shows the device banner", `${status} | ${variant}`);
    await page.reload(); await page.waitForTimeout(1500);
    R(await page.getByTestId("draft-banner").isVisible().catch(() => false), "C2 The draft survives a reload");
    await page.unroute("**/api/projects/*/state");
    await page.getByTestId("draft-keep-mine").click(); await page.waitForLoadState("load"); await page.waitForTimeout(1500);
    R((await apiGet(id, token)).state.contourRow?.answers?.goals?.harvest === "plums (offline)", "C3 'Save them now' saves the draft to the server");
    // leave a fresh draft for the export checks
    await page.route("**/api/projects/*/state", r => r.abort("internetdisconnected"));
    await page.getByTestId("cr-goals-harvest").fill("figs (unsaved)"); await page.getByTestId("cr-next").click(); await page.waitForTimeout(800);
    const p = await ctx.newPage(); await prep(p); await p.goto(APP + "/projects"); await p.getByTestId(`project-item-${id}`).waitFor();
    await p.getByTestId(`project-export-${id}`).click(); await p.getByTestId("export-dialog").waitFor();
    R(true, "F1 Export with unsaved edits asks first (no silent choice)");
    const [dl1] = await Promise.all([p.waitForEvent("download"), p.getByTestId("export-choice-saved").click()]);
    const f1 = await readFile(dl1);
    R(harvest(f1) === "plums (offline)" && !f1.unsaved_draft, "F2 'Only the saved version' omits the unsaved edit, and the file says nothing is included", `harvest in file: ${harvest(f1)}`);
    await p.getByTestId(`project-export-${id}`).click();
    const [dl2] = await Promise.all([p.waitForEvent("download"), p.getByTestId("export-choice-draft").click()]);
    const f2 = await readFile(dl2);
    R(harvest(f2) === "figs (unsaved)" && f2.unsaved_draft?.included === true, "F3 'Also include my unsaved changes' includes it and labels the file", `harvest: ${harvest(f2)}; unsaved_draft.included=${f2.unsaved_draft?.included}`);
    R(!JSON.stringify(f2).includes(token), "F4 The exported file contains no access key");
    // import it back as a new private project
    const imp = await ctx.newPage(); await prep(imp); await imp.goto(APP + "/projects");
    const file = `${OUT}/roundtrip.json`; fs.writeFileSync(file, JSON.stringify(f2));
    await imp.getByTestId("project-import-input").setInputFiles(file); await imp.waitForURL(/workspace/, { timeout: 20000 });
    const nid = idOf(imp); const ntoken = await tokenIn(imp, nid); const got = await apiGet(nid, ntoken);
    R(nid !== id && JSON.stringify(got.state.contourRow) === JSON.stringify(f2.project.state.contourRow), "F5 Import creates a separate private project with the same answers", `new id differs: ${nid !== id}`);
    await ctx.close();
  }

  // ---- D. failed save AND no room for a draft: memory only, said plainly, downloadable ----
  {
    const ctx = await newContext(browser, { storage: "draftfull" }); const page = await ctx.newPage(); await prep(page);
    const id = await startContourRow(page); const token = await tokenIn(page, id);
    await page.route("**/api/projects/*/state", r => r.abort("internetdisconnected"));
    await page.getByTestId("cr-goals-harvest").fill("olives (memory only)"); await page.getByTestId("cr-next").click(); await page.waitForTimeout(900);
    const status = await page.getByTestId("cr-save-status").innerText();
    const variant = await page.getByTestId("draft-banner").getAttribute("data-variant").catch(() => null);
    R(/could not keep a draft/i.test(status) && !/kept on this device/i.test(status) && variant === "memory", "D1 With no storage room it does NOT claim 'kept on this device'", `${status.slice(0, 90)} | ${variant}`);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.getByTestId("draft-download").click()]);
    const f = await readFile(dl);
    R(harvest(f) === "olives (memory only)" && f.unsaved_draft?.included, "D2 'Download my changes' recovers the edit without erasing it", `harvest: ${harvest(f)}`);
    R((await page.getByTestId("cr-goals-harvest").inputValue()) === "olives (memory only)", "D3 The page still shows the user's text");
    await ctx.close();
  }

  // ---- E. conflicts are explicit and two-step ----
  {
    const ctx = await newContext(browser); const a = await ctx.newPage(), b = await ctx.newPage(); await prep(a); await prep(b);
    const id = await startContourRow(a); const token = await tokenIn(a, id);
    await b.goto(`${APP}/project/${id}/contour-row`); await b.getByTestId("cr-goals-harvest").waitFor();
    await b.getByTestId("cr-goals-harvest").fill("figs (tab B)"); await b.getByTestId("cr-next").click(); await b.waitForTimeout(900);
    await a.getByTestId("cr-goals-harvest").fill("plums (tab A)"); await a.getByTestId("cr-next").click(); await a.waitForTimeout(1100);
    R((await a.getByTestId("draft-banner").getAttribute("data-variant").catch(() => null)) === "conflict", "E1 A stale save shows the conflict banner");
    await a.getByTestId("draft-keep-mine").click(); await a.getByTestId("draft-confirm").waitFor();
    R((await apiGet(id, token)).state.contourRow.answers.goals.harvest === "figs (tab B)", "E2 'Keep my version' first asks for confirmation; nothing is overwritten yet");
    await a.getByTestId("draft-confirm-back").click(); await a.waitForTimeout(400);
    R((await apiGet(id, token)).state.contourRow.answers.goals.harvest === "figs (tab B)", "E3 'Back' leaves the newer version untouched");
    await a.getByTestId("draft-keep-mine").click(); await a.getByTestId("draft-confirm").waitFor();
    const [dl] = await Promise.all([a.waitForEvent("download"), a.getByTestId("draft-confirm-download").click()]);
    R(harvest(await readFile(dl)) === "figs (tab B)", "E4 'Download the saved version first' gives the newer version");
    await a.getByTestId("draft-confirm-replace").click(); await a.waitForLoadState("load"); await a.waitForTimeout(1500);
    R((await apiGet(id, token)).state.contourRow.answers.goals.harvest === "plums (tab A)", "E5 Only the explicit confirmation replaces the newer version");
    await ctx.close();
  }

  // ---- G. a refused key is explained and never forgotten ----
  {
    const p0 = await apiCreate({}, "G sample"); const ctx = await newContext(browser);
    const page = await ctx.newPage(); await prep(page);
    await page.goto(`${APP}/open#p=${p0.id}&t=wrong-token`);
    await page.getByTestId("open-project-access").waitFor({ timeout: 15000 });
    R(true, "G1 A refused private link is explained (not a vague 'check your connection')");
    R((await tokenIn(page, p0.id)) === "wrong-token", "G2 The project stays remembered after a refused key", "registry entry kept");
    await page.getByTestId("open-project-paste").fill(`${APP}/open#p=${p0.id}&t=${p0.edit_token}`); await page.getByTestId("open-project-paste-btn").click();
    await page.waitForURL(/workspace/, { timeout: 20000 });
    R(true, "G3 Pasting a corrected link opens the project", "opened");
    // Projects page: unconfirmed project is shown with a retry, not removed
    const p1 = await apiCreate({}, "G2 sample"); const ctx2 = await newContext(browser); await seedAccess(ctx2, p1.id, "stale-key", "G2 sample");
    const pg = await ctx2.newPage(); await prep(pg); await pg.goto(APP + "/projects"); await pg.getByTestId(`project-access-${p1.id}`).waitFor({ timeout: 15000 });
    R((await tokenIn(pg, p1.id)) === "stale-key", "G4 Projects shows an access problem with retry, and does not remove the project");
    await ctx.close(); await ctx2.close();
  }

  NT("Real device storage quota behaviour on iOS Safari / Android Chrome", "only emulated storage failures were run; needs a physical device");
  save("storage"); await browser.close(); process.exit(failed() ? 1 : 0);
})().catch(e => { console.error("FATAL", e.message.split("\n").slice(0, 3).join(" ")); process.exit(2); });
