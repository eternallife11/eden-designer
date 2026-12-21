const assert = require("node:assert/strict");
const { chromium, newContext, prep, apiCreate, apiGet, seedAccess, reporter, APP, API, OUT, fs } = require("./lib");

async function position(form, x, y, action) {
  await form.getByLabel("Plan X").fill(String(x));
  await form.getByLabel("Plan Y").fill(String(y));
  await form.getByRole("button", { name: action }).press("Enter");
}

async function checkCanvas(browser, phone, report) {
  const profile = phone ? "phone" : "desktop";
  const project = await apiCreate({
    canvas: { features: [{ id: "legacy-tank", type: "tank", cx: 130, cy: 110 }] },
    visualPlan: { elements: [{ id: "legacy-coop", type: "chicken_coop", symbol: "coop", label: "Legacy chicken coop", x: 250, y: 200 }] },
  }, "Sample landscape");
  const { id, edit_token: token } = project;
  const path = `${APP}/project/${id}`;
  const ctx = await newContext(browser, { phone, lang: "en" });
  await seedAccess(ctx, id, token);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await prep(page);
  const test = key => page.getByTestId(key);
  const saved = () => test("workspace-save-status").filter({ hasText: /^Saved to the server$/ }).waitFor();
  const stored = async () => (await apiGet(id, token)).state;
  const openLibrary = async () => {
    if (phone) await test("canvas-library-btn").tap();
    return test("design-palette").filter({ visible: true });
  };
  const select = async (element, query = "") => {
    const palette = await openLibrary();
    await palette.getByLabel("Search elements").fill(query);
    const button = palette.getByTestId(`palette-${element}`);
    if (phone) await button.tap();
    else await button.press("Enter");
  };
  const mode = value => page.locator(`input[name=designMode][value=${value}]`);
  const selected = () => test("canvas-selection");
  const svg = test("canvas-svg");
  const passed = item => report(true, `${profile}: ${item}`);

  await page.goto(path + "/workspace");
  await svg.waitFor();
  assert(await mode("general").isChecked());
  assert(await test("feature-legacy-tank").isVisible());
  // Another tab has saved an unrelated section since this tab loaded.
  const remote = await fetch(`${API}/projects/${id}/state`, {
    method: "PATCH", headers: { "Content-Type": "application/json", "X-Eden-Project-Token": token },
    body: JSON.stringify({ base_revision: project.revision, set: { shortlist: ["p01"] }, unset: [] }),
  });
  assert.equal(remote.status, 200);
  await mode("water").check();
  await saved();
  assert(await page.getByRole("link", { name: "Read the land in Map Mode" }).isVisible());
  const palette = await openLibrary();
  assert.equal(await palette.locator("[data-testid^=palette-group-]").first().getAttribute("data-testid"), "palette-group-observe");
  await palette.getByLabel("Search elements").fill("unmatched text");
  assert(await palette.getByRole("status").getByText("No matching elements.").isVisible());
  if (phone) await page.getByRole("button", { name: "Close", exact: true }).click();
  await select("land:pond", "pond");
  await page.getByRole("button", { name: "Place at position" }).press("Enter");
  await page.getByRole("dialog", { name: /Water & earthworks check/i }).waitFor();
  assert.equal((await stored()).canvas.features.length, 1);
  await page.keyboard.press("Escape");
  await test("canvas-tool-select-btn").click();
  passed("legacy canvas, mode order, search and water gate");

  await select("land:well", "well");
  await position(page.locator("[data-placement]"), 300, 220, "Place at position");
  await saved();
  const well = (await stored()).canvas.features.find(feature => feature.elementId === "well");
  assert.deepEqual([well.cx, well.cy], [300, 220]);
  if (!(await test("legend-" + well.id).isVisible())) await test("canvas-details-toggle").click();
  await test("legend-" + well.id).press("Enter");
  await position(selected(), 370, 260, "Move to position");
  await saved();
  assert.deepEqual((await stored()).canvas.features.find(f => f.id === well.id).cx, 370);
  await test("canvas-undo-btn").click();
  await saved();
  assert.equal((await stored()).canvas.features.find(f => f.id === well.id).cx, 300);
  await test("canvas-redo-btn").click();
  await saved();
  const label = test("canvas-label-input");
  await label.fill("Sample well");
  await label.press("Enter");
  await saved();
  passed("coordinate placement, legend selection, keyboard move, undo, redo and label");

  if (phone) {
    await select("land:chicken_tractor", "tractor");
    await svg.tap({ position: { x: 180, y: 90 } });
  } else {
    const desktopLibrary = await openLibrary();
    await desktopLibrary.getByLabel("Search elements").fill("tractor");
    const option = desktopLibrary.getByTestId("palette-land:chicken_tractor");
    await svg.evaluate(node => window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().top - 340, behavior: "instant" }));
    const source = await option.boundingBox();
    const target = await svg.boundingBox();
    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
    await page.mouse.down();
    await page.mouse.move(target.x + 220, target.y + 170, { steps: 10 });
    await page.mouse.move(target.x + 225, target.y + 170);
    await page.mouse.up();
  }
  await svg.getByRole("button", { name: "Mobile chicken tractor" }).waitFor();
  await saved();
  const tractor = (await stored()).canvas.features.find(f => f.elementId === "chicken_tractor");
  assert(tractor);
  if (!phone) {
    const marker = test("feature-" + tractor.id).locator("rect").first();
    await marker.scrollIntoViewIfNeeded();
    const box = await marker.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 29, box.y + box.height / 2 + 16, { steps: 4 });
    await page.mouse.up();
    await saved();
    assert((await stored()).canvas.features.find(f => f.id === tractor.id).cx > tractor.cx);
  }
  if (!(await test("legend-" + tractor.id).isVisible())) await test("canvas-details-toggle").click();
  await test("legend-" + tractor.id).click();
  assert(await selected().getByText(/Provide shade, ventilation/).isVisible());
  await test("canvas-duplicate-btn").click();
  await saved();
  assert.equal((await stored()).canvas.features.filter(f => f.elementId === "chicken_tractor").length, 2);
  await test("canvas-delete-btn").click();
  await saved();
  assert.equal((await stored()).canvas.features.filter(f => f.elementId === "chicken_tractor").length, 1);
  await mode("syntropic").check();
  await saved();
  await page.reload();
  await svg.waitFor();
  assert(await mode("syntropic").isChecked());
  assert(await page.getByRole("link", { name: "Design a contour row" }).isVisible());
  assert(await test("feature-" + well.id).isVisible());
  assert(await test("feature-" + tractor.id).isVisible());
  assert.deepEqual((await stored()).shortlist, ["p01"]);
  assert.equal((await stored()).visualPlan.elements[0].id, "legacy-coop");
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));
  if (!phone) await svg.evaluate(node => window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().top - 340, behavior: "instant" }));
  else await test("design-modes").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/living-canvas-${profile}.png`, animations: "disabled", scale: "css" });
  if (phone) {
    await openLibrary();
    await page.screenshot({ path: `${OUT}/living-canvas-phone-drawer.png`, animations: "disabled", scale: "css" });
  }
  passed("direct placement, duplicate, delete and mode reload preserve the canvas and unrelated sections");

  await page.goto(path + "/summary");
  await test("print-plan-svg").waitFor();
  assert(await page.getByText("Sample well", { exact: true }).isVisible());
  const [download] = await Promise.all([page.waitForEvent("download"), test("summary-export-btn").click()]);
  const exported = JSON.parse(fs.readFileSync(await download.path(), "utf8"));
  assert.equal(exported.project.state.canvas.designMode, "syntropic");
  assert.equal(exported.project.state.canvas.features.find(f => f.id === well.id).label, "Sample well");
  assert(!JSON.stringify(exported).includes(token));
  const imported = await fetch(`${API}/projects/import`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(exported),
  });
  assert.equal(imported.status, 200);
  const copy = await imported.json();
  assert.notEqual(copy.id, id);
  assert.deepEqual(copy.state.canvas, exported.project.state.canvas);
  await page.goto(path + "/visual-plan");
  await test("visual-sketch-canvas").getByText("Legacy chicken coop").waitFor();
  assert(await page.getByRole("button", { name: "Raised chicken coop with run" }).isVisible());
  assert.deepEqual(errors, []);
  passed("print, token-free export/import and legacy sketch compatibility");

  await page.goto(path + "/workspace");
  await svg.waitFor();
  const onServer = await apiGet(id, token);
  const changedCanvas = { ...onServer.state.canvas, designMode: "general" };
  const concurrent = await fetch(`${API}/projects/${id}/state`, {
    method: "PATCH", headers: { "Content-Type": "application/json", "X-Eden-Project-Token": token },
    body: JSON.stringify({ base_revision: onServer.revision, set: { canvas: changedCanvas }, unset: [] }),
  });
  assert.equal(concurrent.status, 200);
  await mode("water").check();
  const conflict = test("draft-banner").and(page.locator('[data-variant="conflict"]'));
  await conflict.waitFor();
  const reviewRead = page.waitForResponse(response => response.url().endsWith(`/api/projects/${id}`) && response.request().method() === "GET");
  await test("draft-keep-mine").click();
  await reviewRead;
  await test("draft-confirm").waitFor();
  await test("draft-confirm-back").click();
  const retry = page.waitForResponse(response => response.url().endsWith("/state") && response.request().method() === "PATCH");
  await test("workspace-retry-save").click();
  assert.equal((await retry).status(), 409);
  assert.equal((await stored()).canvas.designMode, "general");
  const draft = await page.evaluate(projectId => JSON.parse(localStorage.getItem(`eden.draft.v1.${projectId}`)), id);
  assert.equal(draft.set.canvas.designMode, "water");
  passed("same-canvas conflict preserves the saved plan and keeps a recoverable draft");
  await ctx.close();
}

async function checkQueuedConflict(browser, report) {
  const project = await apiCreate({ canvas: { features: [], designMode: "general" } }, "Queued canvas edits");
  const { id, edit_token: token } = project;
  const ctx = await newContext(browser, { lang: "en" });
  await seedAccess(ctx, id, token);
  try {
    const first = await ctx.newPage();
    const second = await ctx.newPage();
    const workspace = `${APP}/project/${id}/workspace`;
    for (const page of [first, second]) {
      await prep(page);
      await page.goto(workspace);
      await page.getByTestId("canvas-svg").waitFor();
    }

    let release;
    const holdResponse = new Promise(resolve => { release = resolve; });
    let responseReady;
    const responseFetched = new Promise(resolve => { responseReady = resolve; });
    let saveAttempts = 0;
    await first.route(`**/api/projects/${id}/state`, async route => {
      if (route.request().method() !== "PATCH" || ++saveAttempts > 1) return route.continue();
      const result = await route.fetch();
      responseReady(result.status());
      await holdResponse;
      await route.fulfill({ response: result });
    });

    try {
      await second.locator('input[name=designMode][value=water]').check();
      await second.getByTestId("workspace-save-status").filter({ hasText: /^Saved to the server$/ }).waitFor();
      await first.getByText(/^Safety checks/).click();
      await first.getByTestId("open-safety-gate-btn").click();
      for (const number of [1, 2, 3]) await first.getByTestId(`safety-check-${number}`).click();
      await first.getByTestId("safety-confirm-btn").click();
      assert.equal(await responseFetched, 200);
      await first.locator('input[name=designMode][value=syntropic]').check();
    } finally {
      release();
    }

    const conflict = first.getByTestId("draft-banner").and(first.locator('[data-variant="conflict"]'));
    const savedStatus = first.getByTestId("workspace-save-status").filter({ hasText: /^Saved to the server$/ });
    await conflict.or(savedStatus).waitFor();
    const server = await apiGet(id, token);
    assert.equal(server.state.canvas.designMode, "water", "the queued edit must preserve the other tab's canvas");
    assert.equal(server.state.waterSafetyAck, true);
    assert(await conflict.isVisible());
    const draft = await first.evaluate(projectId => JSON.parse(localStorage.getItem(`eden.draft.v1.${projectId}`)), id);
    assert.deepEqual(draft.sections, ["canvas"]);
    assert.equal(draft.set.canvas.designMode, "syntropic");
    assert.equal(draft.baseRevision, project.revision);

    await first.getByTestId("workspace-retry-save").click();
    await first.getByTestId("workspace-retry-save").waitFor();
    assert.equal(saveAttempts, 1, "retry must keep a detected conflict local");
    await first.getByTestId("draft-keep-mine").click();
    await first.getByTestId("draft-confirm-replace").click();
    await savedStatus.waitFor();
    await conflict.waitFor({ state: "hidden" });
    const restored = await apiGet(id, token);
    assert.equal(restored.state.canvas.designMode, "syntropic");
    assert.equal(restored.state.waterSafetyAck, true);
    report(true, "two tabs: a queued canvas edit becomes a draft when a delayed unrelated save reveals a newer canvas");
  } finally {
    await ctx.close();
  }
}

(async () => {
  const { R, save } = reporter();
  const browser = await chromium.launch({ executablePath: process.env.EDEN_CHROMIUM_PATH || undefined });
  try {
    await checkQueuedConflict(browser, R);
    for (const phone of [false, true]) await checkCanvas(browser, phone, R);
  } finally {
    await browser.close();
    save("living-canvas");
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
