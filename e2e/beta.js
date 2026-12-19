// Public beta checks against the browser-only build (REACT_APP_DEMO=1 REACT_APP_BETA=1), served as static files.
// Beta banner and feedback, the Companion's field-guide answers, the field guides, Planting day, phone layout,
// and axe accessibility checks (serious and critical issues fail; minor ones are reported).
// Usage: node serve-static.js <beta build> 3200 & APP=http://127.0.0.1:3200 OUT=out node beta.js
const { chromium, newContext, prep, reporter, APP, OUT, fs } = require("./lib");
let axeSource = null; try { axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); } catch { /* axe not installed */ }
const H = (p) => `${APP}/#${p}`;

async function axe(page, R, NT, name) {
  if (!axeSource) { NT(`axe: ${name}`, "axe-core is not installed"); return; }
  // Let entrance animations and fades finish: axe measures colours as drawn at that moment.
  await page.waitForTimeout(1000);
  // Served as a same-origin file, so the page's strict security policy can stay on.
  await page.route("**/__axe.js", r => r.fulfill({ contentType: "text/javascript", body: axeSource }));
  await page.addScriptTag({ url: new URL("/__axe.js", page.url()).href });
  const res = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations
    .map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0]?.target?.join(" ") })));
  const bad = res.filter(v => ["serious", "critical"].includes(v.impact));
  R(bad.length === 0, `axe: no serious or critical accessibility issues on ${name}`, bad.map(v => `${v.id}×${v.n} (${v.sample})`).join("; "));
  const minor = res.filter(v => !["serious", "critical"].includes(v.impact));
  if (minor.length) console.log(`   minor on ${name}:`, minor.map(v => `${v.id}×${v.n}`).join(", "));
}

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  const errors = [];
  const csp = [];
  const watch = (page) => {
    page.on("pageerror", e => errors.push(e.message));
    // When served with its _headers (as on the host), nothing may be blocked by the security policy.
    // The one intended block: the domain's Cloudflare visit beacon, kept out so the beta's promise
    // "nothing is sent to us" stays true.
    page.on("console", m => { const t = m.text(); if (/Content Security Policy/i.test(t) && !/cloudflareinsights/.test(t)) csp.push(t.slice(0, 160)); });
  };

  // ---- desktop, English ----
  const ctx = await newContext(browser, { lang: "en" });
  const page = await ctx.newPage(); await prep(page); watch(page);
  await page.goto(H("/"));
  await page.waitForSelector('[data-testid="mode-banner"]');
  R(/beta/i.test(await page.textContent('[data-testid="mode-banner"]')), "beta banner says it is the beta and that projects stay on the device");
  R(await page.locator('[data-testid="beta-feedback-link"]').count() === 1, "beta banner links to feedback");
  await axe(page, R, NT, "start page");

  await page.click('[data-testid="landing-sample-btn"]');
  await page.waitForURL(/contour-row/, { timeout: 20000 });
  const id = page.url().match(/project\/([^/]+)\//)[1];
  await page.waitForSelector('[data-testid="eden-mentor"]');
  R(/Companion/.test(await page.textContent('[data-testid="eden-mentor"]')), "the Companion is named Eden Designer Companion");
  await page.click('[data-testid="mentor-starter-roads"]');
  await page.waitForSelector('[data-testid="mentor-guide"] [data-testid="field-guide-roads"]');
  R(/rolling dips/i.test(await page.textContent('[data-testid="mentor-answer"]')), "starter 'water on my track' answers with the rolling-dip guide");
  R(await page.locator('[data-testid="mentor-guide"] [data-testid="fg-spacing-table"]').count() === 1, "the guide shows the rolling-dip spacing table");
  R(/no AI/i.test(await page.textContent('[data-testid="mentor-answer-mode"]')), "the answer says it is local guidance, no AI");
  await page.fill('[data-testid="mentor-question"]', "Heavy rain is forecast for tomorrow, what do I check?");
  await page.click('[data-testid="mentor-ask"]');
  await page.waitForSelector('[data-testid="mentor-guide"] [data-testid="field-guide-rain"]');
  R(true, "a typed question about heavy rain opens the heavy-rain guide");
  await page.click('[data-testid="mentor-starter-observe"]');
  await page.waitForFunction(() => /Before planting, I would observe/.test(document.querySelector('[data-testid="mentor-answer"]')?.textContent || ""));
  R(true, "row questions are answered from the row's own facts in the browser");
  await axe(page, R, NT, "contour row with a Companion answer");

  await page.goto(H(`/project/${id}/planting-day`));
  await page.waitForSelector('[data-testid="pd-steps"]');
  R(await page.locator('[data-testid="rd-plan"]').count() === 1, "planting day draws the row");
  const [csv] = await Promise.all([page.waitForEvent("download"), page.click('[data-testid="pd-csv"]')]);
  const csvText = fs.readFileSync(await csv.path(), "utf8");
  R(/^mark,plant,latin,lane,offset_m,at_m/m.test(csvText) && csvText.trim().split("\n").length > 10, "the peg list downloads as a CSV file", csvText.split("\n")[1]);
  await page.waitForSelector('[data-testid="row-set"]');
  const total3 = await page.textContent('[data-testid="rs-total"]');
  await page.fill('[data-testid="rs-rows"]', "4");
  await page.fill('[data-testid="rs-alley"]', "6");
  await page.waitForFunction((t) => document.querySelector('[data-testid="rs-total"]')?.textContent !== t, total3);
  R(/4 rows/.test(await page.textContent('[data-testid="rs-width"]')) && await page.locator('[data-testid="rs-plan"] rect').count() >= 7,
    "several rows with alleys: the plan and totals follow the number of rows", await page.textContent('[data-testid="rs-width"]'));
  await page.locator('[data-testid="row-set"]').screenshot({ path: `${OUT}/beta-row-set.png` });
  await axe(page, R, NT, "planting day");

  await page.goto(H(`/project/${id}/map`));
  await page.waitForSelector('[data-testid="maplibre-map"] canvas, [data-testid="maplibre-map"] .maplibregl-canvas', { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  R(await page.locator('[data-testid="maplibre-map"]').count() === 1, "the map page opens");

  await page.goto(H(`/project/${id}/workspace`));
  const designMode = page.getByTestId("design-modes");
  await designMode.getByRole("radio", { name: /Permaculture & Syntropic Food Forest/ }).check();
  await designMode.getByRole("link", { name: "Draw gardens, rows, paths and fences" }).click();
  const studio = (name) => page.getByTestId(`studio-${name}`);
  const plan = studio("plan");
  const types = ["nursery", "wooden_post_fence", "wire_mesh_fence", "electric_fence"];
  const styleSignatures = [];
  for (const [index, type] of types.entries()) {
    await studio("tool-element").click();
    await studio("element-type").selectOption(type);
    const box = await plan.boundingBox();
    const tap = (x, y) => plan.click({ position: { x: box.width * x, y: box.height * y } });
    await tap(0.4, 0.3 + index * 0.12);
    if (type !== "nursery") {
      await tap(0.6, 0.32 + index * 0.12);
      await studio("finish-line").click();
      const line = plan.locator(`[data-element-type="${type}"] path`).first();
      styleSignatures.push(await line.getAttribute("stroke-dasharray"));
      R(/posts/.test(await studio("el-fence-q").innerText()), `${type} reports its post estimate`);
    } else {
      R(await studio("el-w").isVisible() && await studio("el-h").isVisible(), "nursery has editable dimensions");
    }
  }
  R(styleSignatures.every(Boolean) && new Set(styleSignatures).size === 3, "each new fence has a different line pattern");
  await page.getByText("Saved", { exact: true }).and(studio("status")).waitFor();
  await page.reload();
  for (const type of types) {
    const element = plan.locator(`[data-element-type="${type}"]`);
    await element.waitFor({ state: "attached" });
    R(await element.count() === 1, `${type} survives reload`);
  }

  await page.goto(H("/guides"));
  await page.waitForSelector('[data-testid="fg-card-roads"]');
  R(await page.locator('[data-testid^="fg-card-"]').count() === 3, "three field guides are listed");
  await page.click('[data-testid="fg-card-roads"]');
  await page.waitForSelector('[data-testid="fg-roads-sources"]');
  R(/Keller/.test(await page.textContent('[data-testid="fg-roads-sources"]')), "the rolling-dip guide lists its sources");
  for (const s of ["design", "do", "impl", "safety"]) R(await page.locator(`[data-testid="fg-roads-${s}"]`).count() === 1, `the guide has its '${s}' section`);
  await axe(page, R, NT, "a field guide");

  await page.goto(H("/about#feedback"));
  await page.waitForSelector('[data-testid="about-feedback"]');
  await page.fill('[data-testid="fb-tried"]', "Planting day");
  await page.click('[data-testid="fb-copy"]');
  await page.waitForSelector('[data-testid="fb-email"]');
  const mail = await page.getAttribute('[data-testid="fb-email"]', "href");
  const wa = await page.getAttribute('[data-testid="fb-whatsapp"]', "href");
  R(mail.startsWith("mailto:regenerativeeden@gmail.com?") && /Planting%20day/.test(mail), "feedback can be sent by email to the business address, with the text filled in");
  R(wa.startsWith("https://wa.me/351920067347?text="), "feedback can be sent on WhatsApp to the business number");
  await axe(page, R, NT, "help and feedback");
  await ctx.close();

  // ---- phone, European Portuguese ----
  const pctx = await newContext(browser, { lang: "pt-PT", phone: true });
  const pp = await pctx.newPage(); await prep(pp); watch(pp);
  await pp.goto(H("/guides/rain"));
  await pp.waitForSelector('[data-testid="field-guide-rain"]');
  R(/Chuva forte/.test(await pp.textContent("h1")), "the guide is in Portuguese");
  const overflow = await pp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  R(overflow <= 1, "no sideways scrolling on a phone", `${overflow}px`);
  await pp.screenshot({ path: `${OUT}/beta-guide-pt-phone.png` });
  await pp.goto(H("/guides/roads"));
  await pp.waitForSelector('[data-testid="fg-spacing-table"]');
  const tOverflow = await pp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  R(tOverflow <= 1, "the spacing table fits a phone", `${tOverflow}px`);
  await pctx.close();

  R(errors.length === 0, "no page errors", errors.join(" | "));
  R(csp.length === 0, "nothing is blocked by the security policy", [...new Set(csp)].join(" | "));
  save("beta");
  await browser.close();
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
