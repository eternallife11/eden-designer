// Touch editing (Jan 2027): add → select → resize → turn ±45°/90°, rotate handle and two fingers → undo → save and reopen.
// Phone is Chromium touch emulation (390 px, CDP touch events), not a real device.
//   node serve-static.js ../frontend/build-beta 3200 &  APP=http://127.0.0.1:3200 node touch-edit.js
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");
const H = (p) => `${APP}/#${p}`;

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
    const at = async (fx, fy) => { const b = await plan.boundingBox(); const position = { x: b.width * fx, y: b.height * fy }; await (phone ? plan.tap({ position }) : plan.click({ position })); };
    const rot = async () => { await page.waitForTimeout(150); return Number((await t("quick-rot").inputValue()).replace(",", ".")); };
    const vb = () => plan.getAttribute("viewBox");
    const settled = () => page.waitForFunction(() => /^Saved$/.test(document.querySelector("[data-testid=studio-status]")?.textContent.trim() || ""), null, { timeout: 15000 });
    try {
      await page.goto(H("/design"), { waitUntil: "domcontentloaded" }); await plan.waitFor({ timeout: 30000 });
      // 1. Add a market bed, deselect, then tap it to select.
      await tap(t("open-layouts")); await tap(t("layout-raised_bed")); await plan.scrollIntoViewIfNeeded(); await at(0.4, 0.5);
      const bed = page.locator('[data-element-type="raised_bed"]').first(); await bed.waitFor();
      await tap(t("quick-done")); R(!(await t("quick-edit").count()), `${tag}: Done closes the quick edit`);
      await plan.scrollIntoViewIfNeeded(); const bb = await bed.boundingBox();
      if (phone) await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
      await t("quick-edit").waitFor();
      // 2. The controls sit right above the canvas, and both are on screen together.
      const qe = await t("quick-edit").boundingBox(), pb = await plan.boundingBox(), vh = page.viewportSize().height, b2 = await bed.boundingBox();
      R(qe.y >= 0 && qe.y + qe.height <= vh && b2.y + b2.height <= vh && b2.y >= qe.y + qe.height && qe.y + qe.height <= pb.y + pb.height && qe.y + qe.height >= pb.y - 4 - qe.height, `${tag}: size and turn controls sit at the top of the canvas, with the selected bed in view below them`, `controls ${Math.round(qe.y)}–${Math.round(qe.y + qe.height)} px, bed at ${Math.round(b2.y)} px, screen ${vh}`);
      R(await t("quick-w").count() === 1 && await t("quick-h").count() === 1 && !(await t("quick-r").count()), `${tag}: a rectangular bed shows width and length only`);
      // 3. Resize.
      await t("quick-w").fill("3"); await t("quick-w").blur(); await t("quick-h").fill("8"); await t("quick-h").blur(); await page.waitForTimeout(200);
      R(await t("quick-w").inputValue() === "3" && await t("quick-h").inputValue() === "8", `${tag}: resized to 3 × 8 m`);
      // 4. Turn with the buttons.
      await tap(t("quick-rot+90")); R(await rot() === 90, `${tag}: ↻90° turns it to 90°`, String(await rot()));
      await tap(t("quick-rot+45")); await tap(t("quick-rot-45")); await tap(t("quick-rot-90")); await tap(t("quick-rot-45"));
      R(await rot() === 315, `${tag}: ↻45° ↺45° ↺90° ↺45° ends at 315°`, String(await rot()));
      await t("quick-rot").fill("0"); await t("quick-rot").blur();
      // 5. Free rotation.
      // Zoom in on the bed first, as a person would, then centre the plan on screen.
      for (let i = 0; i < 4; i++) await tap(page.getByRole("button", { name: "Zoom in" }).first()).catch(() => {});
      await plan.evaluate(el => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(300);
      if (!(await bed.boundingBox()) || (await bed.boundingBox()).y < 0) await bed.scrollIntoViewIfNeeded();
      const view0 = await vb(); const c = await bed.boundingBox(), cx = c.x + c.width / 2, cy = c.y + c.height / 2;
      if (phone) {
        // Two fingers on the bed, turned a quarter of the way around their midpoint.
        const cd = await ctx.newCDPSession(page); const r = 30, pts = (a) => [{ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, id: 1 }, { x: cx - Math.cos(a) * r, y: cy - Math.sin(a) * r, id: 2 }];
        await cd.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [pts(0)[0]] });
        await cd.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(0) });
        for (let i = 1; i <= 6; i++) await cd.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts((Math.PI / 6) * i / 6) });
        await cd.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        const d = await rot(); R(d >= 25 && d <= 35 && await vb() === view0, `${tag}: two fingers on the bed turn it about 30° and the plan does not zoom or move`, `${d}°`);
        // Two fingers away from the bed still zoom the plan.
        const p2 = await plan.boundingBox(), zx = p2.x + p2.width * 0.85, zy = p2.y + p2.height * 0.2;
        await cd.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: zx - 10, y: zy, id: 3 }] });
        await cd.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: zx - 10, y: zy, id: 3 }, { x: zx + 10, y: zy, id: 4 }] });
        for (let i = 1; i <= 5; i++) await cd.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: zx - 10 - i * 8, y: zy, id: 3 }, { x: zx + 10 + i * 8, y: zy, id: 4 }] });
        await cd.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        R(await vb() !== view0 && await rot() === d, `${tag}: two fingers away from the bed zoom the plan and leave the bed alone`);
      } else {
        // Drag the ↻ handle to the right of the bed's centre: it points east, a 90° turn.
        const h = await t("studio-rotate-handle").boundingBox();
        await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await page.mouse.down();
        await page.mouse.move(cx + 60, cy - 30, { steps: 4 }); await page.mouse.move(cx + 80, cy, { steps: 4 }); await page.mouse.up();
        const d = await rot(); R(Math.abs(d - 90) <= 2 && await vb() === view0, `${tag}: dragging the ↻ handle turns the bed freely and the plan stays put`, `${d}°`);
      }
      const turned = await rot();
      // 6. Undo takes back the last turn only.
      await tap(t("studio-undo")); await page.waitForTimeout(200);
      R(await rot() === 0, `${tag}: Undo takes back the free turn in one step`, String(await rot()));
      await tap(t("studio-redo")); await page.waitForTimeout(200);
      R(await rot() === turned, `${tag}: Redo puts it back`, String(await rot()));
      // 7. A round keyhole shows its radius and turns too.
      await settled(); await tap(t("open-layouts")); await tap(t("layout-keyhole")); await plan.scrollIntoViewIfNeeded(); await at(0.8, 0.8);
      await page.locator('[data-element-type="keyhole"]').first().waitFor();
      R(await t("quick-r").count() === 1 && !(await t("quick-w").count()), `${tag}: a keyhole shows its radius only`);
      await t("quick-r").fill("2.5"); await t("quick-r").blur(); await tap(t("quick-rot+90"));
      // 8. Save and reopen.
      await settled(); await page.reload({ waitUntil: "domcontentloaded" }); await plan.waitFor({ timeout: 20000 }); await bed.waitFor();
      // The page settles (fonts, panels) for a moment after a reload; tap once it has stopped moving.
      await plan.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
      for (let i = 0; i < 2 && !(await t("quick-edit").count()); i++) { const b3 = await bed.boundingBox();
        if (phone) await page.touchscreen.tap(b3.x + b3.width / 2, b3.y + b3.height / 2); else await page.mouse.click(b3.x + b3.width / 2, b3.y + b3.height / 2);
        await page.waitForTimeout(400); }
      await t("quick-edit").waitFor({ timeout: 5000 });
      R(await t("quick-w").inputValue() === "3" && await t("quick-h").inputValue() === "8" && await rot() === turned, `${tag}: after reopening the bed is still 3 × 8 m at ${turned}°`);
      await page.screenshot({ path: `${OUT}/touch-edit-${phone ? 390 : 1280}.png` });
      R(errors.length === 0, `${tag}: no page errors`, errors.join(" | "));
    } catch (e) { R(false, `${tag}: touch edit flow`, String(e).slice(0, 400)); await page.screenshot({ path: `${OUT}/touch-edit-${phone ? 390 : 1280}-fail.png` }).catch(() => {}); }
    await ctx.close();
  }
  await browser.close();
  save("touch-edit");
  process.exit(failed() ? 1 : 0);
})();
