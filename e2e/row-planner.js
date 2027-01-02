// Plan food forest rows: opens straight from the front door, circles, search, own plant, invasive check, rows on the plan.
const { chromium, newContext, prep, reporter, APP, OUT, fs } = require("./lib");
const path = require("path");
(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const shots = path.join(OUT, "shots"); fs.mkdirSync(shots, { recursive: true });
  for (const phone of [false, true]) for (const lang of ["en", "pt-PT"]) {
    const tag = `${phone ? "phone" : "desktop"}-${lang}`, pt = lang !== "en";
    const ctx = await newContext(browser, { phone, lang }); const page = await ctx.newPage(); await prep(page);
    const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("dialog", d => d.accept());
    const t = (id) => page.getByTestId(id), txt = (id) => t(id).innerText();
    const shot = (n, full) => page.screenshot({ path: path.join(shots, `${tag}-${n}.png`), fullPage: !!full });
    try {
      await page.goto(APP + "/#/"); await t("fd-new-syntropic").click(); await t("row-planner").waitFor({ timeout: 20000 });
      R(true, `${tag}: Syntropic food forest opens straight in the row planner`);
      await page.waitForTimeout(900);
      R(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 0, `${tag}: no sideways scroll`);
      R(/10 (Tree lucerne|Tagasaste)/.test(await txt("pl-counts")) && /60 m²/.test(await txt("pl-counts")), `${tag}: a 10 m dry row is ready`, await txt("pl-counts"));
      // petals never overlap each other or the centre, and are big enough to tap
      for (const [c, groups] of [["support", ["trees", "shrubs", "soft"]], ["cover", ["living", "winter", "summer"]]]) {
        await t(`pl-circle-${c}`).click();
        for (const g of groups) {
          await t(`pl-group-${g}`).click(); await page.waitForTimeout(850);
          const bad = await page.evaluate(() => { const b = [...document.querySelectorAll(".eden-petal")].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width, e.scrollHeight > e.clientHeight + 3 ? e.innerText : ""]; });
            const near = b.some((p, i) => b.some((q, j) => j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < p[2] - 1)); return { n: b.length, near, small: b.some(p => p[2] < 44), cut: b.map(p => p[3]).filter(Boolean) }; });
          R(!bad.near && !bad.small && !bad.cut.length, `${tag}: ${g} circle is clear`, JSON.stringify(bad));
          await t("pl-wheel").scrollIntoViewIfNeeded(); await shot(`circle-${g}`);
        }
      }
      // ground and winter change the suggestion and the notes
      await t("pl-ground-W").click(); R(/10 (Black poplar|Choupo-negro)/.test(await txt("pl-counts")), `${tag}: moist ground suggests poplar every metre`);
      await t("pl-density-mixed").click(); R(/\b4 (Black poplar|Choupo-negro)/.test(await txt("pl-counts")), `${tag}: a mixed row spaces poplar 2.5 m apart`);
      await t("pl-density-starter").click(); await t("pl-ground-D").click(); await t("pl-circle-support").click();
      await t("pl-group-trees").click(); await page.waitForTimeout(700); await page.locator(".eden-petal").nth(2).click();
      R(await t("pl-warn").isVisible(), `${tag}: poplar on dry ground explains why it may struggle`);
      await page.locator(".eden-petal").nth(2).click();
      // search, own plant, invasive check
      await t("pl-circle-cover").click(); await t("pl-group-living").click();
      await t("pl-search").fill(pt ? "orégãos" : "oregano"); await t("pl-results").locator("button").first().click();
      R(/Oregano|Orégãos/.test(await txt("pl-summary")), `${tag}: search finds and adds a plant`);
      await t("pl-search").fill("Consoada da avó"); await t("pl-own").click();
      R(/Consoada da avó/.test(await txt("pl-summary")), `${tag}: a plant of your own is added`);
      await t("pl-search").fill("Carpobrotus edulis"); await t("pl-own").click();
      R(await t("pl-blocked").isVisible(), `${tag}: an invasive plant is not added`);
      await t("pl-search").fill("");
      // wrong size, then three rows of 20 m with a thick edge
      await t("pl-length").fill("900"); R(await t("pl-size").isVisible() && await t("pl-add").isDisabled(), `${tag}: too long is explained`);
      await t("pl-length").fill("20"); await t("pl-rows").fill("3"); await t("pl-edge-high").click();
      await t("pl-summary").scrollIntoViewIfNeeded(); await shot("summary");
      const before = await txt("pl-counts"); R(/60 (Tree lucerne|Tagasaste)/.test(before), `${tag}: 3 rows of 20 m count 60 support trees`, before);
      await t("pl-add").click(); await t("studio-row-panel").waitFor(); await page.waitForTimeout(900);
      const rows = await page.locator('[data-testid="studio-plan"] [data-testid^="studio-row-"]').count(); R(rows === 3, `${tag}: three rows on the plan`, String(rows));
      const b = await t("studio-plan").boundingBox(), mid = b.y + b.height / 2, vh = page.viewportSize().height; R(mid > 100 && mid < vh - 50, `${tag}: the rows are in view`, `${Math.round(mid)}/${vh}`);
      await shot("plan");
      await page.waitForTimeout(1500); await page.reload(); await t("studio-plan").waitFor(); await page.waitForTimeout(600);
      R(await page.locator('[data-testid="studio-plan"] [data-testid^="studio-row-"]').count() === 3 && !(await t("row-planner").isVisible().catch(() => false)), `${tag}: saved, and the planner stays closed after a reload`);
      await t("studio-tab-soil").click(); await page.waitForTimeout(400);
      R(/Consoada da avó/.test(await page.locator("body").innerText()), `${tag}: your own plant keeps its name`);
      R(!errors.length, `${tag}: no page errors`, errors.join(" | "));
    } catch (e) { R(false, tag, String(e.message).split("\n")[0]); await shot("fail"); }
    await ctx.close();
  }
  save("row-planner"); await browser.close(); process.exit(failed() ? 1 : 0);
})();
