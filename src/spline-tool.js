// App fragment for spline drafts and tangent editing.
function splinePoint(q,e){
 const z=floor(doc().activeFloor).height;
 const p=M.unproject(q,scene.basis,[0,0,z],[0,0,1]);
 return [...snap(p.slice(0,2),e),z];
}
function splineDraftMarkup(){
 const points=drawing.points.slice(),hover=drawing.hover;
 if(hover&&points.length&&Math.hypot(...M.sub(hover,points.at(-1)))>1e-6)points.push(hover);
 if(!points.length)return '';
 const draft={points,splineHandles:M.spline.autoHandles(points)},project=p=>M.project(p,scene.basis);
 const line=R.splineShape(draft,project,false).line;
 return `<g data-spline-preview="true" pointer-events="none"><path d="${line}" fill="none" stroke="#3977df" stroke-width="${2*pixel()}"/>${drawing.points.map(p=>{const [x,y]=project(p);return `<circle cx="${x}" cy="${y}" r="${3*pixel()}" fill="#3977df"/>`}).join('')}</g>`;
}
function splineHandleMarkup(o){
 const project=p=>M.project(M.world(doc(),o,p),scene.basis),r=pixel();
 let markup='';
 for(const [index,p] of o.points.entries()){
  const anchor=project(p);
  for(const side of ['in','out']){
   if(side==='in'&&index===0||side==='out'&&index===o.points.length-1)continue;
   const tip=project(M.add(p,o.splineHandles[index][side]));
   markup+=`<path d="${R.path([anchor,tip])}" fill="none" stroke="#3977df" stroke-width="${r*1.5}" pointer-events="none"/><g data-spline-handle="${side}" data-index="${index}" style="cursor:grab"><title>拖动切线控制柄</title><circle cx="${tip[0]}" cy="${tip[1]}" r="${r*8}" fill="transparent"/><circle cx="${tip[0]}" cy="${tip[1]}" r="${r*3.5}" fill="white" stroke="#3977df" stroke-width="${r*1.5}"/></g>`;
  }
 }
 return markup;
}
function beginSplineHandle(e,q){
 const handle=e.target.closest('[data-spline-handle]'),o=obj();
 if(!handle||!o?.splineHandles||locked())return false;
 const index=Number(handle.dataset.index),side=handle.dataset.splineHandle,p=o.points[index];
 vertexIndex=index;
 drag={kind:'spline-handle',index,side,start:q,pointer:e.pointerId,before:snapshot(),anchor:M.world(doc(),o,M.add(p,o.splineHandles[index][side])),changed:false};
 capture(e);
 return true;
}
function moveSplineHandle(q){
 const o=obj(),{index,side,anchor}=drag,p=o.points[index];
 const target=M.local(doc(),o,M.unproject(q,scene.basis,anchor,scene.basis.n));
 const pair=o.splineHandles[index],v=M.sub(target,p),len=Math.hypot(...v),other=side==='in'?'out':'in';
 // Preserve the opposite handle's length while maintaining tangent continuity.
 if(len>1e-7)pair[other]=M.mul(v,-Math.hypot(...pair[other])/len);
 pair[side]=v;
}
