const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');

(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href);
  await page.evaluate(()=>{
   const d=StudioModel.createDocument('space','样条线验收');
   d.objects=[];d.floors[0].height=125.5;
   SpatialEditor.loadProject({format:'level-spatial-editor',version:7,documents:[d],activeDocument:d.id});
  });
  const choose=async()=>{await page.locator('#tool-modeling').click();await page.locator('[data-tool="spline"]').click()};
  const object=()=>page.evaluate(()=>JSON.parse(JSON.stringify(SpatialEditor.document.objects))[0]);
  const history=()=>page.evaluate(()=>SpatialEditor.undoCount);
  const stage=await page.locator('#stage').boundingBox(),click=(x,y)=>page.mouse.click(stage.x+x*stage.width,stage.y+y*stage.height);
  const at=async selector=>{
   const box=await page.locator(selector).boundingBox();assert(box,selector);
   return [box.x+box.width/2,box.y+box.height/2];
  };
  const drag=async(selector,dx,dy,cancel=false)=>{
   const [x,y]=await at(selector);await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(x+dx,y+dy,{steps:5});if(cancel)await page.keyboard.press('Escape');await page.mouse.up();
  };
  const initial=await history();
  const menu=page.locator('#tool-modeling'),item=page.locator('[data-tool="spline"]');
  await menu.click();
  const metrics=svg=>{const css=getComputedStyle(svg);return [css.width,css.height,css.strokeWidth,css.fill]};
  const icon=await item.locator('svg').evaluate(metrics);
  for(const neighbor of ['polygon','freehand']){
   assert.deepEqual(icon,await page.locator('[data-tool="'+neighbor+'"] svg').evaluate(metrics));
  }
  const qa=path.resolve(__dirname,'../qa/spline');
  await item.locator('..').screenshot({path:path.join(qa,'menu-normal.png')});
  await item.click();await menu.click();await item.hover();
  await item.locator('..').screenshot({path:path.join(qa,'menu-selected.png')});
  await item.click();await click(.2,.35);await page.keyboard.press('Enter');
  assert.equal(await object(),undefined);
  await click(.5,.58);await page.keyboard.press('Backspace');await page.keyboard.press('Escape');
  assert.equal(await history(),initial);assert.equal(await object(),undefined);
  await choose();await click(.2,.35);await click(.5,.58);await click(.8,.3);
  assert.equal(await object(),undefined);assert.equal(await page.locator('[data-spline-preview]').count(),1);
  await page.keyboard.press('Enter');
  const original=await object();assert.equal(original.points.length,3);assert.equal(original.position[2],0);
  assert.equal(await history(),initial+1);assert.equal(await page.locator('[data-spline-handle]').count(),4);
  const handle='[data-spline-handle="out"][data-index="1"]';
  await drag(handle,-14,-36,true);assert.deepEqual(await object(),original);assert.equal(await history(),initial+1);
  await drag(handle,-14,-36);const edited=await object();assert.notDeepEqual(edited.splineHandles,original.splineHandles);
  assert.deepEqual(edited.points,original.points);assert.equal(await history(),initial+2);
  const samples=()=>page.evaluate(()=>{
   const o=SpatialEditor.document.objects[0],s=StudioModel.spline;
   return Array.from({length:41},(_,j)=>{
    const t=j/40,split=o.points.length===4,i=split&&t>.5?1:0;
    return s.point(s.segment(o,i),split?2*t-i:t);
   });
  });
  const before=await samples();
  await page.mouse.click(...await at('[data-midpoint="0"]'));
  const inserted=await object();assert.equal(inserted.points.length,4);assert.equal(inserted.splineHandles.length,4);
  const after=await samples();for(let i=0;i<before.length;i++)assert(Math.hypot(...before[i].map((v,j)=>v-after[i][j]))<1e-7);
  assert.equal(await history(),initial+3);
  await page.keyboard.press('Control+z');assert.deepEqual(await object(),edited);
  await page.keyboard.press('Control+Shift+z');assert.deepEqual(await object(),inserted);
  await page.locator('[data-layer="'+original.id+'"]').click();
  await drag('[data-vertex="1"]',4,21);assert.notDeepEqual((await object()).points,inserted.points);
  assert.deepEqual((await object()).splineHandles,inserted.splineHandles);
  const width=page.locator('#prop-width');await width.fill('12');await width.press('Tab');
  assert.equal((await object()).width,12);
  assert.equal(await width.getAttribute('max'),'10000');
  await width.fill('10000');await width.press('Tab');assert.equal((await object()).width,10000);
  await page.keyboard.press('Control+z');assert.equal((await object()).width,12);
  await page.locator('[data-layer="'+original.id+'"]').click();
  await width.fill('800');await width.press('Tab');assert.equal((await object()).width,800);
  const saved=await object();
  const output=await page.evaluate(()=>{
   const A=SpatialEditor,svg=new DOMParser().parseFromString(A.renderSVG(),'image/svg+xml');
   const path=svg.querySelector('[data-object="'+A.document.objects[0].id+'"] path[stroke-width="800"]');
   const d=A.document,o=d.objects[0],s=A.scene,samples=s.outlines.get(o.id).line;
   const left=Math.min(...samples.map(p=>p[0])),edge=samples.find(p=>p[0]===left),radius=o.width/2;
   const hits=offset=>StudioRender.pickAll([left-offset,edge[1]],s,d,A.view).some(hit=>hit.id===o.id);
   if(!hits(radius-1)||hits(radius+s.tolerance+1))throw Error('宽样条边缘命中范围不正确');
   const [x,y,w,h]=svg.documentElement.getAttribute('viewBox').split(/\s+/).map(Number);
   if(!samples.every(p=>p[0]-radius>=x&&p[0]+radius<=x+w&&p[1]-radius>=y&&p[1]+radius<=y+h))throw Error('完整图稿裁剪了宽样条');
   const data=JSON.parse(JSON.stringify(A.project));A.loadProject(data);
   return {line:path?.getAttribute('d'),handles:svg.querySelectorAll('[data-spline-handle],[data-vertex],[data-midpoint]').length};
  });
  assert.equal((output.line.match(/ C /g)||[]).length,3);assert.equal(output.handles,0);
  assert.deepEqual(await object(),saved);
  for(const view of ['elevation','solid','plan']){
   await page.locator('[data-view="'+view+'"]').click();assert.equal(await page.locator('[data-tool="spline"]').isEnabled(),view==='plan');
   assert.deepEqual(await object(),saved);
  }
  await page.locator('[data-action="export-menu"]').click();
  await page.locator('#export-range').selectOption('full');
  for(const format of ['svg','png']){
   await page.locator('#export-format').selectOption(format);
   if(format==='png')await page.locator('#export-scale').selectOption('1');
   await page.waitForFunction(f=>SpatialEditor.exportPreview?.format===f&&SpatialEditor.exportPreview.ready&&!document.querySelector('#export-download').disabled,format);
   const pending=page.waitForEvent('download');await page.locator('#export-download').click();
   const download=await pending,target=path.join(qa,'wide-spline.'+format);await download.saveAs(target);
   const bytes=await fs.readFile(target);
   if(format==='svg'){assert.match(bytes.toString(),/stroke-width="800"/);continue}
   const pixels=await page.evaluate(async encoded=>{
    const img=new Image();img.src='data:image/png;base64,'+encoded;await img.decode();
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
    const {data}=ctx.getImageData(0,0,c.width,c.height);
    let area=0,border=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
     const i=(y*c.width+x)*4;
     if(data[i]!==102||data[i+1]!==138||data[i+2]!==173)continue;
     area++;if(!x||!y||x===c.width-1||y===c.height-1)border++;
    }
    return {area,border};
   },bytes.toString('base64'));
   assert(pixels.area>10000);assert.equal(pixels.border,0);
  }
  assert.deepEqual(errors,[]);console.log('PASS Chrome spline: drawing, cancellation, tangent and anchor drags, shape-preserving insertion, history, width, JSON, SVG and view switching.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
