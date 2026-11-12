// Drag a square on the active floor. Preview geometry never enters the project.
const primitiveTools=['cube','cone','cylinder','sphere'];
function primitivePoint(q){
 const h=floor(doc().activeFloor)?.height||0,b=scene.basis;
 if(b.eye){const ray=M.perspectiveRay(q,b),t=(h-b.eye[2])/ray[2];if(Math.abs(ray[2])<.02||t<=b.near)return null}
 const p=M.unproject(q,b,[0,0,h],[0,0,1]);return p.every(v=>Number.isFinite(v)&&Math.abs(v)<9e5)?p:null;
}
function beginPrimitive(e,q){
 if(!primitiveTools.includes(tool))return false;
 if(!enabled(tool))return true;
 const p=primitivePoint(q);if(!p){status('请将视角朝向当前楼层后拖动放置');return true}
 const start=p.map((v,i)=>i<2&&gridEnabled(e)?Math.round(v/gridStep())*gridStep():v);
 drag={kind:'create-primitive',pointer:e.pointerId,type:tool,start,pointerStart:q,placement:null};capture(e);return true;
}
function movePrimitive(e){
 const a=drag;if(a?.kind!=='create-primitive'||a.pointer!==e.pointerId)return;
 const q=point(e),end=primitivePoint(q);a.placement=null;
 if(end&&Math.hypot(...M.sub(q,a.pointerStart))/pixel()>5){
  const dx=end[0]-a.start[0],dy=end[1]-a.start[1];let size=Math.max(Math.abs(dx),Math.abs(dy));
  if(gridEnabled(e))size=gridLength(size);
  const position=[a.start[0]+Math.min(0,Math.sign(dx||1)*size),a.start[1]+Math.min(0,Math.sign(dy||1)*size),0];
  if(size>=1&&size<1e5&&position.every(v=>Math.abs(v)+size<9e5))a.placement={position,size};
 }
 drawHandles();
}
function finishPrimitive(a,cancel){
 if(cancel){restoreCreationSelection();drawHandles();return}
 if(!a.placement){status('请在当前楼层拖出有效范围，松开放置形体');drawHandles();return}
 const {position,size}=a.placement;let id;
 if(mutate(()=>{const o=M.createPrimitive(doc(),a.type,position,[size,size,size]);doc().objects.push(o);id=o.id;selection=[id];primary=id;eventId=null;floorSelection=null;panel='properties'},'已放置'+M.primitiveNames[a.type]+' · 可继续拖动放置 · W/E/R 调整'))lastCreated={doc:current,id};
}
function primitiveMarkup(){
 const a=drag;if(a?.kind!=='create-primitive'||!a.placement)return '';
 const {position,size}=a.placement,h=floor(doc().activeFloor)?.height||0,b=scene.basis;
 const faces=M.primitiveMesh(a.type,[size,size,size]).map(r=>r.map(p=>M.add(p,[position[0],position[1],h]))).map(r=>M.clipPolygon(r,b)).filter(r=>r.length>=3);
 faces.sort((x,y)=>M.cameraDepth(y[0],b)-M.cameraDepth(x[0],b));
 return '<g data-primitive-preview="'+a.type+'" pointer-events="none" fill="#3977df" fill-opacity=".13" stroke="#3977df" stroke-opacity=".5" stroke-width="'+pixel()*.7+'" stroke-linejoin="round">'+faces.map(r=>'<path d="'+R.path(r.map(p=>M.project(p,b)),true)+'"/>').join('')+'</g>';
}
