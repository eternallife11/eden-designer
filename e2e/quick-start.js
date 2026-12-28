// Simple start (19 Dec 2026): front door, Import my land, scale, quick start steps, contour and freehand sketch lines.
// Runs against the browser-only beta build:  node serve-static.js ../frontend/build-beta 3200 &  APP=http://127.0.0.1:3200 node quick-start.js
const { chromium, newContext, prep, reporter, APP, OUT } = require("./lib");
const H = (p) => `${APP}/#${p}`;

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  // A test "drone image": 800 × 500 px with a 400 px reference line.
  const helper = await browser.newPage();
  const png = Buffer.from((await helper.evaluate(() => { const c = document.createElement("canvas"); c.width = 800; c.height = 500; const g = c.getContext("2d");
    g.fillStyle = "#cfe0b4"; g.fillRect(0, 0, 800, 500); g.strokeStyle = "#7a5a3a"; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 250); g.lineTo(600, 250); g.stroke(); return c.toDataURL("image/png"); })).split(",")[1], "base64");
  await helper.close();

  const ctx = await newContext(browser, { phone: true, tips: true });
  const page = await ctx.newPage(); await prep(page);
  const errors = []; page.on("pageerror", e => errors.push(String(e)));
  const t = (id) => page.getByTestId(id);
  try {
    // First visit: close the welcome so the front door is visible.
    await page.goto(H("/"), { waitUntil: "domcontentloaded" });
    const welcome = page.getByRole("dialog"); if (await welcome.isVisible().catch(() => false)) await page.keyboard.press("Escape");
    await t("front-door").waitFor();
    R(await t("fd-new").isVisible() && await t("fd-import").isVisible() && await t("fd-demo").isVisible(), "front door shows Start new, Import my land and Try a demo");
    R(/Permaculture & Food Forest Design Studio/.test(await t("front-door").innerText()), "front door is titled Permaculture & Food Forest Design Studio");
    await page.screenshot({ path: `${OUT}/qs-front-door-phone.png`, fullPage: false });

    // Import my land: from the front door to my map on the canvas.
    const t0 = Date.now();
    await t("fd-import-input").setInputFiles({ name: "drone-view.png", mimeType: "image/png", buffer: png });
    await t("studio-plan").waitFor({ timeout: 30000 });
    const secs = (Date.now() - t0) / 1000;
    R(await page.locator('[data-testid="studio-plan"] image').count() === 1, "the imported image is the base map on the canvas", `${secs.toFixed(1)} s from choosing the file`);
    R(secs < 60, "imported map reached the canvas in under 60 seconds on a phone", `${secs.toFixed(1)} s`);
    R(await t("studio-scale-panel").isVisible(), "the studio asks for the scale straight away");
    R(await t("studio-import").isVisible(), "the Import button is visible in the studio");
    await page.screenshot({ path: `${OUT}/qs-scale-phone.png`, fullPage: false });

    // Set the scale: the 400 px line is 40 m.
    R(await t("scale-methods").isVisible() && await t("scale-method-aerial").locator("input").isEnabled(), "Set the scale offers four ways, aerial available");
    await t("scale-method-land").locator("input").check();
    const img = t("calibrate-image"); await img.scrollIntoViewIfNeeded(); const b = await img.boundingBox();
    await page.mouse.click(b.x + b.width * 0.25, b.y + b.height * 0.5); await page.mouse.click(b.x + b.width * 0.75, b.y + b.height * 0.5);
    await t("calibrate-distance").fill("40"); await t("calibrate-save").click();
    await t("studio-scale-panel").waitFor({ state: "detached" });
    R(/scaled|Scaled/i.test(await t("studio-scale-note").innerText()), "after the scale is set, lengths are measured from the map");
    R(/Measured on the land/.test(await t("studio-scale-quality").innerText()), "the plan says how the scale was found, with its quality label", await t("studio-scale-quality").innerText());
    await page.locator(".studio-mobile-guide summary").click();
    R(await t("quick-start").isVisible(), "the quick start opens on the first visit after the scale");
    // Imported land follows Design my land: six steps; Map and scale ticks itself, Context comes first.
    R(await t("quick-start").getAttribute("data-path") === "land" && await page.locator('[data-testid^="qs-step-"]').count() === 6, "imported land opens the six Design my land steps");
    R(await t("qs-step-map").getAttribute("data-done") === "1" && await t("qs-step-context").getAttribute("data-done") === "0", "Map and scale ticks itself; Context is still to do");
    // The rest of this check follows the short garden steps.
    await t("qs-switch-path").click();
    R(await t("quick-start").getAttribute("data-path") === "garden", "the guide can switch to the short garden steps");
    R(await t("qs-step-land").getAttribute("data-done") === "1" && await t("qs-step-scale").getAttribute("data-done") === "1", "steps 1 and 2 tick themselves");

    // Water first: mark a contour line point by point.
    await t("qs-focus-water").click();
    R(await t("qs-step-mode").getAttribute("data-done") === "1", "choosing Water first ticks step 3");
    await t("qs-contour").click();
    const plan = t("studio-plan"); await page.waitForTimeout(600); await plan.scrollIntoViewIfNeeded(); let pb = await plan.boundingBox();
    for (const [fx, fy] of [[0.2, 0.4], [0.5, 0.35], [0.8, 0.45]]) await page.mouse.click(pb.x + pb.width * fx, pb.y + pb.height * fy);
    await t("studio-finish-line").click();
    await t("studio-element-panel").waitFor();
    R(/Contour line/.test(await t("studio-element-panel").innerText()) && await t("studio-el-sketchnote").isVisible(), "a contour line is placed, labelled as an observation, not an earthwork");
    R(await t("qs-step-draw").getAttribute("data-done") === "1", "drawing ticks step 4");
    R(await page.locator('[data-testid^="studio-el-vertex-"]').count() === 3, "the line's points can be dragged to reshape it");
    await t("studio-el-smooth").check();
    R(/ C/.test(await page.locator('[data-element-type="contour_line"] path').first().getAttribute("d")), "Smooth curve turns the line into a curve");

    // Sketch by hand: drag a freehand stroke.
    await t("studio-tool-sketch").click(); await page.waitForTimeout(600); await plan.scrollIntoViewIfNeeded(); pb = await plan.boundingBox();
    R(await t("studio-freehand").getAttribute("aria-pressed") === "true", "the ✏️ Sketch button starts in freehand mode");
    await page.mouse.move(pb.x + pb.width * 0.15, pb.y + pb.height * 0.7); await page.mouse.down();
    for (let i = 1; i <= 25; i++) await page.mouse.move(pb.x + pb.width * (0.15 + i * 0.025), pb.y + pb.height * (0.7 - Math.sin(i / 8) * 0.15));
    await page.mouse.up();
    await page.waitForSelector('[data-element-type="sketch_line"]');
    R(await page.locator('[data-element-type="sketch_line"]').count() === 1 && await t("studio-el-smooth").isChecked(), "a freehand stroke becomes one smooth, editable sketch line");
    const before = await page.locator('[data-testid^="studio-el-vertex-"]').count();
    await t("studio-el-straighten").click();
    R(before > 2 && await page.locator('[data-testid^="studio-el-vertex-"]').count() === 2, "Make straight keeps the two ends", `${before} → 2 points`);
    await t("studio-el-bend").click();
    R(await page.locator('[data-testid^="studio-el-vertex-"]').count() === 3, "Add a bend point adds a middle point to bend");

    // Watch it grow, then hide the quick start and check it stays hidden.
    await t("qs-grow").click();
    R(await t("qs-step-grow").getAttribute("data-done") === "1", "Show year 3 moves time forward and ticks step 5");
    await page.screenshot({ path: `${OUT}/qs-steps-phone.png`, fullPage: true });
    await t("qs-hide").click();
    await page.reload(); await t("studio-plan").waitFor();
    R(await t("quick-start").count() === 0, "'Don't show this again' is remembered after a reload");
    await t("studio-quickstart-btn").click();
    R(await t("quick-start").isVisible(), "the ? Quick start button brings it back");

    const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    R(sw <= 1, "no sideways scrolling on a phone", `${sw}px`);

    // Start a new design with the other door, and the demo.
    await page.goto(H("/design?new=1&focus=permaculture")); await t("studio-plan").waitFor();
    await page.locator(".studio-mobile-guide summary").click();
    R(await t("quick-start").isVisible() && await t("qs-step-mode").getAttribute("data-done") === "1", "Start a new design opens the studio with the quick start");
    await page.goto(H("/")); await t("fd-demo-btn").click(); await t("studio-plan").waitFor();
    R(await page.locator('[data-testid^="studio-row-"]').count() >= 3, "Try a demo opens a ready-made orchard in the studio");
  } catch (e) { R(false, "quick start journey", String(e).slice(0, 300)); }
  R(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
  NT("iPhone Safari photo picker (HEIC photos)", "automated checks use Chromium; try with a real phone photo");
  await browser.close(); save("quick-start"); process.exit(failed() ? 1 : 0);
})();
