// Browser-only beta: clear design entry, next steps, growth and return to the same project.
const { chromium, newContext, prep, reporter, APP } = require("./lib");
(async () => {
 const { R, save, failed } = reporter(), browser = await chromium.launch();
 for (const phone of [true, false]) for (const lang of ["en", "pt-BR", "pt-PT", "de", "es"]) {
  const ctx = await newContext(browser, {phone, lang}); const page = await ctx.newPage(); await prep(page);
  const errors = []; page.on("pageerror", e => errors.push(e.message));
  const label = `${phone ? "phone" : "desktop"} ${lang}`;
  try {
   await page.goto(APP + "/#/design?new=1&focus=syntropic");
   await page.getByTestId("studio-plan").waitFor();
   const studio = page.url().split("?")[0];
   const next = page.getByTestId("studio-next");
   await next.locator("summary").click();
   await next.locator("button").last().click();
   R(await page.getByTestId("studio-stage-y3").getAttribute("aria-pressed") === "true", label + " growth selection");
   await next.locator('a[href$="/maps"]').click();
   await page.getByTestId("mw-wishlist").waitFor();
   await page.locator('main a[href$="/studio"]').first().click();
   await page.getByTestId("studio-plan").waitFor();
   R(page.url().split("?")[0] === studio, label + " returns to the same design");
   R(errors.length === 0, label + " no page errors", errors.join("; "));
  } catch(e) { R(false, label, String(e).slice(0, 180)); }
  await ctx.close();
 }
 await browser.close(); save("clear-studio"); process.exit(failed() ? 1 : 0);
})();
