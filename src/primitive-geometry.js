// Basic volumes use the existing solid boundary format in every view and export.
(()=>{
'use strict';const M=window.StudioModel;
const names={cube:'立方体',cone:'锥体',cylinder:'圆柱体',sphere:'球体'},templates=new Map();
function template(kind){
 if(templates.has(kind))return templates.get(kind);
 if(!Object.hasOwn(names,kind))throw Error('不支持的立体形体');
 const mesh=[],segments=32,ring=z=>Array.from({length:segments},(_,i)=>{const a=i*Math.PI*2/segments;return [.5+.5*Math.cos(a),.5+.5*Math.sin(a),z]}),join=(a,b)=>{for(let i=0;i<segments;i++){const j=(i+1)%segments;mesh.push([a[i],a[j],b[j],b[i]])}};
 if(kind==='cube'){
  const p=Array.from({length:8},(_,n)=>[0,1,2].map(i=>(n>>i)&1));
  for(const face of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])mesh.push(face.map(i=>p[i]));
 }else if(kind==='sphere'){
  const rings=Array.from({length:15},(_,j)=>{const a=(j+1)*Math.PI/16,r=Math.sin(a)/2,z=(1-Math.cos(a))/2;return ring(z).map(p=>[.5+(p[0]-.5)*r*2,.5+(p[1]-.5)*r*2,z])});
  for(let i=0;i<segments;i++){const j=(i+1)%segments;mesh.push([[.5,.5,0],rings[0][j],rings[0][i]],[rings.at(-1)[i],rings.at(-1)[j],[.5,.5,1]])}
  for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i]);
 }else{
  const bottom=ring(0);mesh.push(bottom);
  if(kind==='cylinder'){const top=ring(1);mesh.push(top);join(bottom,top)}
  else for(let i=0;i<segments;i++)mesh.push([bottom[i],bottom[(i+1)%segments],[.5,.5,1]]);
 }
 // All faces point outwards, including caps and poles; shared edges stay closed.
 for(const face of mesh){const center=M.mul(face.reduce(M.add,[0,0,0]),1/face.length);if(M.dot(M.faceNormal(face),M.sub(center,[.5,.5,.5]))<0)face.reverse()}
 templates.set(kind,mesh);return mesh;
}
function primitiveMesh(kind,size){
 if(!Array.isArray(size)||size.length!==3||size.some(v=>!Number.isFinite(v)||v<1||v>=1e6))throw Error('形体尺寸须为有效的正数');
 return template(kind).map(r=>r.map(p=>p.map((v,i)=>v*size[i])));
}
M.createPrimitive=(d,kind,position,size=[100,100,100])=>{
 if(d?.type!=='space'||!Object.hasOwn(names,kind))throw Error('立体形体仅支持空间图');
 const mesh=primitiveMesh(kind,size),o=M.createObject(d,'solid',position);
 Object.assign(o,{name:M.nextName(d,kind,names[kind]),primitive:kind,mesh,width:1});return o;
};
Object.assign(M,{primitiveNames:names,primitiveMesh});
})();
