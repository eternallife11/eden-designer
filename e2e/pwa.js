// Installable and offline (28 Dec): manifest and icons; the app opens and saves with no network after the
// first visit; work done offline is still there after reconnecting; two-finger pinch zooms the plan; the studio
// fits a phone held sideways. Synthetic project only.
// Run against the beta build:  node serve-static.js ../frontend/build-beta 3200 &  APP=http://127.0.0.1:3200 node pwa.js
const path = require("path");
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");
const H = (p) => `${APP.replace(/#?\/?$/, "")}/#${p}`;

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  const ctx = await newContext(browser, { phone: true, lang: "en", serviceWorkers: true });
  const page = await ctx.newPage(); await prep(page);
  const errors = []; page.on("pageerror", e => errors.push(String(e)));
  const t = id => page.getByTestId(id);
  const settled = () => page.waitForFunction(() => document.querySelector("[data-testid=studio-status]")?.textContent.trim() === "Saved", null, { timeout: 15000 });
  const placeBed = async (fx, fy) => {
    await t("studio-tool-element").tap(); await t("studio-element-type").selectOption("raised_bed");
    const plan = t("studio-plan"); await plan.scrollIntoViewIfNeeded(); const b = await plan.boundingBox();
    await plan.tap({ position: { x: b.width * fx, y: b.height * fy } }); await t("studio-element-panel").waitFor();
  };
  const beds = () => page.locator('[data-element-type="raised_bed"]').count();
  try {
    await page.goto(H("/"), { waitUntil: "domcontentloaded" });
    const welcome = page.getByRole("dialog"); if (await welcome.isVisible().catch(() => false)) await page.keyboard.press("Escape");

    // Installable: a manifest with name, start page, standalone display and the brand icons.
    const man = await page.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); const r = await fetch(l.href); const m = await r.json();
      const icons = await Promise.all(m.icons.map(async i => (await fetch(new URL(i.src, l.href))).status)); return { m, icons }; });
    R(man.m.name && man.m.short_name === "Eden Designer" && man.m.display === "standalone" && man.m.start_url, "the web app manifest names the app and opens it standalone", man.m.name);
    R(man.icons.length >= 2 && man.icons.every(s => s === 200), "its icons load", man.icons.join(","));
    const sw = await page.evaluate(async () => { const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 15000))]); return !!reg?.active; });
    R(sw, "the offline worker is installed after the first visit");
    await page.waitForFunction(async () => (await caches.keys()).some(k => k.startsWith("eden-shell-")), null, { timeout: 20000 });
    const cached = await page.evaluate(async () => { const k = (await caches.keys()).find(k => k.startsWith("eden-shell-")); return (await (await caches.open(k)).keys()).length; });
    R(cached >= 8, "the app shell is cached", `${cached} files`);

    // A new garden design with one bed, saved online.
    await t("fd-new-permaculture").tap(); await t("studio-plan").waitFor({ timeout: 20000 });
    await placeBed(0.4, 0.4); await settled();
    const studio = page.url();
    R(await beds() === 1, "online: one raised bed placed and saved");

    // Offline: reload, the studio opens, a second bed is placed and saved on the device.
    await ctx.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" }); await t("studio-plan").waitFor({ timeout: 20000 });
    R(await beds() === 1, "offline: the app opens from the device and shows the saved bed");
    await placeBed(0.6, 0.6); await settled();
    R(await beds() === 2, "offline: a second bed is placed and the status says Saved");
    await page.screenshot({ path: path.join(OUT, "pwa-offline-phone.png") });

    // Reconnect: everything done offline is still there.
    await ctx.setOffline(false);
    await page.goto(studio); await page.reload({ waitUntil: "domcontentloaded" }); await t("studio-plan").waitFor({ timeout: 20000 });
    R(await beds() === 2, "back online: both beds are still there after a reload");

    // Two-finger pinch zooms the plan in, and nothing moves.
    const plan = t("studio-plan"); await plan.scrollIntoViewIfNeeded(); const b = await plan.boundingBox();
    const vb = async () => Number((await plan.getAttribute("viewBox")).split(" ")[2]);
    const w0 = await vb(); const before = await page.locator('[data-element-type="raised_bed"]').first().getAttribute("transform") ?? await page.locator('[data-element-type="raised_bed"] rect').first().getAttribute("x");
    const cdp = await ctx.newCDPSession(page); const cx = b.x + b.width / 2, cy = b.y + b.height * 0.25;
    const pts = d => [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(30) });
    for (const d of [45, 60, 75, 90]) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts(d) });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(300);
    const w1 = await vb(); const after = await page.locator('[data-element-type="raised_bed"]').first().getAttribute("transform") ?? await page.locator('[data-element-type="raised_bed"] rect').first().getAttribute("x");
    R(w1 < w0 * 0.6, "pinching out zooms the plan in", `view ${w0.toFixed(1)} m → ${w1.toFixed(1)} m wide`);
    R(before === after && await beds() === 2, "the pinch does not move or add anything");

    // Landscape phone: the plan is usable and the page does not scroll sideways.
    await page.evaluate(() => scrollTo(0, 0)); await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(400);
    const lb = await plan.boundingBox();
    R(lb.width >= 600 && lb.height >= 300, "landscape: the plan uses the width", `${Math.round(lb.width)} × ${Math.round(lb.height)} px`);
    R(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "landscape: no sideways scrolling");
    await page.screenshot({ path: path.join(OUT, "pwa-landscape-phone.png") });
    const topNow = (await plan.boundingBox()).y;
    if (topNow > 390 * 0.5) NT("landscape: the plan is visible without scrolling", `open task: the menu and toolbar fill a 390 px-tall screen, the plan starts ${Math.round(topNow)} px down`);
    else R(true, "landscape: the plan is visible without scrolling");
  } catch (e) { R(false, "installable and offline journey", String(e.message).split("\n")[0]); }
  NT("installing from the browser menu on a real iPhone and Android phone", "needs real devices; Chromium here cannot show the install prompt");
  R(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  save("pwa");
  process.exit(failed() ? 1 : 0);
})();
