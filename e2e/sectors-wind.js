// Sectors and windbreak shelter in the design studio: sun from latitude, a wind set by the person, a windbreak drawn
// as a line, shelter bands on the downwind side, Portuguese and phone. Sample data only.
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const ctx = await newContext(browser, { lang: "en" });
  const page = await ctx.newPage(); await prep(page);
  page.on("dialog", d => d.accept());
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  page.on("console", m => { if (m.type() === "error" && /Content Security|Refused/.test(m.text())) errs.push(m.text()); });
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };
  const T = (id) => page.getByTestId(id);
  const box = async () => (await T("studio-plan").boundingBox());
  const clickAt = async (fx, fy) => { const b = await box(); await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy); };

  await guard("open the studio", async () => {
    await page.goto(APP.replace(/#$/, "") + (APP.endsWith("#") ? "#/design" : "/design"));
    await T("studio-sectors-toggle").waitFor({ timeout: 20000 });
    R(await page.getByTestId("sectors-layer").count() === 0, "sectors are off until asked for");
  });
  await guard("sun from latitude", async () => {
    await T("studio-sectors-toggle").click(); await page.waitForTimeout(300);
    R(await page.locator('[data-testid="sector-sun_summer"], [data-testid="sector-sun_winter"]').count() === 2, "summer and winter sun wedges are drawn");
    R(/assumed|from the project/.test(await T("sector-lat-source").innerText()), "the panel says where the latitude comes from");
    R(/rises (NE|ENE) .*sets (NW|WNW) /.test(await T("sector-sun-sun_summer").innerText()), "summer sun rises north-east and sets north-west at about 40° N");
  });
  await guard("a wind and a windbreak", async () => {
    R(await page.locator('[data-testid="sector-wind_summer"]').count() === 0, "no wind is drawn until the person sets it");
    await T("sector-on-wind_summer").check();
    const f = T("sector-from-wind_summer"); await f.fill("330"); await f.press("Enter"); await page.waitForTimeout(300);
    R(await page.locator('[data-testid="sector-wind_summer"]').count() === 1, "the summer wind wedge appears once a bearing is set");
    await page.getByRole("button", { name: /Add an element/ }).click();
    await T("studio-element-type").selectOption("windbreak");
    await clickAt(0.2, 0.3); await clickAt(0.8, 0.3);
    await T("studio-finish-line").click(); await page.waitForTimeout(400);
    R(await page.locator('[data-testid^="shelter-"][data-testid$="-wind_summer"] [data-band]').count() === 2, "shelter bands are drawn behind the windbreak");
    R(/slows it most/.test(await T("sector-shelters").innerText()), "the panel explains the shelter distances");
    const h = T("studio-el-wb-height"); await h.fill("10"); await h.press("Enter"); await page.waitForTimeout(300);
    R(/usefully to about 100 m/.test(await T("sector-shelters").innerText()), "a taller windbreak shelters further (10H)");
    const d = T("studio-el-wb-density"); await d.fill("10"); await d.press("Enter"); await page.waitForTimeout(300);
    R(/little useful shelter/.test(await T("sector-shelters").innerText()), "a very open windbreak is flagged");
    await page.screenshot({ path: `${OUT}/sectors-desktop.png` });
  });
  await guard("reload, Portuguese and phone", async () => {
    await page.waitForTimeout(800); await page.reload(); await T("studio-sectors-toggle").waitFor({ timeout: 20000 });
    await T("studio-sectors-toggle").click(); await page.waitForTimeout(300);
    R(await page.locator('[data-testid="sector-wind_summer"]').count() === 1, "the wind and windbreak survive a reload");
    await page.selectOption('[data-testid="language-switcher"]', "pt-PT").catch(() => page.selectOption('select:has(option[value="pt-PT"])', "pt-PT"));
    await page.waitForTimeout(300);
    R(/Setores: sol, vento/.test(await T("sector-panel").innerText()), "the panel is in Portuguese");
    await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    R(w <= 392, "no sideways scroll at 390 px", `${w}px`);
  });
  R(errs.length === 0, "no page or security-policy errors", errs.slice(0, 2).join(" | "));
  save("sectors-wind"); await browser.close(); process.exit(failed() ? 1 : 0);
})();
