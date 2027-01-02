// Browser-only beta. Fresh sample-only contexts. Run after serve-static.js.
const {chromium}=require("playwright"), assert=require("node:assert/strict");
const base=process.env.APP||"http://127.0.0.1:3271", out=process.env.OUT||"out";
require("fs").mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const lang of ["en","pt-BR","pt-PT"]) for(const width of [390,1440]){
 const phone=width===390;
 const page=await browser.newPage({viewport:{width,height:phone?844:1000},hasTouch:phone,isMobile:phone});
 page.setDefaultTimeout(5000);
 const errors=[];page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
 await page.addInitScript(l=>localStorage.setItem("eden.lang",l),lang);
 const t=id=>page.getByTestId(id), plan=t("studio-plan"), click=async l=>phone?l.tap():l.click();
 const shot=async name=>{if(lang==="en")await page.screenshot({path:out+"/"+name+"-"+width+".png"})};
 try{
 await page.goto(base+"/design",{waitUntil:"domcontentloaded"});await plan.waitFor();
 const url=page.url();await shot("start");
 // First visit: the quick start comes first, with its Import button on the first screen. Closed, the canvas is near the top.
 if(await t("quick-start").isVisible()){const ib=await t("qs-import").boundingBox();assert(ib&&ib.y+ib.height<(phone?844:1000));await click(t("qs-close"));}
 // Measure the settled layout: before the web font loads, longer Portuguese labels wrap one more row
 // and the plan sits about 16 px lower, which made this check depend on font timing in CI.
 await page.evaluate(()=>document.fonts.ready);
 assert((await plan.boundingBox()).y<640);
 await click(t("open-layouts"));await shot("gardens");if(lang==="en")await page.locator(".studio-drawers section").screenshot({path:out+"/gallery-"+width+".png"});
 const place=async(f,g)=>{await plan.scrollIntoViewIfNeeded();const b=await plan.boundingBox();const position={x:b.width*f,y:b.height*g};await (phone?plan.tap({position}):plan.click({position}))};
 const fill=async(l,n)=>{await l.fill(String(n));await l.blur()};
 for(const [i,k] of ["mandala","herb_spiral","keyhole","potager","greenhouse"].entries()){
 // Wait for the save to settle (the page reflows while "Saving…" shows) before reopening the gallery.
 if(i){await page.waitForFunction(()=>!/…|\.\.\./.test(document.querySelector('[data-testid=studio-status]')?.textContent||""));await click(t("open-layouts"));}
 await click(t("layout-"+k));await place([.3,.51,.78,.47,.75][i],[.5,.33,.33,.64,.64][i]);
 const art=page.locator('[data-element-type="'+k+'"]');await art.waitFor();
 await fill(t(i<3?"studio-el-r":"studio-el-w"),[11,4,5,12,14][i]);
 if(i===4)await fill(t("studio-el-h"),6);
 assert(await t("zone-guide").locator("select").inputValue());
 }
 await t("zone-guide").locator("input[type=checkbox]").first().check();
 await t("zone-guide").locator("textarea").nth(2).fill("Peg the footprint");await t("zone-guide").locator("textarea").nth(2).blur();
 await t("zone-guide").scrollIntoViewIfNeeded();await shot("implementation");
 await plan.scrollIntoViewIfNeeded();
 const art=page.locator('[data-element-type=mandala] svg'),b=await art.boundingBox();
 const x=b.x+b.width/2,y=b.y+b.height/2;
 if(phone){const cd=await page.context().newCDPSession(page);for(const [type,dx] of [["touchStart",0],["touchMove",-22],["touchEnd",-22]])await cd.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x:x+dx,y}]})}
 else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-22,y,{steps:5});await page.mouse.up()}
 assert((await art.boundingBox()).x<b.x-8,"drag");
 await page.waitForTimeout(1000);await page.goto(base+"/design",{waitUntil:"domcontentloaded"});await plan.waitFor();assert.equal(page.url(),url);
 assert.equal(await page.locator("[data-element-type]").count(),5);
 await click(page.locator("[data-element-type=greenhouse] svg"));assert.equal(await t("studio-el-w").inputValue(),"14");assert.equal(await t("studio-el-h").inputValue(),"6");
 assert(await t("zone-guide").locator("input[type=checkbox]").first().isChecked());
 await plan.evaluate(el=>el.scrollIntoView({block:"center"}));await shot("plan");
 for(const [i,k] of ["raised_bed","raised_mandala","raised_rectangle","raised_triangle"].entries()){
  await click(t("open-layouts"));await click(t("layout-"+k));await place([.12,.37,.6,.86][i],.79);
  await fill(t(i===1?"studio-el-r":"studio-el-w"),[3,5,14,12][i]);
  if(i!==1)await fill(t("studio-el-h"),8);
  await fill(t("bed-height"),35);
  if(i===3)assert.match(await t("studio-el-area").innerText(),/48/);
 }
 await page.waitForTimeout(1100);await page.reload({waitUntil:"domcontentloaded"});await plan.waitFor();
 assert.equal(await page.locator("[data-element-type]").count(),9);
 await click(page.locator("[data-element-type=raised_triangle] svg"));assert.equal(await t("bed-height").inputValue(),"35");
 await click(t("studio-el-fence-around"));
 await t("studio-element-panel").getByRole("button",{name:/See detail|Ver detalhe/}).click();await shot("raised");
 await page.locator('[role=toolbar] span button').last().click();
 await click(t("open-measured"));const panel=t("measured-panel");
 await click(panel.locator("button").first());assert.equal(await t("row-preview").count(),5);await click(panel.locator("button").last());
 const rows=plan.locator('[data-testid^=studio-row-]');assert.equal(await rows.count(),5);
 await click(t("studio-undo"));assert.equal(await rows.count(),0);await click(t("studio-redo"));assert.equal(await rows.count(),5);
 await click(t("open-measured"));await panel.locator("input[type=checkbox]").check();await click(panel.locator("button").last());assert.equal(await rows.count(),6);
 await click(t("studio-undo"));await click(t("studio-undo"));
 await click(t("studio-tool-element"));await t("studio-element-type").selectOption("zone");await place(.8,.5);await t("zone-guide").locator("select").selectOption("market");
 await page.waitForTimeout(1000);
 if(phone)await click(page.locator(".studio-drawers button").nth(2));
 await click(t("studio-report-link"));await t("report-overview").waitFor();assert.equal(await page.locator("[data-testid^=report-zone-guide-]").count(),10);
 assert((await page.locator("body").innerText()).includes("Peg the footprint"));
 if(!phone&&lang==="en")await page.pdf({path:out+"/garden-report.pdf",format:"A4",printBackground:true});
 await page.goto(base+"/",{waitUntil:"domcontentloaded"});await t("open-design").waitFor();assert(!/lives on the server|no servidor/i.test(await page.locator("body").innerText()));
 await click(t("open-design"));await plan.waitFor();assert.equal(page.url(),url);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 assert.deepEqual(errors,[]);console.log("PASS",lang,width);
 }catch(e){console.error("FAIL",lang,width,e.message.slice(0,400),e.stack.split("garden-preview.js:").pop().slice(0,25));await page.screenshot({path:out+"/debug-"+width+".png"});process.exitCode=1;break}
 finally{await page.close()}
 }
 }finally{await browser.close()}
})();
