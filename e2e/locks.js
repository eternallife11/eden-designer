// Locks (28 Dec): a calibrated base map locks itself and its scale; opacity changes only how it looks;
// a locked element cannot be dragged or removed, dragging over it pans instead; locks and opacity survive a reload
// (they are part of the saved project, so backups carry them too). Desktop and phone. Synthetic image only.
const fs = require("fs");
const path = require("path");
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");
const H = (p) => `${APP.replace(/#?\/?$/, "")}/#${p}`;

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const helper = await browser.newPage();
  const png = Buffer.from((await helper.evaluate(() => { const c = document.createElement("canvas"); c.width = 800; c.height = 500; const g = c.getContext("2d");
    g.fillStyle = "#cfe0b4"; g.fillRect(0, 0, 800, 500); g.strokeStyle = "#7a5a3a"; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 250); g.lineTo(600, 250); g.stroke(); return c.toDataURL("image/png"); })).split(",")[1], "base64");
  await helper.close();

  for (const phone of [false, true]) {
    const tag = phone ? "phone" : "desktop";
    const ctx = await newContext(browser, { phone, lang: "en" });
    const page = await ctx.newPage(); await prep(page);
    page.on("dialog", d => d.accept());
    const errors = []; page.on("pageerror", e => errors.push(String(e)));
    const t = id => page.getByTestId(id);
    const tap = l => phone ? l.tap() : l.click();
    try {
      await page.goto(H("/"), { waitUntil: "domcontentloaded" });
      const welcome = page.getByRole("dialog"); if (await welcome.isVisible().catch(() => false)) await page.keyboard.press("Escape");
      await t("fd-import-input").setInputFiles({ name: "synthetic-plan.png", mimeType: "image/png", buffer: png });
      await t("studio-plan").waitFor({ timeout: 30000 });
      await t("scale-method-land").locator("input").check();
      const img = t("calibrate-image"); await img.scrollIntoViewIfNeeded(); const b = await img.boundingBox();
      await page.mouse.click(b.x + b.width * 0.25, b.y + b.height * 0.5); await page.mouse.click(b.x + b.width * 0.75, b.y + b.height * 0.5);
      await t("calibrate-distance").fill("40"); await t("calibrate-save").click();
      await t("studio-scale-panel").waitFor({ state: "detached" });
      const scaleNote = await t("studio-scale-note").innerText();

      // The calibrated map locks itself; recalibrating needs a deliberate unlock.
      R(await t("studio-basemap-lock").getAttribute("aria-pressed") === "true", `${tag}: the map locks itself once its scale is set`);
      // The real path back to the scale tool: Quick start → all steps → Set the scale.
      if (!(await t("quick-start").isVisible())) {
        const summary = page.locator(".studio-mobile-guide summary");
        if (await summary.isVisible()) await tap(summary); else await tap(t("studio-quickstart-btn"));
      }
      if (await t("qs-toggle-all").getAttribute("aria-expanded") !== "true") await tap(t("qs-toggle-all"));
      await tap(t("qs-scale").first());
      R(await t("studio-scale-locked").isVisible() && !(await t("calibrate-image").count()), `${tag}: opening Set the scale on a locked map asks to unlock first`);
      await tap(page.getByRole("button", { name: "Cancel" }).last()); await t("studio-scale-panel").waitFor({ state: "detached" });

      // Opacity changes how the map looks, not the scale.
      await t("studio-basemap-opacity").fill("0.4");
      await page.waitForTimeout(300);
      R(await t("studio-basemap-image").getAttribute("opacity") === "0.4", `${tag}: the opacity control fades the map`);
      const mpp = s => (s.match(/\(([\d.,]+) m per pixel\)/) || [])[1];
      R(mpp(await t("studio-scale-note").innerText()) === mpp(scaleNote) && !!mpp(scaleNote), `${tag}: the scale is unchanged by opacity`, mpp(scaleNote) + " m per pixel");

      // Place a raised bed, lock it, try to drag it and to remove it.
      await tap(t("studio-tool-element")); await t("studio-element-type").selectOption("raised_bed");
      const plan = t("studio-plan"); await plan.scrollIntoViewIfNeeded(); const pb = await plan.boundingBox();
      const at = { x: pb.width * 0.45, y: pb.height * 0.45 };
      await (phone ? plan.tap({ position: at }) : plan.click({ position: at }));
      await t("studio-element-panel").waitFor();
      await tap(t("studio-el-lock"));
      R(await t("studio-el-lock").getAttribute("aria-pressed") === "true" && await t("studio-el-locked").isVisible(), `${tag}: the element shows it is locked`);
      R(!(await t("studio-el-delete").count()), `${tag}: a locked element has no Remove button`);
      R(await t("studio-el-fields").getAttribute("disabled") !== null && await t("studio-el-name").isDisabled(), `${tag}: its fields are disabled`);
      const bed = page.locator('[data-element-type="raised_bed"]').first();
      const box0 = await bed.boundingBox();
      const cx = box0.x + box0.width / 2, cy = box0.y + box0.height / 2;
      if (phone) {
        const cd = await ctx.newCDPSession(page);
        for (const [type, dx] of [["touchStart", 0], ["touchMove", 30], ["touchMove", 60], ["touchEnd", 60]])
          await cd.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: cx + dx, y: cy }] });
      } else { await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 60, cy, { steps: 6 }); await page.mouse.up(); }
      await page.waitForTimeout(300);
      const els = async () => JSON.parse(await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[data-element-type="raised_bed"]')].map(n => n.getAttribute("data-testid"));
        return JSON.stringify(ids);
      }));
      // The bed must not move relative to the map: compare its position with the base map image.
      // Read the map and the bed in the same frame: two separate reads during a smooth scroll after the reload
      // gave positions from different scroll offsets (CI: y 0.390 → 0.294 while the saved bed had not moved).
      const rel = () => page.evaluate(() => {
        const m = document.querySelector('[data-testid="studio-basemap-image"]').getBoundingClientRect();
        const e = document.querySelector('[data-element-type="raised_bed"]').getBoundingClientRect();
        return [(e.x - m.x) / m.width, (e.y - m.y) / m.height];
      });
      const r1 = await rel();
      await page.waitForFunction(() => document.querySelector("[data-testid=studio-status]")?.textContent.trim() === "Saved", null, { timeout: 10000 });
      await page.reload(); await t("studio-plan").waitFor({ timeout: 20000 }); await bed.waitFor();
      const r2 = await rel();
      R(Math.abs(r1[0] - r2[0]) < 0.01 && Math.abs(r1[1] - r2[1]) < 0.01, `${tag}: dragging a locked bed leaves it where it was (and it stays there after a reload)`, `${r1.map(v => v.toFixed(3))} → ${r2.map(v => v.toFixed(3))}`);
      R((await els()).length === 1 && !!(await page.locator('[data-testid^="studio-lock-mark-"]').count()), `${tag}: the locked bed is still there with its padlock after a reload`);
      R(await t("studio-basemap-lock").getAttribute("aria-pressed") === "true" && await t("studio-basemap-image").getAttribute("opacity") === "0.4", `${tag}: the map lock and opacity survive a reload`);

      // Editable backup: export the project file and import it as a new project; scale, locks and opacity come with it.
      if (!phone) {
        const studioUrl = page.url(); const id = studioUrl.match(/project\/([^/?#]+)/)[1];
        await page.goto(H("/projects")); await t(`project-export-${id}`).waitFor({ timeout: 20000 });
        const dl = page.waitForEvent("download");
        await t(`project-export-${id}`).click();
        if (await t("export-dialog").isVisible().catch(() => false)) await t("export-choice-draft").click();
        const file = path.join(OUT, "locks-backup.json"); await (await dl).saveAs(file);
        const f = JSON.parse(fs.readFileSync(file, "utf8"));
        R(f.format === "eden-designer-project", "desktop: Download a copy gives an editable project file", `${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
        await t("project-import-input").setInputFiles(file);
        await page.waitForURL(u => /project\/[^/]+\/workspace/.test(String(u)) && !String(u).includes(id), { timeout: 20000 });
        const nid = page.url().match(/project\/([^/?#]+)/)[1];
        await page.goto(H(`/project/${nid}/studio`)); await t("studio-plan").waitFor({ timeout: 20000 }); await bed.waitFor();
        const mpp = s => (s.match(/\(([\d.,]+) m per pixel\)/) || [])[1];
        R(nid !== id && await t("studio-basemap-lock").getAttribute("aria-pressed") === "true" && await t("studio-basemap-image").getAttribute("opacity") === "0.4"
          && mpp(await t("studio-scale-note").innerText()) === mpp(scaleNote) && !!(await page.locator('[data-testid^="studio-lock-mark-"]').count()),
          "desktop: the imported copy keeps the map, its scale, lock and opacity, and the locked bed", `new project, ${mpp(scaleNote)} m per pixel`);
        await page.goto(studioUrl); await t("studio-plan").waitFor({ timeout: 20000 }); await bed.waitFor();
      }

      // Unlocking on purpose makes it movable again.
      await tap(bed); await t("studio-element-panel").waitFor(); await tap(t("studio-el-lock"));
      R(await t("studio-el-delete").isVisible(), `${tag}: after unlocking, Remove is back`);
      await page.screenshot({ path: path.join(OUT, `locks-${tag}.png`) });
    } catch (e) { R(false, `${tag}: locks journey`, String(e.message).split("\n")[0]); }
    R(!errors.length, `${tag}: no page errors`, errors.join(" | "));
    await ctx.close();
  }
  await browser.close();
  save("locks");
  process.exit(failed() ? 1 : 0);
})();
