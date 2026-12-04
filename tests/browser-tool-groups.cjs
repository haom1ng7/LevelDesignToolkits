// Tool flyouts: real mouse, keyboard/touch, viewport clipping and creation paths.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
const out=path.join(__dirname,'../qa/tool-groups'),url=pathToFileURL(path.join(__dirname,'../dist/index.html')).href;
const groups={modeling:['cube','cylinder','sphere','skewbox','tube','cone','wall','doorway','window','railing','ramp','cornerRamp','curvedCorner','stairs','manualStairs','curvedStairs','spiral','ladder','polygon','spline','freehand'],annotations:['text','marker','route']};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 try{
  const context=await browser.newContext({viewport:{width:1600,height:1000}}),errors=[],network=[],checks=[],layouts=[];
  await context.addInitScript(()=>{Storage.prototype.setItem=function(){};Storage.prototype.removeItem=function(){}});
  const track=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})};
  const page=await context.newPage();track(page);await page.goto(url);await page.evaluate(()=>document.fonts.ready);
  const trigger=g=>page.locator(`[data-tool-group="${g}"]`),menu=g=>page.locator(`#tool-${g}-menu`);
  for(const g of Object.keys(groups))assert(await trigger(g).isDisabled(),'empty project disables '+g);
  await page.evaluate(()=>SpatialEditor.createDocument('space','工具分组检查'));
  assert.equal((await trigger('modeling').innerText()).replace('›','').trim(),'建模');
  assert.equal((await trigger('sets').innerText()).replace('›','').trim(),'布尔');
  assert.deepEqual(await menu('modeling').locator('[data-tool]').evaluateAll(items=>items.map(b=>b.dataset.tool)),groups.modeling);
  assert.equal(await page.locator('.tool-grid > [data-tool="wall"]').count(),0);
  assert.deepEqual(await menu('modeling').locator('.modeling-label').allTextContents(),['基本形体', '建筑构件', '斜坡与转角', '楼梯与爬梯', '自定义轮廓']);
  const unchanged=()=>page.evaluate(()=>({project:JSON.stringify(SpatialEditor.project),undo:SpatialEditor.undoCount}));
  const before=await unchanged();
  await trigger('modeling').hover();assert(await menu('modeling').isVisible());
  assert.equal(await trigger('modeling').getAttribute('aria-expanded'),'true');
  await page.locator('[data-tool="cylinder"]').hover();assert(await menu('modeling').isVisible(),'cross gap into menu');
  await page.mouse.move(800,900);await menu('modeling').waitFor({state:'hidden'});
  await trigger('modeling').focus();await page.keyboard.press('ArrowDown');
  assert(await page.locator('[data-tool="cube"]').evaluate(el=>el===document.activeElement));
  await page.keyboard.press('ArrowUp');assert(await page.locator('[data-tool="freehand"]').evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Home');await page.keyboard.press('End');
  await page.keyboard.press('Escape');assert(await trigger('modeling').evaluate(el=>el===document.activeElement));
  assert.equal(await page.evaluate(()=>SpatialEditor.tool),'select','closing menu preserves tool');
  await page.keyboard.press('Space');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>SpatialEditor.tool),'cylinder');assert(await menu('modeling').isHidden());
  assert(await trigger('modeling').evaluate(el=>el.classList.contains('active')));
  assert.equal(await page.locator('[data-tool="cylinder"]').getAttribute('aria-checked'),'true');
  assert(await page.locator('#canvas').evaluate(el=>el===document.activeElement),'selection returns focus to canvas');
  await trigger('modeling').click();await page.keyboard.press('Tab');assert(await menu('modeling').isHidden());
  await trigger('modeling').hover();await trigger('annotations').hover();assert(await menu('modeling').isHidden());assert(await menu('annotations').isVisible());
  await page.locator('#doc-title').click();assert(await menu('annotations').isHidden(),'outside pointer closes');
  assert.deepEqual(await unchanged(),before,'browsing menus and changing tools do not edit project/history');
  await trigger('modeling').focus();await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Home');for(let i=0;i<groups.modeling.indexOf('wall');i++)await page.keyboard.press('ArrowDown');
  assert(await page.locator('[data-tool="wall"]').evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>SpatialEditor.tool),'wall');
  assert(await menu('modeling').isHidden());assert(await trigger('modeling').evaluate(el=>el.classList.contains('active')));
  assert.equal(await page.locator('[data-tool="wall"]').getAttribute('aria-checked'),'true');
  assert.deepEqual(await unchanged(),before,'choosing wall from buildings does not edit project/history');
  checks.push('hover, gap crossing, leave/outside dismissal, one menu, keyboard wrap/Home/End/Tab/Escape, focus and history isolation');
  // Existing physical shortcuts still select grouped tools without opening a menu.
  for(const [key,t,g] of [['p','cube','modeling'],['c','cylinder','modeling'],['t','text','annotations'],['m','marker','annotations'],['l','route','annotations']]){
   await page.locator('#canvas').focus();await page.keyboard.press(key);assert.equal(await page.evaluate(()=>SpatialEditor.tool),t);
   assert(await trigger(g).evaluate(el=>el.classList.contains('active')));assert(await menu(g).isHidden());
  }
  checks.push('P/C/T/M/L shortcuts and parent active state');
  // Create through every grouped menu using actual canvas gestures.
  await page.keyboard.press('Escape');await page.locator('#snap').uncheck();await page.locator('#move-snap').uncheck();
  const point=p=>page.evaluate(p=>{const q=new DOMPoint(...p).matrixTransform(document.querySelector('#canvas').getScreenCTM());return {x:q.x,y:q.y}},p);
  const pick=async t=>{const g=Object.keys(groups).find(g=>groups[g].includes(t));await trigger(g).click();await page.locator(`[data-tool="${t}"]`).click();assert(await menu(g).isHidden());assert.equal(await page.evaluate(()=>SpatialEditor.tool),t)};
  for(const [t,a,b] of [['cube',[160,140],[360,270]],['cylinder',[750,140],[950,270]],['stairs',[430,330],[550,490]],['ladder',[680,350],[760,370]],['spiral',[900,330],[1040,470]],['marker',[170,550]]]){
   await pick(t);const count=await page.evaluate(()=>SpatialEditor.document.objects.length),p=await point(a);await page.mouse.move(p.x,p.y);
   if(b){const q=await point(b);await page.mouse.down();await page.mouse.move(q.x,q.y,{steps:8});await page.mouse.up()}else await page.mouse.click(p.x,p.y);
   assert.equal(await page.evaluate(()=>SpatialEditor.document.objects.length),count+1,'create '+t);
   assert.equal(await page.evaluate(()=>SpatialEditor.document.objects.at(-1).type),['cube','cylinder'].includes(t)?'solid':t);
  }
  await pick('polygon');const count=await page.evaluate(()=>SpatialEditor.document.objects.length);for(const a of [[200,300],[350,300],[300,450],[200,300]]){const q=await point(a);await page.mouse.click(q.x,q.y)}assert.equal(await page.evaluate(()=>SpatialEditor.document.objects.length),count+1);
  await pick('freehand');const freehandCount=await page.evaluate(()=>SpatialEditor.document.objects.length),start=await point([850,540]);await page.mouse.move(start.x,start.y);await page.mouse.down();for(const a of [[1000,540],[940,650],[850,540]]){const q=await point(a);await page.mouse.move(q.x,q.y,{steps:8})}await page.mouse.up();assert.equal(await page.evaluate(()=>SpatialEditor.document.objects.length),freehandCount+1);
  await pick('text');let p=await point([400,570]);await page.mouse.click(p.x,p.y);await page.locator('#inline-editor').fill('分组工具');await page.keyboard.press('Control+Enter');
  assert(await page.evaluate(()=>SpatialEditor.document.objects.some(o=>o.type==='text'&&o.text==='分组工具')));
  await pick('route');for(const a of [[700,560],[900,600]]){p=await point(a);await page.mouse.click(p.x,p.y)}await page.keyboard.press('Enter');
  assert(await page.evaluate(()=>SpatialEditor.document.objects.some(o=>o.type==='route')));checks.push('actual creation through ten grouped tools, including freehand');
  await page.keyboard.press('Escape');
  // Arrow navigation in a menu must never nudge selected geometry.
  await page.evaluate(()=>SpatialEditor.select(SpatialEditor.document.objects[0].id,false,true));const selectedBefore=await unchanged();
  await trigger('modeling').focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('Escape');
  assert.deepEqual(await unchanged(),selectedBefore);checks.push('menu arrows do not move selected objects');
  for(const mode of ['elevation','solid']){
   await page.locator(`[data-view="${mode}"]`).click();assert(await trigger('modeling').isEnabled());
   assert.equal(await page.locator('[data-tool="cube"]').isEnabled(),mode==='solid');
   await trigger('annotations').click();
   for(const t of groups.annotations)assert.equal(await page.locator(`[data-tool="${t}"]`).isDisabled(),mode==='solid'?t==='marker':t!=='marker');
   await page.keyboard.press('Escape');
  }
  await page.evaluate(()=>SpatialEditor.createDocument('curve','菜单状态检查'));assert(await trigger('modeling').isDisabled());
  await trigger('annotations').click();for(const t of groups.annotations)assert(await page.locator(`[data-tool="${t}"]`).isEnabled());await page.keyboard.press('Escape');
  checks.push('empty/curve/elevation/solid availability preserved');
  await page.evaluate(()=>SpatialEditor.createDocument('space','工具分组'));
  for(const width of [1600,1024,990,768,430,390,360])for(const theme of ['light','dark']){
   await page.setViewportSize({width,height:900});await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   if(width<=990)await page.locator('[data-shell-pane="tools"]').click();
   for(const g of Object.keys(groups)){
    await trigger(g).click();
    await menu(g).evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
    const layout=await menu(g).evaluate(el=>{const r=el.getBoundingClientRect(),b=el.querySelector('button').getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {box:r.toJSON(),hit:hit?.closest('[role="menu"]')===el,hitTarget:hit?.outerHTML.slice(0,200),overflow:document.documentElement.scrollWidth>innerWidth}});
    if(!layout.hit)await page.screenshot({path:path.join(out,'hit-failure.png')});
    assert(layout.box.x>=0&&layout.box.y>=0&&layout.box.right<=width&&layout.box.bottom<=900,`${width}/${theme}/${g} fits viewport`);assert(layout.hit,`${width}/${theme}/${g} menu reachable above scroll rail: ${JSON.stringify(layout)}`);assert(!layout.overflow);
    layouts.push({width,theme,group:g,...layout});
    if((width===1600&&g==='modeling')||(width===390&&g==='modeling'))await page.screenshot({path:path.join(out,`${g}-${width}-${theme}.png`)});
    await page.keyboard.press('Escape');
   }
  }
  checks.push('28 viewport/theme/group layouts and top-layer hit testing');
  await page.emulateMedia({reducedMotion:'reduce'});await trigger('modeling').click();
  assert.equal(await menu('modeling').evaluate(el=>getComputedStyle(el).animationName),'none');await page.keyboard.press('Escape');checks.push('reduced motion');
  const touch=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await touch.addInitScript(()=>{Storage.prototype.setItem=function(){}});const phone=await touch.newPage();track(phone);await phone.goto(url);await phone.evaluate(()=>SpatialEditor.createDocument('space','触屏工具分组检查'));await phone.locator('[data-shell-pane="tools"]').tap();
  await phone.locator('[data-tool-group="modeling"]').tap();assert(await phone.locator('#tool-modeling-menu').isVisible());assert.equal(await phone.locator('body').getAttribute('data-pane'),'tools');
  await phone.locator('[data-tool="cylinder"]').tap();assert.equal(await phone.locator('body').getAttribute('data-pane'),'canvas');assert.equal(await phone.evaluate(()=>SpatialEditor.tool),'cylinder');assert(await phone.locator('#tool-modeling-menu').isHidden());checks.push('touch opens menu, child selection returns to canvas');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,layouts,errors,network},null,2));
  console.log('PASS tool groups: mouse/keyboard/touch, ten creation paths including freehand, history isolation, view availability, 28 layouts, reduced motion; no errors or network. Evidence: qa/tool-groups/.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
