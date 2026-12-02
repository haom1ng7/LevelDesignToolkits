const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8'),{url:'https://qa.local/solid-transform',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.HTMLElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:700});w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{}}});
const w=dom.window,d=w.document,A=w.SpatialEditor,M=w.StudioModel,c=d.querySelector('#canvas'),axes=[[1,0,0],[0,1,0],[0,0,1]],types=['plane','wall','stairs','ladder','spiral','solid'];
const near=(a,b,msg)=>assert(Math.abs(a-b)<1e-5,`${msg}: ${a} != ${b}`),vector=(a,b,msg)=>a.forEach((n,i)=>near(n,b[i],msg+' '+i)),object=id=>A.document.objects.find(o=>o.id===id);
function blank(type='plane'){A.createDocument('space');A.project.documents.splice(0,A.project.documents.length-1);A.document.objects=[];const o=M.createObject(A.document,type==='solid'?'plane':type,[450,350,20]);if(type==='solid'){o.mesh=M.geometry(A.document,o).map(f=>f.points.map(p=>M.local(A.document,o,p)));o.type='solid'}A.document.objects.push(o);d.querySelector('[data-view="solid"]').click();A.select(o.id,false,true);d.querySelector('#snap').checked=false;d.querySelector('#rotation-snap').checked=false;return o.id}
function pointer(kind,p,target=c,props={}){const a=A.camera;target.dispatchEvent(new w.MouseEvent(kind,{bubbles:true,button:0,clientX:(p[0]-a.x)/a.w*1000,clientY:(p[1]-a.y)/a.h*700,...props}))}
function key(k,props={},target=c){target.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,code:'Key'+k.toUpperCase(),bubbles:true,cancelable:true,...props}))}
function extents(points){return {min:[0,1,2].map(i=>Math.min(...points.map(p=>p[i]))),max:[0,1,2].map(i=>Math.max(...points.map(p=>p[i])))}}
function localBox(o){const b=extents(M.geometry(A.document,o).flatMap(f=>f.points.map(p=>M.local(A.document,o,p))));if(o.type==='stairs'){b.min[2]=Math.min(...o.flights.flatMap(f=>[f.start,f.end]))-o.thickness;b.max[2]=Math.max(...o.flights.flatMap(f=>[f.start,f.end]))}if(o.type==='spiral')return {min:[-o.outer,-o.outer,o.start-o.thickness],max:[o.outer,o.outer,o.end]};return b}
function localPivot(o){return M.world(A.document,o,localBox(o).min)}
function gizmoCenter(){const p=d.querySelector('[data-transform-center]');assert(p,'visible transform center');return [+p.getAttribute('cx'),+p.getAttribute('cy')]}
function rotateGesture(axis,angle,props={},cancel=false){key('e');assert.equal(A.tool,'rotate');const root=d.querySelector(`[data-world-rotate="${axis}"]`),numbers=root.querySelector('.gizmo-axis').getAttribute('d').match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number),points=Array.from({length:numbers.length/2},(_,i)=>numbers.slice(i*2,i*2+2));const p=points[0],roots=A.selection.ids.filter(id=>types.includes(object(id).type)),center=roots.length===1?localPivot(object(roots[0])):extents(roots.flatMap(id=>M.geometry(A.document,object(id)).flatMap(f=>f.points))).min,radius=A.camera.w/1000*76;
 const q=a=>M.project(M.add(center,M.mul(M.add(M.mul(axes[(axis+1)%3],Math.cos(a)),M.mul(axes[(axis+2)%3],Math.sin(a))),radius)),A.scene.basis);pointer('pointerdown',q(0),root,props);for(let i=1;i<=10;i++)pointer('pointermove',q(angle*i/10),c,props);pointer(cancel?'pointercancel':'pointerup',q(angle),c,props);return center}
