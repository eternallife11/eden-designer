// The one-click 10 m biomass example row: dry and moist versions, counts, side view, soil view, phone and Portuguese.
const { chromium, newContext, prep, reporter, APP, OUT, fs } = require("./lib");
const path = require("path");
(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const shots = path.join(OUT, "shots"); fs.mkdirSync(shots, { recursive: true });
  for (const [tag, phone, lang, note] of [["desktop-en", false, "en", /tree lucerne stands every metre/], ["phone-en", true, "en", /tree lucerne stands every metre/], ["desktop-pt", false, "pt-PT", /tagasaste a cada metro/], ["phone-pt", true, "pt-PT", /tagasaste a cada metro/]]) {
    const ctx = await newContext(browser, { phone, lang }); const page = await ctx.newPage(); await prep(page);
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    try {
      await page.goto(APP + "/#/"); await page.getByTestId("fd-new-syntropic").click(); await page.waitForURL(/project\//);
      await page.goto(page.url().replace(/(project\/[^/?]+).*/, "$1/studio")); await page.waitForSelector('[data-testid="studio-plan"]', { timeout: 20000 });
      await page.click('[data-testid="open-measured"]'); await page.waitForSelector('[data-testid="biomass-example"]');
      await page.getByTestId("biomass-example").scrollIntoViewIfNeeded(); await page.waitForTimeout(600); await page.screenshot({ path: path.join(shots, `biomass-${tag}-panel.png`) });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      R(over <= 0, `${tag}: no sideways scroll`, `${over}px`);
      await page.click('[data-testid="example-biomass_row_dry"]'); await page.waitForSelector('[data-testid="studio-row-panel"]');
      R(note.test(await page.textContent('[data-testid="studio-preset-note"]')), `${tag}: the dry row explains itself`);
      R(/10/.test(await page.textContent('[data-testid="studio-row-length"]')), `${tag}: the row is 10 m`);
      await page.waitForTimeout(700);
      const vb = (await page.getAttribute('[data-testid="studio-plan"]', "viewBox")).split(" ").map(Number);
      R(vb[2] < 40, `${tag}: the plan zooms in on the example`, `${vb[2].toFixed(1)} m wide`);
      const box = await page.getByTestId("studio-plan").boundingBox(), mid = box.y + box.height / 2, vh = page.viewportSize().height;
      R(mid > 100 && mid < vh - 50, `${tag}: the new row is in view`, `plan centre ${Math.round(mid)} of ${vh}`);
      await page.screenshot({ path: path.join(shots, `biomass-${tag}-dry.png`) });
      const grow = page.getByTestId("studio-stage-y3");
      if (await grow.isVisible().catch(() => false)) { await grow.click(); await page.getByTestId("studio-plan").scrollIntoViewIfNeeded(); await page.waitForTimeout(700); await page.screenshot({ path: path.join(shots, `biomass-${tag}-year3.png`) }); }
      await page.click('[data-testid="open-measured"]'); await page.click('[data-testid="example-biomass_row_moist"]'); await page.waitForTimeout(800);
      R(/Populus|poplar|choupo/i.test(await page.textContent('[data-testid="studio-row-panel"]')), `${tag}: the moist row uses poplar`);
      await page.screenshot({ path: path.join(shots, `biomass-${tag}-both.png`) });
      for (const v of ["section", "soil"]) {
        const b = page.locator(`[data-testid="studio-tab-${v}"]`);
        if (await b.count()) { await b.first().click(); await page.waitForTimeout(700); await page.screenshot({ path: path.join(shots, `biomass-${tag}-${v}.png`) }); }
        else R(false, `${tag}: ${v} tab found`);
      }
      R(!errors.length, `${tag}: no page errors`, errors.join(" | "));
    } catch (e) { R(false, tag, String(e.message).split("\n")[0]); await page.screenshot({ path: path.join(shots, `biomass-${tag}-fail.png`) }); }
    await ctx.close();
  }
  save("biomass-example"); await browser.close(); process.exit(failed() ? 1 : 0);
})();
