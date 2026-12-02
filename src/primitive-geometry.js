// Basic volumes use the existing solid boundary format in every view and export.
(()=>{
'use strict';const M=window.StudioModel;
const names={cube:'盒体',cone:'锥体',cylinder:'圆柱体',sphere:'球体',ramp:'斜坡',doorway:'门洞'},templates=new Map();
const shapes={...window.StudioBlockoutShapes,...window.StudioBlockoutBuildings};
const actors={cube:'Blockout_Box',cylinder:'Blockout_Cylinder',cone:'Blockout_Cone',sphere:'Blockout_Sphere',ramp:'Blockout_Ramp',doorway:'Blockout_Doorway',stairs:'Blockout_Stairs_Linear'};
for(const [key,shape] of Object.entries(shapes)){names[key]=shape.name;actors[key]=shape.actor}
function validateShape(shape,g){
 for(const [key,label,min,max,step] of shape.fields){
  const v=g[key];
  if(!Number.isFinite(v)||v<(min??-1e6)||v>(max??1e6)||step===1&&!Number.isInteger(v))throw Error(label+'超出有效范围');
 }
}
function template(kind,quality=3,hemisphere=false){
 if(!Number.isInteger(quality)||quality<1||quality>4)throw Error('网格精度应为 1 至 4');
 const key=[kind,quality,hemisphere].join(':');
 if(templates.has(key))return templates.get(key);
 if(!Object.hasOwn(names,kind))throw Error('不支持的立体形体');
 const mesh=[],segments=[8,16,32,64][quality-1],ring=z=>Array.from({length:segments},(_,i)=>{const a=i*Math.PI*2/segments;return [.5+.5*Math.cos(a),.5+.5*Math.sin(a),z]}),join=(a,b)=>{for(let i=0;i<segments;i++){const j=(i+1)%segments;mesh.push([a[i],a[j],b[j],b[i]])}};
 if(kind==='ramp'){
  const p=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[1,0,1],[1,1,1]];
  return [[0,3,2,1],[1,2,5,4],[0,1,4],[3,5,2],[0,4,5,3]].map(face=>face.map(i=>p[i]));
 }else if(kind==='cube'){
  const p=Array.from({length:8},(_,n)=>[0,1,2].map(i=>(n>>i)&1));
  for(const face of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])mesh.push(face.map(i=>p[i]));
 }else if(kind==='sphere'){
  const rings=Array.from({length:segments/2-1},(_,j)=>{const a=(j+1)*Math.PI/(segments/2),r=Math.sin(a)/2,z=(1-Math.cos(a))/2;return ring(z).map(p=>[.5+(p[0]-.5)*r*2,.5+(p[1]-.5)*r*2,z])});
  for(let i=0;i<segments;i++){const j=(i+1)%segments;mesh.push([[.5,.5,0],rings[0][j],rings[0][i]],[rings.at(-1)[i],rings.at(-1)[j],[.5,.5,1]])}
  for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i]);
 }else{
  const bottom=ring(0);mesh.push(bottom);
  if(kind==='cylinder'){const top=ring(1);mesh.push(top);join(bottom,top)}
  else for(let i=0;i<segments;i++)mesh.push([bottom[i],bottom[(i+1)%segments],[.5,.5,1]]);
 }
 // All faces point outwards, including caps and poles; shared edges stay closed.
 for(const face of mesh){const center=M.mul(face.reduce(M.add,[0,0,0]),1/face.length);if(M.dot(M.faceNormal(face),M.sub(center,[.5,.5,.5]))<0)face.reverse()}
 if(kind==='sphere'&&hemisphere){
  const upper=mesh.filter(r=>r.every(p=>p[2]>=.5-1e-8)).map(r=>r.map(([x,y,z])=>[x,y,Math.max(0,(z-.5)*2)]));
  upper.push(ring(0).reverse());templates.set(key,upper);return upper;
 }
 templates.set(key,mesh);return mesh;
}
// Extrude a single concave wall section so the passage has an open sill.
function doorwayMesh([depth,length,height],opening){
 const width=opening.width,top=opening.height,left=(length-width)/2,right=left+width;
 if(!Number.isFinite(width)||!Number.isFinite(top)||width<=0||width>=length||top<=0||top>=height)throw Error('门洞宽高须为正数并小于墙体宽高');
 const outline=[[0,0],[left,0],[left,top],[right,top],[right,0],[length,0],[length,height],[0,height]];
 const front=outline.map(([x,z])=>[x,0,z]),back=outline.map(([x,z])=>[x,depth,z]);
 const faces=[front,[...back].reverse(),...front.map((p,i)=>{const j=(i+1)%front.length;return [front[j],p,back[i],back[j]]})];
 return faces.map(r=>r.map(([y,x,z])=>[x,y,z]).reverse());
}
function primitiveMesh(kind,size,opening,quality=3,hemisphere=false){
 if(!Array.isArray(size)||size.length!==3||size.some(v=>!Number.isFinite(v)||v<=0||v>=1e6))throw Error('形体尺寸须为有效的正数');
 if(shapes[kind])return shapes[kind].mesh(shapes[kind].defaults(size));
 if(kind==='doorway'){
  const g=shapeParameters(kind,size);return doorwayMesh(size,opening??doorOpening(g));
 }
 return template(kind,quality,hemisphere).map(r=>r.map(p=>p.map((v,i)=>v*size[i])));
}
function shapeParameters(kind,size){
 if(shapes[kind])return shapes[kind].defaults(size);
 const [x,y,z]=size;
 if(kind==='sphere')return {radius:x/2};
 if(kind==='cylinder'||kind==='cone')return {radius:x/2,height:z};
 if(kind==='doorway')return {size:[...size],sideThickness:Math.min(50,y/4),topThickness:Math.min(50,z/4)};
 return {size:[...size]};
}
function doorOpening(g){return {width:g.size[1]-2*g.sideThickness,height:g.size[2]-g.topThickness}}
function primitiveSize(o){
 const g=o.geometry;
 if(shapes[o.primitive])return shapes[o.primitive].size(g);
 if(g.size)return [...g.size];
 const diameter=g.radius*2;
 return [diameter,diameter,o.primitive==='sphere'?(g.hemisphere?g.radius:diameter):g.height];
}
// A topology edit uses the equivalent native extruded contour, inside its history transaction.
function extrudedHost(o){
 if(!o.geometry||!['cube','cylinder'].includes(o.primitive))return o;
 const [x,y,h]=primitiveSize(o),host={...o,type:'plane',points:[[0,0],[x,0],[x,y],[0,y]],thickness:h,position:M.add(o.position,M.worldVector(o,[0,0,h]))};
 if(o.primitive==='cylinder')host.shape='ellipse';
 delete host.geometry;delete host.primitive;return host;
}
const generated=new WeakMap();
function solidMesh(o){
 if(!o.geometry)return o.mesh;
 const g=o.geometry,shape=shapes[o.primitive],key=JSON.stringify([o.primitive,g]);
 let entry=generated.get(o);
 if(entry?.key!==key){
  if(shape)validateShape(shape,g);
  const mesh=shape?shape.mesh(g):primitiveMesh(o.primitive,primitiveSize(o),o.primitive==='doorway'?doorOpening(g):undefined,g.quality,g.hemisphere);
  entry={key,mesh};generated.set(o,entry);
 }
 return entry.mesh;
}
M.createPrimitive=(d,kind,position,size=(['doorway','window'].includes(kind)?[50,200,250]:[100,100,100]))=>{
 if(d?.type!=='space'||!Object.hasOwn(names,kind))throw Error('立体形体仅支持空间图');
 const o=M.createObject(d,'solid',position);
 Object.assign(o,{name:M.nextName(d,kind,names[kind]),primitive:kind,geometry:shapeParameters(kind,size),scale:[1,1,1],width:1});

 solidMesh(o);delete o.mesh;return o;
};
Object.assign(M,{primitiveNames:names,blockoutShapes:shapes,blockoutActors:actors,primitiveMesh,primitiveSize,doorOpening,solidMesh,extrudedHost});
// Recover only exact template instances. Hand-edited legacy meshes keep their vertices.
const validate=M.validate;
M.validate=input=>{
 const project=validate(input);
 for(const d of project.documents)for(const o of d.objects){
  if(o.type!=='solid'||o.geometry||o.freeVertices||!Object.hasOwn(names,o.primitive)||!o.mesh)continue;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const face of o.mesh)for(const p of face)p.forEach((v,i)=>{min[i]=Math.min(min[i],v);max[i]=Math.max(max[i],v)});
  const size=M.sub(max,min);
  if(size.some(v=>v<=0||v>=1e6))continue;
  // An old elliptical cylinder or stretched sphere has independent mesh dimensions.
  if(['cylinder','cone','sphere'].includes(o.primitive)&&Math.abs(size[0]-size[1])>1e-7||o.primitive==='sphere'&&Math.abs(size[0]-size[2])>1e-7)continue;
  const mesh=primitiveMesh(o.primitive,size);
  if(mesh.length!==o.mesh.length||!mesh.every((r,f)=>r.length===o.mesh[f].length&&r.every((p,j)=>p.every((v,i)=>Math.abs(v+min[i]-o.mesh[f][j][i])<1e-7))))continue;
  o.position=M.add(o.position,M.worldVector(o,min));o.geometry=shapeParameters(o.primitive,size);delete o.mesh;
 }
 return project;
};
})();