function chooseCorner(index=7){const g=d.querySelector(`[data-solid-corner="${index}"]`),circle=g.querySelector('circle'),p=[+circle.getAttribute('cx'),+circle.getAttribute('cy')];pointer('pointerdown',p,g);pointer('pointerup',p);return p}
function resizeAxis(axis,amount,props={},cancel=false,mode='size'){if(mode==='size')key('r');else A.setTool(mode);assert.equal(A.tool,mode);const g=d.querySelector('[data-solid-size-axis="'+axis+'"]');assert(g,'available local size axis');const o=object(A.selection.ids.find(id=>types.includes(object(id).type))),corner=localPivot(o),delta=M.mat(o.orientation,M.mul(axes[axis],amount)),p=M.project(corner,A.scene.basis),q=M.project(M.add(corner,delta),A.scene.basis);pointer('pointerdown',p,g,props);pointer('pointermove',q,c,props);pointer(cancel?'pointercancel':'pointerup',q,c,props)}
try{
 // The explicit Scale tool uses the same world anchor but only changes transform multipliers.
 {
  blank();const box=M.createPrimitive(A.document,'cube',[420,350,20],[90,50,30]);
  box.orientation=M.axisRotation([0,0,1],.31);box.scale=[-2,1.25,.75];
  A.document.objects.push(box);A.select(box.id,false,true);
  const fixed=localPivot(box),before=JSON.stringify(box);
  resizeAxis(0,-45,{},false,'scale');
  const scaled=object(box.id);vector(scaled.geometry.size,[90,50,30],'geometry retained');
  vector(scaled.scale,[-2.5,1.25,.75],'world movement converted to multiplier');
  vector(localPivot(scaled),fixed,'scale anchor');A.command('undo');
  assert.equal(JSON.stringify(object(box.id)),before);
  A.select(box.id,false,true);resizeAxis(0,-30);
  const resized=object(box.id);vector(resized.scale,[-2,1.25,.75],'size retained scale');
  vector(resized.geometry.size,[105,50,30],'world movement converted to base size');vector(localPivot(resized),fixed,'size anchor');
 }
 // Every main gizmo uses the same bounding-box corner, including tilted asymmetric geometry and nonzero floors.
 for(const type of types){
  const id=blank(type),o=object(id);A.document.floors[0].height=125;
  if(type==='plane')o.points=[[-120,-90],[120,-90],[-70,90]];
  o.orientation=M.product(M.axisRotation([1,0,0],.3),M.axisRotation([0,0,1],.55));
  A.select(id,false,true);const source=JSON.stringify(A.document.objects),count=A.undoCount,center=localPivot(o);
  for(const azimuth of [25,130,265]){
   A.view.azimuth=azimuth;A.command('fit');A.select(id,false,true);
   for(const t of ['move','rotate','size']){A.setTool(t);vector(gizmoCenter(),M.project(center,A.scene.basis),type+' shared '+t+' corner')}
   const p=gizmoCenter();chooseCorner(0);vector(gizmoCenter(),p,type+' corner selection preserves main pivot');
  }
  assert.equal(JSON.stringify(A.document.objects),source);assert.equal(A.undoCount,count,'tool/camera/corner changes create no history');
  rotateGesture(2,.45);vector(localPivot(object(id)),center,type+' rotation corner pivot stays fixed');
  for(const t of ['move','rotate','size']){A.setTool(t);vector(gizmoCenter(),M.project(center,A.scene.basis),type+' shared corner after rotation')}
 }
 A.view.azimuth=35;A.view.elevation=35;A.command('fit');
 // S has no tool binding; R is the size shortcut in every spatial view.
 const shortcutId=blank('wall'),shortcutSource=JSON.stringify(A.document.objects),shortcutUndo=A.undoCount;
 for(const mode of ['plan','elevation','solid']){
  d.querySelector(`[data-view="${mode}"]`).click();A.select(shortcutId,false,true);
  for(const current of ['select','move','rotate']){
   A.setTool(current);
   for(const [value,props] of [['s',{}],['S',{shiftKey:true}],['s',{code:''}],['Process',{code:'KeyS',keyCode:229,isComposing:true}]]){key(value,props);assert.equal(A.tool,current,`${mode}: S preserves ${current}`)}
  }
  key('r');assert.equal(A.tool,'size',`${mode}: R still selects size`);
 }
 assert.equal(JSON.stringify(A.document.objects),shortcutSource,'tool shortcuts preserve geometry');assert.equal(A.undoCount,shortcutUndo,'tool shortcuts preserve history');
 for(const type of types)for(let axis=0;axis<3;axis++){
  const id=blank(type),o=object(id),before=M.geometry(A.document,o).flatMap(f=>f.points),count=A.undoCount,center=rotateGesture(axis,.6),matrix=M.axisRotation(axes[axis],.6),after=M.geometry(A.document,object(id)).flatMap(f=>f.points);assert.equal(after.length,before.length,'rotation preserves mesh topology');before.forEach((p,i)=>vector(after[i],M.add(center,M.mat(matrix,M.sub(p,center))),type+' rigid rotation'));assert.equal(A.undoCount,Math.min(80,count+1));A.command('undo');assert.equal(JSON.stringify(M.geometry(A.document,object(id)).flatMap(f=>f.points)),JSON.stringify(before));A.command('redo');vector(object(id).orientation,M.product(matrix,M.I()),'redo orientation');M.validate(A.project);
 }
 for(const type of types)for(let axis=0;axis<3;axis++){
  const id=blank(type);object(id).orientation=M.product(M.axisRotation([1,0,0],.2),M.axisRotation([0,0,1],.45));A.select(id,false,true);const before=M.clone(object(id)),b=localBox(before),anchor=localPivot(before),extent=M.sub(b.max,b.min),count=A.undoCount;resizeAxis(axis,30);const after=object(id),next=localBox(after),size=M.sub(next.max,next.min);near(size[axis],extent[axis]+30,type+' selected dimension');vector(localPivot(after),anchor,type+' size corner pivot stays fixed');if(type!=='spiral')for(let i=0;i<3;i++)if(i!==axis)near(size[i],extent[i],type+' other dimension');assert.equal(A.undoCount,Math.min(80,count+1));M.validate(A.project);A.command('undo');assert.equal(JSON.stringify(object(id)),JSON.stringify(before),'resize undo');A.command('redo');near(M.sub(localBox(object(id)).max,localBox(object(id)).min)[axis],extent[axis]+30,'resize redo');
 }
 let id=blank(),o=object(id);const original=JSON.stringify(A.document.objects),count=A.undoCount;rotateGesture(0,.7,{},true);assert.equal(JSON.stringify(A.document.objects),original);assert.equal(A.undoCount,count);resizeAxis(2,30,{},true);assert.equal(JSON.stringify(A.document.objects),original);assert.equal(A.undoCount,count);
 // Direct corner dragging edits dimensions without moving the opposite corner.
 key('r');const before=M.clone(object(id)),box=localBox(before),anchor=M.world(A.document,before,box.min),p=chooseCorner(),g=d.querySelector('[data-solid-corner="7"]'),q=M.add(p,[35,-25]);pointer('pointerdown',p,g);pointer('pointermove',q);pointer('pointerup',q);const next=localBox(object(id));vector(M.world(A.document,object(id),next.min),anchor,'direct corner anchor');assert.notEqual(JSON.stringify(object(id)),JSON.stringify(before));
 // Host and bore retain their relationship through local size and rigid world rotation.
 id=blank('wall');o=object(id);const hole=Object.assign(M.createObject(A.document,'hole'),{host:id,floor:o.floor,cut:{origin:[0,0,90],r:[1,0,0],d:[0,0,1],n:[0,-1,0]},points:[[-25,-25],[25,-25],[25,25],[-25,25]]}),label=M.createObject(A.document,'text',[450,350,110]);o.group=label.group=M.uid();A.document.objects.push(hole,label);A.select(id);resizeAxis(0,60);assert(M.validHole(A.document,object(hole.id)));assert.equal(object(hole.id).host,id);assert.equal(object(label.id).size,label.size,'label typography unchanged');rotateGesture(1,.45);assert(M.validHole(A.document,object(hole.id)));M.validate(A.project);const json=JSON.stringify(A.project);A.loadProject(JSON.parse(json));assert.equal(JSON.stringify(A.project),json,'JSON round trip');
 // Multi-object and whole-floor rotation preserve floor bases; size requires one solid.
 id=blank();const second=M.createObject(A.document,'wall',[700,350,20]);A.document.objects.push(second);A.select(second.id,true,true);assert(d.querySelector('[data-tool="size"]').disabled);rotateGesture(2,.5);d.querySelector(`[data-floor="${A.document.activeFloor}"]`).click();const height=A.document.floors[0].height;assert(d.querySelector('[data-tool="size"]').disabled);rotateGesture(0,.4);near(A.document.floors[0].height,height,'floor base unchanged');
 // A tilted stair remains rigid when edited again from a planar view.
 id=blank('stairs');rotateGesture(0,.55);let stair=object(id),mesh=M.geometry(A.document,stair).flatMap(f=>f.points),center=M.origin(A.document,stair),matrix=M.axisRotation([0,0,1],.4);M.rotate(A.document,[id],[0,0,1],.4,center);M.geometry(A.document,object(id)).flatMap(f=>f.points).forEach((p,i)=>vector(p,M.add(center,M.mat(matrix,M.sub(mesh[i],center))),'tilted stair second rotation'));
 // Both signs, corner crossing, and nearly edge-on views keep size gestures bounded.
 id=blank();A.view.azimuth=0;A.view.elevation=90;A.command('fit');A.select(id,false,true);key('r');let corner=d.querySelector('[data-solid-corner="0"]'),circle0=corner.querySelector('circle'),p0=[+circle0.getAttribute('cx'),+circle0.getAttribute('cy')],minBefore=M.clone(object(id)),fixed=M.world(A.document,minBefore,[120,90,0]);pointer('pointerdown',p0,corner);const negative=M.project(M.add(M.world(A.document,minBefore,localBox(minBefore).min),[-40,0,0]),A.scene.basis);pointer('pointermove',negative);pointer('pointerup',negative);near(localBox(object(id)).max[0]-localBox(object(id)).min[0],280,'negative corner grows outward');vector(M.world(A.document,object(id),localBox(object(id)).max),fixed,'negative opposite fixed');
 resizeAxis(0,-2000);assert(localBox(object(id)).max[0]>localBox(object(id)).min[0],'crossing never inverts dimensions');M.validate(A.project);
 id=blank();A.view.azimuth=0;A.view.elevation=90;A.view.fly.eye=M.add(localPivot(object(id)),[0,0,1000]);A.select(id,false,true);key('r');assert(!d.querySelector('[data-solid-size-axis="2"]'),'end-on dimension axis unavailable');key('e');const edge=d.querySelector('[data-world-rotate="0"]'),edgePoint=M.project([450,350,13],A.scene.basis);pointer('pointerdown',edgePoint,edge);pointer('pointermove',M.add(edgePoint,[0,30]));pointer('pointerup',M.add(edgePoint,[0,30]));M.validate(A.project);assert(object(id).orientation.every(Number.isFinite),'edge-on ring remains finite');
 // Grid, Ctrl bypass, Shift angle increments, locks, typing and physical keys.
 id=blank();d.querySelector('#snap').checked=true;resizeAxis(0,24);near(localBox(object(id)).max[0]-localBox(object(id)).min[0],300,'grid dimension');A.command('undo');A.select(id,false,true);resizeAxis(0,24,{ctrlKey:true});near(localBox(object(id)).max[0]-localBox(object(id)).min[0],264,'Ctrl bypass');
 id=blank();rotateGesture(2,.58,{shiftKey:true});vector(object(id).orientation,M.axisRotation([0,0,1],Math.PI/6),'Shift 15 degree increments');
 id=blank();object(id).locked=true;A.select(id,false,true);for(const t of ['move','rotate','size'])assert(d.querySelector(`[data-tool="${t}"]`).disabled);key('r');assert.equal(A.tool,'select');assert(!d.querySelector('[data-solid-transform]'));
 id=blank();key('r',{isComposing:true,keyCode:229},d.querySelector('#prop-name'));assert.equal(A.tool,'select');key('r',{},d.querySelector('#prop-name'));assert.equal(A.tool,'select');key('Process',{code:'KeyR',keyCode:229,isComposing:true});assert.equal(A.tool,'size','physical key on canvas');key('l');assert.equal(A.tool,'route');key('Escape');A.select(id,false,true);key('w');assert.equal(A.tool,'move');key('e');assert(d.querySelectorAll('[data-world-rotate]').length===3);assert(!A.renderSVG().includes('data-solid-transform'));key('r');assert.equal(d.querySelectorAll('[data-solid-corner]').length,8);assert(!A.renderSVG().includes('data-solid-corner'));
 // Tool/view changes cancel an in-flight dimension gesture atomically.
 const source=JSON.stringify(A.document.objects),undo=A.undoCount;chooseCorner();let target=d.querySelector('[data-solid-size-axis="0"]'),circle=d.querySelector('[data-solid-corner="7"] circle'),start=[+circle.getAttribute('cx'),+circle.getAttribute('cy')];pointer('pointerdown',start,target);pointer('pointermove',M.add(start,[50,20]));key('w');assert.equal(JSON.stringify(A.document.objects),source);assert.equal(A.undoCount,undo);key('r');chooseCorner();target=d.querySelector('[data-solid-size-axis="0"]');pointer('pointerdown',start,target);pointer('pointermove',M.add(start,[50,20]));d.querySelector('[data-view="plan"]').click();assert.equal(JSON.stringify(A.document.objects),source);assert.equal(A.undoCount,undo);
 assert.deepEqual(errors,[]);console.log('PASS solid transforms: W/E/R/L, six rigid entity types on all axes, shared W/E/R corner pivots across camera/tool/corner changes, rotated dimensions around a fixed corner pivot and direct fixed corners, direct corner drag, grid/Ctrl/Shift, host bores/group labels, multi/floor rotation, atomic history/cancel/tool/view, locks/typing/IME, JSON and export exclusion.');
}finally{dom.window.close()}
