// Real Chrome input, multi-selection, layout and history verification.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await page.goto(pathToFileURL(path.join(__dirname,'../dist/index.html')).href);
  const ids=await page.evaluate(()=>{
   const A=SpatialEditor,M=StudioModel;A.createDocument('space','多选组件属性');A.document.objects=[];
   const a=M.createObject(A.document,'plane',[400,300,0]),b=M.createObject(A.document,'plane',[800,450,0]);b.thickness=28;b.fill='#698599';b.orientation=M.axisRotation([0,0,1],Math.PI/6);A.document.objects.push(a,b);A.document.gridSize=75;A.setTool('select');document.querySelector('#snap').checked=true;return [a.id,b.id];
  });
  const select=()=>page.evaluate(ids=>ids.forEach((id,i)=>SpatialEditor.select(id,i>0,true)),ids);
  const read=()=>page.evaluate(ids=>ids.map(id=>{const o=SpatialEditor.document.objects.find(o=>o.id===id);return {name:o.name,position:o.position,orientation:o.orientation,points:o.points,thickness:o.thickness,fill:o.fill}}),ids);
  await page.locator(`[data-layer="${ids[0]}"]`).click();await page.locator(`[data-layer="${ids[1]}"]`).click({modifiers:['Control']});
  assert.equal(await page.locator('#prop-px').getAttribute('placeholder'),'多个值');assert.equal(await page.locator('#prop-px').inputValue(),'');assert.equal(await page.locator('#prop-pz').inputValue(),'0');assert.equal(await page.locator('#prop-rz').inputValue(),'');
  const original=await read(),count=await page.evaluate(()=>SpatialEditor.undoCount),x=page.locator('#prop-px');
  await x.fill('');assert.deepEqual(await read(),original,'empty mixed input preserves geometry');await x.fill('620');assert(await x.evaluate(el=>el===document.activeElement),'typing retains focus');await x.press('Tab');
  let next=await read();assert(next.every(o=>o.position[0]===620));assert.deepEqual(next.map(o=>o.position[1]),original.map(o=>o.position[1]));assert.equal(await page.evaluate(()=>SpatialEditor.undoCount),count+1);
  await page.locator('[data-action="undo"]').click();assert.deepEqual(await read(),original);await page.locator('[data-action="redo"]').click();await select();
  await page.locator('#prop-rx').fill('25');await page.locator('#prop-rx').press('Tab');assert.equal(await page.locator('#prop-rx').inputValue(),'25');assert.equal(await page.locator('#prop-rz').getAttribute('placeholder'),'多个值');
  const sizeBefore=await read(),sizeCount=await page.evaluate(()=>SpatialEditor.undoCount);
  await page.locator('#prop-dimensionX').fill('337.25');await page.locator('#prop-dimensionX').press('Tab');assert.equal(await page.locator('#prop-dimensionX').inputValue(),'337.25');assert((await read()).every(o=>Math.abs(o.points[1][0]-o.points[0][0]-337.25)<1e-6));assert.equal(await page.evaluate(()=>SpatialEditor.undoCount),Math.min(80,sizeCount+1));
  const sizeAfter=await read();await page.locator('[data-action="undo"]').click();assert.deepEqual(await read(),sizeBefore);await page.locator('[data-action="redo"]').click();assert.deepEqual(await read(),sizeAfter);await select();
  await page.locator('#prop-name').fill('批量组件');await page.locator('#prop-name').press('End');await page.locator('#prop-name').pressSequentially('名称');assert.deepEqual((await read()).map(o=>o.name),['批量组件名称','批量组件名称_002']);assert(await page.locator('#prop-name').evaluate(el=>el===document.activeElement));
  await page.locator('#prop-fill').fill('#789abc');await page.locator('#prop-fill').press('Tab');assert((await read()).every(o=>o.fill==='#789abc'));assert(await page.locator('#prop-fill').evaluate(el=>!el.closest('.mixed-color')));
  for(const mode of ['plan','elevation','solid']){await page.locator(`[data-view="${mode}"]`).click();assert.equal(await page.locator('.transform-values input').count(),12);assert.equal(await page.locator('#prop-dimensionX').inputValue(),'337.25');assert.equal(await page.locator('#prop-rx').inputValue(),'25')}
  await page.evaluate(id=>SpatialEditor.select(id,false,true),ids[0]);const singleBefore=await read();await page.locator('#prop-dimensionZ').fill('37.25');await page.locator('#prop-dimensionZ').press('Tab');next=await read();assert(Math.abs(next[0].thickness-37.25)<1e-6);assert.deepEqual(next[1],singleBefore[1]);await page.locator('[data-action="undo"]').click();assert.deepEqual(await read(),singleBefore);await select();
  // Fold states survive property edits and selection changes.
  const identity=page.locator('[data-inspector-section="identity"]');await identity.locator('summary').click();assert.equal(await identity.getAttribute('open'),null);await page.locator('#prop-pz').fill('35');await page.locator('#prop-pz').press('Tab');assert.equal(await identity.getAttribute('open'),null);await identity.locator('summary').click();
  await page.locator('#properties [data-action="lock"]').click();assert(await page.locator('#prop-px').isDisabled());await page.locator('#properties [data-action="lock"]').click();assert(await page.locator('#prop-px').isEnabled());
  const json=await page.evaluate(()=>JSON.stringify(SpatialEditor.project)),savedObjects=await read();await page.evaluate(json=>SpatialEditor.loadProject(JSON.parse(json)),json);await select();assert.deepEqual(await read(),savedObjects);assert.equal(await page.locator('#prop-pz').inputValue(),'35');assert.equal(await page.locator('#prop-dimensionX').inputValue(),'337.25');
  // Restore different values for screenshots and axis-width checks.
  await page.evaluate(ids=>{const A=SpatialEditor,M=StudioModel,b=A.document.objects.find(o=>o.id===ids[1]);b.position[0]=920;b.thickness=40;b.fill='#445566';A.select(ids[0],false,true);A.select(ids[1],true,true)},ids);
  const out=path.join(__dirname,'../qa/property-inspector');fs.mkdirSync(out,{recursive:true});const report=[];
  const sizes=[[1920,1080],[1600,900],[1440,1000],[1366,768],[1251,720],[1250,720],[1100,650],[1024,600],[991,600],[990,550],[768,600],[844,390],[390,844],[360,640],[320,568]];
  for(const [width,height] of sizes)for(const theme of ['light','dark']){
   await page.setViewportSize({width,height});await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   if(width<=990)await page.locator('[data-shell-pane="properties"]').click();
   const inspector=page.locator('#workspace-properties');
   const layout=await inspector.evaluate(pane=>{
    pane.scrollTop=0;
    const rows=[...pane.querySelectorAll('.transform-row')].map(row=>{
     const fields=[...row.querySelectorAll('input')],inputs=fields.map(input=>input.getBoundingClientRect()),r=row.getBoundingClientRect();
     const markers=[...row.querySelectorAll('.axis-field > span')].map(marker=>marker.getBoundingClientRect());
     return {
      markersAligned:markers.length===3&&markers.every((marker,i)=>
       marker.width>=12&&Math.abs(marker.width-markers[0].width)<.5&&
       Math.abs(marker.right-inputs[i].left)<.5&&Math.abs(marker.top-inputs[i].top)<.5&&
       Math.abs(marker.height-inputs[i].height)<.5),
      sameRow:inputs.every(input=>Math.abs(input.y-inputs[0].y)<1),
      inside:inputs.every(input=>input.x>=r.x&&input.right<=r.right+.5),
      minValueWidth:Math.min(...fields.map(input=>input.clientWidth-parseFloat(getComputedStyle(input).paddingInlineStart)-parseFloat(getComputedStyle(input).paddingInlineEnd))),
      minHeight:Math.min(...inputs.map(input=>input.height)),
     };
    });
    const components=document.querySelector('#workspace-components');
    return {
     panelWidth:pane.getBoundingClientRect().width,
     componentOverflow:components.scrollWidth>components.clientWidth,
     canvasWidth:document.querySelector('#workspace-canvas').getBoundingClientRect().width,
     overflow:document.documentElement.scrollWidth>innerWidth||pane.scrollWidth>pane.clientWidth,
     rows,
    };
   });
   const size=`${width}x${height}/${theme}`;
   assert(!layout.overflow&&!layout.componentOverflow,`${size} no horizontal overflow in the right column`);
   assert.equal(layout.rows.length,4);
   assert(layout.rows.every(row=>row.markersAligned),`${size} X/Y/Z markers stay aligned to the left of the values`);
   assert(layout.rows.every(row=>row.sameRow&&row.inside&&row.minValueWidth>=44),`${size} three usable values per row`);
   if(width<=660)assert(layout.rows.every(row=>row.minHeight>=44),`${size} touch-sized axis inputs`);
   if(width>990)assert(layout.canvasWidth>layout.panelWidth,`${size} leaves room to edit on the canvas`);
   else assert(Math.abs(layout.panelWidth-width)<1,`${size} inspector fills the narrow pane`);
   report.push({width,height,theme,...layout});
   if(width===1440||width===390)await page.screenshot({path:path.join(out,`${width}-${theme}.png`),fullPage:true});
   for(const tab of ['document','floor','properties']){
    const {distance,tabShift}=await inspector.evaluate(pane=>{
     const content=pane.querySelector('#inspector-content');content.scrollTop=0;
     const tabs=pane.querySelector('.panel-tabs'),top=tabs.getBoundingClientRect().top;
     content.scrollTop=content.scrollHeight;
     return {distance:content.scrollTop,tabShift:top-tabs.getBoundingClientRect().top};
    });
    if(tab==='document'&&height<=600)assert(distance>0,`${size} component properties can scroll`);
    assert(Math.abs(tabShift)<.5,`${size} tabs stay fixed while inspector content scrolls`);
    await page.locator(`[data-panel="${tab}"]`).click();
    assert.equal(await inspector.evaluate(pane=>pane.querySelector('#inspector-content').scrollTop),0,`${size} the new tab opens at the top`);
    assert.equal(await inspector.evaluate(pane=>pane.scrollWidth-pane.clientWidth),0,`${size} ${tab} fits the panel`);
   }
  }
  for(const theme of ['light','dark']){
   const desktop=report.filter(sample=>sample.width>990&&sample.theme===theme);
   for(let i=1;i<desktop.length;i++){
    const wider=desktop[i-1],narrower=desktop[i];
    assert(wider.panelWidth>narrower.panelWidth,`${theme}: inspector shrinks from ${wider.width}px to ${narrower.width}px`);
   }
   assert(desktop[0].panelWidth-desktop.at(-1).panelWidth>=30,`${theme}: desktop width change is visible`);
   assert(desktop[0].panelWidth<=280,`${theme}: right pane stays compact on a wide desktop`);
   assert(desktop.find(sample=>sample.width===1440).panelWidth<=260,`${theme}: right pane stays compact at 1440px`);
  }
  await page.locator('#prop-dimensionZ').fill('60');await page.locator('#prop-dimensionZ').press('Tab');assert((await read()).every(o=>Math.abs(o.thickness-60)<1e-6),'narrow screen bulk edit');
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks:report,errors,requests},null,2));
  console.log('PASS Chrome property inspector: actual Ctrl multi-select and typing, exact single/batch decimal dimensions with grid enabled, mixed values, axis-only edits, color, focus/history, categories, locks, three views, JSON; 30 responsive/theme combinations, continuous desktop resizing and narrow bulk input. Evidence: qa/property-inspector/.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
