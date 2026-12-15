// Onboarding tips, the eight-step journey, base maps with a two-point scale, and the CSV wishlist import.
// Usage: APP=... API=... OUT=out node onboarding-journey.js   (screenshots in OUT/shots for review by eye)
const { chromium, newContext, prep, apiGet, tokenIn, reporter, APP, OUT, fs } = require("./lib");
const path = require("path");
const zlib = require("zlib");

// a small solid PNG to upload (no private imagery)
function png(w, h) {
  const row = Buffer.alloc(1 + w * 3, 0); for (let x = 0; x < w; x++) row.set([200, 220, 180], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  const crc = (b) => { let c, crcTable = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c >>> 0; } let r = 0xffffffff; for (const x of b) r = crcTable[(r ^ x) & 0xff] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  const shots = path.join(OUT, "shots"); fs.mkdirSync(shots, { recursive: true });
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };

  for (const [lang, phone] of [["pt-BR", true], ["en", false]]) {
    const tag = `${lang}-${phone ? "phone" : "desktop"}`;
    const ctx = await newContext(browser, { phone, lang, tips: true });
    const page = await ctx.newPage(); await prep(page);
    let id, token;
    await guard(`${tag} welcome`, async () => {
      await page.goto(APP + "/");
      await page.waitForSelector('[data-testid="welcome-guide"]');
      await page.screenshot({ path: `${shots}/${tag}-welcome.png` });
      R(true, `${tag}: a first visit shows the welcome with three guidance choices`);
      await page.click('[data-testid="welcome-track-water"]');
      R(await page.waitForSelector('[data-testid="welcome-guide"]', { state: "detached", timeout: 5000 }).then(() => true).catch(() => false), `${tag}: choosing a guidance closes the welcome`);
      await page.waitForURL(/\/place$/, { timeout: 5000 }).catch(() => {});
      R(/\/place$/.test(page.url()), `${tag}: after the welcome, Eden asks where the land is`, page.url());
      R(await page.isVisible('[data-testid="place-door-skip"]'), `${tag}: the place question can be skipped`);
      await page.goto(APP + "/"); await page.waitForTimeout(500);
      R(!(await page.isVisible('[data-testid="welcome-guide"]')), `${tag}: the welcome does not return after reload`);
      R(await page.isVisible('[data-testid="tip-start"]'), `${tag}: a general tip shows on the start page`);
      await page.click('[data-testid="tip-start-close"]');
      R(!(await page.isVisible('[data-testid="tip-start"]')), `${tag}: a tip can be closed`);
    });
    await guard(`${tag} journey`, async () => {
      await page.click('[data-testid="landing-sample-btn"]');
      await page.waitForURL(/contour-row/);
      id = page.url().match(/project\/([^/]+)\//)[1]; token = await tokenIn(page, id);
      R(await page.isVisible('[data-testid="tip-wContour"]') === false, `${tag}: water tips appear only where they belong`);
      await page.goto(APP + `/project/${id}/journey`); await page.waitForSelector('[data-testid="journey-steps"]');
      const s1 = (await page.textContent('[data-testid="journey-s1-status"]')).trim();
      R(/done|feito/.test(s1), `${tag}: the journey reads step 1 from the sample's answers`, s1);
      await page.click('[data-testid="journey-s1"] button[aria-expanded]');
      await page.click('[data-testid="journey-s1"] button[aria-expanded]').catch(() => {});
      await page.locator('[data-testid="journey-s4"] button[aria-expanded]').click();
      R(await page.isVisible('[data-testid="tip-wSlow"]'), `${tag}: the chosen water guidance shows its tip in step 4`);
      await page.click('[data-testid="journey-s4-done"]');
      await page.waitForSelector('[data-testid="journey-s4-reopen"]');
      await page.reload(); await page.waitForSelector('[data-testid="journey-steps"]');
      R(/done|feito/.test(await page.textContent('[data-testid="journey-s4-status"]')), `${tag}: marking a step done is saved`);
      await page.screenshot({ path: `${shots}/${tag}-journey.png`, fullPage: true });
      const p = await apiGet(id, token);
      R(p.state.journey?.marks?.s4 === "done" && p.state.contourRow?.sampleFilled, `${tag}: the mark is stored without touching other project data`);
    });
    await guard(`${tag} tips off`, async () => {
      await page.click('[data-testid="tips-off"]');
      await page.goto(APP + "/"); await page.waitForTimeout(400);
      R(!(await page.locator('[data-testid^="tip-"]').count()), `${tag}: "Don't show tips again" hides every tip`);
      await page.goto(APP + "/about"); await page.waitForSelector('[data-testid="tips-settings"]');
      await page.check('[data-testid="tips-enabled"]');
      R(await page.isChecked('[data-testid="tips-enabled"]'), `${tag}: tips can be switched back on in Help & about`);
    });
    if (!phone) await guard(`${tag} maps`, async () => {
      await page.goto(APP + `/project/${id}/maps`); await page.waitForSelector('[data-testid="mw-maps"]');
      const file = path.join(OUT, "plan.png"); fs.writeFileSync(file, png(400, 300));
      await page.setInputFiles('[data-testid="mw-add-images"]', file);
      await page.waitForSelector('[data-testid^="mw-map-"]');
      const mapId = (await page.getAttribute('[data-testid^="mw-map-"]', "data-testid")).replace("mw-map-", "");
      R(/No scale|not measured/.test(await page.textContent(`[data-testid="mw-scale-${mapId}"]`)), "a new image is labelled as having no scale");
      await page.click(`[data-testid="mw-calibrate-${mapId}"]`);
      const img = page.locator('[data-testid="calibrate-image"]'); await img.scrollIntoViewIfNeeded();
      const box = await img.boundingBox();
      await img.click({ position: { x: box.width * 0.1, y: box.height * 0.5 } });
      await img.click({ position: { x: box.width * 0.9, y: box.height * 0.5 } });
      R((await page.textContent('[data-testid="calibrate-count"]')).includes("2 of 2"), "two points are chosen on the image");
      await page.fill('[data-testid="calibrate-distance"]', "1.234");
      await page.click('[data-testid="calibrate-save"]');
      R(await page.isVisible('[data-testid="calibrate"] [role="alert"]'), "an ambiguous distance (1.234) is refused");
      await page.fill('[data-testid="calibrate-distance"]', "40");
      await page.click('[data-testid="calibrate-save"]');
      await page.waitForSelector('[data-testid="calibrate"]', { state: "detached" });
      const scaleText = await page.textContent(`[data-testid="mw-scale-${mapId}"]`);
      R(/Scale set/.test(scaleText) && /50 × 38|50 × 37/.test(scaleText), "two points 40 m apart give the image a size in metres", scaleText);
      await page.fill('[data-testid="mw-csv-text"]', "Nome;Nome científico;Quantidade\nFigueira;;3\nFig;;2\nCapuchinha;;4\nPlanta da lua;;1\nRomãzeira;;dois");
      await page.click('[data-testid="mw-preview"]');
      await page.waitForSelector('[data-testid="mw-preview-table"]');
      const t2 = await page.textContent('[data-testid="mw-line-2"]'); const t3 = await page.textContent('[data-testid="mw-line-3"]'); const t4 = await page.textContent('[data-testid="mw-line-4"]'); const t5 = await page.textContent('[data-testid="mw-line-5"]');
      R(/Same plant as line 1/.test(t2), "a duplicate is flagged");
      R(/invasive-species list/.test(t3), "a plant on Portugal's invasive list is flagged (the sample states Portugal)");
      R(/not in the catalogue/.test(t4), "an unknown plant stays visible as not in the catalogue");
      R(/Quantity unclear/.test(t5), "an unclear quantity is flagged, not guessed");
      await page.screenshot({ path: `${shots}/${tag}-wishlist-preview.png`, fullPage: true });
      await page.click('[data-testid="mw-confirm"]');
      await page.waitForSelector('[data-testid="mw-species-p02"]');
      const p = await apiGet(id, token);
      const fig = p.state.design.species.p02;
      R(fig.requestedQty === 5 && fig.clientText.length === 2, "confirmed: duplicates merged (3 + 2) and both original lines kept", JSON.stringify(fig.clientText));
      R(p.state.design.species["custom:planta-da-lua"]?.plantId === null, "the unknown plant is kept under the client's own name");
      R(p.state.design.basemaps[0].scale.distanceM === 40, "the scale and its source are saved with the image");
      await page.screenshot({ path: `${shots}/${tag}-maps.png`, fullPage: true });
    });
    await ctx.close();
  }
  NT("onboarding wording in Portuguese", "needs native readers");
  await browser.close(); save("onboarding-journey");
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
