// APP points to the local browser-only build, including its file:// entry.
const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{const b=await chromium.launch();try{
 for(const lang of ["de","es"])for(const width of [390,1440]){
 const phone=width===390,p=await b.newPage({viewport:{width,height:900},isMobile:phone,hasTouch:phone});p.setDefaultTimeout(8000);
 try{
 const errors=[];p.on("pageerror",e=>errors.push(e.message));
 await p.addInitScript(l=>localStorage.setItem("eden.lang",l),lang);
 await p.goto(process.env.APP);const t=id=>p.getByTestId(id),click=l=>phone?l.tap():l.click();
 const plan=t("studio-plan");
 async function place(){const box=await plan.boundingBox(),position={x:box.width*.5,y:box.height*.5};await (phone?plan.tap({position}):plan.click({position}));}
 await click(t("open-layouts"));await click(t("layout-wildlife_pool"));await place();await t("studio-water-gate").waitFor();await click(t("studio-water-gate").locator("button").last());assert.equal(await p.locator("[data-element-type=wildlife_pool]").count(),0);
 await place();await click(t("studio-gate-accept"));await p.locator("[data-element-type=wildlife_pool]").waitFor();await t("studio-el-r").fill("4");await t("studio-el-r").blur();await p.waitForTimeout(1100);await p.reload();await click(p.locator("[data-element-type=wildlife_pool] svg"));assert.equal(await t("studio-el-r").inputValue(),"4");
 await click(t("open-measured"));await click(t("measured-panel").locator("button").last());await click(t("studio-tab-seasons"));
 const cal=t("species-calendar");await click(cal.locator("summary").first());for(const [i,a] of ["plant","prune","harvest","thin"].entries())await t("calendar-"+a).first().selectOption(String(i+3));
 assert.equal(await t("scheduled-actions").locator("li").count(),4);await t("calendar-row").selectOption({index:1});assert.equal(await t("scheduled-actions").count(),0);await t("calendar-row").selectOption({index:0});
 await p.waitForTimeout(1100);await p.reload();await click(t("studio-tab-seasons"));assert.equal(await t("scheduled-actions").locator("li").count(),4);
 await t("scheduled-actions").scrollIntoViewIfNeeded();await p.screenshot({path:process.env.OUT+"/calendar-"+lang+"-"+width+".png"});assert.deepEqual(errors,[]);console.log("PASS",lang,width);
 }finally{await p.close()}
 }
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
