let hoverPoint=null,placementGhost=null,curveSelected=false;
const pixel=()=>camera.w/Math.max(1,viewportBounds().width),surfaceAnchor=o=>M.origin(doc(),o);
function drawSelection(o,r){return selectionMarkup(o)}
// Artwork-independent colors and screen-space geometry keep nodes legible at any zoom.
function contourHandleMarkup(p,index,midpoint=false){
 const bounds=viewportBounds(),sx=camera.w/Math.max(1,bounds.width),sy=camera.h/Math.max(1,bounds.height),active=!midpoint&&vertexIndex===index;
 const shape=midpoint?'M 0 -4.5 L 4.5 0 L 0 4.5 L -4.5 0 Z':'M -4.5 -4.5 H 2.5 L 4.5 -2.5 V 4.5 H -2.5 L -4.5 2.5 Z';
 return `<g class="contour-handle ${midpoint?'contour-midpoint':'contour-vertex'}${active?' is-selected':''}"><ellipse data-${midpoint?'midpoint':'vertex'}="${index}" cx="${p[0]}" cy="${p[1]}" rx="${sx*10}" ry="${sy*10}" fill="transparent"/><g class="contour-glyph" transform="translate(${p[0]} ${p[1]}) scale(${sx} ${sy})" pointer-events="none" aria-hidden="true"><path class="contour-halo" d="${shape}"/><path class="contour-body" d="${shape}"/>${midpoint?'<path class="contour-plus" d="M -2 0 H 2 M 0 -2 V 2"/>':'<path class="contour-center" d="M -1 -1 H 1 V 1 H -1 Z"/><path class="contour-brackets contour-halo" d="M -8 -3 V -8 H -3 M 8 3 V 8 H 3"/><path class="contour-brackets" d="M -8 -3 V -8 H -3 M 8 3 V 8 H 3"/>'}</g></g>`
}
function localFrame(o){return {origin:[0,0,0],r:[1,0,0],d:o.type==='wall'?[0,0,1]:[0,1,0],n:o.type==='wall'?[0,-1,0]:[0,0,1]}}
function sizeInfo(o){if(!o||!['plane','wall','hole','stairs','ladder','spiral','solid'].includes(o.type))return null;const basis=M.viewBasis(doc(),view),host=o.type==='hole'?doc().objects.find(x=>x.id===o.host):o,normal=o.type==='hole'&&o.cut?M.mat(host.orientation,M.unit(M.cross(o.cut.r,o.cut.d))):M.normal(host);
 if(!o.wallPath&&['plane','hole'].includes(o.type)&&Math.abs(M.dot(normal,basis.n))>.1||!o.wallPath&&!o.wallFootprint&&o.type==='wall'&&view.mode==='elevation'&&Math.abs(M.dot(normal,basis.n))>.1){const f=o.cut||localFrame(host),points=o.points,world=p=>M.world(doc(),host,M.add(f.origin,M.add(M.mul(f.r,p[0]),M.mul(f.d,p[1])))),p=points.map(world);return {kind:'polygon',id:o.id,host:host.id,frame:f,points:M.clone(points),world:p,screen:p.map(p=>M.project(p,basis)),normal}}
 let axes=[[1,0,0],[0,1,0],[0,0,1]];if(o.type==='stairs'){const ps=M.stairProfile(o.flights[flight]||o.flights[0]).points,a=M.sub(ps[1],ps[0]),b=M.sub(ps[2],ps[3]),w=M.unit([...(Math.hypot(...a)>1e-7?a:b),0]),run=[-w[1],w[0],0];axes=[w,run,[0,0,1]]}
 const localAxes=axes.map((a,i)=>({a,w:M.unit(M.worldVector(o,a)),i,length:Math.hypot(...M.worldVector(o,a))}));
 const planAxes=localAxes.slice(0,2),planeNormal=M.unit(M.cross(planAxes[0].w,planAxes[1].w));
 const usePlan=view.mode==='plan'&&Math.abs(M.dot(planeNormal,basis.n))>.025;
 const visible=usePlan?planAxes:localAxes.filter(a=>Math.abs(M.dot(a.w,basis.n))<.025);
 const vertices=M.geometry(doc(),o).flatMap(f=>f.points).map(p=>M.local(doc(),o,p));
 if(o.type==='spiral'&&view.mode==='plan'&&Math.abs(M.dot(planeNormal,basis.n))>.999&&(!o.scale||o.scale[0]===1&&o.scale[1]===1))return {kind:'spiral',id:o.id,center:M.origin(doc(),o),outer:o.outer,inner:o.inner};
 if(!visible.length)return null;const use=visible.slice(0,2),range=use.map(a=>{const ns=vertices.map(p=>M.dot(p,a.a));return [Math.min(...ns),Math.max(...ns)]}),center=vertices.length?M.mul(vertices.reduce(M.add,[0,0,0]),1/vertices.length):[0,0,0];if(use.length===1){const a=use[0],p=range[0].map(n=>M.world(doc(),o,M.add(center,M.mul(a.a,n-M.dot(center,a.a)))));return {kind:'axes',id:o.id,axes:use,range,world:p,screen:p.map(p=>M.project(p,basis)),center}}
 const ps=[[0,0],[1,0],[1,1],[0,1]].map(flags=>{let p=[...center];for(let j=0;j<2;j++)p=M.add(p,M.mul(use[j].a,range[j][flags[j]]-M.dot(p,use[j].a)));return M.world(doc(),o,p)});return {kind:'axes',id:o.id,axes:use,range,world:ps,screen:ps.map(p=>M.project(p,basis)),center}
}
function sizeHandles(r){const info=sizeInfo(obj());if(!info)return '';let s='';const circle=(p,index,kind)=>`<circle data-size-${kind}="${index}" cx="${p[0]}" cy="${p[1]}" r="${r}" fill="white" stroke="#3977df" stroke-width="${r*.3}" style="cursor:${kind==='corner'?'crosshair':'ew-resize'}"/>`;
 if(info.kind==='spiral'){const b=scene.basis,host=obj(),cp=M.project(info.center,b);for(const [k,rad] of [['outer',host.outer],['inner',host.inner]]){s+=`<circle data-size-radius="${k}" cx="${cp[0]}" cy="${cp[1]}" r="${rad}" fill="none" stroke="#3977df" stroke-width="${r*.35}" stroke-dasharray="${r} ${r}"/><circle data-size-radius="${k}" cx="${cp[0]+rad}" cy="${cp[1]}" r="${r}" fill="white" stroke="#3977df"/>`}return s}
 const p=info.screen;if(p.length===2){for(let i=0;i<2;i++){const a=p[i],v=M.unit([-(p[1][1]-p[0][1]),p[1][0]-p[0][0],0]);s+=`<path data-size-edge="${i}" d="${R.path([[a[0]-v[0]*r*3,a[1]-v[1]*r*3],[a[0]+v[0]*r*3,a[1]+v[1]*r*3]])}" stroke="#3977df" stroke-width="${r*.5}" style="cursor:${edgeCursor(p[0],p[1],true)}"/>`}return s}
 for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=`<path data-size-edge="${i}" d="${R.path([a,b])}" fill="none" stroke="#3977df" stroke-opacity=".5" stroke-width="${pixel()*3}" style="cursor:${edgeCursor(a,b)}"/><path data-size-edge="${i}" d="${R.path([a,b])}" fill="none" stroke="transparent" stroke-width="${pixel()*14}" style="cursor:${edgeCursor(a,b)}"/>`}for(let i=0;i<p.length;i++)s+=circle(p[i],i,'corner');return s
}
function edgeCursor(a,b,along=false){const angle=(Math.atan2(b[1]-a[1],b[0]-a[0])+(along?0:Math.PI/2))*180/Math.PI,j=((Math.round(angle/45)%4)+4)%4;return ['ew-resize','nwse-resize','ns-resize','nesw-resize'][j]}
function resizeMesh(o,axes,factors,anchor,d){
 const fixed=M.local(d,o,anchor);
 let stretch=p=>axes.reduce((q,axis,i)=>M.add(q,M.mul(axis,M.dot(p,axis)*(factors[i]-1))),[...p]);
 if(o.geometry){
  const size=M.primitiveSize(o);let next=stretch(size);
  const shape=M.blockoutShapes[o.primitive];
  if(shape){
   const edited=[0,1,2].filter(i=>Math.abs(next[i]-size[i])>1e-7);
   if(!edited.length)return;
   o.geometry=shape.resize(o.geometry,next,edited)||o.geometry;next=shape.size(o.geometry);
  }else if(o.geometry.radius!==undefined){
   const radialAxes=o.primitive==='sphere'?[0,1,2]:[0,1];
   const axis=radialAxes.reduce((a,b)=>Math.abs(next[a]/size[a]-1)>=Math.abs(next[b]/size[b]-1)?a:b);
   const ratio=next[axis]/size[axis];for(const i of radialAxes)next[i]=size[i]*ratio;
   o.geometry.radius=next[0]/2;if(o.primitive!=='sphere')o.geometry.height=next[2];
  }else{
   if(o.primitive==='doorway'){
    next[1]=Math.max(next[1],2*o.geometry.sideThickness+.01);
    next[2]=Math.max(next[2],o.geometry.topThickness+.01);
   }
   o.geometry.size=next;
  }
  stretch=p=>p.map((v,i)=>v*next[i]/size[i]);
 }
 const at=p=>M.add(fixed,stretch(M.sub(p,fixed)));
 for(const t of d.objects.filter(t=>t.type==='text'&&o.group&&t.group===o.group))
  t.position=M.sub(M.world(d,o,at(M.local(d,o,M.origin(d,t)))),[0,0,M.floor(d,t)?.height||0]);
 if(o.geometry)o.position=M.add(o.position,M.worldVector(o,at([0,0,0])));
 else o.mesh=o.mesh.map(r=>r.map(at));
}
function scaleHost(o,axes,factors,anchor,d=doc()){
 if(o.type==='solid'){resizeMesh(o,axes,factors,anchor,d);return}
 if(o.wallPath){scaleBentHost(o,axes,factors,anchor,d);return}const origin=M.origin(d,o),a=M.local(d,o,anchor),vector=v=>{let q=[...v];axes.forEach((axis,j)=>q=M.add(q,M.mul(axis,M.dot(v,axis)*(factors[j]-1))));return q},transform=p=>M.add(a,vector(M.sub(p,a))),labels=d.objects.filter(t=>t.type==='text'&&o.group&&t.group===o.group).map(t=>({t,p:M.local(d,o,M.origin(d,t))}));let shift=[0,0,0];
 if(o.type==='plane'){const ps=o.points.map(p=>transform([...p,0]));shift=[0,0,ps[0][2]];o.points=ps.map(p=>p.slice(0,2));o.thickness*=Math.abs(M.dot(vector([0,0,1]),[0,0,1]))}
 if(o.type==='wall'&&o.wallFootprint)o.wallFootprint=o.wallFootprint.map(p=>transform([...p,0]).slice(0,2));
 if(o.type==='wall'){const ps=o.points.map(p=>transform([p[0],0,p[1]]));shift=[0,ps[0][1],0];o.points=ps.map(p=>[p[0],p[2]]);if(o.wallFootprint)o.wallFootprint=o.wallFootprint.map(p=>[p[0],p[1]-shift[1]]);o.thickness*=Math.abs(M.dot(vector([0,1,0]),[0,1,0]))}
 if(o.type==='stairs')for(const f of o.flights){const profile=M.stairProfile(f),levels=profile.points.map((p,i)=>transform([...p,i<2?f.start:f.end])),ps=f.points.map((p,i)=>transform([...p,profile.ends[i]?f.end:f.start]));f.points=ps.map(p=>p.slice(0,2));f.start=(levels[0][2]+levels[1][2])/2;f.end=(levels[2][2]+levels[3][2])/2}
 if(o.type==='ladder'){const ps=[transform([0,0,o.start]),transform([0,0,o.end])];shift=[ps[0][0],ps[0][1],0];o.start=ps[0][2];o.end=ps[1][2];o.span*=Math.hypot(...vector([1,0,0]));o.railWidth*=Math.hypot(...vector([1,0,0]));o.thickness*=Math.hypot(...vector([0,1,0]))}
 if(o.type==='spiral'){const ps=[transform([0,0,o.start]),transform([0,0,o.end])];shift=[ps[0][0],ps[0][1],0];o.start=ps[0][2];o.end=ps[1][2];const radial=axes.reduce((scale,axis,i)=>Math.abs(axis[2])<.1?factors[i]:scale,1);o.outer*=radial;o.inner*=radial}
 for(const h of [...d.objects.filter(h=>h.type==='hole'&&h.host===o.id),...(o.cutouts||[])]){if(h.cut){h.cut.origin=M.sub(transform(h.cut.origin),shift);for(const k of ['r','d','n'])h.cut[k]=vector(h.cut[k])}else h.points=h.points.map(p=>{const q=M.sub(transform(o.type==='wall'?[p[0],0,p[1]]:[...p,0]),shift);return o.type==='wall'?[q[0],q[2]]:q.slice(0,2)})}
 o.position=M.add(o.position,M.worldVector(o,shift));for(const {t,p} of labels)t.position=M.sub(M.add(origin,M.worldVector(o,transform(p))),[0,0,M.floor(d,t)?.height||0]);M.updateCounts(o)
}
function sizeCornerAnchor(info,j){const regular=info.kind!=='polygon'||info.points.length===4&&info.points.every((a,i)=>{const b=info.points[(i+1)%4],c=info.points[(i+2)%4];return Math.abs((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))<1e-4});return regular?info.world[(j+2)%4]:info.world.reduce((a,b)=>M.add(a,M.mul(b,1/info.world.length)),[0,0,0])}
function beginSize(e,q){const target=e.target.closest('[data-size-edge],[data-size-corner],[data-size-radius]');if(!target||tool!=='size'||!enabled('size'))return false;const o=obj(),info=sizeInfo(o);if(!info)return false;const keepRatio=info.kind==='polygon'&&[o,...M.holes(doc(),o)].some(h=>h.curves?.some(v=>Math.abs(v)>1e-7))||o.wallPath&&view.mode==='plan';drag={kind:'size',before:snapshot(),id:primary,info,start:q,last:q,index:Number(target.dataset.sizeCorner??target.dataset.sizeEdge??0),corner:target.dataset.sizeCorner!==undefined,radius:target.dataset.sizeRadius,keepRatio,proportional:!!e.shiftKey||!!keepRatio,changed:false};canvas.style.cursor=target.style.cursor||'ew-resize';capture(e);return true}
function editSize(q){project=JSON.parse(drag.before);const o=doc().objects.find(o=>o.id===drag.id),info=drag.info,p=info.screen,j=drag.index;selection=[...selection];primary=o.id;
 if(info.kind==='spiral'){const cp=M.project(info.center,scene.basis),rad=Math.max(2,Math.hypot(q[0]-cp[0],q[1]-cp[1]));if(drag.radius==='inner')o.inner=Math.min(o.outer-2,rad);else{const ratio=o.inner/o.outer;o.outer=Math.max(o.inner+2,rad);o.inner=o.outer*ratio}M.updateCounts(o);return}
 if(info.kind==='polygon'){const host=doc().objects.find(o=>o.id===info.host),normal=info.normal,at=M.unproject(q,scene.basis,info.world[j],normal),prev=M.unproject(drag.start,scene.basis,info.world[j],normal),delta=M.sub(at,prev),coords=v=>o.cut?M.holeLocal(o,M.local(doc(),host,v)):host.type==='wall'?[M.local(doc(),host,v)[0],M.local(doc(),host,v)[2]]:M.local(doc(),host,v).slice(0,2);
  if(drag.corner){const anchor=sizeCornerAnchor(info,j),a=coords(anchor),start=coords(prev),end=coords(at),factors=start.map((v,i)=>Math.abs(v-a[i])<1e-7?1:Math.max(.02,1+(end[i]-v)/(v-a[i])));if(drag.proportional){const ap=M.project(anchor,scene.basis),v=M.sub(drag.start,ap),ratio=Math.max(.02,M.dot(M.sub(q,ap),v)/(M.dot(v,v)||1));factors.fill(ratio)}if(o.type==='hole')o.points=info.points.map(p=>p.map((v,i)=>a[i]+(v-a[i])*factors[i]));else scaleHost(o,[info.frame.r,info.frame.d],factors,anchor)
  }else{const a=info.points[j],b=info.points[(j+1)%info.points.length],v=[b[0]-a[0],b[1]-a[1]],n=M.unit([-v[1],v[0],0]),t=coords(M.add(info.world[j],delta)),orig=coords(info.world[j]),amount=(t[0]-orig[0])*n[0]+(t[1]-orig[1])*n[1],next=M.clone(info.points);for(const i of [j,(j+1)%next.length])next[i]=[next[i][0]+n[0]*amount,next[i][1]+n[1]*amount];if(o.type==='hole')o.points=next;else{const oldBox=bounds2(info.points),newBox=bounds2(next),sx=(newBox.max[0]-newBox.min[0])/(oldBox.max[0]-oldBox.min[0]),sy=(newBox.max[1]-newBox.min[1])/(oldBox.max[1]-oldBox.min[1]),anchor=M.world(doc(),host,M.add(info.frame.origin,M.add(M.mul(info.frame.r,j===1||j===2?oldBox.min[0]:oldBox.max[0]),M.mul(info.frame.d,j===2||j===3?oldBox.min[1]:oldBox.max[1]))));if(info.points.length===4)scaleHost(o,[info.frame.r,info.frame.d],[sx,sy],anchor);o.points=next}}
 }else{
  const axes=info.axes.map(axis=>axis.a),factors=axes.map(()=>1);
  const anchor=p.length===2?info.world[1-j]:info.world[(j+2)%4];
  const normal=axes.length===2?M.cross(info.axes[0].w,info.axes[1].w):scene.basis.n;
  const localAt=q=>M.local(doc(),o,M.unproject(q,scene.basis,info.world[j],normal));
  const delta=M.sub(localAt(q),localAt(drag.start));
  if(drag.corner&&drag.proportional){
   const ap=M.project(anchor,scene.basis),v=M.sub(drag.start,ap);
   factors.fill(Math.max(.02,M.dot(M.sub(q,ap),v)/(M.dot(v,v)||1)));
  }else{
   const edited=drag.corner?axes.map((_,i)=>i):[p.length===2?0:j%2===0?1:0];
   for(const i of edited){
    const sign=p.length===2?(j?1:-1):(i===0?j===1||j===2:j>=2)?1:-1;
    factors[i]=Math.max(.02,1+sign*M.dot(delta,axes[i])/(info.range[i][1]-info.range[i][0]));
   }
  }
  scaleHost(o,axes,factors,anchor);
 }
}
let solidVertexCache=null;
function solidVertexEditable(o=obj()){return view.mode==='solid'&&!!o&&M.setSolidTypes.has(o.type)&&!locked()&&M.holes(doc(),o).every(h=>!h.locked&&h.visible!==false)}
function solidVertexData(o){
 const key=JSON.stringify([o,M.holes(doc(),o)]);if(solidVertexCache?.key===key)return solidVertexCache;
 const mesh=o.type==='solid'&&M.solidMesh(o).every(r=>r.length===3)?M.solidMesh(o):M.vertexMesh(doc(),o),points=[],indices=new Map(),refs=mesh.map(r=>r.map(p=>{const k=p.map(v=>Math.round(v*1e7)).join(',');if(!indices.has(k)){indices.set(k,points.length);points.push([...p])}return indices.get(k)}));
 return solidVertexCache={key,mesh,points,refs};
}
function vertexControls(o){return solidVertexEditable(o)?solidVertexData(o).points.map((p,index)=>({point:M.world(doc(),o,p),index})):M.controls(doc(),o,view.mode,flight)}
function editSolidVertex(q,e){
 const data=drag.solidVertices,o=doc().objects.find(o=>o.id===drag.objectId),world=snap(M.unproject(q,scene.basis,drag.anchor),e),at=M.local(doc(),o,world);
 // A baked mesh must not retain ellipse/arc/footprint parameters: later
 // validation and outlines otherwise keep treating it as its original primitive.
 const keep=new Set(['id','name','floor','position','orientation','scale','visible','locked','opacity','fill','stroke','width','group']);for(const key of Object.keys(o))if(!keep.has(key))delete o[key];
 o.type='solid';o.freeVertices=true;o.mesh=data.refs.map(r=>r.map(i=>[...(i===drag.index?at:data.points[i])]));
 doc().objects=doc().objects.filter(h=>h.type!=='hole'||h.host!==o.id);selection=selection.filter(id=>doc().objects.some(x=>x.id===id));
}
function bounds2(p){return {min:[0,1].map(i=>Math.min(...p.map(p=>p[i]))),max:[0,1].map(i=>Math.max(...p.map(p=>p[i])))}}
function rectanglePoints(a,b,shift){let dx=b[0]-a[0],dy=b[1]-a[1];if(shift){const n=Math.max(Math.abs(dx),Math.abs(dy));dx=Math.sign(dx||1)*n;dy=Math.sign(dy||1)*n}const x=Math.min(a[0],a[0]+dx),y=Math.min(a[1],a[1]+dy);return [[x,y],[x+Math.abs(dx),y],[x+Math.abs(dx),y+Math.abs(dy)],[x,y+Math.abs(dy)]]}
function beginRectangle(e,q){if(!['plane','ellipse','hole','stairs','ladder','spiral'].includes(tool))return false;if(!enabled(tool))return true;const hit=R.pickAll(q,scene,doc(),view).find(h=>h.id),host=doc().objects.find(o=>o.id===hit?.id),start=tool==='hole'?gridRectanglePoint(q,e):creationSnap(q,e,true);drag={kind:'create-rect',before:snapshot(),type:tool==='ellipse'?'plane':tool,start,last:q,pointerStart:q,dragged:false,clickId:hit?.id,host:tool==='hole'&&host&&!host.locked&&(view.mode==='plan'&&M.extrudedHost(host).type==='plane'||view.mode==='elevation'&&host.type==='wall')?host.id:null,shape:tool==='ellipse'||tool==='spiral'&&view.mode==='plan'?'ellipse':shapeChoices[tool]||'rectangle',grid:gridEnabled(e),points:rectanglePoints(start,start,false),changed:false};capture(e);return true}
function createStairRectangle(d,a){
 const b=bounds2(a.points),width=b.max[0]-b.min[0],height=b.max[1]-b.min[1],h=floor(d.activeFloor)?.height||0;
 const center=[(b.min[0]+b.max[0])/2,view.mode==='plan'?(b.min[1]+b.max[1])/2:b.max[1]],world=placementPoint(center),o=M.createObject(d,a.type,M.sub(world,[0,0,h]));
 if(view.mode==='plan'){
  if(o.type==='stairs')o.flights[0].points=a.points.map(p=>M.sub(placementPoint(p),world).slice(0,2));
  if(o.type==='ladder'){o.railWidth=Math.max(1,Math.min(6,width/11));o.span=width-o.railWidth;o.thickness=height}
 }else{
  const r=scene.basis.r;o.orientation=[r[0],-r[1],0,r[1],r[0],0,0,0,1];
  if(o.type==='stairs'){const f=o.flights[0];f.points=f.points.map(p=>[p[0]*width/90,p[1]]);f.end=height}
  else{o.end=height;if(o.type==='ladder'){o.railWidth=Math.max(1,Math.min(6,width/11));o.span=width-o.railWidth}}
 }
 if(o.type==='spiral'){const ratio=o.inner/o.outer;o.outer=width/2;o.inner=o.outer*ratio}
 M.updateCounts(o);return o;
}
function finishBaseRectangle(a){const p=a.points,b=bounds2(p);if((b.max[0]-b.min[0])/pixel()<3||(b.max[1]-b.min[1])/pixel()<3){status('拖动范围太小，未创建');drawCanvas();return}let newId;const success=mutate(()=>{const d=doc(),floorHeight=floor(d.activeFloor)?.height||0;let o;if(a.type==='hole'){const i=d.objects.findIndex(o=>o.id===a.host),host=d.objects[i]=M.extrudedHost(d.objects[i]);o=M.createObject(d,'hole');o.host=host.id;o.floor=host.floor;if(host.type==='wall'){const center=[(b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2],world=M.unproject(center,scene.basis,M.origin(d,host));o.cut={origin:M.local(d,host,world),r:M.localVector(host,scene.basis.r),d:M.localVector(host,scene.basis.down),n:M.localVector(host,scene.basis.n)};o.points=p.map(q=>M.sub(q,center))}else o.points=p.map(q=>{const world=M.unproject(q,scene.basis,M.world(d,host,[0,0,0]),M.normal(host));return M.local(d,host,world).slice(0,2)});if(a.shape==='ellipse')o.shape='ellipse';if(!M.validHole({...d,objects:[...d.objects,o]},o))throw Error('空洞必须在宿主内且不能与其他空洞重叠')}
  else if(['stairs','ladder','spiral'].includes(a.type))o=createStairRectangle(d,a);
  else{const world=p.map(q=>M.unproject(q,scene.basis,[0,0,floorHeight],[0,0,1])),box=bounds2(world),center=[(box.min[0]+box.max[0])/2,(box.min[1]+box.max[1])/2,0];o=M.createObject(d,a.type,center);if(a.type==='plane')o.points=world.map(p=>M.sub(p,[center[0],center[1],floorHeight]).slice(0,2));else{const dx=box.max[0]-box.min[0],dy=box.max[1]-box.min[1],length=Math.max(dx,dy);o.thickness=Math.min(dx,dy);o.points=[[-length/2,0],[length/2,0],[length/2,180],[-length/2,180]];if(dy>dx)o.orientation=M.axisRotation([0,0,1],Math.PI/2)}}if(a.shape==='ellipse'&&a.type==='plane')o.shape='ellipse';gridPlace(d,o,{ctrlKey:!a.grid});d.objects.push(o);newId=o.id;lastCreated={doc:current,id:newId};selection=[o.id];primary=selection[0];eventId=null;floorSelection=null;curveSelected=false},'已放置 · 当前创建工具继续可用');if(success)panel='properties';creationSnapCache=null;drawCanvas();render();return newId}
function placementPoint(q){const h=floor(doc().activeFloor)?.height||0;return view.mode==='solid'?R.surface(q,scene,doc(),view):view.mode==='elevation'?M.unproject(q,scene.basis,[doc().width/2,doc().height/2,h]):M.unproject(q,scene.basis,[0,0,h],[0,0,1])}
function updateGhost(q,e={}){hoverPoint=q;if(tool!=='marker'){placementGhost=null;return}const p=placementPoint(q),d=M.clone(doc()),o=M.createObject(d,tool,M.sub(snap(p,e),[0,0,floor(doc().activeFloor)?.height||0]));snapPlacement(d,o,e);o.opacity=.38;placementGhost={d,o};}
function ghostMarkup(){if(!placementGhost||tool!=='marker')return '';const d=placementGhost.d;d.objects=[placementGhost.o];d.gridVisible=false;d.curve=null;d.type='space';const s=R.scene(d,view,{ghost:true,camera,preview:true});return `<g pointer-events="none" data-placement-ghost="true">${s.geom}${s.normalText}</g>`}
function updateCursor(e,q){if(flowTool(tool)){canvas.style.cursor='crosshair';return}if(tool==='cut'&&drawing?.kind==='cut'){canvas.style.cursor=cutCursor;return}if(!doc()){canvas.style.cursor='';return}if(drag){if(drag.kind==='world-move'){canvas.style.cursor='grabbing';return}if(['move','event-text'].includes(drag.kind))canvas.style.cursor='move';return}if(e?.target.closest('[data-world-handle]')){canvas.style.cursor='grab';return}if(['plane','ellipse','polygon','spline','freehand','wall','hole',...primitiveTools].includes(tool)){canvas.style.cursor='crosshair';return}if(tool==='text'){canvas.style.cursor='text';return}if(['stairs','ladder','spiral','marker'].includes(tool)){canvas.style.cursor='crosshair';return}if(tool==='pan'||space){canvas.style.cursor='grab';return}const hit=q?R.pickAll(q,scene,doc(),view)[0]:null;if(hit?.edit?.startsWith('event:')){canvas.style.cursor='move';return}canvas.style.cursor=hit?.id&&!doc().objects.find(o=>o.id===hit.id)?.locked&&['move','select'].includes(tool)&&!(view.mode==='solid'&&!['text','route'].includes(doc().objects.find(o=>o.id===hit.id)?.type))?'move':''}
function curveMidpoints(){if(!curveSelected||!scene.curveEvents)return '';const p=scene.curveLine||[],events=scene.curveEvents;return events.slice(0,-1).map((e,i)=>{const a=R.eventPoint(doc(),e),b=R.eventPoint(doc(),events[i+1]),x=(a[0]+b[0])/2;let best=p.reduce((best,q)=>Math.abs(q[0]-x)<Math.abs(best[0]-x)?q:best,p[0]);return `<circle data-curve-mid="${i}" cx="${best[0]}" cy="${best[1]}" r="${pixel()*10}" fill="transparent"/><circle data-curve-mid="${i}" cx="${best[0]}" cy="${best[1]}" r="${pixel()*5}" fill="white" stroke="#3977df" stroke-width="${pixel()*1.5}" style="cursor:crosshair"/>`}).join('')}
function insertCurvePoint(e,q){const mid=e.target.closest('[data-curve-mid]');if(!mid)return false;const plot=R.plot(doc()),c=doc().curve,before=snapshot(),x=Math.max(0,Math.min(1,(q[0]-plot.left)/(plot.right-plot.left))),y=Math.max(0,Math.min(1,(plot.bottom-q[1])/(plot.bottom-plot.top))),j=Math.min(c.stages.length-1,Math.floor(x*c.stages.length)),event={id:M.uid(),label:nextEventName(),x,y,stage:c.stages[j].id,fraction:x*c.stages.length-j,labelPosition:'above'};c.events.push(event);clear();curveSelected=true;eventId=event.id;drag={kind:'event',before,start:q,last:q,changed:true};capture(e);render();return true}
function nextEventName(){const d=doc();d.counters.event=Math.max(d.counters.event||0,...d.curve.events.map(e=>Number(e.label.match(/^事件(\d+)$/)?.[1])||0))+1;return '事件'+d.counters.event}
function routeMid(o,i){if(o.splineHandles)return M.spline.point(M.spline.segment(o,i),.5);const a=o.points[i],b=o.points[i+1],prev=o.points[i-1]||a,next=o.points[i+2]||b;return a.map((v,j)=>(v+b[j])/2+(o.curve==='smooth'?.046875*(v+b[j]-prev[j]-next[j]):0))}
