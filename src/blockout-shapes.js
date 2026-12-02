// Closed local surfaces for the Blockout Tools modeling primitives. All lengths are centimetres.
(()=>{
'use strict';
const M=window.StudioModel;
const lengthField=(key,label)=>[key,label,.01,99999];
function bounds(mesh){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const ring of mesh)for(const p of ring)for(let i=0;i<3;i++){min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i])}
 return {min,size:M.sub(max,min)};
}
function extrude(points,height){
 const area=points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1]},0);
 const ring=area<0?[...points].reverse():points,lo=ring.map(p=>[...p,0]),hi=ring.map(p=>[...p,height]);
 return [[...lo].reverse(),hi,...lo.map((p,i)=>{const j=(i+1)%lo.length;return [p,lo[j],hi[j],hi[i]]})];
}
function shape(name,actor,fields,defaults,build,resize){
 function mesh(g){const rings=build(g),{min}=bounds(rings);return rings.map(r=>r.map(p=>M.sub(p,min)))}
 const size=g=>bounds(build(g)).size;
 return {name,actor,fields,defaults,mesh,size,resize(g,target,axes){const old=size(g);resize(g,target,axes,old);
  for(const [key,,min,max,step] of fields){
   const value=step===1?Math.round(g[key]):g[key];g[key]=Math.max(min??-Infinity,Math.min(max??Infinity,value));
  }
  return g}};
}
function radialRatio(target,axes,old){
 const axis=axes.filter(i=>i<2).sort((a,b)=>Math.abs(target[b]/old[b]-1)-Math.abs(target[a]/old[a]-1))[0];
 return axis===undefined?1:target[axis]/old[axis];
}
const polar=(radius,angle)=>[radius*Math.cos(angle),radius*Math.sin(angle)];
function tube(g){
 const {radius,thickness,height,angle,sections}=g;
 if(thickness>=radius)throw Error('管壁厚度须小于外半径');
 const faces=[],full=angle===360,inner=radius-thickness;
 const column=i=>{const a=(full&&i===sections?0:i)*angle*Math.PI/(180*sections);
  return [[...polar(inner,a),0],[...polar(radius,a),0],[...polar(radius,a),height],[...polar(inner,a),height]]};
 for(let i=0;i<sections;i++){
  const a=column(i),b=column(i+1);
  faces.push([a[0],b[0],b[1],a[1]],[a[1],b[1],b[2],a[2]],[a[2],b[2],b[3],a[3]],[a[3],b[3],b[0],a[0]]);
  if(!full&&i===0)faces.push(a);if(!full&&i===sections-1)faces.push(b.reverse());
 }
 return faces;
}
function curvedCorner(g){
 const steps=[4,8,16,32][g.quality-1],arc=Array.from({length:steps+1},(_,i)=>polar(g.radius,i*Math.PI/(2*steps)));
 return extrude(g.inner?[...arc,[g.radius,g.radius]]:[[0,0],...arc],g.height);
}
function cornerRamp(g){
 const {length:x,width:y,height:z}=g,p=[[0,0,0],[x,0,0],[x,y,0],[0,y,0],[x,y,z]];
 return [[0,3,2,1],[1,2,4],[2,3,4],[0,1,4],[0,4,3]].map(r=>r.map(i=>p[i]));
}
function skewbox(g){
 const section=(x,w,h)=>[[x,-w/2,0],[x,w/2,0],[x,w/2,h],[x,-w/2,h]];
 const a=section(0,g.startWidth,g.startHeight),b=section(g.length,g.endWidth,g.endHeight);
 return [[...a].reverse(),b,...a.map((p,i)=>{const j=(i+1)%4;return [p,a[j],b[j],b[i]]})];
}
window.StudioBlockoutGeometry={shape,bounds,extrude,lengthField,radialRatio,polar};
window.StudioBlockoutShapes={
 tube:shape('圆管','Blockout_Tube',[lengthField('radius','外半径'),lengthField('thickness','管壁厚度'),lengthField('height','高度'),['angle','圆弧角度',1,360],['sections','分段数',3,128,1]],([x,y,z])=>{const radius=Math.min(x,y)/2;return {radius,thickness:radius/4,height:z,angle:360,sections:32}},tube,(g,t,axes,old)=>{const k=radialRatio(t,axes,old);g.radius*=k;g.thickness*=k;g.height=t[2]}),
 curvedCorner:shape('圆弧转角','Blockout_Corner_Curved',[lengthField('radius','转角半径'),lengthField('height','高度'),['inner','内转角',0,1,1],['quality','网格精度',1,4,1]],([x,y,z])=>({radius:Math.min(x,y),height:z,inner:0,quality:3}),curvedCorner,(g,t,axes,old)=>{g.radius*=radialRatio(t,axes,old);g.height=t[2]}),
 cornerRamp:shape('转角斜坡','Blockout_Corner_Ramp',[lengthField('length','长度'),lengthField('width','宽度'),lengthField('height','高度')],([length,width,height])=>({length,width,height}),cornerRamp,(g,[length,width,height])=>Object.assign(g,{length,width,height})),
 skewbox:shape('偏斜盒体','Blockout_Skewbox',[lengthField('length','长度'),lengthField('startWidth','起端宽度'),lengthField('startHeight','起端高度'),lengthField('endWidth','末端宽度'),lengthField('endHeight','末端高度')],([x,y,z])=>({length:x,startWidth:y,startHeight:z,endWidth:y*.65,endHeight:z*.6}),skewbox,(g,t,axes,old)=>{g.length=t[0];for(const key of ['startWidth','endWidth'])g[key]*=t[1]/old[1];for(const key of ['startHeight','endHeight'])g[key]*=t[2]/old[2]})
};
})();
