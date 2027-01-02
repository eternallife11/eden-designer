// Map to garden (2 Jan 2027): the simplest map-first flow, end to end, with synthetic images only.
// Import a drawing with a clear background → north → two-point scale → lock + opacity → draw, delete, undo a path →
// zone → keyhole and rectangular beds placed, resized and copied → sun and wind on → save, reload, export, reimport.
//   node serve-static.js ../frontend/build-beta 3200 &  APP=http://127.0.0.1:3200 node map-to-garden.js
const fs = require("fs"), path = require("path");
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");
const H = (p) => `${APP}/#${p}`;

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const helper = await browser.newPage();
  // A hand drawing exported with a transparent background: dark lines only. It used to import as solid black.
  const png = Buffer.from((await helper.evaluate(() => { const c = document.createElement("canvas"); c.width = 800; c.height = 500; const g = c.getContext("2d");
    g.strokeStyle = "#3b3026"; g.lineWidth = 6; g.strokeRect(60, 60, 680, 380); g.beginPath(); g.moveTo(200, 250); g.lineTo(600, 250); g.stroke(); return c.toDataURL("image/png"); })).split(",")[1], "base64");
  await helper.close();

  for (const [lang, phone] of [["en", false], ["en", true], ["pt", true]]) {
    const tag = `${lang}-${phone ? 390 : 1280}`;
    const ctx = await newContext(browser, { phone, lang, tips: true });
    const page = await ctx.newPage(); await prep(page);
    page.on("dialog", d => d.accept());
    const errors = []; page.on("pageerror", e => errors.push(String(e)));
    const t = (id) => page.getByTestId(id);
    const tap = (l) => phone ? l.tap() : l.click();
    const plan = t("studio-plan");
    const at = async (fx, fy) => { await plan.scrollIntoViewIfNeeded(); const b = await plan.boundingBox(); const position = { x: b.width * fx, y: b.height * fy }; await (phone ? plan.tap({ position }) : plan.click({ position })); };
    const count = (type) => page.locator(`[data-element-type="${type}"]`).count();
    const settled = () => page.waitForFunction(() => /^(Saved|Guardado|Salvo)$/.test(document.querySelector("[data-testid=studio-status]")?.textContent.trim() || ""), null, { timeout: 15000 });
    const guide = async (step) => { if (!(await t("quick-start").isVisible().catch(() => false))) { const s = page.locator(".studio-mobile-guide summary"); if (await s.isVisible().catch(() => false)) await s.click(); else await t("studio-quickstart-btn").click(); }
      await t(`qs-step-${step}`).locator("button").click(); };
    try {
      await page.goto(H("/"), { waitUntil: "domcontentloaded" });
      const welcome = page.getByRole("dialog"); if (await welcome.isVisible().catch(() => false)) await page.keyboard.press("Escape");
      await t("fd-import-input").setInputFiles({ name: "hand-drawing.png", mimeType: "image/png", buffer: png });
      await t("studio-scale-panel").waitFor({ timeout: 30000 });
      const corner = await t("calibrate-image").evaluate(async (img) => { await img.decode(); const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext("2d"); g.drawImage(img, 0, 0); return Array.from(g.getImageData(8, 8, 1, 1).data).slice(0, 3); });
      R(corner.every(v => v > 240), `${tag}: a drawing with a clear background imports on white, not black`, corner.join(","));

      // North first (the map is still unlocked), then two points 40 m apart.
      await tap(t("north-90"));
      R(await page.locator('[data-north="90"]').count() === 1, `${tag}: choosing "north points right" turns the map a quarter turn`);
      await t("scale-method-land").locator("input").check();
      const img = t("calibrate-image"); await img.scrollIntoViewIfNeeded(); const b = await img.boundingBox();
      await page.mouse.click(b.x + b.width * 0.25, b.y + b.height * 0.5); await page.mouse.click(b.x + b.width * 0.75, b.y + b.height * 0.5);
      await t("calibrate-distance").fill("40"); await t("calibrate-save").click();
      await t("studio-scale-panel").waitFor({ state: "detached" });
      const note = await t("studio-scale-note").innerText();
      R(await t("studio-basemap-lock").getAttribute("aria-pressed") === "true", `${tag}: the map locks itself after the scale`, note.split("(")[1]?.split(")")[0] || note.slice(0, 60));
      R(await t("north-0").isDisabled(), `${tag}: north cannot be changed while the map is locked`);
      await t("studio-basemap-opacity").fill("0.5");

      // A path: draw, remove, undo.
      await guide("access"); await t("qs-path").click(); await page.waitForTimeout(300);
      await at(0.2, 0.2); await at(0.5, 0.25); await at(0.7, 0.2);
      await tap(t("studio-finish-line")); await page.locator('[data-element-type="path"]').first().waitFor();
      R(await count("path") === 1, `${tag}: a path is drawn point by point`);
      await tap(t("studio-el-delete")); await page.waitForTimeout(200);
      const gone = await count("path");
      await tap(t("studio-undo")); await page.waitForTimeout(300);
      R(gone === 0 && await count("path") === 1, `${tag}: removing the path and Undo brings it back`);
      // A zone.
      await guide("access"); await t("qs-zone").click(); await page.waitForTimeout(300); await at(0.5, 0.5);
      await page.locator('[data-element-type="zone"]').first().waitFor();

      // Keyhole and rectangular raised bed: place, resize, copy.
      await settled(); await tap(t("open-layouts")); await tap(t("layout-keyhole")); await at(0.3, 0.75);
      await page.locator('[data-element-type="keyhole"]').first().waitFor();
      await t("studio-el-r").fill("2.5"); await t("studio-el-r").blur();
      if (phone) await tap(t("studio-el-duplicate")); else { await page.locator("body").click({ position: { x: 2, y: 2 } }).catch(() => {}); await page.locator('[data-element-type="keyhole"] svg').first().click(); await page.keyboard.press("Control+d"); }
      await page.waitForTimeout(300);
      R(await count("keyhole") === 2, `${tag}: a keyhole bed is placed, resized and copied${phone ? "" : " (Ctrl+D)"}`);
      R((await t("studio-el-r").inputValue()).replace(",", ".") === "2.5", `${tag}: the copy keeps the size`, await t("studio-el-r").inputValue());
      await settled(); await tap(t("open-layouts")); await tap(t("layout-raised_rectangle")); await at(0.7, 0.75);
      await page.locator('[data-element-type="raised_rectangle"]').first().waitFor();
      await t("studio-el-w").fill("6"); await t("studio-el-w").blur(); await t("studio-el-h").fill("1.2"); await t("studio-el-h").blur();
      await tap(t("studio-el-duplicate")); await tap(t("studio-el-duplicate")); await page.waitForTimeout(300);
      R(await count("raised_rectangle") === 3 && (await t("studio-el-w").inputValue()) === "6", `${tag}: a 6 × 1.2 m bed is copied twice at the same size`);
      if (!phone) { await page.keyboard.press("Delete"); await page.waitForTimeout(200); R(await count("raised_rectangle") === 2, `${tag}: the Delete key removes the selected bed`); await page.keyboard.press("Control+z"); await page.waitForTimeout(200); R(await count("raised_rectangle") === 3, `${tag}: Ctrl+Z brings it back`); }

      // Rectangular keyhole: resize (the entrance and basket stay sensible), basket off and on, repeat in a line.
      await settled(); await tap(t("open-layouts")); await tap(t("layout-keyhole_rect")); await at(0.5, 0.88);
      const kr = page.locator('[data-element-type="keyhole_rect"]'); await kr.first().waitFor();
      await t("studio-el-w").fill("5"); await t("studio-el-w").blur();
      R(await kr.first().locator("[data-basket]").count() === 1, `${tag}: the rectangular keyhole has a worm basket in the centre`);
      await t("studio-el-basket").uncheck(); await page.waitForTimeout(200);
      const off = await kr.first().locator("[data-basket]").count(); await t("studio-el-basket").check();
      R(off === 0 && await kr.first().locator("[data-basket]").count() === 1, `${tag}: the basket can be left out and put back`);
      await t("studio-el-repeat").locator("summary").click(); await t("repeat-count").fill("3"); await t("repeat-gap").fill("0.8"); await tap(t("repeat-go")); await page.waitForTimeout(300);
      R(await kr.count() === 3, `${tag}: Repeat makes 3 keyhole beds in a line`, String(await kr.count()));
      // Sun and wind.
      await guide("sunwind"); await t("qs-sunwind").click();
      await page.waitForFunction(() => document.querySelector('[data-testid="studio-sectors-toggle"]')?.getAttribute("aria-pressed") === "true");
      R(true, `${tag}: sun and wind sectors are shown`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      R(over <= 1, `${tag}: no sideways scrolling`, `${over}px`);
      await plan.evaluate(el => el.scrollIntoView({ block: "center" })); await page.screenshot({ path: `${OUT}/map-to-garden-${tag}.png` });

      // Save and reload: everything comes back.
      await settled(); await page.reload({ waitUntil: "domcontentloaded" }); await plan.waitFor({ timeout: 20000 }); await page.locator('[data-element-type="keyhole"]').first().waitFor();
      const back = { path: await count("path"), zone: await count("zone"), keyhole: await count("keyhole"), rect: await count("raised_rectangle"), keyholeRect: await count("keyhole_rect") };
      R(back.path === 1 && back.zone === 1 && back.keyhole === 2 && back.rect === 3 && back.keyholeRect === 3 && await page.locator('[data-north="90"]').count() === 1
        && await t("studio-basemap-lock").getAttribute("aria-pressed") === "true" && await t("studio-basemap-image").getAttribute("opacity") === "0.5",
        `${tag}: after a reload the north, lock, opacity and every element are back`, JSON.stringify(back));

      if (!phone) {
        const id = page.url().match(/project\/([^/?#]+)/)[1];
        await page.goto(H("/projects")); await t(`project-export-${id}`).waitFor({ timeout: 20000 });
        const dl = page.waitForEvent("download"); await t(`project-export-${id}`).click();
        if (await t("export-dialog").isVisible().catch(() => false)) await t("export-choice-draft").click();
        const file = path.join(OUT, `map-to-garden-${tag}.json`); await (await dl).saveAs(file);
        await t("project-import-input").setInputFiles(file);
        await page.waitForURL(u => /project\/[^/]+\/workspace/.test(String(u)) && !String(u).includes(id), { timeout: 20000 });
        const nid = page.url().match(/project\/([^/?#]+)/)[1];
        await page.goto(H(`/project/${nid}/studio`)); await plan.waitFor({ timeout: 20000 }); await page.locator('[data-element-type="keyhole"]').first().waitFor();
        R(await count("keyhole") === 2 && await count("raised_rectangle") === 3 && await count("path") === 1 && await page.locator('[data-north="90"]').count() === 1
          && await t("studio-basemap-lock").getAttribute("aria-pressed") === "true", `${tag}: the exported file reimports as a new project with north, lock and every element`, `${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
      }
      R(errors.length === 0, `${tag}: no page errors`, errors.join(" | "));
    } catch (e) { R(false, `${tag}: map to garden flow`, String(e).slice(0, 400)); await page.screenshot({ path: `${OUT}/map-to-garden-${tag}-fail.png` }).catch(() => {}); }
    await ctx.close();
  }
  await browser.close();
  save("map-to-garden");
  process.exit(failed() ? 1 : 0);
})();
