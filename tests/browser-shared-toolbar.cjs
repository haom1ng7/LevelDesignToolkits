const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 try{
  const url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href;
  const page=await browser.newPage({viewport:{width:1440,height:960}});
  await page.goto(url);
  const toolbar=page.getByRole('toolbar',{name:'绘图工具'});
  assert.equal(await toolbar.count(),1);
  const toolbarNode=await toolbar.elementHandle();
  const tools=['select','move','pan','rotate','size','scale','modeling','vertex','cut','sets','annotations','flow'];
  const position=()=>Promise.all(tools.map(tool=>toolbar.locator('[data-tool="'+tool+'"],[data-tool-group="'+tool+'"]').boundingBox()));
  const entries=()=>toolbar.evaluate(el=>[...el.children].filter(entry=>entry.getClientRects().length).map(entry=>entry.dataset.tool||entry.firstElementChild.dataset.toolGroup));
  const create=async type=>{
   await page.locator('[data-action="new"]').click();
   await page.locator('#new-dialog [data-template="'+type+'"]').click();
   return page.locator('#document-select').inputValue();
  };
  const floors=page.locator('#floor-panel');
  const assertFloors=async enabled=>{
   assert(await floors.isVisible());
   assert.equal(await floors.getByRole('button',{name:'新增楼层'}).isEnabled(),enabled);
   assert.equal(await floors.getByRole('checkbox').isEnabled(),enabled);
   assert.equal(await floors.locator('[data-floor]').count()>0,enabled);
  };
  await assertFloors(false);
  const space=await create('space');
  await assertFloors(true);
  await floors.getByRole('checkbox').uncheck();
  const baseline=await position();
  assert(baseline.every(Boolean));
  assert.deepEqual(await entries(),tools);

  const vertex=toolbar.locator('[data-tool="vertex"]');
  assert(await vertex.isDisabled());
  await page.evaluate(()=>SpatialEditor.select(SpatialEditor.document.objects.find(o=>o.type==='plane').id));
  const undoBefore=await page.evaluate(()=>SpatialEditor.undoCount);
  await vertex.click();
  assert.equal(await vertex.getAttribute('aria-pressed'),'true');
  assert(await page.locator('#handles [data-vertex]').count()>0);
  await page.keyboard.press('Escape');
  await page.keyboard.press('v');
  assert.equal(await vertex.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>SpatialEditor.undoCount),undoBefore);

  for(const mode of ['elevation','solid','plan']){
   await page.locator('[data-view="'+mode+'"]').click();
   assert.deepEqual(await entries(),tools);
   assert.deepEqual(await position(),baseline);
  }

  assert(await toolbar.locator('#tool-flow').isDisabled());
  const curve=await create('curve');
  await assertFloors(false);
  assert.deepEqual(await entries(),tools);
  assert.deepEqual(await position(),baseline);
  assert(await toolbar.locator('#tool-modeling').isDisabled());
  assert(await toolbar.locator('#tool-annotations').isEnabled());
  assert(await vertex.isDisabled());
  const flow=await create('flowchart');
  await assertFloors(false);
  assert.deepEqual(await entries(),tools);
  assert.deepEqual(await position(),baseline);
  assert(await toolbar.locator('#tool-modeling').isDisabled());
  assert(await toolbar.locator('#tool-annotations').isDisabled());
  await toolbar.locator('#tool-flow').click();
  assert(await toolbar.locator('#tool-flow-menu').isVisible());

  const picker=page.locator('#document-select');
  await picker.selectOption(space);
  assert(await toolbar.locator('#tool-flow-menu').isHidden());
  assert.deepEqual(await entries(),tools);
  assert.equal(await toolbar.locator('[data-tool="select"]').getAttribute('aria-pressed'),'true');
  assert(await toolbar.evaluate((node,original)=>node===original,toolbarNode));

  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-shell-pane="tools"]').click();
  const narrowPositions=await position();
  for(const id of [curve,flow,space]){
   await picker.selectOption(id);
   await assertFloors(id===space);
   assert.deepEqual(await position(),narrowPositions);
  }
  assert(!await floors.getByRole('checkbox').isChecked(),'floor reference preference survives document switching');
  await toolbar.locator('[data-tool="pan"]').click();
  assert.equal(await page.locator('body').getAttribute('data-pane'),'canvas');
  assert.equal(await page.evaluate(()=>SpatialEditor.tool),'pan');
  console.log('PASS shared toolbar: all tools visible at fixed positions, unavailable tools disabled, three spatial views, vertex click and V, menu reset, and persistent floor controls on desktop and mobile.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
