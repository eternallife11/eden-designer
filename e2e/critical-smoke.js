// Small, repeatable critical smoke for CI: sample creation, language change, save/reload, export.
// Runs against ONE origin that serves both the built app and the API (APP and API point at it).
const { chromium, newContext, prep, apiGet, tokenIn, registryOf, reporter } = require("./lib");
const assert = require("assert");

(async () => {
  const { R, save, failed } = reporter();
  const browser = await chromium.launch();
  const ctx = await newContext(browser, { lang: "en" });
  const page = await ctx.newPage(); await prep(page);
  const guard = async (name, fn) => { try { await fn(); } catch (e) { R(false, name, String(e.message).split("\n")[0]); } };

  let id, token;
  await guard("sample creation", async () => {
    await page.goto(require("./lib").APP + "/");
    await page.click('[data-testid="landing-sample-btn"]');
    await page.waitForURL(/\/project\/[^/]+\/contour-row/, { timeout: 20000 });
    await page.waitForSelector('[data-testid="cr-summary-strip"]');
    id = page.url().match(/project\/([^/]+)\//)[1]; token = await tokenIn(page, id);
    R(!!id && !!token, "sample creation opens a new private project and remembers its token on this device");
    const p = await apiGet(id, token);
    R(p.state?.contourRow?.sampleFilled === true && p.state.contourRow.answers.place.country === "Portugal (mainland)", "the sample states Portugal explicitly and is marked as sample");
  });

  let before;
  await guard("language change", async () => {
    before = await apiGet(id, token);
    const progress = async () => (await page.textContent('[data-testid="cr-progress-text"]')).trim();
    R(/^Step 1 of 8$/.test(await progress()), "English interface");
    await page.selectOption('[data-testid="language-switcher"]', "pt-BR");
    R(/^Passo 1 de 8$/.test(await progress()), "pt-BR interface");
    await page.selectOption('[data-testid="language-switcher"]', "pt-PT");
    R(/^Passo 1 de 8$/.test(await progress()), "pt-PT interface");
    R((await page.getAttribute("html", "lang")) === "pt-PT", "document language follows the choice");
    await page.selectOption('[data-testid="language-switcher"]', "en");
    const after = await apiGet(id, token);
    assert.deepStrictEqual(after.state, before.state);
    R(after.revision === before.revision, "changing language changes no stored project data (state deep-equal, revision unchanged)");
  });

  await guard("save and reload", async () => {
    await page.click('[data-testid="cr-goals-priorities-nuts"]');
    await page.click('[data-testid="cr-next"]');
    await page.waitForSelector('[data-testid="cr-step-place"]');
    await page.waitForFunction(() => /Saved/.test(document.querySelector('[data-testid="cr-save-status"]')?.textContent || ""));
    const saved = await apiGet(id, token);
    R(saved.state.contourRow.answers.goals.priorities.includes("nuts"), "the answer reached the server");
    await page.reload(); await page.waitForSelector('[data-testid="cr-summary-strip"]');
    const pressed = await page.getAttribute('[data-testid="cr-goals-priorities-nuts"]', "aria-pressed");
    R(pressed === "true", "after reload the saved answer is still there");
  });

  await guard("planting day", async () => {
    await page.goto(require("./lib").APP + `/project/${id}/planting-day`);
    await page.waitForSelector('[data-testid="pd-steps"]');
    R(await page.locator('[data-testid="rd-plan"]').count() === 1 && await page.locator('[data-testid="pd-peg-p02"]').count() === 1, "planting day draws the sample row to scale and lists the fig pegs");
    await page.click('[data-testid="pd-step-gather"]');
    await page.waitForFunction(() => /^1 /.test(document.querySelector('[data-testid="pd-progress"]')?.textContent || ""));
    let ticked = false;
    for (let i = 0; i < 20 && !ticked; i++) { ticked = (await apiGet(id, token)).state?.plantingDay?.done?.gather === true; if (!ticked) await page.waitForTimeout(250); }
    R(ticked, "a planting-day tick is saved with the project");
  });

  await guard("export", async () => {
    await page.goto(require("./lib").APP + `/project/${id}/summary`);
    await page.waitForSelector('[data-testid="pilot-summary"]');
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-testid="summary-export-btn"]')]);
    const text = require("fs").readFileSync(await dl.path(), "utf8");
    const file = JSON.parse(text);
    R(file.format && file.project?.state?.contourRow && !/edit_token|"token"/.test(text), "export is a project file with the answers and no secret token");
  });

  await browser.close();
  save("critical-smoke");
  process.exit(failed() ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
