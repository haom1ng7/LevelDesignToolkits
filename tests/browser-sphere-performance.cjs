const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const baseline=process.argv.includes('--baseline'),browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})}),out=path.join(__dirname,'../qa/primitives');fs.mkdirSync(out,{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1050}}),errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(__dirname,baseline?'../.build/primitives-before-performance.html':'../dist/index.html')).href);await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>{
   const A=SpatialEditor,M=StudioModel,d=M.createDocument('space','球体选择性能');d.objects=[];const o=M.createPrimitive(d,'sphere',[350,250,0],[400,400,400]);d.objects.push(o);A.loadProject({format:'level-spatial-editor',version:7,documents:[d],activeDocument:d.id});document.querySelector('[data-view="solid"]').click();A.setTool('select');A.command('fit');
   const contours=StudioRender.materialContours,scene=StudioRender.scene;window.sphereProbe={unions:0,unionTime:0,solidScenes:0};
   StudioRender.materialContours=(...args)=>{const start=performance.now(),r=contours(...args);sphereProbe.unions++;sphereProbe.unionTime+=performance.now()-start;return r};
   StudioRender.scene=(d,...args)=>{if(d.objects.some(o=>o.type==='solid'))sphereProbe.solidScenes++;return scene(d,...args)};
  });
  const before=await page.evaluate(()=>({project:JSON.stringify(SpatialEditor.project),undo:SpatialEditor.undoCount}));
  for(const tool of ['select','move','size','vertex','sphere']){
   const row=await page.evaluate(async tool=>{
    const A=SpatialEditor,o=A.document.objects[0];A.select(o.id,false,true);A.setTool(tool);A.select(o.id,false,true);
    const times=[],stats={...A.viewportStats},probe={...sphereProbe};
    for(let i=0;i<12;i++){await new Promise(requestAnimationFrame);A.view.azimuth+=.2;const start=performance.now();A.select(o.id,false,true);times.push(performance.now()-start)}
    const sorted=[...times].sort((a,b)=>a-b);return {tool,p50:sorted[6],p95:sorted[11],unionCalls:sphereProbe.unions-probe.unions,unionTime:sphereProbe.unionTime-probe.unionTime,solidScenes:sphereProbe.solidScenes-probe.solidScenes,geometryBuilds:A.viewportStats.geometryBuilds-stats.geometryBuilds,sceneBuilds:A.viewportStats.sceneBuilds-stats.sceneBuilds};
   },tool);results.push(row);console.log(JSON.stringify(row));
   if(!baseline){assert.equal(row.unionCalls,0,'convex sphere selection avoids per-face polygon unions');assert.equal(row.solidScenes,0,'sphere placement reuses the GPU selection overlay');assert.equal(row.geometryBuilds,0);assert.equal(row.sceneBuilds,0)}
  }
  if(!baseline)await page.evaluate(()=>{
   const A=SpatialEditor,M=StudioModel,R=StudioRender,o=A.document.objects[0];A.setTool('select');A.select(o.id,false,true);
   const outline=R.scene(A.document,A.view,{interactive:true,selection:[o.id]}).outlines.get(o.id),hull=outline.poly,xs=hull.map(p=>p[0]),ys=hull.map(p=>p[1]),min=[Math.min(...xs),Math.min(...ys)],max=[Math.max(...xs),Math.max(...ys)];
   for(let x=0;x<31;x++)for(let y=0;y<31;y++){const p=[min[0]+(x+.37)/31*(max[0]-min[0]),min[1]+(y+.43)/31*(max[1]-min[1])],material=outline.regions.some(f=>M.inside(p,f.poly)&&!f.cutouts.some(h=>M.inside(p,h)));if(M.inside(p,hull)!==material)throw Error('Convex selection differs from projected material')}
   if(document.querySelectorAll('#handles mask path[fill="white"]').length!==1)throw Error('Convex material uses one silhouette mask');
  });
  await page.evaluate(()=>{const A=SpatialEditor;A.select(A.document.objects[0].id,false,true);A.setTool('size');document.querySelector('#canvas').focus()});
  const box=await page.locator('#canvas').boundingBox();await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down({button:'right'});await page.keyboard.down('w');
  const navigation=await page.evaluate(async()=>{
   const A=SpatialEditor,stats={...A.viewportStats},eye=[...A.view.fly.eye],intervals=[];let last=performance.now();
   for(let i=0;i<40;i++){await new Promise(requestAnimationFrame);const now=performance.now();intervals.push(now-last);last=now}
   intervals.sort((a,b)=>a-b);return {p50:intervals[20],p95:intervals[38],geometryBuilds:A.viewportStats.geometryBuilds-stats.geometryBuilds,sceneBuilds:A.viewportStats.sceneBuilds-stats.sceneBuilds,moved:A.view.fly.eye.some((v,i)=>v!==eye[i])};
  });await page.keyboard.up('w');await page.mouse.up({button:'right'});assert(navigation.moved);assert.equal(navigation.geometryBuilds,0);assert.equal(navigation.sceneBuilds,0);
  assert.deepEqual(await page.evaluate(()=>({project:JSON.stringify(SpatialEditor.project),undo:SpatialEditor.undoCount})),before);
  await page.screenshot({path:path.join(out,baseline?'sphere-selected-before.png':'sphere-selected-after.png')});
  if(!baseline){
   const fallback=await page.evaluate(()=>{
    const A=SpatialEditor,M=StudioModel,o=A.document.objects[0],n=M.viewBasis(A.document,A.view).n,center=M.world(A.document,o,[200,200,200]);const support=Math.max(...M.geometry(A.document,o).flatMap(f=>f.points).map(p=>M.dot(M.sub(p,center),n)));A.view.fly.eye=M.add(center,M.mul(n,support+.5));const count=sphereProbe.unions;A.setTool('select');A.select(o.id,false,true);
    if(sphereProbe.unions<=count)throw Error('Near-clipped sphere must retain full material contours');
    const d=M.createDocument('space','凹实体回退');d.objects=[];const a=M.createPrimitive(d,'cube',[0,0,0],[300,300,300]),b=M.createPrimitive(d,'cube',[150,150,-10],[200,200,320]);d.objects.push(a,b);M.setComponents(d,[a.id,b.id],'difference');d.objects=d.objects.filter(o=>o.id===a.id);d.objects[0].primitive='sphere';
    A.loadProject({format:'level-spatial-editor',version:7,documents:[d],activeDocument:d.id});document.querySelector('[data-view="solid"]').click();A.setTool('select');const before=sphereProbe.unions;A.select(d.objects[0].id,false,true);
    if(sphereProbe.unions<=before)throw Error('A stale primitive tag cannot apply the convex shortcut to concave geometry');
    return {nearClip:true,concaveTag:true,materialSamples:961};
   });results.push({fallback});console.log(JSON.stringify({fallback}));
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,baseline?'sphere-performance-before.json':'sphere-performance-after.json'),JSON.stringify({results,navigation,errors},null,2));console.log(JSON.stringify({navigation}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
