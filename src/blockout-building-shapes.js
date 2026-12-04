// Architectural Blockout Actors, generated in local coordinates.
(()=>{
'use strict';
const {shape,extrude,lengthField,radialRatio,polar}=window.StudioBlockoutGeometry;
function windowMesh(g){
 const {outerWidth,outerHeight,depth,sideThickness:s,topThickness:t,bottomThickness:b}=g;
 const w=outerWidth-2*s,h=outerHeight-t-b;
 if(w<=0||h<=0)throw Error('窗框厚度须小于外框尺寸，并保留有效窗洞');
 const rect=(x,z,width,height)=>[[x,0,z],[x+width,0,z],[x+width,0,z+height],[x,0,z+height]];
 const outer=rect(0,0,w+2*s,h+t+b),inner=rect(s,b,w,h),back=p=>[p[0],depth,p[2]],faces=[];
 for(let i=0;i<4;i++){
  const j=(i+1)%4,front=[outer[i],outer[j],inner[j],inner[i]];
  faces.push(front,front.map(back).reverse(),[outer[j],outer[i],back(outer[i]),back(outer[j])],[inner[i],inner[j],back(inner[j]),back(inner[i])]);
 }
 return faces.map(r=>r.map(([y,x,z])=>[x,y,z]).reverse());
}
function box(x0,y0,z0,x1,y1,z1){
 return extrude([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z1-z0).map(r=>r.map(([x,y,z])=>[x,y,z+z0]));
}
// Keep closed pieces available to booleans; the display mesh uses their original face order.
function compoundShape(name,actor,fields,defaults,buildParts,resize){
 const result=shape(name,actor,fields,defaults,g=>buildParts(g).flat(),resize);
 result.parts=g=>{
  const parts=buildParts(g),{min}=window.StudioBlockoutGeometry.bounds(parts.flat());
  return parts.map(mesh=>mesh.map(r=>r.map(p=>window.StudioModel.sub(p,min))));
 };
 return result;
}
function railingMesh(g){
 const {sections:n,sectionLength:l,width:w,height:h,skewElevation:rise}=g;
 const length=l*n,post=Math.min(w,l/4),rail=Math.min(w,h/4);
 const panel=(x0,x1,z0,z1)=>box(x0,0,z0,x1,w,z1).map(r=>r.map(([x,y,z])=>[x,y,z+rise*x/length]));
 const parts=[];
 for(let i=0;i<n;i++){
  const x=i*l,end=(i+1)*l,stop=end-(i===n-1&&g.endPole?post:0);
  parts.push(panel(x,x+post,0,h));
  parts.push(panel(x+post,stop,g.closed?0:h-rail,h));
 }
 if(g.endPole)parts.push(panel(length-post,length,0,h));
 return parts;
}
function manualStairs(g){
 const parts=[];
 for(let i=0;i<g.steps;i++){
  const x=i*(g.stepDepth+g.depthSpacing),z=i*(g.stepHeight+g.heightSpacing);
  const run=x+g.stepDepth,ring=[[x,0],[run,0],[run,g.stepWidth],[x,g.stepWidth]],style=['box','sloped','closed'][g.stairsType];
  parts.push(window.StudioModel.treadMesh(ring,z+g.stepHeight,0,style,g.stepHeight,[0,1,1,0]));
 }
 return parts;
}
function curvedStairs(g){
 const stepHeight=g.stairsHeight/g.steps,style=['box','sloped','closed'][g.stairsType];
 const parts=[],outer=g.innerRadius+g.stepWidth,total=g.angle*Math.PI/180,dir=g.counterClockwise?1:-1;
 for(let i=0;i<g.steps;i++){
  const faces=[];
  const a=dir*total*i/g.steps,b=dir*total*(i+1)/g.steps,n=Math.ceil(Math.abs(b-a)/(Math.PI/16));
  for(let j=0;j<n;j++){
   const lo=a+(b-a)*j/n,hi=a+(b-a)*(j+1)/n;
   const ring=[polar(g.innerRadius,lo),polar(outer,lo),polar(outer,hi),polar(g.innerRadius,hi)];
   const progress=[j/n,j/n,(j+1)/n,(j+1)/n];
   const cell=window.StudioModel.treadMesh(ring,(i+1)*stepHeight,0,style,stepHeight,progress);
   // Adjacent sectors within this tread share end faces. Keep just its boundary.
   if(n>1){
    const nearRay=(p,angle)=>Math.abs(p[0]*Math.sin(angle)-p[1]*Math.cos(angle))<1e-7;
    faces.push(...cell.filter(r=>!(j>0&&r.every(p=>nearRay(p,lo))||j<n-1&&r.every(p=>nearRay(p,hi)))));
   }else faces.push(...cell);
  }
  parts.push(faces);
 }
 return parts;
}
const count=['steps','踏步数量',1,100,1],stairsType=['stairsType','楼梯样式',0,2,1];
window.StudioBlockoutBuildings={
 window:shape('窗洞','Blockout_Window',[
  lengthField('depth','墙厚 X'),lengthField('outerWidth','外框总宽 Y'),lengthField('outerHeight','外框总高 Z'),
  lengthField('sideThickness','侧框厚度'),lengthField('topThickness','上框厚度'),lengthField('bottomThickness','下框厚度')
 ],([x,y,z])=>({depth:x,outerWidth:y,outerHeight:z,sideThickness:Math.min(50,y/4),topThickness:Math.min(50,z/5),bottomThickness:Math.min(100,z*.4)}),
 windowMesh,(g,t)=>{g.depth=t[0];g.outerWidth=Math.max(2*g.sideThickness+.01,t[1]);g.outerHeight=Math.max(g.topThickness+g.bottomThickness+.01,t[2])}),
 railing:compoundShape('栏杆','Blockout_Railing',[['sections','栏杆段数',1,100,1],lengthField('sectionLength','单段长度'),lengthField('width','栏杆厚度'),lengthField('height','栏杆高度'),['skewElevation','端点高差',-99999,99999],['endPole','末端立柱',0,1,1],['closed','封闭栏板',0,1,1]],([x,y,z])=>({sections:3,sectionLength:x/3,width:y,height:z,skewElevation:0,endPole:1,closed:0}),railingMesh,(g,t,axes,old)=>{g.sectionLength=t[0]/g.sections;g.width=t[1];g.height*=t[2]/old[2];g.skewElevation*=t[2]/old[2]}),
 manualStairs:compoundShape('手动直梯','Blockout_Stairs_Linear_Manual',[count,stairsType,lengthField('stepWidth','踏步宽度'),lengthField('stepHeight','踏步高度'),lengthField('stepDepth','踏步深度'),['depthSpacing','踏步深度间距',0,99999],['heightSpacing','踏步高度间距',0,99999]],([x,y,z])=>({steps:10,stairsType:0,stepWidth:y,stepHeight:z/10,stepDepth:x/10,depthSpacing:0,heightSpacing:0}),manualStairs,(g,t,axes,old)=>{g.stepWidth=t[1];g.stepDepth*=t[0]/old[0];g.depthSpacing*=t[0]/old[0];g.stepHeight*=t[2]/old[2];g.heightSpacing*=t[2]/old[2]}),
 curvedStairs:compoundShape('弧形楼梯','Blockout_Stairs_Curved',[count,stairsType,['innerRadius','内半径',0,99999],lengthField('stepWidth','踏步宽度'),lengthField('stairsHeight','楼梯总高度'),['angle','楼梯转角',1,360],['counterClockwise','逆时针',0,1,1]],([x,y,z])=>{const r=Math.min(x,y);return {steps:10,stairsType:0,innerRadius:r/3,stepWidth:r*2/3,stairsHeight:z,angle:90,counterClockwise:1}},curvedStairs,(g,t,axes,old)=>{const k=radialRatio(t,axes,old);g.innerRadius*=k;g.stepWidth*=k;g.stairsHeight*=t[2]/old[2]})
};
})();
