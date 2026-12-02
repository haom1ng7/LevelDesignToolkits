// Real menu selection, pointer capture, GPU display and downloaded files in Chrome.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const {OBJLoader}=await import('three/addons/loaders/OBJLoader.js'),{FBXLoader}=await import('three/addons/loaders/FBXLoader.js');
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1050},acceptDownloads:true}),errors=[],network=[],checks=[],out=path.join(__dirname,'../qa/primitives');fs.mkdirSync(out,{recursive:true});
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await page.goto(pathToFileURL(path.join(__dirname,'../dist/index.html')).href);
  assert(await page.locator('#tool-modeling').isDisabled());
  await page.evaluate(()=>{const A=SpatialEditor,M=StudioModel,d=M.createDocument('space','立体工具验收');d.objects=[];d.floors[0].height=75.5;A.loadProject({format:'level-spatial-editor',version:7,documents:[d],activeDocument:d.id})});
  for(const mode of ['plan','elevation']){await page.locator('[data-view="'+mode+'"]').click();assert.equal(await page.locator('[data-tool="cube"]').isDisabled(),mode==='elevation')}
  await page.locator('[data-view="solid"]').click();assert(await page.locator('#tool-modeling').isEnabled());await page.locator('#snap').uncheck();await page.evaluate(()=>{const A=SpatialEditor,M=StudioModel,b=M.viewBasis(A.document,A.view);A.view.fly.eye=M.add([600,400,75.5],M.mul(b.n,1800));A.setTool('select')});
  const state=()=>page.evaluate(()=>JSON.stringify(SpatialEditor.project)),history=()=>page.evaluate(()=>SpatialEditor.undoCount);
  const screen=world=>page.evaluate(world=>{const A=SpatialEditor,p=StudioModel.project(world,A.scene.basis),c=document.querySelector('#canvas'),at=new DOMPoint(...p).matrixTransform(c.getScreenCTM());return {x:at.x,y:at.y}},world);
  const drag=async(a,b,release=true)=>{const p=await screen(a),q=await screen(b);await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(q.x,q.y,{steps:8});if(release)await page.mouse.up()};
  const choose=async kind=>{await page.locator('#tool-modeling').click();await page.locator('[data-tool="'+kind+'"]').click();assert.equal(await page.evaluate(()=>SpatialEditor.tool),kind)};
  const types=['cube','cone','cylinder','sphere'];
  for(const [i,kind] of types.entries()){
   await choose(kind);const before=await state(),count=await history(),x=200+i%2*450,y=150+Math.floor(i/2)*370;
   await drag([x,y,75.5],[x+150,y+130,75.5],false);assert.equal(await state(),before);assert(await page.locator('[data-primitive-preview="'+kind+'"]').isVisible(),kind+' preview');
   if(kind==='sphere')await page.screenshot({path:path.join(out,'drag-preview.png')});
   await page.mouse.up();assert.equal(await page.locator('[data-primitive-preview]').count(),0);assert.equal(await history(),count+1);
   const info=await page.evaluate(()=>{const A=SpatialEditor,o=A.document.objects.at(-1),p=StudioModel.geometry(A.document,o).flatMap(f=>f.points);return {name:o.name,kind:o.primitive,id:o.id,floor:Math.min(...p.map(p=>p[2])),size:[0,1,2].map(i=>Math.max(...p.map(p=>p[i]))-Math.min(...p.map(p=>p[i])))}});assert.equal(info.kind,kind);assert.equal(info.floor,75.5);const expected=[150,kind==='cube'?130:150,kind==='sphere'?150:100];info.size.forEach((n,i)=>assert(Math.abs(n-expected[i])<5,kind+" size "+n));
   assert.equal(await page.locator('[data-layer="'+info.id+'"]').getAttribute('aria-pressed'),'true');
   const saved=await state();await page.keyboard.press('Control+z');assert.equal(await state(),before);await page.keyboard.press('Control+Shift+z');assert.equal(await state(),saved);
   checks.push(kind+': real menu, drag preview, release, current floor, dimensions, selection and undo/redo');
  }
  await page.evaluate(()=>SpatialEditor.setTool('select'));await page.locator('[data-action="fit"]').click();await page.screenshot({path:path.join(out,'four-primitives.png')});
  const saved=await state();assert.equal(await page.evaluate(()=>SpatialEditor.viewportStats?.objects),4);
  for(const tool of ['move','rotate','size','vertex']){await page.evaluate(tool=>{SpatialEditor.select(SpatialEditor.document.objects.at(-1).id,false,true);SpatialEditor.setTool(tool)},tool);assert.equal(await page.evaluate(()=>SpatialEditor.tool),tool)}
  // Real size editing proves this is the same editable solid used by existing tools.
  const input=page.locator('input[data-key="radius"]');await input.fill('105');await input.press('Tab');assert(Math.abs(await page.evaluate(()=>{const A=SpatialEditor,o=A.document.objects.at(-1),p=StudioModel.geometry(A.document,o).flatMap(f=>f.points);return Math.max(...p.map(p=>p[2]))-Math.min(...p.map(p=>p[2]))})-210)<1e-5);await page.locator('#canvas').focus();await page.keyboard.press('Control+z');assert.equal(await state(),saved);
  await choose('sphere');let before=await state(),count=await history();await drag([400,300,75.5],[530,430,75.5],false);await page.keyboard.press('Escape');await page.mouse.up();assert.equal(await state(),before);assert.equal(await history(),count);
  await choose('cone');await drag([400,300,75.5],[530,430,75.5],false);await page.mouse.click(700,500,{button:'right'});await page.mouse.up();assert.equal(await state(),before);assert.equal(await history(),count);
  checks.push('real property dimensions, Esc/right-click cancellation and transform/vertex tools');
  await page.evaluate(s=>SpatialEditor.loadProject(JSON.parse(s)),saved);for(const mode of ['plan','elevation','solid']){await page.locator('[data-view="'+mode+'"]').click();assert.equal(await state(),saved)}
  // Export all four geometries, then parse the actual downloaded model files independently.
  await page.locator('[data-action="export-menu"]').click();
  for(const format of ['obj','fbx','svg','png']){
   await page.locator('#export-format').selectOption(format);await page.waitForFunction(f=>SpatialEditor.exportPreview?.ready&&SpatialEditor.exportPreview.format===f&&!document.querySelector('#export-download').disabled,format);
   await page.locator('#export-name').fill('四种立体形体.'+format);const pending=page.waitForEvent('download');await page.locator('#export-download').click();const download=await pending,file=path.join(out,download.suggestedFilename());await download.saveAs(file);const bytes=fs.readFileSync(file);assert(bytes.length>100);
   if(format==='obj'||format==='fbx'){
    const scene=format==='obj'?new OBJLoader().parse(bytes.toString('utf8')):new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');let meshes=0;scene.traverse(o=>{if(o.isMesh){meshes++;const p=o.geometry.getAttribute('position');assert(p.count>0);for(let i=0;i<p.count;i++)assert([p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite))}});assert.equal(meshes,4);
   }else if(format==='svg'){const text=bytes.toString('utf8');assert(text.includes('<svg'));assert(!/data-primitive-preview|data-world-handle|data-solid-corner/.test(text))}
   else assert.equal(bytes.subarray(1,4).toString(),'PNG');
   checks.push('actual '+format.toUpperCase()+' download verified');
  }
  await page.locator('[data-action="export-close"]').first().click();assert.equal(await state(),saved);
  // Exercise the additional Actor tools through the shared plan-view placement path.
  await page.locator('[data-view="plan"]').click();
  const actors=await page.evaluate(()=>Object.keys(StudioModel.blockoutShapes));
  for(const kind of actors){
   await choose(kind);await drag([320,320,75.5],[510,470,75.5]);
   const result=await page.evaluate(()=>{const A=SpatialEditor,M=StudioModel,o=A.document.objects.at(-1);return {kind:o.primitive,valid:M.validGeometry(A.document),fields:document.querySelectorAll('[data-inspector-section="geometry"] [data-key^="shape_"]').length}});
   assert.equal(result.kind,kind);assert(result.valid&&result.fields>0,kind+' placement and specific parameters');
   await page.evaluate(()=>SpatialEditor.command('undo'));
  }
  checks.push('real placement and parameter panels for '+actors.length+' additional Actor types');
  // The existing narrow-screen menu returns to the canvas after choosing a shape.
  await page.setViewportSize({width:820,height:900});await page.locator('[data-shell-pane="tools"]').click();await choose('cylinder');assert.equal(await page.evaluate(()=>document.body.dataset.pane),'canvas');await page.screenshot({path:path.join(out,'narrow-canvas.png')});
  await page.locator('[data-shell-pane="tools"]').click();await page.locator('#tool-modeling').click();await page.locator('#tool-modeling-menu').evaluate(async menu=>{await Promise.allSettled(menu.getAnimations().map(a=>a.finished))});await page.screenshot({path:path.join(out,'narrow-menu.png')});checks.push('narrow layout menu and return to canvas');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,errors,network},null,2));console.log('PASS Chrome primitives: four real drags, GPU volumes, property editing/history/cancel, three views/JSON, actual PNG/SVG/FBX/OBJ downloads, responsive menu and offline operation. Evidence qa/primitives/.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
