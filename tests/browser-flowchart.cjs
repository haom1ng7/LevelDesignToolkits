// Exercise the offline UI with native drag/drop, pointer gestures, and real downloads.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 const out=path.join(__dirname,'../qa/flowchart');
 fs.mkdirSync(out,{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.goto(pathToFileURL(path.join(__dirname,'../dist/index.html')).href);
  const el=s=>page.locator(s),state=()=>page.evaluate(()=>structuredClone(SpatialEditor.document));
  const history=()=>page.evaluate(()=>SpatialEditor.undoCount);
  const canvas=el('#canvas'),box=()=>canvas.boundingBox();
  const openMenu=async()=>{await el('#tool-flow').click()};
  const tool=async t=>{await openMenu();await el('#tool-flow-menu [data-tool="'+t+'"]').click()};
  const select=async id=>{await el('[data-layer="'+id+'"]').click()};
  const center=async id=>el('#scene [data-object="'+id+'"]').evaluate(g=>{const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
  const count=async()=>{const d=await state();return [d.objects.filter(o=>o.type==='flowNode').length,d.objects.filter(o=>o.type==='flowArrow').length]};
  const exportFile=async(format,name)=>{
   await el('[data-action="export-menu"]').click();await el('#export-format').selectOption(format);
   if(format==='png')await el('#export-scale').selectOption('1');
   await page.waitForFunction(format=>SpatialEditor.exportPreview?.ready&&SpatialEditor.exportPreview.format===format&&!document.querySelector('#export-download').disabled,format);
   const pending=page.waitForEvent('download');await el('#export-download').click();const download=await pending;
   const target=path.join(out,name+'.'+format);await download.saveAs(target);
   await el('[data-action="export-close"]').first().click();return fs.readFileSync(target);
  };
  await el('#welcome [data-template="flowchart"]').click();
  const r=await box();
  await openMenu();await el('[data-tool="decision"]').dragTo(canvas,{targetPosition:{x:r.width*.48,y:r.height*.46}});
  assert.deepEqual(await count(),[1,0]);let d=await state();const hub=d.objects[0].id;
  await el('#prop-label').fill('钥匙齐全？');await el('#prop-label').press('Tab');
  const nodes={};
  for(const side of ['right','bottom','left','top']){
   await select(hub);assert.equal(await el('[data-flow-add]').count(),4,JSON.stringify({side,errors,state:await page.evaluate(()=>({selection:SpatialEditor.selection,tool:SpatialEditor.tool,handles:document.querySelector('#handles').innerHTML.slice(0,220),status:document.querySelector('#status').textContent}))}));
   const undo=await history();await el('[data-flow-add="'+side+'"]').click();
   assert.equal(await history(),undo+1);
   d=await state();const edge=d.objects.at(-1);assert.equal(edge.from,hub);
   const node=d.objects.find(o=>o.id===edge.to);assert.equal(node.symbol,'process');nodes[side]=node.id;
   if(side==='right'){await page.keyboard.press('Control+z');assert.deepEqual(await count(),[1,0]);await page.keyboard.press('Control+y');assert.deepEqual(await count(),[2,1])}
  }
  for(const [side,symbol,label] of [['top','terminator','开始'],['right','process','开启大门'],['bottom','data','记录进度'],['left','process','寻找钥匙']]){
   await select(nodes[side]);await el('#prop-symbol').selectOption(symbol);await el('#prop-label').fill(label);await el('#prop-label').press('Tab');
   assert.equal((await state()).objects.find(n=>n.id===nodes[side]).symbol,symbol);
  }
  const branch=d.objects.find(o=>o.type==='flowArrow'&&o.to===nodes.top);await select(branch.id);await el('#prop-arrow').selectOption('start');
  for(const [side,condition] of [['left','否'],['right','是']]){await select(d.objects.find(o=>o.type==='flowArrow'&&o.to===nodes[side]).id);await el('#prop-condition').fill(condition);await el('#prop-condition').press('Tab')}
  await select(hub);for(const symbol of ['data','terminator','process','decision'])await el('#prop-symbol').selectOption(symbol);
  assert.deepEqual(await count(),[5,4]);
  // A canceled sizing gesture leaves both the graph and history intact.
  await tool('data');const beforeCancel=await history();await page.mouse.move(r.x+r.width*.12,r.y+r.height*.72);await page.mouse.down();await page.mouse.move(r.x+r.width*.28,r.y+r.height*.79);await page.keyboard.press('Escape');await page.mouse.up();
  assert.deepEqual(await count(),[5,4]);assert.equal(await history(),beforeCancel);
  await tool('terminator');await page.mouse.move(r.x+r.width*.72,r.y+r.height*.7);await page.mouse.down();await page.mouse.move(r.x+r.width*.89,r.y+r.height*.78);await page.mouse.up();
  assert.deepEqual(await count(),[6,4]);const end=(await state()).objects.at(-1).id;
  await el('#prop-label').fill('完成');await el('#prop-label').press('Tab');
  await tool('flowArrow');const startPoint=await center(nodes.right),endPoint=await center(end);
  await page.mouse.move(...startPoint);await page.mouse.down();await page.mouse.move(...endPoint,{steps:8});await page.mouse.up();
  assert.deepEqual(await count(),[6,5]);const arrow=(await state()).objects.at(-1).id;
  await el('#prop-routing').selectOption('elbow');await el('#prop-headSize').fill('17');await el('#prop-width').fill('3');
  await el('#prop-style').selectOption('dashed');await el('#prop-condition').fill('已解锁\n交互成功');await el('#prop-condition').press('Tab');
  const geometry=()=>el('#scene [data-object="'+arrow+'"] path').first().getAttribute('d');
  const line=await geometry(),at=await center(end);await page.mouse.move(...at);await page.mouse.down();await page.mouse.move(at[0]-25,at[1]+30,{steps:4});await page.mouse.up();
  assert.notEqual(await geometry(),line);
  await tool('flowArrow');await page.mouse.click(...await center(nodes.left));await page.mouse.click(...await center(nodes.bottom));assert.deepEqual(await count(),[6,6]);
  await select(nodes.right);await page.keyboard.press('Delete');assert.deepEqual(await count(),[5,4]);await page.keyboard.press('Control+z');assert.deepEqual(await count(),[6,6]);
  const project=await page.evaluate(()=>JSON.parse(JSON.stringify(SpatialEditor.project)));
  await page.evaluate(p=>SpatialEditor.loadProject(p),project);
  assert.deepEqual((await state()).objects,project.documents[0].objects);
  await canvas.focus();await page.keyboard.press('Control+a');await page.keyboard.press('Control+c');await page.keyboard.press('Control+v');
  d=await state();const pasted=d.objects.slice(project.documents[0].objects.length),pastedNodes=new Set(pasted.filter(o=>o.type==='flowNode').map(o=>o.id));
  assert.equal(pastedNodes.size,6);assert(pasted.filter(o=>o.type==='flowArrow').every(o=>pastedNodes.has(o.from)&&pastedNodes.has(o.to)));
  await page.keyboard.press('Control+z');assert.deepEqual(await count(),[6,6]);
  assert(await page.evaluate(p=>{const invalid=structuredClone(p);invalid.documents[0].objects.find(o=>o.type==='flowArrow').to='missing';try{StudioModel.validate(invalid);return false}catch{return true}},project));
  await select(hub);const svg=(await exportFile('svg','flowchart')).toString();assert(!/data-flow-add|data-selection-outline/.test(svg));assert(svg.includes('已解锁')&&svg.includes('SF Pro Text')&&svg.includes('开启大门'));
  const png=await exportFile('png','flowchart');assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),800);
  await el('[data-action="new"]').click();await el('#new-dialog [data-template="curve"]').click();
  const curveSvg=(await exportFile('svg','curve')).toString();assert(curveSvg.includes('linearGradient')&&curveSvg.includes('SF Pro Text')&&curveSvg.includes('#007aff'));
  const curvePng=await exportFile('png','curve');assert.equal(curvePng.readUInt32BE(16),1400);
  // Drive the browser-download fallback, then import the actual mixed project file.
  await page.evaluate(()=>Object.defineProperty(window,'showSaveFilePicker',{configurable:true,value:undefined}));
  const saved=page.waitForEvent('download');await el('[data-action="project"]').click();
  const projectFile=path.join(out,'flowchart.json');await (await saved).saveAs(projectFile);
  const disk=JSON.parse(fs.readFileSync(projectFile,'utf8'));assert.deepEqual(disk.documents.map(d=>d.type),['flowchart','curve']);
  assert.deepEqual(disk.documents[0].objects,project.documents[0].objects);
  await el('#document-select').selectOption(project.documents[0].id);await el('[data-action="delete-document"]').click();
  const chooser=page.waitForEvent('filechooser');await el('[data-action="import"]').click();await (await chooser).setFiles(projectFile);
  await page.waitForFunction(()=>SpatialEditor.project.documents.length===2);
  await page.reload();assert.equal((await state()).type,'curve');
  await page.setViewportSize({width:390,height:844});await el('[data-shell-pane="tools"]').click();await el('#document-select').selectOption(project.documents[0].id);
  await tool('process');assert.equal(await el('body').getAttribute('data-pane'),'canvas');await canvas.click();
  assert.deepEqual(await count(),[7,6]);assert.deepEqual(errors,[]);
  console.log('PASS Chrome flowchart: palette drag, four-way extension, native graph editing, conditions and endpoints, one-step history, JSON, mobile, curve/flow PNG and SVG downloads. Evidence: qa/flowchart/.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
