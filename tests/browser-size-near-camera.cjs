const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 const out=path.join(__dirname,'../qa/size-near-camera');fs.mkdirSync(out,{recursive:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[],results=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  for(const type of ['plane','wall']){
   const before=await page.evaluate(type=>{
    const A=SpatialEditor,M=StudioModel;A.createDocument('space');const d=A.document;d.objects=[];const o=M.createObject(d,type,[450,350,20]);d.objects.push(o);
    document.querySelector('[data-view="solid"]').click();A.select(o.id,false,true);A.command('fit');document.querySelector('#canvas').focus();
    // Check all dashed overlays, including selection and floor references.
    // The original regression only checked the size box itself.
    window.checkNearStrokes=()=>{
     const c=A.camera,margin=c.w/document.querySelector('#stage').getBoundingClientRect().width*21;let count=0;
     for(const el of document.querySelectorAll('#handles path[stroke-dasharray],#scene [data-height-references] path[stroke-dasharray]')){
      const v=(el.getAttribute('d').match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)||[]).map(Number);
      for(let i=0;i<v.length;i+=2)if(!Number.isFinite(v[i])||!Number.isFinite(v[i+1])||v[i]<c.x-margin||v[i]>c.x+c.w+margin||v[i+1]<c.y-margin||v[i+1]>c.y+c.h+margin)throw Error('Unbounded dashed overlay: '+el.outerHTML.slice(0,250));
      count++;
     }
     return count;
    };
    return {source:JSON.stringify(d.objects),undo:A.undoCount};
   },type);
   await page.keyboard.press('r');
   const samples=await page.evaluate(async()=>{
    const A=SpatialEditor,M=StudioModel,o=A.document.objects[0],n=[...A.scene.basis.n];
    const local=M.geometry(A.document,o).flatMap(f=>f.points.map(p=>M.local(A.document,o,p))),pivot=M.world(A.document,o,[0,1,2].map(i=>Math.min(...local.map(p=>p[i]))));
    const samples=[];
    for(const target of [M.origin(A.document,o),pivot])for(const distance of [300,100,30,5,1.01,.5,-5]){
     const frames=[];let strokes=0;
     for(let j=0;j<8;j++){
      const start=performance.now();A.view.fly.eye=M.add(target,M.mul(n,distance+j*.01));A.select(o.id,false,true);strokes+=checkNearStrokes();
      await new Promise(requestAnimationFrame);frames.push(performance.now()-start);
     }
     samples.push({target:target===pivot?'pivot':'center',distance,strokes,frames});
    }
    return samples;
   });
   assert(samples.some(s=>s.strokes>0));
   // Reproduce the reported gesture with actual Chrome pointer/key input.
   await page.evaluate(()=>{
    const A=SpatialEditor,M=StudioModel,o=A.document.objects[0];A.view.fly.eye=M.add(M.origin(A.document,o),M.mul(A.scene.basis.n,130));A.select(o.id,false,true);
    for(let i=0;i<11;i++)A.command('zoom-out');
   });
   const box=await page.locator('#canvas').boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down({button:'right'});
   const eye=await page.evaluate(()=>[...SpatialEditor.view.fly.eye]);await page.keyboard.down('w');
   const navigation=await page.evaluate(async()=>{
    const frames=[],A=SpatialEditor,stats={...A.viewportStats};let last=performance.now();
    for(let i=0;i<90;i++){await new Promise(requestAnimationFrame);const now=performance.now();frames.push(now-last);last=now;checkNearStrokes()}
    return {frames,eye:[...A.view.fly.eye],geometryBuilds:A.viewportStats.geometryBuilds-stats.geometryBuilds,sceneBuilds:A.viewportStats.sceneBuilds-stats.sceneBuilds};
   });
   await page.keyboard.up('w');await page.mouse.up({button:'right'});
   assert.notDeepEqual(navigation.eye,eye,'right mouse + W actually moves the camera');
   assert.equal(navigation.geometryBuilds,0);assert.equal(navigation.sceneBuilds,0);
   assert.deepEqual(await page.evaluate(()=>({source:JSON.stringify(SpatialEditor.document.objects),undo:SpatialEditor.undoCount})),before,'camera preserves model/history');
   assert.equal(await page.evaluate(()=>SpatialEditor.tool),'size','navigation restores R tool');
   await page.screenshot({path:path.join(out,type+'-near.png')});results.push({type,samples,navigation});
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({browser:browser.version(),results,errors},null,2));
  const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
  console.log('PASS Chrome: plane/wall R sizing, center/pivot near-plane crossings, every dashed overlay bounded, real right-mouse + W, GPU geometry reuse and model/history isolation.');
  console.log(JSON.stringify(results.map(r=>({type:r.type,navigationMedianMs:median(r.navigation.frames),centerSamples:r.samples.filter(s=>s.target==='center').map(s=>({distance:s.distance,medianMs:median(s.frames)}))}))));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
