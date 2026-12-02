const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8'),{url:'https://qa.local/primitives',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.HTMLElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:700});w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{}}});
const w=dom.window,d=w.document,A=w.SpatialEditor,M=w.StudioModel,E=w.StudioMeshExport,c=d.querySelector('#canvas'),types=['cube','cone','cylinder','sphere'];
const state=()=>JSON.stringify(A.project),near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b);
function pointer(type,world,props={}){const q=M.project(world,A.scene.basis),a=A.camera,e=new w.MouseEvent(type,{bubbles:true,button:0,clientX:(q[0]-a.x)/a.w*1000,clientY:(q[1]-a.y)/a.h*700,...props});Object.defineProperty(e,'pointerId',{value:props.pointerId??1});c.dispatchEvent(e)}
function key(key){c.dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true}))}
function fresh(kind='cube',grid=false,height=275.5){const doc=M.createDocument('space','立体形体验证');doc.objects=[];doc.floors[0].height=height;A.loadProject({format:'level-spatial-editor',version:7,documents:[doc],activeDocument:doc.id});d.querySelector('[data-view="solid"]').click();d.querySelector('#snap').checked=grid;A.setTool(kind)}
const start=[313,317,275.5],end=[453,417,275.5];
function stroke(a=start,b=end,release=true,props={}){pointer('pointerdown',a,props);pointer('pointermove',b,props);if(release)pointer('pointerup',b,props)}
function checkMesh(doc,o,size){
 const mesh=E.build(doc).meshes.find(m=>m.id===o.id),edges=new Map();let volume=0;
 for(const t of mesh.triangles){const [a,b,c]=t.map(i=>mesh.vertices[i]);volume+=M.dot(a,M.cross(b,c))/6;for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(',');edges.set(key,(edges.get(key)||0)+1)}}
 assert([...edges.values()].every(n=>n===2),o.primitive+' is watertight');assert(volume>0,'outward normals give positive volume');
 const dims=[size,o.primitive==='cube'?100:size,o.primitive==='sphere'?size:100];
 const factor={cube:1,cone:Math.PI/12,cylinder:Math.PI/4,sphere:Math.PI/6}[o.primitive];assert(Math.abs(volume/(factor*dims.reduce((a,b)=>a*b,1))-1)<.03,o.primitive+' volume');
 const ps=M.geometry(doc,o).flatMap(f=>f.points);for(const axis of [0,1,2])near(Math.max(...ps.map(p=>p[axis]))-Math.min(...ps.map(p=>p[axis])),dims[axis]);
 near(Math.min(...ps.map(p=>p[2])),doc.floors[0].height);
}
try{
 for(const kind of types)assert(d.querySelector('[data-tool="'+kind+'"]').disabled);
 for(const kind of types){
  fresh(kind);const before=state(),count=A.undoCount;stroke(start,end,false);assert.equal(state(),before,'preview leaves model intact');assert.equal(A.undoCount,count);assert(d.querySelector('[data-primitive-preview="'+kind+'"]'));assert(!A.renderSVG().includes('data-primitive-preview'));
  pointer('pointerup',end);assert.equal(A.document.objects.length,1);assert.equal(A.undoCount,count+1);assert.equal(A.tool,kind);assert(!d.querySelector('[data-primitive-preview]'));
  let o=A.document.objects[0];assert.equal(o.type,'solid');assert.equal(o.primitive,kind);assert.equal(o.name,M.primitiveNames[kind]+'_001');assert.equal(o.fill,A.document.floors[0].componentColor);assert.equal(o.position[2],0);assert.equal(A.selection.id,o.id);assert(M.validGeometry(A.document));checkMesh(A.document,o,140);
  const saved=state();A.command('undo');assert.equal(state(),before);A.command('redo');assert.equal(state(),saved);A.loadProject(JSON.parse(saved));assert.equal(state(),saved);
  for(const mode of ['solid','plan','elevation']){d.querySelector('[data-view="'+mode+'"]').click();assert(A.scene.faces.length>0);assert(M.validGeometry(A.document));assert.equal(d.querySelector('[data-tool="'+kind+'"]').disabled,mode==='elevation');assert.equal(state(),saved)}
  d.querySelector('[data-view="solid"]').click();A.select(o.id,false,true);
  for(const [tool,selector] of [['move','[data-world-handle]'],['rotate','[data-world-rotate]'],['size','[data-solid-corner]'],['vertex','[data-vertex]']]){A.setTool(tool);assert.equal(A.tool,tool);assert(d.querySelector(selector),kind+' '+tool+' handles')}
  A.setTool(kind);stroke();assert.equal(A.document.objects.length,2);assert.equal(A.document.objects.at(-1).name,M.primitiveNames[kind]+'_002');
 }
 // Semantic parameters and signed scale survive property edits, saves and legacy migration.
 fresh();{
  const scene=A.document;
  const cylinder=M.createPrimitive(scene,'cylinder',[220,180,0],[80,80,120]);
  scene.objects.push(cylinder);A.select(cylinder.id,false,true);
  const edit=(key,value)=>{const el=d.querySelector('#prop-'+key);assert(el,key);el.value=value;el.dispatchEvent(new w.Event('change',{bubbles:true}))};
  const current=()=>A.document.objects.find(o=>o.id===cylinder.id);
  assert(!d.querySelector('#prop-dimensionX'));edit('scaleX',-2);edit('scaleY',1.5);
  assert.deepEqual(JSON.parse(JSON.stringify(current().geometry)),{radius:40,height:120});
  edit('radius',55);edit('height',160);
  assert.deepEqual(Array.from(current().scale),[-2,1.5,1]);
  const points=M.geometry(scene,current()).flatMap(f=>f.points);
  [220,165,160].forEach((length,i)=>near(Math.max(...points.map(p=>p[i]))-Math.min(...points.map(p=>p[i])),length));
  const saved=state();A.loadProject(JSON.parse(saved));assert.equal(state(),saved);
  const old=JSON.parse(saved),obj=old.documents[0].objects[0];delete obj.geometry;delete obj.scale;
  obj.mesh=M.primitiveMesh('cylinder',[80,80,120]).map(r=>r.map(p=>M.add(p,[6,-2,10])));
  const migrated=M.validate(old).documents[0].objects[0];
  assert.deepEqual(Array.from(migrated.scale),[1,1,1]);near(migrated.geometry.radius,40);near(migrated.geometry.height,120);
  assert.equal(migrated.position[0],obj.position[0]+6);
  obj.mesh[0][0][0]+=3;assert(M.validate(old).documents[0].objects[0].mesh,'customized old mesh remains editable');
 }
 fresh();{
  const d0=A.document,ramp=M.createPrimitive(d0,'ramp',[0,0,0],[180,80,90]),door=M.createPrimitive(d0,'doorway',[300,0,0],[20,200,240]);
  d0.objects.push(ramp,door);door.geometry.sideThickness=60;door.geometry.topThickness=40;
  for(const [o,v] of [[ramp,180*80*90/2],[door,20*(200*240-80*200)]]){
   const built=E.build(d0).meshes.find(m=>m.id===o.id);
   const actual=built.triangles.reduce((sum,idx)=>{const [a,b,c]=idx.map(i=>built.vertices[i]);return sum+M.dot(a,M.cross(b,c))/6},0);
   near(actual,v);
  }
 }
 // Every 1.52 modeling Actor has a reachable tool, and its default mesh agrees with its local dimensions.
 {
  const defaultDoor=M.createPrimitive(A.document,'doorway',[0,0,0]);
  assert.deepEqual(Array.from(M.primitiveSize(defaultDoor)),[50,200,250]);
  near(defaultDoor.geometry.sideThickness,50);near(defaultDoor.geometry.topThickness,50);
  near(M.doorOpening(defaultDoor.geometry).width,100);near(M.doorOpening(defaultDoor.geometry).height,200);
  const stair=M.createPrimitive(A.document,'curvedStairs',[0,0,0],[150,150,100]);
  assert.equal(stair.geometry.steps,10);near(stair.geometry.angle,90);near(stair.geometry.innerRadius,50);
  stair.geometry.steps=20;near(M.primitiveSize(stair)[2],100);
  for(const stairsType of [0,1,2]){
   stair.geometry.stairsType=stairsType;
   assert(M.validGeometry({...A.document,objects:[stair]}),'curved stairs style '+stairsType);
  }
  const actors=Object.values(M.blockoutActors);
  assert.equal(new Set(actors).size,15,'distinct Blockout Tools 1.52 Actor mappings');
  for(const [kind,definition] of Object.entries(M.blockoutShapes)){
   assert(d.querySelector('[data-tool="'+kind+'"]'),kind+' menu entry');
   const o=M.createPrimitive(A.document,kind,[10,20,30],[240,120,160]);
   const mesh=M.solidMesh(o),vertices=mesh.flat(),size=M.primitiveSize(o);
   assert(mesh.length>=4,kind);for(let i=0;i<3;i++){
    const v=vertices.map(p=>p[i]);near(Math.min(...v),0);near(Math.max(...v),size[i]);
   }
   const solid={...A.document,objects:[o]};assert(M.validGeometry(solid),kind+' mesh');
   const saved=M.validate({format:'level-spatial-editor',version:7,activeDocument:solid.id,documents:[solid]}).documents[0].objects[0];
   assert.equal(JSON.stringify(saved.geometry),JSON.stringify(o.geometry),kind+' JSON parameters');
   assert(definition.fields.length>0);
  }
 }
 // Reverse directions, grid rounding and Ctrl bypass keep the active floor height.
 for(const dir of [[1,1],[-1,1],[1,-1],[-1,-1]]){fresh('sphere',true);stroke([300,300,start[2]],[300+dir[0]*140,300+dir[1]*100,start[2]]);checkMesh(A.document,A.document.objects[0],100);for(const n of A.document.objects[0].position.slice(0,2))near(n/100,Math.round(n/100))}
 fresh('cylinder',true);stroke(start,end,true,{ctrlKey:true});checkMesh(A.document,A.document.objects[0],140);
 // Sampling on release supports a fast drag without an intermediate move.
 fresh();pointer('pointerdown',start);pointer('pointerup',end);assert.equal(A.document.objects.length,1);
 fresh();let before=state(),count=A.undoCount;pointer('pointerdown',start);pointer('pointerup',start);assert.equal(state(),before);assert.equal(A.undoCount,count);
 for(const cancel of ['Escape','right','tool','view','floor','document','pointer','capture','blur','selection','undo','button']){
  fresh();const existing=M.createPrimitive(A.document,'cube',[700,600,0]);A.document.objects.push(existing);A.select(existing.id,false,true);A.setTool('sphere');before=state();count=A.undoCount;stroke(start,end,false);
  if(cancel==='Escape')key('Escape');else if(cancel==='right')pointer('contextmenu',end,{button:2});else if(cancel==='tool')A.setTool('select');else if(cancel==='view')d.querySelector('[data-view="plan"]').click();else if(cancel==='floor')d.querySelector('[data-floor]').click();else if(cancel==='document')d.querySelector('#document-select').dispatchEvent(new w.Event('change',{bubbles:true}));else if(cancel==='blur')w.dispatchEvent(new w.Event('blur'));else if(cancel==='selection')A.select(existing.id,false,true);else if(cancel==='undo')A.command('undo');else if(cancel==='button')A.command('cancel');else pointer(cancel==='capture'?'lostpointercapture':'pointercancel',end);
  pointer('pointerup',end);assert.equal(state(),before,cancel);assert.equal(A.undoCount,count,cancel);assert(!d.querySelector('[data-primitive-preview]'),cancel);
 }
 fresh();before=state();stroke(start,end,false);pointer('pointerdown',end,{pointerId:2});pointer('pointermove',end,{pointerId:2});pointer('pointerup',end,{pointerId:2});pointer('pointercancel',end,{pointerId:2});assert.equal(state(),before);pointer('pointerup',end);assert.equal(A.document.objects.length,1,'only the initiating pointer commits');
 // A horizontal/upward ray cannot create an enormous volume behind the camera.
 fresh();A.view.elevation=0;A.command('fit');before=state();{const b=A.scene.basis,p=M.sub(b.eye,M.mul(b.n,1000));stroke(p,M.add(p,M.mul(b.r,140)))}assert.equal(state(),before);
 fresh();A.document.floors[0].visible=false;A.setTool('select');A.setTool('sphere');assert(d.querySelector('#tool-modeling').disabled);
 A.createDocument('curve');for(const kind of types)assert(d.querySelector('[data-tool="'+kind+'"]').disabled);
 assert.throws(()=>M.createPrimitive(A.document,'sphere',[0,0,0]),/空间图/);assert.throws(()=>M.primitiveMesh('sphere',[0,100,100]),/尺寸/);assert.throws(()=>M.primitiveMesh('unknown',[100,100,100]),/不支持/);
 assert.deepEqual(errors,[]);console.log('PASS primitives: four closed volumes, outward normals, dimensions/floor/color, drag/release/continuous placement, preview isolation, grid/Ctrl, undo/redo, JSON/three views, transform/vertex handles, cancellation and pointer ownership.');
}finally{w.close()}
