// Guided "Design my land" (28 Dec 2026): six steps in design order, each with real buttons that tick from the plan.
// Synthetic image only. Run against the browser-only beta build:
//   node serve-static.js ../frontend/build-beta 3200 &  APP=http://127.0.0.1:3200 node guided-land.js
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");
const H = (p) => `${APP}/#${p}`;

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const helper = await browser.newPage();
  const png = Buffer.from((await helper.evaluate(() => { const c = document.createElement("canvas"); c.width = 800; c.height = 500; const g = c.getContext("2d");
    g.fillStyle = "#d8c99a"; g.fillRect(0, 0, 800, 500); g.strokeStyle = "#7a5a3a"; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 250); g.lineTo(600, 250); g.stroke(); return c.toDataURL("image/png"); })).split(",")[1], "base64");
  await helper.close();
  for (const [lang, phone] of [["en", true], ["pt", true], ["en", false]]) {
    const tag = `${lang}-${phone ? 390 : 1280}`;
    const ctx = await newContext(browser, { phone, lang, tips: true });
    const page = await ctx.newPage(); await prep(page);
    const errors = []; page.on("pageerror", e => errors.push(String(e)));
    const t = (id) => page.getByTestId(id);
    try {
      await page.goto(H("/"), { waitUntil: "domcontentloaded" });
      const welcome = page.getByRole("dialog"); if (await welcome.isVisible().catch(() => false)) await page.keyboard.press("Escape");
      await t("fd-import-input").setInputFiles({ name: "synthetic-land.png", mimeType: "image/png", buffer: png });
      await t("studio-plan").waitFor({ timeout: 30000 });
      // Set the scale: the 400 px line is 40 m.
      await t("scale-method-land").locator("input").check();
      const img = t("calibrate-image"); await img.scrollIntoViewIfNeeded(); const b = await img.boundingBox();
      await page.mouse.click(b.x + b.width * 0.25, b.y + b.height * 0.5); await page.mouse.click(b.x + b.width * 0.75, b.y + b.height * 0.5);
      await t("calibrate-distance").fill("40"); await t("calibrate-save").click();
      await t("studio-scale-panel").waitFor({ state: "detached" });
      if (phone) await page.locator(".studio-mobile-guide summary").click();
      await t("quick-start").waitFor();
      const ids = await page.locator('[data-testid^="qs-step-"]').evaluateAll(els => els.map(e => e.dataset.testid.replace("qs-step-", "")));
      R(JSON.stringify(ids) === JSON.stringify(["context", "map", "water", "sunwind", "access", "planting"]), `${tag}: six steps in design order`, ids.join(" → "));
      R(await t("qs-step-map").getAttribute("data-done") === "1", `${tag}: Map and scale ticks itself after the scale`);
      const title = await t("qs-current").innerText();
      R(lang === "pt" ? /Contexto/.test(title) : /Context/.test(title), `${tag}: the guide opens on Context, in the chosen language`, title.split("\n")[0]);
      await page.screenshot({ path: `${OUT}/guided-land-${tag}.png` });

      // Context: add a building by tapping the plan.
      await t("qs-building").click();
      const plan = t("studio-plan"); await page.waitForTimeout(400); await plan.scrollIntoViewIfNeeded(); const pb = await plan.boundingBox();
      if (phone) await plan.tap({ position: { x: pb.width * 0.3, y: pb.height * 0.3 } }); else await plan.click({ position: { x: pb.width * 0.3, y: pb.height * 0.3 } });
      await page.locator('[data-element-type="building"]').first().waitFor();
      R(await t("qs-step-context").getAttribute("data-done") === "1", `${tag}: placing a building ticks Context`);
      // The guide moves on to Water first.
      if (phone && !(await t("quick-start").isVisible())) await page.locator(".studio-mobile-guide summary").click();
      R(/Water|água/i.test(await t("qs-current").innerText()), `${tag}: the next step is Water first`);
      // Sun and wind: one tap shows the sectors and ticks the step.
      await t("qs-step-sunwind").locator("button").click(); await t("qs-sunwind").click();
      await page.waitForFunction(() => document.querySelector('[data-testid="qs-step-sunwind"]')?.dataset.done === "1");
      R(await t("studio-sectors-toggle").getAttribute("aria-pressed") === "true", `${tag}: Show sun and wind turns the sectors on and ticks the step`);
      // Access: a zone ticks Access and layout.
      if (phone && !(await t("quick-start").isVisible())) await page.locator(".studio-mobile-guide summary").click();
      await t("qs-step-access").locator("button").click(); await t("qs-zone").click();
      await page.waitForTimeout(400); await plan.scrollIntoViewIfNeeded(); const pb2 = await plan.boundingBox();
      if (phone) await plan.tap({ position: { x: pb2.width * 0.6, y: pb2.height * 0.6 } }); else await plan.click({ position: { x: pb2.width * 0.6, y: pb2.height * 0.6 } });
      await page.waitForFunction(() => document.querySelector('[data-testid="qs-step-access"]')?.dataset.done === "1");
      R(true, `${tag}: placing a zone ticks Access and layout`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      R(over <= 1, `${tag}: no sideways scrolling`, `${over}px`);
      // The choice survives a reload.
      await page.waitForTimeout(1200); await page.reload({ waitUntil: "domcontentloaded" }); await plan.waitFor();
      if (phone) await page.locator(".studio-mobile-guide summary").click().catch(() => {});
      await t("quick-start").waitFor();
      R(await t("qs-step-context").getAttribute("data-done") === "1" && await t("qs-step-sunwind").getAttribute("data-done") === "1" && await t("qs-step-access").getAttribute("data-done") === "1",
        `${tag}: ticks come back after a reload`);
      R(errors.length === 0, `${tag}: no page errors`, errors.join(" | "));
    } catch (e) { R(false, `${tag}: guided land flow`, String(e).slice(0, 300)); await page.screenshot({ path: `${OUT}/guided-land-${tag}-fail.png` }).catch(() => {}); }
    await ctx.close();
  }
  await browser.close();
  save("guided-land");
  process.exit(failed() ? 1 : 0);
})();
