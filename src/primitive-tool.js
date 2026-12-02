// Drag a square on the active floor. Preview geometry never enters the project.
const primitiveTools=Object.keys(M.primitiveNames);
function primitivePoint(q){
 const h=floor(doc().activeFloor)?.height||0,b=scene.basis;
 if(b.eye){const ray=M.perspectiveRay(q,b),t=(h-b.eye[2])/ray[2];if(Math.abs(ray[2])<.02||t<=b.near)return null}
 const p=M.unproject(q,b,[0,0,h],[0,0,1]);return p.every(v=>Number.isFinite(v)&&Math.abs(v)<9e5)?p:null;
}
function placedVolume(d,kind,position,size){
 if(kind!=='stairs')return M.createPrimitive(d,kind,position,size);
 const o=M.createObject(d,'stairs',position),[width,run,rise]=size,f=o.flights[0];
 f.points=[[0,0],[width,0],[width,run],[0,run]];f.start=0;f.end=rise;M.updateCounts(o);return o;
}
function beginPrimitive(e,q){
 if(!primitiveTools.includes(tool)&&!(tool==='stairs'&&view.mode==='solid'))return false;
 if(!enabled(tool))return true;
 const p=primitivePoint(view.mode==='plan'?creationSnap(q,e,true):q);if(!p){status('请将视角朝向当前楼层后拖动放置');return true}
 const start=p.map((v,i)=>i<2&&gridEnabled(e)?Math.round(v/gridStep())*gridStep():v);
 drag={kind:'create-primitive',pointer:e.pointerId,type:tool,start,pointerStart:q,placement:null};capture(e);return true;
}
function movePrimitive(e){
 const a=drag;if(a?.kind!=='create-primitive'||a.pointer!==e.pointerId)return;
 const q=point(e),end=primitivePoint(view.mode==='plan'?creationSnap(q,e):q);a.placement=null;
 if(end&&Math.hypot(...M.sub(q,a.pointerStart))/pixel()>5){
  const dx=end[0]-a.start[0],dy=end[1]-a.start[1];let size=Math.max(Math.abs(dx),Math.abs(dy));
  if(gridEnabled(e))size=gridLength(size);
  const rectangular=a.type==='stairs'||!!M.blockoutShapes[a.type]||['ramp','doorway'].includes(a.type)||a.type==='cube'&&!e.shiftKey;
  const length=v=>gridEnabled(e)?gridLength(Math.abs(v)):Math.abs(v);
  const fixedHeight=['cube','cylinder','cone'].includes(a.type);
  const height=fixedHeight?100:['doorway','window'].includes(a.type)?250:a.type==='ramp'?Math.max(1,length(dx)/2):size;
  const dimensions=rectangular?[length(dx),length(dy),height]:[size,size,height];
  const position=[a.start[0]+(dx<0?-dimensions[0]:0),a.start[1]+(dy<0?-dimensions[1]:0),0];
  if(dimensions.every(v=>v>=1&&v<1e5)&&position.every(v=>Math.abs(v)+size<9e5))a.placement={position,dimensions};
 }
 drawHandles();
}
function finishPrimitive(a,cancel){
 if(cancel){restoreCreationSelection();drawHandles();return}
 if(!a.placement){status('请在当前楼层拖出有效范围，松开放置形体');drawHandles();return}
 const {position,dimensions}=a.placement;let id;
 if(mutate(()=>{const o=placedVolume(doc(),a.type,position,dimensions);doc().objects.push(o);id=o.id;selection=[id];primary=id;eventId=null;floorSelection=null;panel='properties'},'已放置'+(M.primitiveNames[a.type]||M.names[a.type])+' · 可继续拖动放置 · W/E/R 调整'))lastCreated={doc:current,id};
}
function primitiveMarkup(){
 const a=drag;if(a?.kind!=='create-primitive'||!a.placement)return '';
 const {position,dimensions}=a.placement,h=floor(doc().activeFloor)?.height||0,b=scene.basis;
 let rings;
 if(a.type==='stairs'){
  const preview={...doc(),counters:{},objects:[]},o=placedVolume(preview,'stairs',position,dimensions);
  rings=M.geometry(preview,o).map(f=>f.points);
 }else rings=M.primitiveMesh(a.type,dimensions).map(r=>r.map(p=>M.add(p,[position[0],position[1],h])));
 const faces=rings.map(r=>M.clipPolygon(r,b)).filter(r=>r.length>=3);
 if(b.eye)faces.sort((x,y)=>M.cameraDepth(y[0],b)-M.cameraDepth(x[0],b));
 return '<g data-primitive-preview="'+a.type+'" pointer-events="none" fill="#3977df" fill-opacity=".13" stroke="#3977df" stroke-opacity=".5" stroke-width="'+pixel()*.7+'" stroke-linejoin="round">'+faces.map(r=>'<path d="'+R.path(r.map(p=>M.project(p,b)),true)+'"/>').join('')+'</g>';
}
