const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8'),{url:'https://qa.local/spatial-update.html',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.HTMLElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:700});w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open')};w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=()=>{}}});
const w=dom.window,d=w.document,A=w.SpatialEditor,M=w.StudioModel,R=w.StudioRender,S=w.StudioSnapping,c=d.querySelector('#canvas');
const near=(a,b,msg)=>assert(Math.abs(a-b)<1e-5,`${msg||''}: ${a} != ${b}`);
function add(doc,type,pos,props={}){const o=Object.assign(M.createObject(doc,type,pos),props);doc.objects.push(o);return o}
function blank(){A.createDocument('space');A.document.objects=[];A.setTool('select');d.querySelector('#snap').checked=false;return A.document}
function pointer(type,p,props={}){const a=A.camera;c.dispatchEvent(new w.MouseEvent(type,{bubbles:true,button:0,clientX:(p[0]-a.x)/a.w*1000,clientY:(p[1]-a.y)/a.h*700,...props}))}
function drag(a,b,props={}){pointer('pointerdown',a,props);pointer('pointermove',b,props);pointer('pointerup',b,props)}
function tap(a){pointer('pointerdown',a);pointer('pointerup',a)}
function refresh(){A.setTool(A.tool)}
function pick(q){return R.pickAll(q,A.scene,A.document,A.view)[0]?.id}
function solve(doc,src,total,mode='plan'){const view={mode,side:'front',scope:'all'},cache=S.prepare(doc,[src.id],M.viewBasis(doc,view),view,false);return S.solve(cache,total,1)}
try{
 // Separate buttons fix each plane shape while preserving one-step history and cancellation.
 blank();d.querySelector('[data-tool="cylinder"]').click();assert.equal(A.tool,'cylinder');assert(d.querySelector('#creation-options').hidden);
 const shapeHistory=A.undoCount;drag([100,100],[300,200]);const ellipse=A.document.objects.at(-1);assert.equal(ellipse.type,'solid');near(ellipse.geometry.radius,100);near(ellipse.geometry.height,100);assert.equal(A.undoCount,shapeHistory+1);assert.equal(A.tool,'cylinder');
 const ellipseJSON=JSON.stringify(ellipse);A.command('undo');assert.equal(A.document.objects.length,0);A.command('redo');assert.equal(JSON.stringify(A.document.objects.at(-1)),ellipseJSON);
 d.querySelector('[data-tool="cube"]').click();drag([400,100],[700,400]);assert.equal(A.document.objects.at(-1).shape,undefined,'rectangle does not inherit ellipse choice');
 A.setTool('hole');const shapeInput=d.querySelector('#creation-shape');shapeInput.value='ellipse';shapeInput.dispatchEvent(new w.Event('change',{bubbles:true}));drag([500,200],[600,300]);assert.equal(A.document.objects.at(-1).shape,'ellipse');assert.equal(A.document.objects.at(-1).type,'hole');
 A.setTool('plane');drag([800,100],[1000,300]);assert.equal(A.document.objects.at(-1).shape,undefined,'hole shape does not affect rectangle');A.setTool('hole');assert.equal(shapeInput.value,'ellipse','hole retains its shape');shapeInput.value='rectangle';shapeInput.dispatchEvent(new w.Event('change',{bubbles:true}));
 A.setTool('ellipse');const beforeCancel=JSON.stringify(A.project),cancelHistory=A.undoCount;pointer('pointerdown',[100,450]);pointer('pointermove',[300,650]);pointer('pointercancel',[300,650]);assert.equal(JSON.stringify(A.project),beforeCancel);assert.equal(A.undoCount,cancelHistory);assert(!d.querySelector('[data-create-preview]'));
 pointer('pointerdown',[100,450]);pointer('pointermove',[300,650]);A.setTool('plane');pointer('pointerup',[300,650]);assert.equal(JSON.stringify(A.project),beforeCancel,'switching tools cancels unfinished ellipse');
 A.setTool('ellipse');pointer('contextmenu',[1100,750],{button:2});assert.equal(A.tool,'select');assert.equal(A.undoCount,cancelHistory);
 A.setTool('ellipse');c.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(A.tool,'select');
 A.setTool('ellipse');c.dispatchEvent(new w.KeyboardEvent('keydown',{key:'p',code:'KeyP',bubbles:true}));assert.equal(A.tool,'cube','P selects the box');
 for(const mode of ['elevation','solid']){d.querySelector(`[data-view="${mode}"]`).click();assert.equal(d.querySelector('[data-tool="cube"]').disabled,mode==='elevation');assert.equal(d.querySelector('[data-tool="cylinder"]').disabled,mode==='elevation')}
 A.createDocument('curve');assert(d.querySelector('[data-tool="cube"]').disabled);assert(d.querySelector('[data-tool="cylinder"]').disabled);
 for(const type of ['plane']){blank();A.setTool(type);drag([100,100],[300,200]);const id=A.document.objects.at(-1).id;tap([1100,750]);assert.equal(A.tool,'select');assert.equal(A.selection.id,id);A.setTool(type);tap([150,150]);assert.equal(A.tool,'select');assert.equal(A.selection.id,id)}
 let doc=blank(),p=add(doc,'plane',[100,100,0],{points:[[0,0],[300,0],[300,300],[0,300]]}),p2=add(doc,'plane',[500,100,0],{points:[[0,0],[300,0],[300,300],[0,300]]});
 refresh();assert(d.querySelector('[data-tool="cut"]').disabled);A.select(p.id,false,true);assert(!d.querySelector('[data-tool="cut"]').disabled);A.setTool('hole');assert(d.querySelector(`[data-selection-outline="${p.id}"]`));
 drag([150,150],[200,200]);let h=A.document.objects.at(-1);assert.equal(h.type,'hole');assert.equal(h.host,p.id);assert.equal(A.selection.id,h.id);assert.equal(A.tool,'hole');assert.equal(pick([175,175]),h.id);
 drag([550,150],[600,200]);h=A.document.objects.at(-1);assert.equal(h.host,p2.id);assert.equal(A.selection.id,h.id);tap([1100,750]);assert.equal(A.tool,'select');assert.equal(A.selection.id,h.id);
 A.select(p2.id);assert(!d.querySelector(`[data-selection-outline="${h.id}"]`),'dependent hole has no selection outline');
 A.setTool('hole');tap([120,120]);assert.equal(A.tool,'select');assert.equal(A.selection.id,p.id);
 A.setTool('hole');const count=A.document.objects.length;drag([390,390],[450,450]);assert.equal(A.document.objects.length,count,'out-of-host hole rejected');
 const saved=M.validate(JSON.parse(JSON.stringify(A.project)));saved.documents=saved.documents.filter(d=>d.id===doc.id);A.loadProject(saved);assert.equal(A.document.objects.filter(o=>o.type==='hole').length,2);A.command('undo');
 doc=blank();p=add(doc,'plane',[0,0,0],{points:[[0,0],[600,0],[600,600],[0,600]]});p2=add(doc,'plane',[100,100,0],{points:[[0,0],[100,0],[100,100],[0,100]]});refresh();assert.equal(pick([150,150]),p2.id);assert.equal(pick([50,50]),p.id);
 A.select(p.id,false,true);A.command('front');assert.equal(pick([150,150]),p.id,'opaque top plane blocks smaller one');A.command('back');assert.equal(pick([150,150]),p2.id);A.command('undo');assert.equal(pick([150,150]),p.id);A.command('redo');assert.equal(pick([150,150]),p2.id);
 p=A.document.objects.find(o=>o.id===p.id);p.position[2]=20;refresh();assert.equal(pick([150,150]),p.id,'actual raised geometry wins over layer order');
 // Creation snaps its initial cursor and the growing edge, even when the
 // dragged corner is beyond the other component's short edge.
 doc=blank();p=add(doc,'plane',[100,100,0],{points:[[0,0],[200,0],[200,200],[0,200]]});refresh();A.setTool('plane');drag([295,200],[500,400]);let created=A.document.objects.at(-1);near(M.origin(doc,created)[0]+Math.min(...created.points.map(p=>p[0])),300,'creation cursor snaps before drag');
 doc=blank();p=add(doc,'plane',[600,250,0],{points:[[0,0],[100,0],[100,100],[0,100]]});refresh();A.setTool('plane');drag([400,200],[595,500]);created=A.document.objects.at(-1);near(M.origin(doc,created)[0]+Math.max(...created.points.map(p=>p[0])),600,'growing edge snaps to short target');A.command('undo');A.setTool('plane');drag([400,200],[595,500],{ctrlKey:true});created=A.document.objects.at(-1);near(M.origin(A.document,created)[0]+Math.max(...created.points.map(p=>p[0])),595,'Ctrl bypasses creation snap');
 // Either direction can join the same connection edges.
 doc=blank();p=add(doc,'plane',[100,0,0],{points:[[0,0],[100,0],[100,100],[0,100]]});let s=add(doc,'stairs',[0,0,0],{flights:[{id:M.uid(),points:[[-20,-100],[20,-100],[20,0],[-20,0]],start:0,end:160,steps:12}]});near(solve(doc,s,[75,40,0]).delta[0],80);near(solve(doc,p,[-75,-40,0]).delta[0],-80);
 doc=blank();const wall=add(doc,'wall',[100,0,0],{thickness:20});s=add(doc,'stairs',[0,0,0],{flights:[{id:M.uid(),points:[[-20,-100],[20,-100],[20,0],[-20,0]],start:0,end:160,steps:12}]});assert(solve(doc,s,[-15,15,0]).guides.length,'stairs to wall');assert(solve(doc,wall,[15,-15,0]).guides.length,'wall to stairs');
 doc=blank();const ladder=add(doc,'ladder',[0,0,0]),spiral=add(doc,'spiral',[0,0,0]);near(ladder.end,160);near(spiral.end,160);const route=add(doc,'route',[0,0,0]);near(route.width,5);near(route.outlineWidth,.5);assert.equal(route.outlineMode,'auto');refresh();A.select(route.id,false,true);assert(d.querySelector('[data-route-selection="outline"]'));
 route.width=3;route.outlineWidth=0;delete route.outlineMode;const loaded=M.validate(JSON.parse(JSON.stringify(A.project)));const old=loaded.documents.at(-1).objects.find(o=>o.id===route.id);near(old.width,3);near(old.outlineWidth,0);assert.equal(old.outlineMode,'manual');
 doc=blank();p=add(doc,'plane',[100,100,0]);A.select(p.id,false,true);d.querySelector('[data-view="solid"]').click();A.select(p.id,false,true);const q=[A.camera.x+A.camera.w*.99,A.camera.y+A.camera.h*.01],azimuth=A.view.azimuth;drag(q,[q[0]-50,q[1]+30],{button:2});assert.notEqual(A.view.azimuth,azimuth,'right drag orbits');assert.equal(A.selection.id,p.id,'orbit drag preserves selection');const blankPoint=[[.01,.01],[.99,.01],[.01,.99],[.99,.99]].map(([x,y])=>[A.camera.x+A.camera.w*x,A.camera.y+A.camera.h*y]).find(p=>!R.pickAll(p,A.scene,A.document,A.view).length);assert(blankPoint,'an exposed blank area exists after orbit');tap(blankPoint);assert.equal(A.selection.ids.length,0,'solid blank click deselects');
 // Clicking one member of a multi-selection must select it without breaking batch drags.
 const selectionIds=()=>JSON.stringify(A.selection.ids);
 function hitCenter(id){for(const h of A.scene.faces.filter(h=>h.owner.id===id)){const q=h.poly[0].map((_,i)=>h.poly.reduce((sum,p)=>sum+p[i],0)/h.poly.length);if(pick(q)===id)return q}throw Error('No exposed face for '+id)}
 for(const mode of ['plan','elevation','solid']){
  doc=blank();const first=add(doc,'wall',[150,100,0]),second=add(doc,'wall',[650,100,0]);
  d.querySelector(`[data-view="${mode}"]`).click();A.select(first.id,false,true);A.select(second.id,true,true);
  const selected=selectionIds(),before=JSON.stringify(A.project),undo=A.undoCount,q=hitCenter(first.id);
  pointer('pointerdown',q);assert.equal(selectionIds(),selected,'press preserves batch for dragging');pointer('pointerup',q);
  assert.equal(selectionIds(),JSON.stringify([first.id]),mode+' click collapses multi-selection');assert.equal(A.undoCount,undo);assert.equal(JSON.stringify(A.project),before);
  A.select(second.id,true,true);pointer('pointerdown',q);pointer('pointercancel',q);assert.equal(selectionIds(),selected,'pointer cancel keeps selection');
  pointer('pointerdown',q);c.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));pointer('pointerup',q);assert.equal(selectionIds(),selected,'Escape cancels pending selection');
  pointer('pointerdown',q);w.dispatchEvent(new w.Event('blur'));pointer('pointerup',q);assert.equal(selectionIds(),selected,'blur does not commit a click');
  pointer('pointerdown',q,{ctrlKey:true});pointer('pointerup',q,{ctrlKey:true});assert.equal(selectionIds(),JSON.stringify([second.id]),'Ctrl still toggles');
  A.select(first.id,true,true);first.locked=true;refresh();tap(q);assert.equal(selectionIds(),JSON.stringify([first.id]),'locked member can be selected alone');first.locked=false;
  A.select(second.id,true,true);first.group=second.group=M.uid();refresh();tap(q);assert.equal(A.selection.ids.length,2,'canvas preserves group selection');delete first.group;delete second.group;
  if(mode!=='solid'){
   A.select(first.id,false,true);A.select(second.id,true,true);const original=JSON.stringify(doc.objects),start=hitCenter(first.id),end=M.add(start,[70,30]),undo=A.undoCount;
   drag(start,end);assert.equal(A.selection.ids.length,2,'body drag retains multi-selection');assert.equal(A.undoCount,undo+1,'batch drag is one history entry');
   const delta=M.sub(doc.objects[0].position,JSON.parse(original)[0].position);assert(Math.hypot(...delta)>0);doc.objects[1].position.forEach((v,i)=>near(v-JSON.parse(original)[1].position[i],delta[i],'batch keeps relative positions'));
   A.command('undo');assert.equal(JSON.stringify(A.document.objects),original);A.command('redo');
  }
 }
 // Group commands share metadata and history across all views, including solid entities.
 for(const mode of ['plan','elevation','solid']){
  doc=blank();const host=add(doc,'plane',[200,200,0]),body=add(doc,'wall',[650,200,0]),label=add(doc,'text',[650,200,200]);
  const hole=add(doc,'hole',[0,0,0],{host:host.id,points:[[-20,-20],[20,-20],[20,20],[-20,20]]});
  const upper={id:M.uid(),name:'二层',height:300,visible:true};doc.floors.push(upper);add(doc,'plane',[200,200,0],{floor:upper.id});add(doc,'wall',[900,200,0],{visible:false});
  d.querySelector(`[data-view="${mode}"]`).click();A.select(host.id);A.select(body.id,true);A.select(label.id,true);
  const objects=()=>JSON.stringify(A.document.objects),before=objects(),undo=A.undoCount,ids=[host.id,body.id,label.id,hole.id];
  d.querySelector('.selection-actions [data-action="group"]').click();
  const group=A.document.objects.find(o=>o.id===host.id).group;assert(group,mode+' button groups geometry');
  assert([host.id,body.id,label.id].every(id=>A.document.objects.find(o=>o.id===id).group===group));
  assert(!A.document.objects.find(o=>o.id===hole.id).group,'hole remains attached through its host');
  assert.equal(objects(),JSON.stringify(JSON.parse(before).map(o=>ids.includes(o.id)&&o.type!=='hole'?{...o,group}:o)),'only selected root group metadata changes');
  assert.equal(A.undoCount,undo+1,'group is one undo');const grouped=objects();
  A.command('undo');assert.equal(objects(),before);A.command('redo');assert.equal(objects(),grouped);
  for(const view of ['plan','elevation','solid']){
   d.querySelector(`[data-view="${view}"]`).click();A.select(host.id);assert.deepEqual([...A.selection.ids].sort(),[...ids].sort(),view+' expands group and host hole');assert.equal(objects(),grouped);
  }
  d.querySelector(`[data-view="${mode}"]`).click();A.select(host.id);
  const restored=M.validate(JSON.parse(JSON.stringify(A.project))).documents.find(x=>x.id===A.document.id);assert.equal(JSON.stringify(restored.objects),grouped,'JSON preserves groups and host links');
  const member=A.document.objects.find(o=>o.id===hole.id);member.locked=true;const lockedState=objects(),lockedUndo=A.undoCount;
  A.command('group');A.command('ungroup');assert.equal(objects(),lockedState,'dependent lock rejects group changes');assert.equal(A.undoCount,lockedUndo);member.locked=false;
  d.querySelector(`#layers [data-layer="${host.id}"]`).dispatchEvent(new w.MouseEvent('contextmenu',{bubbles:true,button:2,clientX:20,clientY:20}));
  const ungroup=d.querySelector('#context-menu [data-action="ungroup"]');assert(!ungroup.disabled);ungroup.click();assert.equal(objects(),before,mode+' context menu ungroups without geometry changes');assert.equal(A.undoCount,undo+2);
  A.command('undo');assert.equal(objects(),grouped);A.command('redo');assert.equal(objects(),before);
  for(const mod of ['ctrlKey','metaKey']){
   A.select(host.id);A.select(body.id,true);A.select(label.id,true);c.dispatchEvent(new w.KeyboardEvent('keydown',{key:'g',bubbles:true,[mod]:true}));assert(A.document.objects.find(o=>o.id===host.id).group,mode+' keyboard groups');
   c.dispatchEvent(new w.KeyboardEvent('keydown',{key:'G',bubbles:true,shiftKey:true,[mod]:true}));assert.equal(objects(),before,mode+' keyboard ungroups');
  }
  A.select(body.id,false,true);const noOpUndo=A.undoCount;A.command('group');A.command('ungroup');assert.equal(objects(),before);assert.equal(A.undoCount,noOpUndo,'single ungrouped component creates no history');
 }
 assert.deepEqual(errors,[]);console.log('PASS spatial update: creation exit/selection; cross-host holes, invalid holes and save; dependent outlines; visible layer picking, depth, reorder/undo; bidirectional snaps; defaults and legacy routes; route selection ring; solid click versus orbit; multi-selection click/drag/modifiers/groups/locks/cancel; three-view grouping buttons/context/keyboard, atomic history, host locks, JSON and unchanged geometry.');
}finally{w.close()}
