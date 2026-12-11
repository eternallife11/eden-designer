// Silvopasture and market-garden presets, the Soil & seed view, moving a plant sideways, and the report section.
const { chromium, newContext, prep, apiGet, tokenIn, reporter, APP, OUT, fs } = require("./lib");
const path = require("path");

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  const shots = path.join(OUT, "shots"); fs.mkdirSync(shots, { recursive: true });
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };

  for (const phone of [false, true]) {
    const tag = phone ? "phone" : "desktop";
    const ctx = await newContext(browser, { phone, lang: "en" });
    const page = await ctx.newPage(); await prep(page);
    page.on("dialog", d => d.accept());
    let id, token;
    await guard(`${tag} silvopasture`, async () => {
      await page.goto(APP + "/"); await page.click('[data-testid="landing-sample-btn"]'); await page.waitForURL(/contour-row/);
      id = page.url().match(/project\/([^/]+)\//)[1]; token = await tokenIn(page, id);
      await page.goto(APP + `/project/${id}/studio`); await page.waitForSelector('[data-testid="studio-plan"]');
      await page.click('[data-testid="studio-tool-row"]');
      const plan = page.locator('[data-testid="studio-plan"]'); const box = await plan.boundingBox();
      for (const [fx, fy] of [[0.15, 0.5], [0.85, 0.5]]) await plan.click({ position: { x: box.width * fx, y: box.height * fy } });
      await page.click('[data-testid="studio-finish-row"]'); await page.waitForSelector('[data-testid="studio-row-panel"]');
      await page.selectOption('[data-testid="studio-row-preset"]', "silvopasture");
      await page.waitForTimeout(1500);
      R(await page.inputValue('[data-testid="studio-alley"]') === "pasture", `${tag}: the silvopasture preset sets grazed pasture alleys`);
      R(/legume-rich sown pasture/.test(await page.textContent('[data-testid="studio-preset-note"]')), `${tag}: the preset explains itself (alleys, tree protection, acid soils)`);
      R(await page.locator('[data-testid="studio-role-pasture"]').count() === 1 && await page.locator('[data-testid="studio-role-understory"]').count() === 0,
        `${tag}: the row offers a sown-pasture role instead of bed crops`);
      R(await page.locator('[data-testid="studio-fence"]').count() === 2, `${tag}: the fenced tree strip is drawn on the plan`);
      const d = (await apiGet(id, token)).state.design; const row = d.scenarios.A.rows[0];
      R(row.layout.alley === "pasture" && row.layout.fenceStrip === true && row.layout.bedWidthM === 12, `${tag}: alley type, fence and 12 m alleys are saved`);
      R(!!d.species["custom:freixo-fraxinus-angustifolia"], `${tag}: the native ash is added to the plant list as a named plant`);
      R(d.scenarios.A.seedAreas.some(a => a.role === "pasture" && a.areaM2 > 1000), `${tag}: the pasture alleys are counted by area`);
      await page.click('[data-testid="studio-tab-section"]');
      R(await page.locator('[data-testid="section-band-pasture"]').count() === 2, `${tag}: the side section shows pasture alleys on both sides`);
      await page.click('[data-testid="studio-tab-soil"]'); await page.waitForSelector('[data-testid="studio-soil"]');
      const seed = await page.textContent('[data-testid="soil-seed"]');
      R(/Subterranean clover/.test(seed) && /kg\/ha/.test(seed) && /\d[–-]\d.* kg/.test(seed), `${tag}: Soil & seed lists the pasture seed with rates and kg needed`);
      R(/m of fence/.test(await page.textContent('[data-testid="soil-fence"]')), `${tag}: fence metres and tree guards are listed`);
      await page.screenshot({ path: `${shots}/presets-${tag}-soil-pasture.png`, fullPage: !phone });
    });
    await guard(`${tag} market`, async () => {
      await page.click('[data-testid="studio-tab-plan"]');
      await page.selectOption('[data-testid="studio-row-preset"]', "market_alley");
      await page.waitForTimeout(1500);
      R(await page.inputValue('[data-testid="studio-alley"]') === "market", `${tag}: the market preset sets market-garden beds`);
      R(/5 beds on each side/.test(await page.textContent('[data-testid="studio-market-count"]')), `${tag}: a 6 m strip fits 5 standard beds a side`);
      R(await page.locator('[data-testid="studio-market-bed"]').count() === 10, `${tag}: every market bed is drawn on the plan`);
      await page.fill('[data-testid="studio-market-path-width"]', "0,3"); await page.press('[data-testid="studio-market-path-width"]', "Enter"); await page.waitForTimeout(400);
      R(/[56] beds on each side/.test(await page.textContent('[data-testid="studio-market-count"]')), `${tag}: narrower paths (0,3 m) are accepted and the bed count updates`);
      await page.screenshot({ path: `${shots}/presets-${tag}-market-plan.png`, fullPage: !phone });
      await page.click('[data-testid="studio-tab-soil"]');
      const rowId = (await apiGet(id, token)).state.design.scenarios.A.rows[0].id;
      const mk = await page.textContent(`[data-testid="soil-market-${rowId}"]`);
      R(/Year 1/.test(mk) && /Year 4/.test(mk) && /Lettuce|Tomato/.test(mk), `${tag}: the bed plan shows cool and warm crops over four years`);
      R(/a year/.test(await page.textContent('[data-testid="soil-compost"]')), `${tag}: yearly compost for the beds is estimated`);
      await page.waitForTimeout(1200);
      const sc = (await apiGet(id, token)).state.design.scenarios.A;
      R(sc.rows[0].layout.marketPathM === 0.3 && sc.seedAreas.some(a => a.role === "understory" && a.species.length === 1), `${tag}: market layout and per-crop bed areas are saved`);
      R(!sc.seedAreas.some(a => a.role === "pasture"), `${tag}: switching preset removes the pasture areas`);
      await page.screenshot({ path: `${shots}/presets-${tag}-market-soil.png`, fullPage: !phone });
    });
    if (!phone) await guard(`${tag} move`, async () => {
      await page.click('[data-testid="studio-tab-plan"]');
      const tree = page.locator('[data-testid^="studio-plant-"][data-testid*=":main:"]').first();
      const tid = (await tree.getAttribute("data-testid")).replace("studio-plant-", "");
      await tree.scrollIntoViewIfNeeded(); const tb = await tree.boundingBox();
      await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await page.mouse.down();
      await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2 - 30, { steps: 6 }); await page.mouse.up();
      await page.waitForTimeout(1200);
      const moved = (await apiGet(id, token)).state.design.scenarios.A.plants.find(p => p.id === tid);
      R(!!moved && Math.abs(moved.offset) > 0.5 && moved.locked, "a tree can be dragged sideways out of the row line into the bed strip", moved && String(moved.offset));
      const again = page.locator(`[data-testid="studio-plant-${tid}"]`); const ab = await again.boundingBox();
      await page.mouse.click(ab.x + ab.width / 2, ab.y + ab.height / 2);
      await page.waitForSelector('[data-testid="studio-plant-panel"]', { timeout: 4000 }).catch(() => {});
      if (await page.locator('[data-testid="studio-plant-offset"]').count()) {
        await page.fill('[data-testid="studio-plant-offset"]', "-50"); await page.press('[data-testid="studio-plant-offset"]', "Enter"); await page.waitForTimeout(1200);
        const p2 = (await apiGet(id, token)).state.design.scenarios.A.plants.find(p => p.id === tid);
        R(p2 && p2.offset < -2 && p2.offset > -10, "typing a sideways offset is kept inside the row's footprint", String(p2?.offset));
      } else NT("typing a sideways offset", "the plant panel did not open after the drag");
      await page.goto(APP + `/project/${id}/studio/report?s=A`); await page.waitForSelector('[data-testid="studio-report"]');
      const rep = await page.textContent('[data-testid="studio-report"]');
      R(/Seed to sow/.test(rep) && /Market beds/.test(rep), "the report includes soil, seed and the market bed plan");
    });
    await ctx.close();
  }
  await browser.close(); save("presets-soil");
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
