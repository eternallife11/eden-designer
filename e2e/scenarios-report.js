// Scenarios A/B/C from the demo layouts, isolation, comparison, and the professional report (printed to PDF and read back).
const { chromium, newContext, prep, apiGet, tokenIn, reporter, APP, OUT, fs } = require("./lib");
const path = require("path");
const { execFileSync } = require("child_process");

(async () => {
  const { R, NT, save, failed } = reporter();
  const browser = await chromium.launch();
  const shots = path.join(OUT, "shots"); fs.mkdirSync(shots, { recursive: true });
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };
  const ctx = await newContext(browser, { lang: "en" }); const page = await ctx.newPage(); await prep(page);
  page.on("dialog", d => d.accept());
  let id, token;
  await guard("scenarios", async () => {
    await page.goto(APP + "/"); await page.click('[data-testid="landing-sample-btn"]'); await page.waitForURL(/contour-row/);
    id = page.url().match(/project\/([^/]+)\//)[1]; token = await tokenIn(page, id);
    await page.goto(APP + `/project/${id}/studio`); await page.waitForSelector('[data-testid="studio-plan"]');
    const tpl = async (sid, value) => { await page.click(`[data-testid="studio-scenario-${sid}"]`); await page.waitForTimeout(200); await page.selectOption('[data-testid="studio-scenario-actions"]', value); await page.waitForTimeout(400); };
    await tpl("A", "tpl:hybrid"); await tpl("B", "tpl:syntropic"); await tpl("C", "tpl:guilds");
    await page.waitForTimeout(1500);
    let d = (await apiGet(id, token)).state.design;
    R(d.scenarios.A.rows.length === 3 && d.scenarios.B.rows.length === 4 && d.scenarios.C.elements.filter(e => e.type === "fertility_island").length === 8, "the three demo directions are built as scenarios A, B and C");
    const aBefore = JSON.stringify(d.scenarios.A);
    // edit B: change one row's edge width
    await page.click('[data-testid="studio-scenario-B"]'); await page.waitForTimeout(300);
    const row = page.locator('[data-testid^="studio-row-r"]').first(); const rb = await row.boundingBox();
    await page.mouse.click(rb.x + rb.width * 0.5, rb.y + rb.height * 0.5);
    await page.fill('[data-testid="studio-edge-width"]', "1,5"); await page.press('[data-testid="studio-edge-width"]', "Enter");
    await page.waitForTimeout(1500);
    d = (await apiGet(id, token)).state.design;
    R(JSON.stringify(d.scenarios.A) === aBefore && d.scenarios.B.rows.some(r => r.layout.edgeWidthM === 1.5), "editing scenario B never changes scenario A");
    R(d.activeScenario === "B", "the chosen scenario is remembered");
    await page.click('[data-testid="studio-tab-compare"]');
    await page.waitForSelector('[data-testid="studio-compare"]');
    for (const sid of ["A", "B", "C"]) R(await page.isVisible(`[data-testid="compare-plan-${sid}"]`), `scenario ${sid} appears in the comparison`);
    R(/h per year/.test(await page.textContent('[data-testid="cmp-care-A"]')) && /\d/.test(await page.textContent('[data-testid="cmp-plants-B"]')), "the comparison shows quantities, care ranges, costs and growth");
    await page.screenshot({ path: `${shots}/compare.png`, fullPage: true });
  });
  await guard("report", async () => {
    await page.click('[data-testid="studio-tab-plan"]');
    await page.click('[data-testid="studio-scenario-A"]'); await page.waitForTimeout(800);
    await page.click('[data-testid="studio-report-link"]');
    await page.waitForSelector('[data-testid="studio-report"]');
    R(await page.isVisible('[data-testid="report-overview"]') && await page.locator('[data-testid^="report-row-"]').count() === 3, "the report has the overview and a planting plan per row");
    R(await page.locator('[data-testid="report-zones"] tbody tr').count() === 2, "the numbered zoning plan lists the zones");
    R(/m²/.test(await page.textContent('[data-testid="report-materials"]')), "biomass and materials are estimated from the edges and rows");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-testid="report-csv"]')]);
    const csv = fs.readFileSync(await dl.path(), "utf8");
    R(/^﻿?"code","plant"/.test(csv) && /"F01"/.test(csv), "the plant list downloads as CSV with codes");
    const pdf = path.join(OUT, "report-A.pdf"); await page.pdf({ path: pdf, format: "A4", printBackground: true });
    const txt = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" });
    const sections = ["What we know", "Whole-property overview", "Numbered zoning plan", "Detailed planting plans", "Plant codes and legend", "Side sections", "Growth stages",
      "Plant quantities and seed requirements", "Biomass and materials", "Seasonal priorities", "Site verification checklist", "Phased implementation"];
    const missing = sections.filter(s => !txt.includes(s));
    R(!missing.length, "the printed report contains every section", missing.join(", "));
    R(/Observed and recorded/.test(txt) && /Client wishes/.test(txt) && /Proposed design/.test(txt) && /Unknown or estimated/.test(txt), "the report keeps observed facts, client wishes, proposals and unknowns apart");
    R(/not a survey/.test(txt) && /not a prediction/.test(txt), "the report says it is a concept and growth is illustrative");
    R(!/Adam|Sandra/.test(txt), "no private client names appear in the sample report");
    await page.screenshot({ path: `${shots}/report.png`, fullPage: true });
  });
  NT("printing on a real printer", "human check");
  await browser.close(); save("scenarios-report");
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
