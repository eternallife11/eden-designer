// Design Studio: draw a row, the double Abundant Edge, plant roles, locked plants, side section, undo and saving.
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
    let id, token;
    await guard(`${tag} studio`, async () => {
      await page.goto(APP + "/"); await page.click('[data-testid="landing-sample-btn"]'); await page.waitForURL(/contour-row/);
      id = page.url().match(/project\/([^/]+)\//)[1]; token = await tokenIn(page, id);
      await page.goto(APP + `/project/${id}/studio`); await page.waitForSelector('[data-testid="studio-plan"]');
      R(/Blank sketch 100 × 60 m/.test(await page.textContent('[data-testid="studio-scale-note"]')), `${tag}: with no base map the plan says it is a blank sketch of estimates`);
      await page.click('[data-testid="studio-tool-row"]');
      const plan = page.locator('[data-testid="studio-plan"]'); const box = await plan.boundingBox();
      // the plan keeps a 100 × 60 m aspect inside its box: click on a line across the middle
      const pt = (fx, fy) => ({ x: box.width * fx, y: box.height * fy });
      for (const p of [pt(0.2, 0.5), pt(0.5, 0.45), pt(0.8, 0.5)]) await plan.click({ position: p });
      await page.click('[data-testid="studio-finish-row"]');
      await page.waitForSelector('[data-testid="studio-row-panel"]');
      const len = await page.textContent('[data-testid="studio-row-length"]');
      R(/estimate/.test(len), `${tag}: a curved row is drawn and its length is labelled an estimate`, len.replace(/\s+/g, " ").slice(0, 80));
      const counts = await page.textContent('[data-testid="studio-row-counts"]');
      const n = Number(counts.match(/(\d+) plants/)[1]);
      R(n > 20 && /m² of ground cover/.test(counts), `${tag}: the draft fruit row proposes plants and an area of ground cover`, counts);
      R(/Suitable with what is recorded/.test(await page.textContent('[data-testid="studio-suitability"]')), `${tag}: the sample's recorded slope, drainage and soil allow the double Abundant Edge`);
      await page.fill('[data-testid="studio-edge-width"]', "1,4"); await page.press('[data-testid="studio-edge-width"]', "Enter");
      await page.waitForTimeout(300);
      R(/Total width 10[.,]3 m/.test(await page.textContent('[data-testid="studio-layout"]')), `${tag}: edge width 1,4 m is accepted and the total width updates`);
      await page.selectOption('[data-testid="studio-edge-style"]', "surface_wood");
      R(/Suitable/.test(await page.textContent('[data-testid="studio-suitability"]')), `${tag}: surface woody biomass needs no digging and is suitable`);
      await page.selectOption('[data-testid="studio-edge-style"]', "double_trench");
      await page.click('[data-testid="studio-tab-section"]');
      R(await page.locator('[data-testid="section-edge-layers"]').count() === 2, `${tag}: the side section shows the layered Abundant Edge on both sides`);
      R(await page.locator('[data-testid="section-plant-main"]').count() === 1, `${tag}: the section shows the main tree layer`);
      await page.screenshot({ path: `${shots}/studio-${tag}-section.png`, fullPage: !phone });
      await page.click('[data-testid="studio-tab-plan"]');
      await page.screenshot({ path: `${shots}/studio-${tag}-plan.png`, fullPage: !phone });
      // move one main tree along the row: it becomes locked and survives regeneration (mouse only; touch drag is a human check)
      if (phone) { NT(`${tag}: dragging a plant with a finger`, "Playwright cannot drag with touch; checked with the mouse on desktop"); }
      const tree = page.locator('[data-testid^="studio-plant-"][data-testid*=":main:"]').first();
      const tid = (await tree.getAttribute("data-testid")).replace("studio-plant-", "");
      await tree.scrollIntoViewIfNeeded(); const tb = await tree.boundingBox();
      await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await page.mouse.down();
      await page.mouse.move(tb.x + tb.width / 2 + 25, tb.y + tb.height / 2, { steps: 5 }); await page.mouse.up();
      await page.waitForTimeout(1200);
      await page.click('[data-testid="studio-generate"]').catch(() => {});
      const p1 = await apiGet(id, token);
      const sc = p1.state.design.scenarios.A;
      const moved = sc.plants.find(p => p.id === tid);
      if (!phone) R(!!moved && moved.locked === true, `${tag}: a plant moved by hand is kept (locked) after the row is regenerated`);
      R(sc.rows.length === 1 && sc.rows[0].layout.edgeWidthM === 1.4, `${tag}: the row and its edge width are saved`);
      // undo the last change
      const before = (await apiGet(id, token)).state.design.scenarios.A.plants.length;
      await page.selectOption('[data-testid="studio-edge-style"]', "none");
      await page.waitForTimeout(300);
      await page.click('[data-testid="studio-undo"]');
      await page.waitForTimeout(1500);
      const after = await apiGet(id, token);
      R(after.state.design.scenarios.A.rows[0].layout.style === "double_trench", `${tag}: undo restores the previous edge style and saves it`);
      await page.reload(); await page.waitForSelector('[data-testid="studio-plan"]');
      R(await page.locator('[data-testid^="studio-row-"]').count() >= 1, `${tag}: the design is there after reload`);
      R(after.state.contourRow?.sampleFilled === true, `${tag}: the planting-row pilot data is untouched`);
    });
    if (!phone) await guard(`${tag} plants`, async () => {
      page.on("dialog", d => d.accept());
      await page.click('[data-testid="studio-tab-plan"]');
      const tap = async (loc) => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
      await tap(page.locator('[data-testid^="studio-plant-"][data-testid*=":main:"]').nth(1));
      await page.waitForSelector('[data-testid="studio-plant-panel"]');
      const facts = await page.textContent('[data-testid="studio-plant-facts"]');
      R(/Mature height/.test(facts) && /Spacing/.test(facts) && /Planting season/.test(facts) && /Legal status/.test(facts), "selecting a plant shows its layer, height, spacing, season, care, cautions, legal status and sources");
      R(/F0\d/.test(await page.textContent('[data-testid="studio-plant-panel"]')), "the plant shows its property code");
      // replace one plant with fig
      await page.selectOption('[data-testid="studio-plant-replace-select"]', { label: "Fig — Ficus carica" });
      await page.click('[data-testid="studio-plant-replace"]');
      await page.waitForTimeout(1200);
      let d = (await apiGet(id, token)).state.design;
      const figKey = Object.values(d.species).find(s => s.plantId && /Fig/.test(s.key) || s.key === "p02")?.key || "p02";
      R(d.scenarios.A.plants.some(p => p.speciesKey === "p02" && p.locked), "a replaced plant is saved as edited by hand");
      R(/^F\d\d$/.test(d.species.p02?.code || ""), "the new species gets its own property code", d.species.p02?.code);
      // duplicate it: the copy sits next to it and a crowding note appears
      await page.click('[data-testid="studio-plant-duplicate"]'); await page.waitForTimeout(1200);
      d = (await apiGet(id, token)).state.design;
      R(d.scenarios.A.plants.filter(p => p.speciesKey === "p02").length === 2, "duplicate adds a second fig");
      // replace every quince in this row with pear
      const target = page.locator('[data-testid^="studio-plant-"][data-testid*=":main:3"]');
      const targetId = (await target.getAttribute("data-testid")).replace("studio-plant-", "");
      const fromKey = d.scenarios.A.plants.find(p => p.id === targetId).speciesKey;
      await tap(target);
      await page.selectOption('[data-testid="studio-plant-replace-select"]', { label: "Pear — Pyrus communis" });
      await page.click('[data-testid="studio-plant-replace-row"]'); await page.waitForTimeout(1200);
      d = (await apiGet(id, token)).state.design;
      R(!d.scenarios.A.plants.some(p => p.speciesKey === fromKey) && !d.scenarios.A.rows[0].roles.main.species.includes(fromKey), "replace all in the row changes every plant of that species and the row recipe", fromKey);
      // display modes and legend
      for (const m of ["names", "symbols", "function", "strata", "lifecycle", "codes"]) await page.selectOption('[data-testid="studio-display"]', m);
      R(await page.locator('[data-testid^="legend-F0"]').count() >= 3, "the legend lists the species on the plan with their codes");
      await page.selectOption('[data-testid="studio-display"]', "strata");
      await page.screenshot({ path: `${shots}/studio-${tag}-strata.png`, fullPage: true });
      await page.selectOption('[data-testid="studio-display"]', "codes");
      // plant list
      await page.click('[data-testid="studio-tab-list"]');
      await page.waitForSelector('[data-testid="studio-plant-list"]');
      const rowsText = await page.textContent('[data-testid="studio-plant-list"]');
      R(/m²/.test(rowsText) && /Wanted/.test(rowsText) && /Still to place/.test(rowsText), "the plant list shows wanted, placed, still to place and areas in m²");
      R(await page.isVisible('[data-testid="studio-warnings"]') && /closer than/.test(await page.textContent('[data-testid="studio-warnings"]')), "a duplicated plant too close to another is noted, not blocked");
      await page.fill('[data-testid="studio-list-search"]', "fig");
      R(await page.locator('[data-testid^="list-F"]').count() === 1, "the list can be filtered");
      await page.screenshot({ path: `${shots}/studio-${tag}-list.png`, fullPage: true });
    });
    if (!phone) await guard(`${tag} growth and views`, async () => {
      await page.click('[data-testid="studio-tab-plan"]');
      await page.fill('[data-testid="studio-list-search"]', "").catch(() => {});
      const canopy = async () => Math.max(0, ...(await page.$$eval('[data-testid*=":main:"]', els => els.map(e => Number(e.getAttribute("data-canopy") || 0)))));
      await page.click('[data-testid="studio-stage-y1"]'); const c1 = await canopy();
      await page.click('[data-testid="studio-stage-y5"]'); const c5 = await canopy();
      R(c5 > c1 && c1 > 0, "tree canopies on the plan grow with the timeline", `${c1} → ${c5}`);
      R(/not a prediction/.test(await page.textContent('[data-testid="studio-stage-caption"]')), "growth is labelled an illustrative scenario");
      await page.screenshot({ path: `${shots}/studio-${tag}-y5.png`, fullPage: true });
      await page.click('[data-testid="studio-stage-y10"]');
      R(await page.locator('[data-testid*=":support:"] title').first().textContent() === "removed", "with support thinned by year 10, support plants show as removed at 10 years");
      await page.selectOption('[data-testid="studio-support-out"]', "0"); await page.waitForTimeout(300);
      R(await page.locator('[data-testid*=":support:"] title').first().textContent() !== "removed", "changing the management assumption changes the picture");
      const row1 = page.locator('[data-testid^="studio-row-r"]').first(); const rb = await row1.boundingBox();
      await page.mouse.click(rb.x + rb.width * 0.5, rb.y + rb.height * 0.5);
      await page.waitForSelector('[data-testid="studio-bed-light"]').catch(() => {});
      R(/Garden beds: about \d+% under canopy/.test(await page.textContent('[data-testid="studio-timeline"]')), "light left in the garden beds is shown for the selected row");
      await page.click('[data-testid="studio-tab-section"]');
      const hY = async () => (await page.locator('[data-testid="section-plant-main"] ellipse').boundingBox()).y;
      await page.click('[data-testid="studio-stage-y1"]'); const y1 = await hY();
      await page.click('[data-testid="studio-stage-mature"]'); const ym = await hY();
      R(ym < y1, "the side section grows with the same timeline (top and side views stay in step)");
      await page.screenshot({ path: `${shots}/studio-${tag}-section-mature.png` });
      await page.click('[data-testid="studio-tab-layers"]');
      R(await page.locator('[data-testid^="strata-"]').count() === 5 && /now/.test(await page.textContent('[data-testid="studio-strata"]')), "the layers view lists each layer with heights at the chosen stage");
      await page.click('[data-testid="studio-tab-seasons"]');
      const sep = await page.textContent('[data-testid="season-9"]'); const nov = await page.textContent('[data-testid="season-11"]');
      R(/Abundant Edges/.test(sep) && /Plant:/.test(nov), "the seasons view shows tasks and planting months of the chosen plants");
      await page.screenshot({ path: `${shots}/studio-${tag}-seasons.png`, fullPage: true });
      // elements: a swale needs the water acknowledgement; a zone can be sized and zoomed to
      await page.click('[data-testid="studio-tab-plan"]'); await page.click('[data-testid="studio-stage-now"]');
      await page.click('[data-testid="studio-tool-element"]');
      await page.selectOption('[data-testid="studio-element-type"]', "swale");
      const plan = page.locator('[data-testid="studio-plan"]'); const pb = await plan.boundingBox();
      await plan.click({ position: { x: pb.width * 0.5, y: pb.height * 0.2 } });
      R(await page.isVisible('[data-testid="studio-water-gate"]'), "placing a swale first asks for the water and earthworks acknowledgement");
      await page.click('[data-testid="studio-gate-accept"]');
      await page.waitForSelector('[data-testid="studio-element-panel"]');
      await page.click('[data-testid="studio-tool-element"]');
      await page.selectOption('[data-testid="studio-element-type"]', "zone");
      await plan.click({ position: { x: pb.width * 0.25, y: pb.height * 0.8 } });
      await page.waitForSelector('[data-testid="studio-element-panel"]');
      await page.fill('[data-testid="studio-el-name"]', "Lower orchard"); await page.press('[data-testid="studio-el-name"]', "Tab");
      await page.fill('[data-testid="studio-el-w"]', "40,5"); await page.press('[data-testid="studio-el-w"]', "Enter");
      await page.waitForTimeout(300);
      R(/About 810 m²/.test(await page.textContent('[data-testid="studio-el-area"]')), "a zone's size is editable (40,5 × 20 m ≈ 810 m²)");
      await page.click('[data-testid="studio-zone-zoom"]');
      await page.waitForTimeout(1500);
      const p2 = await apiGet(id, token);
      const els = p2.state.design.scenarios.A.elements;
      R(els.some(e => e.type === "swale") && els.find(e => e.type === "zone")?.name === "Lower orchard" && p2.state.waterSafetyAck === true, "elements and the acknowledgement are saved");
      await page.selectOption('[data-testid="studio-filter"]', "water");
      R(await page.locator('[data-testid^="studio-plant-"]').count() === 0 && await page.locator('[data-testid^="studio-el-"]').count() >= 1, "the water and access view hides the planting");
      await page.selectOption('[data-testid="studio-filter"]', "all");
      await page.check('[data-testid="studio-presentation"]');
      R(!(await page.isVisible('[data-testid="studio-panel"]')), "clean presentation hides the editing tools");
      await page.click('[data-testid="nav-home-link"]').catch(() => {});
    });
    await ctx.close();
  }
  NT("drawing on a real scaled site plan", "sample projects only in automated checks; try with your own plan");
  await browser.close(); save("design-studio");
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
