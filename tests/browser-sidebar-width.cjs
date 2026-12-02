// Floor component counts must not change the sidebar's usable width.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--hide-scrollbars'],args:['--disable-features=OverlayScrollbar,FluentOverlayScrollbar'],...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 const out=path.join(__dirname,'../qa/sidebar-width');fs.mkdirSync(out,{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[],measurements=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await page.goto(pathToFileURL(path.join(__dirname,'../dist/index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.panel-tabs button:visible').count(),3);assert(await page.locator('[data-panel="floor"]').isDisabled(),'empty project keeps the floor tab visible and disabled');
  // Exercise classic scrollbars even when headless Chrome uses overlay scrollbars.
  await page.addStyleTag({content:'.sidebar-content{scrollbar-width:auto}.sidebar-content::-webkit-scrollbar{width:12px}'});
  const ids=await page.evaluate(()=>{
   const A=SpatialEditor,M=StudioModel;A.createDocument('space','侧栏宽度回归');A.project.documents.splice(0,A.project.documents.length-1);const d=A.document;d.objects=[];
   const counts=[0,1,2,3,4,30];d.floors=counts.map((count,i)=>({id:M.uid(),name:count+' 个组件',height:i*180,visible:true}));
   counts.forEach((count,i)=>{d.activeFloor=d.floors[i].id;for(let j=0;j<count;j++){const o=M.createObject(d,'plane',[300+j%5*150,300+Math.floor(j/5)*150,0]);o.name=j%2?'组件_'+('LongName'.repeat(8)):o.name;d.objects.push(o)}});
   d.activeFloor=d.floors[0].id;A.setTool('select');return d.floors.map(f=>f.id);
  });
  const measure=()=>page.evaluate(()=>{
   const pane=document.querySelector('#workspace-tools'),box=pane.getBoundingClientRect(),style=getComputedStyle(pane),bounds=selector=>{const b=document.querySelector(selector).getBoundingClientRect();return {x:b.x,width:b.width}};
   const right=document.querySelector('#workspace-properties'),rightBox=right.getBoundingClientRect(),rightStyle=getComputedStyle(right);
   const components=document.querySelector('#layers');
   return {componentsPane:{width:components.clientWidth,scrolls:components.scrollHeight>components.clientHeight},outer:box.width,client:pane.clientWidth,scrollbar:pane.offsetWidth-pane.clientWidth-parseFloat(style.borderLeftWidth)-parseFloat(style.borderRightWidth),scrolls:pane.scrollHeight>pane.clientHeight,floor:bounds('#floor-panel'),tools:bounds('.tool-grid'),project:bounds('.project-dock'),right:{outer:rightBox.width,scrolls:right.scrollHeight>right.clientHeight,scrollbar:right.offsetWidth-right.clientWidth-parseFloat(rightStyle.borderLeftWidth)-parseFloat(rightStyle.borderRightWidth),tabs:bounds('.right .panel-tabs')},overflow:document.documentElement.scrollWidth>innerWidth,horizontalScroll:pane.scrollWidth>pane.clientWidth};
  });
  for(const width of [1440,1024,390])for(const height of [1000,1600])for(const theme of ['light','dark']){
   await page.setViewportSize({width,height});await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   if(width<=990)await page.locator('[data-shell-pane="tools"]').click();
   const samples=[];
   for(const [index,id] of ids.entries()){
    await page.locator(`[data-floor="${id}"]`).click();

    const sample={components:[0,1,2,3,4,30][index],...await measure()};samples.push(sample);
   }
   measurements.push({width,height,theme,samples});
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({measurements,errors,requests},null,2));
   const base=samples[0];
   for(const sample of samples){
    assert(Math.abs(sample.outer-base.outer)<.5,'outer sidebar width stays fixed');
    for(const part of ['floor','tools','project'])for(const dimension of ['x','width'])assert(Math.abs(sample[part][dimension]-base[part][dimension])<.5,`${width}x${height} ${theme}: ${part}.${dimension} changes with ${sample.components} components (${base[part][dimension]} -> ${sample[part][dimension]})`);
    if(width>990){for(const dimension of ['x','width'])assert(Math.abs(sample.right.tabs[dimension]-base.right.tabs[dimension])<.5,'right property content width stays fixed');assert(Math.abs(sample.right.scrollbar)<1,'right scrollbar takes no layout width')}
    assert(Math.abs(sample.scrollbar)<1,'left scrollbar takes no layout width');
    assert(!sample.overflow&&!sample.horizontalScroll,'no horizontal overflow');
   }
   if(width===1440&&height===1600&&theme==='light'){
    assert(samples.some(s=>!s.componentsPane.scrolls)&&samples.some(s=>s.componentsPane.scrolls),'component pane crosses the vertical scrollbar threshold');
    assert(samples.every(s=>s.componentsPane.width===base.componentsPane.width),'component scrollbar takes no layout width');
    await page.screenshot({path:path.join(out,'many-components.png'),fullPage:true});
   }
  }
  // Sidebar bars remain usable with native wheel, direct thumb drag and keyboard.
  await page.setViewportSize({width:1440,height:700});await page.locator(`[data-floor="${ids.at(-1)}"]`).click();
  const beforeScroll=await page.evaluate(()=>JSON.stringify(SpatialEditor.project));
  const anchors=()=>page.locator('.project-dock,.tool-heading,.tool-grid,#floor-panel>.section-heading,#floor-panel>.check,.component-heading,.inspector-heading,.panel-tabs').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().top));
  const fixed=await anchors();
  for(const paneId of ['floors','layers','inspector-content']){
   const pane=page.locator('#'+paneId),bar=page.locator(`.sidebar-scrollbar[aria-controls="${paneId}"]`);
   await pane.evaluate(el=>el.scrollTop=0);await bar.waitFor({state:'visible'});
   await bar.focus();await page.keyboard.press('End');await page.waitForFunction(id=>{const el=document.getElementById(id);return el.scrollTop>=el.scrollHeight-el.clientHeight-1},paneId);
   await page.keyboard.press('Home');await page.waitForFunction(id=>document.getElementById(id).scrollTop===0,paneId);
   await page.keyboard.press('ArrowDown');await page.waitForFunction(id=>document.getElementById(id).scrollTop>0,paneId);assert.equal(await bar.evaluate(el=>getComputedStyle(el).outlineStyle),'none','keyboard focus has no full-height outline');await page.keyboard.press('Home');
   const box=await pane.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,250);await page.waitForFunction(id=>document.getElementById(id).scrollTop>0,paneId);
   await pane.evaluate(el=>el.scrollTop=0);await page.waitForFunction(id=>document.querySelector(`.sidebar-scrollbar[aria-controls="${id}"]`).getAttribute('aria-valuenow')==='0',paneId);
   const thumb=await bar.locator('.sidebar-scrollbar-thumb').boundingBox(),track=await bar.boundingBox();await page.mouse.move(thumb.x+thumb.width/2,thumb.y+thumb.height/2);await page.mouse.down();await page.mouse.move(thumb.x+thumb.width/2,track.y+track.height-3,{steps:8});await page.mouse.up();
   assert(await pane.evaluate(el=>el.scrollTop>=(el.scrollHeight-el.clientHeight)*.9),'overlay thumb drags to the bottom');
   assert.deepEqual(await anchors(),fixed,'headings and tabs stay fixed while '+paneId+' scrolls');
   assert(track.y>=box.y-1&&track.y+track.height<=box.y+box.height+1,'track stays within content height');
  }
  assert.equal(await page.evaluate(()=>JSON.stringify(SpatialEditor.project)),beforeScroll,'scrollbar keyboard and pointer input never edit selected components');
  await page.evaluate(()=>{document.documentElement.dataset.theme='light';document.querySelectorAll('.sidebar-content').forEach(el=>el.scrollTop=0)});await page.locator('#canvas').focus();await page.mouse.move(700,300);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.screenshot({path:path.join(out,'both-scrollbars-light.png'),fullPage:true});await page.evaluate(()=>document.documentElement.dataset.theme='dark');await page.screenshot({path:path.join(out,'both-scrollbars-dark.png'),fullPage:true});
  await page.waitForFunction(()=>[...document.querySelectorAll('.sidebar-scrollbar-thumb')].every(el=>getComputedStyle(el).opacity==='0'));await page.screenshot({path:path.join(out,'idle-scrollbars-dark.png'),fullPage:true});
  await page.locator('#inspector-content').hover();await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('[aria-controls="inspector-content"].sidebar-scrollbar .sidebar-scrollbar-thumb')).opacity)>.4);await page.screenshot({path:path.join(out,'property-scrollbar-dark.png'),clip:await page.locator('#workspace-properties').boundingBox()});
  await page.setViewportSize({width:390,height:844});for(const name of ['tools','properties','canvas']){await page.locator(`[data-shell-pane="${name}"]`).click();await page.waitForFunction(name=>[...document.querySelectorAll('.sidebar-scrollbar')].filter(el=>!el.hidden).every(el=>(name==='tools'?['floors']:name==='properties'?['layers','inspector-content']:[]).includes(el.getAttribute('aria-controls'))),name)}
  for(const [width,height] of [[1440,700],[390,844]]){
   await page.setViewportSize({width,height});
   if(width<=990)await page.locator('[data-shell-pane="properties"]').click();
   await page.locator('[data-panel="document"]').click();
   const pinned=await anchors(),content=page.locator('#inspector-content');
   await content.hover();await page.mouse.wheel(0,500);await page.waitForFunction(()=>document.querySelector('#inspector-content').scrollTop>0);
   assert.deepEqual(await anchors(),pinned,'document settings scroll below fixed tabs');
   await page.locator('[data-panel="properties"]').click();assert.equal(await content.evaluate(el=>el.scrollTop),0);
  }

  await page.setViewportSize({width:1440,height:900});
  await page.locator('[data-panel="floor"]').click();
  const settings=page.locator('#floor-properties');
  assert(await settings.isVisible());assert(!await page.locator('#document-properties').isVisible());
  await settings.locator('[data-action="add-floor"]').click();await settings.locator('#floor-name').fill('二楼');await settings.locator('#floor-name').press('Tab');
  await settings.locator('#floor-height').fill('320');await settings.locator('#floor-height').press('Tab');
  await settings.locator('#floor-componentColor').fill('#91bfa5');await settings.locator('#floor-componentColor').dispatchEvent('change');
  const actual=await page.evaluate(()=>SpatialEditor.document.floors.find(f=>f.id===SpatialEditor.document.activeFloor));
  assert.equal(actual.name,'二楼');assert.equal(actual.height,320);assert.equal(actual.componentColor,'#91bfa5');
  const n=await page.locator('#floors .floor-row').count();await settings.locator('[data-action="copy-floor"]').click();assert.equal(await page.locator('#floors .floor-row').count(),n+1);
  await settings.locator('[data-action="delete-floor"]').click();assert.equal(await page.locator('#floors .floor-row').count(),n);
  for(const [width,height] of [[320,568],[844,390],[991,600],[1024,768]]){
   await page.setViewportSize({width,height});if(width<=990)await page.locator('[data-shell-pane="tools"]').click();
   const headingFits=await page.locator('.project-dock h2 span:last-child').evaluate(label=>{
    const text=document.createRange();text.selectNodeContents(label);
    const actions=label.closest('.section-heading').querySelector('.drawing-heading-actions');
    return text.getClientRects().length===1 && text.getBoundingClientRect().right<=actions.getBoundingClientRect().left;
   });
   assert(headingFits,'drawing title fits on one line beside its controls at '+width+'x'+height);
   const floorBox=await page.locator('#floors').boundingBox();assert(floorBox.height>=40,'floor list remains usable at '+width+'x'+height+': '+floorBox.height);
  }
  await page.setViewportSize({width:1440,height:900});
  const divider=page.locator('#sidebar-divider'),tabs=page.locator('.panel-tabs');
  const y=async()=>(await divider.boundingBox()).y;
  const dividerY=await y();
  for(const id of [ids[0],ids.at(-1)]){
   await page.locator('[data-floor="'+id+'"]').click();assert.equal(await y(),dividerY,'component count does not shift the divider');
  }
  for(const panel of ['properties','floor','document']){
   const button=tabs.locator('[data-panel="'+panel+'"]');await button.click();
   const sliderOffset=()=>tabs.evaluate(el=>{
    const css=getComputedStyle(el,'::before'),active=el.querySelector('.active');
    return Math.abs(el.getBoundingClientRect().left+parseFloat(css.left)+new DOMMatrix(css.transform).m41-active.getBoundingClientRect().left);
   });
   await page.waitForFunction(()=>!document.querySelector('.panel-tabs').getAnimations({subtree:true}).some(a=>a.playState==='running'));
   assert(await sliderOffset()<1,'slider aligns with '+panel);assert.equal(await y(),dividerY);
  }
  const views=page.locator('.segmented');
  for(const mode of ['elevation','solid','plan']){
   await views.locator('[data-view="'+mode+'"]').click();
   await page.waitForFunction(()=>{const el=document.querySelector('.segmented'),css=getComputedStyle(el,'::before'),b=el.querySelector('.active').getBoundingClientRect();return Math.abs(el.getBoundingClientRect().left+parseFloat(css.left)+new DOMMatrix(css.transform).m41-b.left)<1&&Math.abs(parseFloat(css.width)-b.width)<1});
   assert.equal(await page.evaluate(()=>SpatialEditor.view.mode),mode);
  }
  const box=await divider.boundingBox(),x=box.x+box.width/2,mid=box.y+box.height/2;
  await page.mouse.move(x,mid);await page.mouse.down();await page.mouse.move(x,mid+90,{steps:6});await page.mouse.up();
  const dragged=await y();assert(Math.abs(dragged-dividerY-90)<2,'split follows the pointer');
  await divider.focus();await page.keyboard.press('ArrowUp');const resized=await y();assert(resized<dragged);
  const saved=await divider.getAttribute('aria-valuenow');
  await page.reload();assert.equal(await divider.getAttribute('aria-valuenow'),saved,'split preference survives reload');
  await page.locator('[data-panel="floor"]').click();
  for(const type of ['curve','flowchart']){
   await page.evaluate(type=>SpatialEditor.createDocument(type,type),type);
   const floorTab=page.locator('[data-panel="floor"]');assert(await floorTab.isVisible());assert(await floorTab.isDisabled());assert(await settings.isHidden());assert.equal(await page.locator('.panel-tabs button:visible').count(),3);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({measurements,checks:['both sidebar contents keep their full width','wheel/keyboard/overlay thumb scroll both panes','mobile pane switches hide inactive scrollbars'],errors,requests},null,2));
  console.log('PASS sidebar width: both panes, 0/1/2/3/4/30 components, classic scrollbar threshold, long names, 1440/1024/390 widths, two heights, light/dark; wheel/keyboard/thumb drag, mobile switching and no layout width or horizontal overflow. Evidence: qa/sidebar-width/.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
