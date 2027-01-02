// Snap guides and live measurements: drag a bed beside another → guide lines, edges line up, the gap is shown;
// Alt or the Snap button places freely. Phone is Chromium touch emulation (390 px), not a real device.
//   node serve-static.js ../frontend/build-beta 3200 &  APP=http://127.0.0.1:3200 node snap-measure.js
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  for (const phone of [true, false]) {
    const tag = phone ? "390 (emulated touch)" : "1280 desktop";
    const ctx = await newContext(browser, { phone, lang: "en" });
    const page = await ctx.newPage(); await prep(page);
    const errors = []; page.on("pageerror", e => errors.push(String(e)));
    const t = (id) => page.getByTestId(id);
    const tap = (l) => phone ? l.tap() : l.click();
    const plan = t("studio-plan");
    const beds = page.locator('[data-element-type="raised_bed"]');
    const cdp = phone ? await ctx.newCDPSession(page) : null;
    const screen = (x, y) => plan.evaluate((svg, p) => { const q = svg.createSVGPoint(); q.x = p[0]; q.y = p[1]; const s = q.matrixTransform(svg.getScreenCTM()); return [s.x, s.y]; }, [x, y]);
    const centreScreen = async (i) => { const b = await beds.nth(i).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const tapAt = async ([x, y]) => { if (phone) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await page.waitForTimeout(250); };
    const select = async (i) => { if (await t("quick-done").count()) await tap(t("quick-done")); await plan.evaluate(el => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(200); await tapAt(await centreScreen(i)); };
    // Position in metres, read from the selection outline of the selected bed.
    const box = (i) => beds.nth(i).locator('rect[stroke="#bf5836"]').evaluate(r => ({ x: +r.getAttribute("x"), y: +r.getAttribute("y"), w: +r.getAttribute("width"), h: +r.getAttribute("height") }));
    // Drag bed i so that its top-left lands at (x, y) metres; returns what was on the canvas just before letting go.
    const drag = async (i, from, to, { alt = false } = {}) => {
      await plan.evaluate(el => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(200);
      const a = await centreScreen(i), o = await screen(from.x, from.y), n = await screen(to.x, to.y), b = [a[0] + n[0] - o[0], a[1] + n[1] - o[1]];
      const mid = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      if (phone) await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: a[0], y: a[1], id: 1 }] });
      else { if (alt) await page.keyboard.down("Alt"); await page.mouse.move(...a); await page.mouse.down(); }
      for (const k of [0.4, 0.8, 1]) { const [x, y] = mid(k); if (phone) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y, id: 1 }] }); else await page.mouse.move(x, y); }
      await page.waitForTimeout(200);
      const during = { guides: await t("studio-snap-guide").count(), gap: (await t("studio-gap").count()) ? (await t("studio-gap").textContent()).trim() : null };
      if (phone) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); else { await page.mouse.up(); if (alt) await page.keyboard.up("Alt"); }
      await page.waitForTimeout(250); during.after = await t("studio-snap-guide").count();
      return during;
    };
    try {
      await page.goto(`${APP}/#/design`, { waitUntil: "domcontentloaded" }); await plan.waitFor({ timeout: 30000 });
      for (let i = 0; i < 4; i++) await tap(page.getByRole("button", { name: "Zoom in" }).first());
      for (const [fx, fy] of [[0.35, 0.5], [0.65, 0.4]]) {
        await tap(t("open-layouts")); await tap(t("layout-raised_bed")); await plan.evaluate(el => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(200);
        const b = await plan.boundingBox(), position = { x: b.width * fx, y: b.height * fy }; await (phone ? plan.tap({ position }) : plan.click({ position })); await page.waitForTimeout(250);
      }
      await select(0); const A = await box(0); await select(1); let B = await box(1);
      R((await t("quick-area").textContent()).includes("7.2 m²"), `${tag}: the selected bed shows its area`, await t("quick-area").textContent());
      // Beside A, 0.9 m clear, tops 0.1 m out: the tops should line up.
      let d = await drag(1, B, { x: A.x + A.w + 0.9, y: A.y + 0.1 });
      await select(1); B = await box(1);
      R(d.guides > 0 && Math.abs(B.y - A.y) < 0.001, `${tag}: a guide appears and the bed lines up with its neighbour`, `guides ${d.guides}, tops differ ${(B.y - A.y).toFixed(3)} m`);
      const gap = B.x - A.x - A.w;
      R(d.gap === `${Math.round(gap * 10) / 10} m` && gap > 0.6, `${tag}: the clear distance is shown while dragging`, `shown ${d.gap}, actual ${gap.toFixed(2)}`);
      R(d.after === 0 && await t("studio-gap").count() === 1, `${tag}: guides clear on release; the distance stays while selected`);
      await page.screenshot({ path: `${OUT}/snap-measure-${phone ? 390 : 1280}.png` });
      if (!phone) {
        d = await drag(1, B, { x: B.x, y: A.y + 0.23 }, { alt: true }); await select(1); const C = await box(1);
        R(d.guides === 0 && Math.abs(C.y - A.y - 0.23) < 0.06, `${tag}: holding Alt places the bed freely`, `${(C.y - A.y).toFixed(3)} m`);
        B = C;
      }
      await select(1); await tap(t("quick-snap"));
      d = await drag(1, B, { x: B.x, y: A.y + 0.4 }); await select(1); const D = await box(1);
      R(d.guides === 0 && Math.abs(D.y - A.y - 0.4) < 0.06, `${tag}: with Snap off the bed goes where it is put`, `${(D.y - A.y).toFixed(3)} m`);
      await page.waitForFunction(() => /^Saved$/.test(document.querySelector("[data-testid=studio-status]")?.textContent.trim() || ""), null, { timeout: 15000 });
      await page.reload({ waitUntil: "domcontentloaded" }); await plan.waitFor({ timeout: 20000 }); await beds.nth(1).waitFor(); await page.waitForTimeout(800);
      await select(1);
      R(await t("quick-snap").getAttribute("aria-pressed") === "false" && Math.abs((await box(1)).y - D.y) < 0.001, `${tag}: position and the Snap choice survive reopening`);
      R(errors.length === 0, `${tag}: no page errors`, errors.join(" | "));
    } catch (e) { R(false, `${tag}: snap and measure flow`, String(e).slice(0, 400)); await page.screenshot({ path: `${OUT}/snap-measure-${phone ? 390 : 1280}-fail.png` }).catch(() => {}); }
    await ctx.close();
  }
  await browser.close();
  save("snap-measure");
  process.exit(failed() ? 1 : 0);
})();
