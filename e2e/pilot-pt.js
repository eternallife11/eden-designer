// Broader pilot checks (NOT in CI): full pilot in en / pt-BR / pt-PT on phone and desktop, decimals, keyboard focus,
// axe, legal exclusion, independent samples, Portuguese PDF text, Mentor language, map decimals, screenshots for human review.
// Usage: APP=http://127.0.0.1:8101 API=http://127.0.0.1:8101/api OUT=out node pilot-pt.js
const { chromium, newContext, prep, apiGet, tokenIn, reporter, APP, OUT, fs } = require("./lib");
const { execFileSync } = require("child_process");
const path = require("path");
let axeSource = null; try { axeSource = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); } catch { /* axe not installed */ }

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  const shots = path.join(OUT, "shots"); fs.mkdirSync(shots, { recursive: true });
  const ENGLISH_LEFTOVERS = /\b(Walk the line|Water each plant|Chop and drop|Measure the planting line|Why this matters|Save and continue|Back to|Planting list|Next visit|What to check|Try a sample)\b/;

  for (const lang of ["en", "pt-BR", "pt-PT"]) for (const phone of [true, false]) {
    const tag = `${lang}-${phone ? "phone" : "desktop"}`;
    const ctx = await newContext(browser, { phone, lang });
    const page = await ctx.newPage(); await prep(page);
    await page.goto(APP + "/"); await page.click('[data-testid="landing-sample-btn"]');
    await page.waitForSelector('[data-testid="cr-summary-strip"]');
    const overflow = async (name) => { const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })); R(o.sw <= o.cw + 1, `${tag}: no horizontal overflow at ${name}`, `${o.sw}/${o.cw}`); };
    for (let step = 1; step <= 8; step++) {
      if (step > 1) { await page.click('[data-testid="cr-next"]'); await page.waitForTimeout(400); }
      if (step === 7) await page.click('[data-testid="cr-add-p06"]').catch(() => {});
      await overflow(`step ${step}`);
      await page.screenshot({ path: `${shots}/${tag}-step${step}.png`, fullPage: step >= 7 });
      if (phone && step === 2) {
        const box = await page.locator('[data-testid="cr-next"]').boundingBox();
        R(box && box.height >= 43.5 && box.height <= 46, `${tag}: Next button is a comfortable 44 px`, box && `${box.height}`);
      }
      if (step === 2) {
        const focused = await page.evaluate(() => document.activeElement?.tagName);
        R(focused === "H2", `${tag}: focus moves to the step heading after Next`, focused);
      }
      if (lang !== "en") {
        const text = await page.evaluate(() => document.querySelector("main")?.innerText || "");
        const leftovers = (text.match(ENGLISH_LEFTOVERS) || [])[0];
        R(!leftovers, `${tag}: no stray English UI text at step ${step}`, leftovers || "");
      }
    }
    if (axeSource && lang === "pt-BR") {
      await page.evaluate(axeSource);
      const res = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] })).violations.map(v => `${v.id}:${v.nodes.length}`));
      R(res.filter(x => !/color-contrast/.test(x)).length === 0, `${tag}: axe finds no WCAG A/AA violations other than colour contrast`, res.join(", "));
      if (res.some(x => /color-contrast/.test(x))) NT(`${tag}: colour contrast`, `axe reports ${res.filter(x => /color-contrast/.test(x))}; needs a designer's judgement`);
    }
    await ctx.close();
  }

  // decimals, legal exclusion, language independence, independent samples
  {
    const ctx = await newContext(browser, { lang: "pt-PT" }); const page = await ctx.newPage(); await prep(page);
    await page.goto(APP + "/"); await page.click('[data-testid="landing-sample-btn"]'); await page.waitForSelector('[data-testid="cr-summary-strip"]');
    const id = page.url().match(/project\/([^/]+)\//)[1]; const token = await tokenIn(page, id);
    await page.click('[data-testid="cr-steps"] button:nth-child(3)'); await page.waitForSelector('[data-testid="cr-step-line"]');
    const w = 'cr-line-bed_width_m'; const W = `[data-testid="${w}"]`, E = `[data-testid="${w}-error"]`;
    await page.fill(W, "1.234"); R(await page.isVisible(E), "ambiguous 1.234 is refused with an inline explanation");
    await page.click('[data-testid="cr-next"]'); await page.waitForTimeout(300);
    R(await page.isVisible('[data-testid="cr-step-line"]'), "the step does not advance while a number is ambiguous");
    await page.fill(W, "2,5"); R(!(await page.isVisible(E)), "2,5 is accepted");
    await page.click('[data-testid="cr-next"]'); await page.waitForSelector('[data-testid="cr-step-existing"]');
    R((await apiGet(id, token)).state.contourRow.answers.line.bed_width_m === 2.5, "2,5 is stored as the plain number 2.5");
    await page.click('[data-testid="cr-steps"] button:nth-child(7)'); await page.waitForSelector('[data-testid="cr-step-plants"]');
    await page.click('[data-testid="cr-layer-anchor"] button[aria-expanded]').catch(() => {});
    const text = await page.innerText("main");
    R(/Verificações legais/.test(text) && /não foi possível confirmar por completo/i.test(text), "legal notice states honestly that list currency is not fully confirmed");
    // Madeira-only and restricted species are not offered; nasturtium (a99) is excluded in the herb/ground layer with a reason
    await page.click('[data-testid="cr-layer-herb"] button[aria-expanded]'); await page.waitForTimeout(300);
    R(!(await page.locator('[data-testid="cr-add-a99"]').count()), "Tropaeolum majus (listed) is not offered in Portugal");
    // second context: independent sample
    const ctx2 = await newContext(browser, { lang: "pt-BR" }); const page2 = await ctx2.newPage(); await prep(page2);
    await page2.goto(APP + "/"); await page2.click('[data-testid="landing-sample-btn"]'); await page2.waitForSelector('[data-testid="cr-summary-strip"]');
    const id2 = page2.url().match(/project\/([^/]+)\//)[1];
    R(id2 !== id, "a second reviewer gets an independent sample project");
    R((await apiGet(id, token)).state.contourRow.answers.line.bed_width_m === 2.5 && (await apiGet(id2, await tokenIn(page2, id2))).state.contourRow.answers.line.bed_width_m === 1.5, "the first reviewer's edit is not visible in the second's copy");
    // Mentor in Portuguese
    await page2.click('[data-testid="mentor-starter-observe"]'); await page2.waitForSelector('[data-testid="mentor-answer"]');
    const ans = await page2.innerText('[data-testid="mentor-answer"]');
    R(/curva de nível/i.test(ans) && /sem IA/i.test(ans), "Mentor answers in Portuguese and labels itself local, no AI");
    // PDF text
    await page2.goto(APP + `/project/${id2}/summary`); await page2.waitForSelector('[data-testid="pilot-summary"]');
    const pdf = path.join(OUT, "pilot-pt-BR.pdf"); await page2.pdf({ path: pdf, format: "A4", printBackground: true });
    const txt = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    R(/Linha de plantio/.test(txt) && /Registrado/.test(txt) && !ENGLISH_LEFTOVERS.test(txt), "printed PDF text is Portuguese (pt-BR spelling) with no stray English UI text");
    await ctx.close(); await ctx2.close();
  }

  // map decimals
  {
    const ctx = await newContext(browser, { lang: "pt-PT" }); const page = await ctx.newPage(); await prep(page);
    await page.goto(APP + "/"); await page.click('[data-testid="landing-sample-btn"]'); await page.waitForSelector('[data-testid="cr-summary-strip"]');
    const id = page.url().match(/project\/([^/]+)\//)[1];
    await page.goto(APP + `/project/${id}/map`); await page.waitForSelector('[data-testid="map-lng"]');
    await page.fill('[data-testid="map-lng"]', "-8.1.2"); await page.click('[data-testid="map-go"]');
    R(await page.locator("[data-sonner-toast]").filter({ hasText: /não adivinha/ }).first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false), "map coordinates: an ambiguous value is refused with a message");
    await ctx.close();
  }

  NT("real basemap tiles", "tiles are blocked or blank in this sandbox; a human must check the map on a real network");
  NT("physical phone and printer", "no device available; a human check");
  NT("native-language quality of the Portuguese", "needs native readers; glossary and CSV exported for them");
  await browser.close(); save("pilot-pt");
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
