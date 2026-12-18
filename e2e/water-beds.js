// Water-wise beds in the design studio: a wicking bed (reservoir litres, days only once the water use is entered),
// an olla (reach as an estimate) and the olla count for a kitchen garden. Portuguese and phone. Sample data only.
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
  const place = async (type, fx, fy) => {
    await T("studio-tool-element").click(); await T("studio-element-type").selectOption(type);
    const plan = T("studio-plan"); const b = await plan.boundingBox();
    await plan.click({ position: { x: b.width * fx, y: b.height * fy } }); await T("studio-element-panel").waitFor();
  };
  const set = async (id, v) => { const f = T(id); await f.fill(v); await f.press("Enter"); await page.waitForTimeout(250); };

  await guard("open the studio", async () => {
    await page.goto(APP.replace(/#$/, "") + (APP.endsWith("#") ? "#/design" : "/design"));
    await T("studio-tool-element").waitFor({ timeout: 20000 });
  });
  await guard("wicking bed", async () => {
    await place("wicking_bed", 0.3, 0.4);
    R(/Holds about 259 L/.test(await T("studio-wick-result").innerText()), "a 1.2 × 2.4 m wicking bed holds about 259 L by default");
    R(/Enter the water use/.test(await T("studio-wick-result").innerText()), "no days are shown until the water use is entered");
    await set("studio-wick-use", "6");
    R(/About 15 days at 6 mm/.test(await T("studio-wick-result").innerText()), "at 6 mm a day it lasts about 15 days");
    await set("studio-wick-depth", "40");
    R(/Holds about 346 L/.test(await T("studio-wick-result").innerText()), "a deeper reservoir holds more");
  });
  await guard("olla and olla count", async () => {
    await place("olla", 0.6, 0.4);
    R(/30–50 cm .*estimate/.test(await T("studio-olla").innerText()), "the olla says it waters about 30–50 cm, as an estimate");
    await place("raised_bed", 0.7, 0.7);
    R(/about 10–26/.test(await T("studio-olla-count").innerText()), "a 1.2 × 6 m raised bed shows how many ollas would cover it");
    await page.screenshot({ path: `${OUT}/water-beds-desktop.png` });
  });
  await guard("reload, Portuguese and phone", async () => {
    await page.waitForTimeout(800); await page.reload(); await T("studio-plan").waitFor({ timeout: 20000 });
    const saved = await page.evaluate(() => { let all = ""; for (let i = 0; i < localStorage.length; i++) all += localStorage.getItem(localStorage.key(i)); return all; });
    R(/"wicking_bed"/.test(saved) && /"olla"/.test(saved) && /"useMmPerDay":6/.test(saved), "the wicking bed, its water use and the olla are saved");
    await page.selectOption('[data-testid="language-switcher"]', "pt-PT").catch(() => page.selectOption('select:has(option[value="pt-PT"])', "pt-PT"));
    await page.waitForTimeout(300);
    await T("studio-tool-element").click();
    R(/Canteiro de capilaridade/.test(await page.locator('option[value="wicking_bed"]').innerText()), "the element list is in Portuguese");
    await page.setViewportSize({ width: 375, height: 812 }); await page.waitForTimeout(300);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    R(w <= 377, "no sideways scroll at 375 px", `${w}px`);
  });
  R(errs.length === 0, "no page or security-policy errors", errs.slice(0, 2).join(" | "));
  save("water-beds"); await browser.close(); process.exit(failed() ? 1 : 0);
})();
