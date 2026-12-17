// Fire layer in the design studio: rings around a building, buffer along a hazard edge, warnings, editable rules,
// zone kind, persistence, Portuguese and phone. Uses the abundant firebreak demo layout (sample data only).
// Works on the normal build (/design) and the browser-only demo build (APP=http://host/index.html#).
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const ctx = await newContext(browser, { lang: "en" });
  const page = await ctx.newPage(); await prep(page);
  page.on("dialog", d => d.accept()); // normal build asks with window.confirm before replacing a scenario
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  page.on("console", m => { if (m.type() === "error" && /Content Security|Refused/.test(m.text())) errs.push(m.text()); });
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };
  const T = (id) => page.getByTestId(id);

  await guard("open the studio with the demo layout", async () => {
    await page.goto(APP.replace(/#$/, "") + (APP.endsWith("#") ? "#/design" : "/design"));
    await T("studio-scenario-actions").waitFor({ timeout: 20000 });
    await T("studio-scenario-actions").selectOption("tpl:firebreak");
    if (await T("confirm-yes").count()) await T("confirm-yes").click();
    await page.waitForTimeout(600);
    R(await page.getByTestId("fire-layer").count() === 0, "the fire layer is off until asked for");
  });
  await guard("fire layer", async () => {
    await T("studio-fire-toggle").click(); await page.waitForTimeout(400);
    R(await page.locator("[data-ring]").count() === 3, "three rings around the house: 2 m, 10 m and the strip");
    R(await page.locator('[data-testid^="fire-buffer-"] [data-band]').count() === 2, "open and green bands along the eucalyptus edge");
    R(await T("fire-ok").isVisible(), "the demo layout breaks no rule");
    R(/câmara municipal/.test(await T("fire-check-note").innerText()), "the check-with-the-câmara note is shown");
    await page.screenshot({ path: `${OUT}/fire-layer-desktop.png` });
  });
  await guard("editable rules", async () => {
    await page.locator('[data-testid="fire-rules"] summary').click();
    const inp = T("fire-rule-openFirebreakM"); await inp.fill("25"); await inp.press("Enter"); await page.waitForTimeout(400);
    R(await page.locator('[data-testid^="fire-warn-"]').count() > 0, "a wider open firebreak flags the green-strip trees on the plan");
    R(await page.locator('[data-testid="fire-w-in_open_firebreak"] [data-kind="practitioner"]').count() > 0, "each warning names where its number comes from");
    await page.getByRole("button", { name: /Back to 12/ }).click(); await page.waitForTimeout(300);
    R(await T("fire-ok").isVisible(), "resetting the rule clears the warnings");
    await T("fire-zone-kind").selectOption("agricultural"); await page.waitForTimeout(300);
    R(await page.locator('[data-ring="zone"]').evaluate(r => Number(r.getAttribute("rx"))) === 10, "agricultural land uses the 10 m strip");
    await T("fire-zone-kind").selectOption("forest"); await page.waitForTimeout(800);
  });
  await guard("reload", async () => {
    await page.reload(); await T("studio-fire-toggle").waitFor({ timeout: 20000 });
    await T("studio-fire-toggle").click(); await page.waitForTimeout(300);
    R(await T("fire-ok").isVisible() && await page.locator("[data-ring]").count() === 3, "the layout and its fire settings survive a reload");
  });
  await guard("Portuguese and phone", async () => {
    await page.selectOption('[data-testid="language-switcher"]', "pt-PT").catch(() => page.selectOption('select:has(option[value="pt-PT"])', "pt-PT"));
    await page.waitForTimeout(400);
    R(/Desenho seguro contra incêndios/.test(await T("fire-panel").innerText()), "the panel is in Portuguese");
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    R(w <= 392, "no sideways scroll at 390 px", `${w}px`);
    await T("fire-panel").scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/fire-layer-phone.png` });
  });
  R(errs.length === 0, "no page or security-policy errors", errs.slice(0, 2).join(" | "));
  save("fire-layer"); await browser.close(); process.exit(failed() ? 1 : 0);
})();
