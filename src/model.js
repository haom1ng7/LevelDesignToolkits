window.StudioModel=(()=>{
'use strict';
const clone=v=>JSON.parse(JSON.stringify(v)),uid=()=> 'o-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const names={plane:'平面',wall:'墙壁',stairs:'楼梯',ladder:'爬梯',spiral:'旋转楼梯',hole:'空洞',route:'路线',text:'文字',marker:'标记',flowNode:'流程符号',flowArrow:'流程箭头'};
const flowSymbols={terminator:'开始/结束',process:'处理',decision:'判断',data:'输入/输出'};
const I=()=>[1,0,0,0,1,0,0,0,1],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,t)=>a.map(v=>v*t),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Whole-ring area preserves orientation even when the first corner is concave.
function faceNormal(points){if(points.length<3)return [0,0,0];const root=points[0],area=points.reduce((n,p,i)=>add(n,cross(sub(p,root),sub(points[(i+1)%points.length],root))),[0,0,0]),length=Math.hypot(...area);return length>1e-8?mul(area,1/length):[0,0,0]}
const mat=(a,p)=>[dot(a.slice(0,3),p),dot(a.slice(3,6),p),dot(a.slice(6,9),p)];
const transpose=a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]];
function product(a,b){const bt=transpose(b),r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(dot(a.slice(i*3,i*3+3),bt.slice(j*3,j*3+3)));return r}
function axisRotation(axis,angle){const l=Math.hypot(...axis)||1,[x,y,z]=mul(axis,1/l),c=Math.cos(angle),s=Math.sin(angle),t=1-c;return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c]}
const floor=(d,o)=>d.floors?.find(f=>f.id===o.floor),origin=(d,o)=>add(o.position||[0,0,0],[0,0,floor(d,o)?.height||0]);
const scaledVector=(o,p)=>o.scale?p.map((v,i)=>v*o.scale[i]):p;
const worldVector=(o,p)=>mat(o.orientation||I(),scaledVector(o,p));
const localVector=(o,p)=>{const v=mat(transpose(o.orientation||I()),p);return o.scale?v.map((n,i)=>n/o.scale[i]):v};
const world=(d,o,p)=>add(origin(d,o),worldVector(o,p)),local=(d,o,p)=>localVector(o,sub(p,origin(d,o)));
const facePoint=(o,p,back=false)=>o.type==='wall'?[p[0],(back?1:-1)*o.thickness/2,p[1]]:[p[0],p[1],back?-o.thickness:0];
const faceLocal=(o,p)=>o.type==='wall'?[p[0],p[2]]:[p[0],p[1]];
const holes=(d,o)=>d.objects.filter(h=>h.type==='hole'&&h.host===o.id&&h.visible!==false);
function inside(q,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function intersect(a,b,c,d){const v=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return v(a,b,c)*v(a,b,d)<-1e-8&&v(c,d,a)*v(c,d,b)<-1e-8}
function simple(p){if(p.length<3)return false;let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1];for(let j=i+1;j<p.length;j++)if(j!==i+1&&!(i===0&&j===p.length-1)&&intersect(a,b,p[j],p[(j+1)%p.length]))return false}return Math.abs(area)>1e-4}
function validHole(d,h){const host=d.objects.find(o=>o.id===h.host);if(!host||!simple(h.points)||!h.points.every(p=>inside(p,host.points)))return false;const crossing=(a,b)=>a.some((p,i)=>b.some((q,j)=>intersect(p,a[(i+1)%a.length],q,b[(j+1)%b.length])));if(crossing(h.points,host.points))return false;return holes(d,host).filter(o=>o.id!==h.id).every(o=>!crossing(h.points,o.points)&&!h.points.some(p=>inside(p,o.points))&&!o.points.some(p=>inside(p,h.points)))}
function validGeometry(d){return d.objects.filter(o=>['plane','wall'].includes(o.type)).every(o=>simple(o.points))&&d.objects.filter(o=>o.type==='hole').every(o=>validHole(d,o))}
// Component labels share one separator and a document-wide name space.
const normalizeName=value=>String(value??'').trim().replace(/\s*[.．。·•・⋅‧…]+\s*/gu,'_').replace(/_+/g,'_');
const numberedName=(prefix,n)=>prefix.replace(/_+$/,'')+'_'+String(n).padStart(3,'0');
function availableName(used,value){
 if(!used.has(value))return value;
 const match=value.match(/^(.*)_(\d+)$/),prefix=match?match[1]:value;let n=match?Number(match[2]):1;
 if(!Number.isSafeInteger(n)||n<0||n>=Number.MAX_SAFE_INTEGER)n=1;
 let name;do{name=numberedName(prefix,++n)}while(used.has(name));return name;
}
function uniqueName(d,value,exclude=[]){const name=normalizeName(value);if(!name)throw Error('组件名称不能为空');return availableName(new Set(d.objects.filter(o=>!exclude.includes(o.id)).map(o=>normalizeName(o.name))),name)}
function renameComponents(d,ids,value){
 const name=normalizeName(value);if(!name)throw Error('组件名称不能为空');const selected=new Set(ids),used=new Set(d.objects.filter(o=>!selected.has(o.id)).map(o=>normalizeName(o.name)));
 for(const o of d.objects)if(selected.has(o.id)){o.name=availableName(used,name);used.add(o.name)}
}
function nextName(d,type,prefix=names[type]||'组件'){
 d.counters=d.counters||{};let n=d.counters[type];if(!Number.isSafeInteger(n)||n<0||n>=Number.MAX_SAFE_INTEGER)n=0;
 const pattern=new RegExp('^'+prefix+'_?(\\d+)$'),used=new Set(d.objects.map(o=>normalizeName(o.name)));
 for(const name of used){const m=name.match(pattern),value=m&&Number(m[1]);if(Number.isSafeInteger(value)&&value<Number.MAX_SAFE_INTEGER)n=Math.max(n,value)}
 let name;do{name=numberedName(prefix,++n)}while(used.has(name));d.counters[type]=n;return name;
}
function derivedName(d,o,action='副本',reserved=new Set()){
 const source=normalizeName(o.name)||names[o.type]||'组件',prefix=normalizeName(source.replace(new RegExp('(?:_'+action+'_?\\d+)+$'),'')+'_'+action),used=new Set([...d.objects.map(o=>normalizeName(o.name)),...reserved]);
 let n=0;const pattern=new RegExp('^'+prefix.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'_(\\d+)$');
 for(const name of used){const m=name.match(pattern),value=m&&Number(m[1]);if(Number.isSafeInteger(value)&&value<Number.MAX_SAFE_INTEGER)n=Math.max(n,value)}
 let name;do{name=numberedName(prefix,++n)}while(used.has(name));reserved.add(name);return name;
}
function normalizeComponentNames(d){
 // Reserve already valid labels first, so a legacy dotted name cannot steal one.
 const used=new Set(d.objects.map(o=>normalizeName(o.name)).filter(Boolean)),claimed=new Set(),ordered=[...d.objects.filter(o=>o.name===normalizeName(o.name)),...d.objects.filter(o=>o.name!==normalizeName(o.name))];
 for(const o of ordered){let name=normalizeName(o.name)||nextName(d,o.type);if(claimed.has(name))name=availableName(used,name);o.name=name;used.add(name);claimed.add(name)}
}
function base(d,type,pos){return {id:uid(),type,name:nextName(d,type),floor:d.activeFloor,position:pos||[600,400,0],orientation:I(),visible:true,locked:false,opacity:1}}
const splineMaxWidth=10000;
const defaultComponentColor='#b0b0b0';
function createObject(d,type,pos){const o=base(d,type,pos);if(['plane','wall','stairs','ladder','spiral','solid'].includes(type))Object.assign(o,{scale:[1,1,1],fill:defaultComponentColor,stroke:'#000000',width:1});if(type==='flowNode')Object.assign(o,{symbol:'process',label:'处理',nodeWidth:152,nodeHeight:72,fill:'#f5f5f7',stroke:'#aeaeb2'});
 if(type==='flowArrow')Object.assign(o,{from:'',to:'',color:'#007aff',width:2.5,headSize:12,arrow:'end',style:'solid',routing:'straight',condition:''});
 if(type==='plane')Object.assign(o,{points:[[-120,-90],[120,-90],[120,90],[-120,90]],thickness:14});
 if(type==='wall')Object.assign(o,{points:[[-120,0],[120,0],[120,180],[-120,180]],thickness:18});
 if(type==='stairs')Object.assign(o,{flights:[{id:uid(),points:[[-45,-110],[45,-110],[45,110],[-45,110]],start:0,end:160,steps:12}],thickness:12});
 if(type==='ladder')Object.assign(o,{span:60,start:0,end:160,rungs:9});
 if(type==='spiral')Object.assign(o,{inner:20,outer:90,start:0,end:160,turns:1,angle:0,direction:1,steps:24,thickness:12});
 if(type==='text')Object.assign(o,{text:'文字',size:22,align:'middle',colorMode:'auto',color:'#24343e',textAngle:0,padding:8,borderWidth:0,borderColor:'#72849b',borderStyle:'solid',glyphWidth:0,glyphColor:'#ffffff'});
 if(type==='marker')Object.assign(o,{text:'1',size:16,r:17,fill:'#ffffff',stroke:'#6c879f',color:'#24343e'});
 if(type==='route')Object.assign(o,{points:[[-100,0,0],[100,0,0]],color:'#668aad',width:5,style:'solid',curve:'smooth',arrow:'end'});
 return o}
function createDocument(type,name){const d={id:uid(),type,name:name||(type==='space'?'空间图':type==='flowchart'?'流程图':'节奏图'),width:1200,height:800,background:'#ffffff',gridVisible:true,objects:[],counters:{}};
 if(type==='flowchart'){d.gridVisible=false;return d}
 if(type==='space'){d.floors=[{id:uid(),name:'Base Floor',height:0,visible:true}];d.activeFloor=d.floors[0].id;d.unit='单位';const p=createObject(d,'plane',[560,430,0]),t=createObject(d,'text',[560,430,0]);t.text='空间';p.group=t.group=uid();d.objects.push(p,t)}else{d.width=1400;d.height=850;d.gridVisible=false;d.curve={title:'游玩节奏',subtitle:'',xAxis:{mode:'stages',title:'游玩阶段',unit:'',min:0,max:10,ticks:[{id:uid(),label:'0',value:0},{id:uid(),label:'5',value:5},{id:uid(),label:'10',value:10}]},yAxis:{title:'强度',min:0,max:1,ticks:[{id:uid(),label:'低',value:0},{id:uid(),label:'中',value:.5},{id:uid(),label:'高',value:1}]},stages:[{id:uid(),label:'阶段1',color:'#8fa9c3'},{id:uid(),label:'阶段2',color:'#94af9c'},{id:uid(),label:'阶段3',color:'#b9a0bb'}],events:[],showBands:true};d.curve.events=d.curve.stages.map((s,i)=>({id:uid(),label:'事件'+(i+1),stage:s.id,fraction:.5,x:(i+.5)/3,y:[.25,.75,.45][i],labelPosition:'above'}))}return d}
function extrude(profile,cutouts,point,depth,owner,faces){const positive=r=>r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0)>0?r:[...r].reverse();profile=positive(profile);cutouts=cutouts.map(positive);const front=profile.map(p=>point(p)),back=front.map(p=>add(p,depth)),h=cutouts.map(r=>r.map(p=>point(p)));faces.push({owner,points:front,holes:h,side:1},{owner,points:[...back].reverse(),holes:h.map(r=>r.map(p=>add(p,depth))),side:.82});for(const ring of [profile,...cutouts.map(r=>[...r].reverse())])for(let i=0;i<ring.length;i++){const a=point(ring[i]),b=point(ring[(i+1)%ring.length]);faces.push({owner,points:[a,add(a,depth),add(b,depth),b],holes:[],side:.73})}}
function box(x,y,z,w,l,h,o,faces){extrude([[x,y],[x+w,y],[x+w,y+l],[x,y+l]],[],p=>[p[0],p[1],z+h],[0,0,-h],o,faces)}
// A collapsed side joins different levels. Re-pair the triangle around its
// shorter intact end so the apex tapers across the run instead of fanning out.
// Keep stored corners and their indices intact for dragging and legacy JSON.
function stairProfile(f){
 const p=f.points,near=(a,b)=>Math.hypot(...sub(a,b))<1e-7;let indices=[0,1,2,3],ends=[0,0,1,1];
 const start=Math.hypot(...sub(p[1],p[0])),end=Math.hypot(...sub(p[2],p[3]));
 if(near(p[1],p[2])){if(start<=end){indices=[0,1,3,3];ends=[0,0,0,1]}else{indices=[0,0,2,3];ends=[0,1,1,1]}}
 else if(near(p[3],p[0])){if(start<=end){indices=[0,1,2,2];ends=[0,0,1,0]}else{indices=[1,1,2,3];ends=[1,0,1,1]}}
 return {points:indices.map(i=>p[i]),ends};
}
// A tread's underside can be a box, a slope following the flight, or filled to the base.
function treadMesh(points,top,base,style,rise,progress){
 const low=points.map((_,i)=>style==='closed'?base:top-rise*(style==='sloped'?2-progress[i]:1));
 const footprint=points.map(([x,y],i)=>({x,y,z:low[i]})).filter((p,i,a)=>{
  const q=a[(i+1)%a.length];return Math.hypot(p.x-q.x,p.y-q.y)>1e-8;
 });
 if(footprint.reduce((sum,p,i)=>{const q=footprint[(i+1)%footprint.length];return sum+p.x*q.y-q.x*p.y},0)<0)footprint.reverse();
 const lower=footprint.map(p=>[p.x,p.y,p.z]),upper=footprint.map(p=>[p.x,p.y,top]);
 // Triangulate varying-height undersides so each rendered face is planar.
 const bottom=style==='sloped'&&lower.length===4?[[lower[0],lower[2],lower[1]],[lower[0],lower[3],lower[2]]]:[[...lower].reverse()];
 return [upper,...bottom,...upper.map((p,i)=>{const j=(i+1)%upper.length;return [p,lower[i],lower[j],upper[j]]})];
}
function geometry(d,o){const faces=[];
 if(['plane','wall'].includes(o.type))extrude(o.points,holes(d,o).map(h=>h.points),p=>facePoint(o,p),o.type==='wall'?[0,o.thickness,0]:[0,0,-o.thickness],o,faces);
 if(o.type==='stairs'){
  o.flights.forEach(f=>{const ps=stairProfile(f).points,lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);if(f.steps===0){const ring=ps.map((p,i)=>[...p,i<2?f.start:f.end]).filter((p,i,a)=>Math.hypot(...sub(p,a[(i+a.length-1)%a.length]))>1e-7);extrude(ring,[],p=>p,[0,0,-o.thickness],o,faces);return}for(let j=0;j<f.steps;j++){const t=j/f.steps,u=(j+1)/f.steps,left=lerp(ps[0],ps[3],t),right=lerp(ps[1],ps[2],t),le=lerp(ps[0],ps[3],u),re=lerp(ps[1],ps[2],u),z=f.start+(f.end-f.start)*u,ring=[left,right,re,le].filter((p,i,a)=>Math.hypot(...sub(p,a[(i+a.length-1)%a.length]))>1e-7);extrude(ring,[],p=>[p[0],p[1],z],[0,0,-o.thickness],o,faces);if(j&&Math.abs(f.end-f.start)>1e-7){const prev=f.start+(f.end-f.start)*t;faces.push({owner:o,points:[[...left,prev],[...right,prev],[...right,z],[...left,z]],holes:[],side:.8})}}});
 }
 if(o.type==='ladder'){const h=Math.max(1,o.end-o.start);box(-o.span/2-3,-3,o.start,6,6,h,o,faces);box(o.span/2-3,-3,o.start,6,6,h,o,faces);for(let j=0;j<=o.rungs;j++)box(-o.span/2,-3,o.start+h*j/o.rungs,o.span,6,5,o,faces)}
 if(o.type==='spiral'){for(let j=0;j<o.steps;j++){const a=(o.angle+o.direction*360*o.turns*j/o.steps)*Math.PI/180,b=(o.angle+o.direction*360*o.turns*(j+1)/o.steps)*Math.PI/180,z=o.start+(o.end-o.start)*(j+1)/o.steps;extrude([[o.inner*Math.cos(a),o.inner*Math.sin(a)],[o.outer*Math.cos(a),o.outer*Math.sin(a)],[o.outer*Math.cos(b),o.outer*Math.sin(b)],[o.inner*Math.cos(b),o.inner*Math.sin(b)]],[],p=>[...p,z],[0,0,-o.thickness],o,faces)}}
 return faces.map(f=>({...f,points:f.points.map(p=>world(d,o,p)),holes:f.holes.map(h=>h.map(p=>world(d,o,p)))}))}
function controls(d,o,view,flightIndex=0){
 if(o.type==='hole'){const host=d.objects.find(x=>x.id===o.host);return o.points.map((p,i)=>({point:world(d,host,facePoint(host,p)),index:i}))}
 if(o.type==='plane')return o.points.map((p,i)=>({point:world(d,o,[...p,0]),index:i}));
 if(o.type==='wall'&&view==='plan'){const u=o.points.map(p=>p[0]),a=Math.min(...u),b=Math.max(...u),t=o.thickness/2;return [[a,-t],[b,-t],[b,t],[a,t]].map((p,i)=>({point:world(d,o,[...p,0]),index:i}))}
 if(o.type==='wall')return o.points.map((p,i)=>({point:world(d,o,facePoint(o,p)),index:i}));
 if(o.type==='stairs'){const f=o.flights[flightIndex]||o.flights[0],{ends}=stairProfile(f);return f.points.map((p,i)=>({point:world(d,o,[...p,ends[i]?f.end:f.start]),index:i}))}
 if(o.type==='ladder')return (view==='plan'?[[0,0,o.start]]:[[0,0,o.start],[0,0,o.end]]).map((p,i)=>({point:world(d,o,p),index:i}));
 if(o.type==='spiral'){const a=o.angle*Math.PI/180;return (view==='plan'?[[0,0,0],[o.outer,0,0],[o.inner,0,0],[o.outer*Math.cos(a),o.outer*Math.sin(a),0]]:[[0,0,o.start],[0,0,o.end]]).map((p,i)=>({point:world(d,o,p),index:i}))}
 if(o.type==='route')return o.points.map((p,i)=>({point:world(d,o,p),index:i}));return [{point:origin(d,o),index:0}]
}
function viewBasis(d,view){const O=[d.width/2,d.height/2,0];if(view.mode==='plan')return {r:[1,0,0],down:[0,1,0],n:[0,0,1],origin:[0,0,0],offset:[0,0]};if(view.face)return view.face;
 if(view.mode==='elevation'){const r=view.side==='left'?[0,1,0]:view.side==='right'?[0,-1,0]:[1,0,0],down=[0,0,-1];return {r,down,n:cross(r,down),origin:O,offset:[d.width/2,d.height*.72]}}
 const a=view.azimuth*Math.PI/180,e=view.elevation*Math.PI/180,r=[Math.cos(a),-Math.sin(a),0],down=[Math.sin(a)*Math.sin(e),Math.cos(a)*Math.sin(e),-Math.cos(e)];return {r,down,n:cross(r,down),origin:[d.width/2,d.height/2,80],offset:[d.width/2,d.height*.57]}
}
function project(p,b){const q=sub(p,b.origin);return [b.offset[0]+dot(q,b.r),b.offset[1]+dot(q,b.down)]}
function unproject(q,b,p,n=b.n){const a=add(b.origin,add(mul(b.r,q[0]-b.offset[0]),mul(b.down,q[1]-b.offset[1]))),den=dot(n,b.n);return Math.abs(den)<1e-7?add(a,mul(b.n,dot(sub(p,a),b.n))):add(a,mul(b.n,dot(sub(p,a),n)/den))}
function normal(o){return mat(o.orientation||I(),o.type==='wall'?[0,1,0]:[0,0,1])}
function rotate(d,ids,axis,angle,pivot){const set=new Set(ids),roots=d.objects.filter(o=>set.has(o.id)&&o.type!=='hole'),R=axisRotation(axis,angle);for(const o of roots){const p=add(pivot,mat(R,sub(origin(d,o),pivot)));o.position=sub(p,[0,0,floor(d,o)?.height||0]);o.orientation=product(R,o.orientation);if(o.type==='text')o.textAngle+=(angle*180/Math.PI)}for(const h of d.objects.filter(o=>set.has(o.id)&&o.type==='hole'&&!set.has(o.host))){const p=h.points.reduce((a,b)=>[a[0]+b[0]/h.points.length,a[1]+b[1]/h.points.length],[0,0]),host=d.objects.find(o=>o.id===h.host),signed=angle*(dot(mat(host.orientation,host.type==='wall'?[0,-1,0]:[0,0,1]),axis)>=0?1:-1),c=Math.cos(signed),s=Math.sin(signed);h.points=h.points.map(q=>[p[0]+(q[0]-p[0])*c-(q[1]-p[1])*s,p[1]+(q[0]-p[0])*s+(q[1]-p[1])*c])}}
function move(d,ids,delta,floorId=null){const set=new Set(ids);if(floorId){d.floors.find(f=>f.id===floorId).height+=delta[2];delta=[delta[0],delta[1],0]}for(const o of d.objects.filter(o=>set.has(o.id)&&o.type!=='hole'&&o.type!=='flowArrow'))o.position=add(o.position,delta);for(const h of d.objects.filter(o=>set.has(o.id)&&o.type==='hole'&&!set.has(o.host))){const host=d.objects.find(o=>o.id===h.host),v=localVector(host,delta),q=faceLocal(host,v);h.points=h.points.map(p=>[p[0]+q[0],p[1]+q[1]])}}
function expand(d,ids){const s=new Set(ids);let changed=true;while(changed){changed=false;for(const o of d.objects)if(s.has(o.id))for(const c of d.objects)if((o.group&&o.group===c.group||c.type==='hole'&&c.host===o.id)&&!s.has(c.id)){s.add(c.id);changed=true}}return [...s]}
function duplicate(d,ids){const s=new Set(ids);for(const h of d.objects)if(h.type==='hole'&&s.has(h.host)||h.type==='flowArrow'&&s.has(h.from)&&s.has(h.to))s.add(h.id);const a=clone(d.objects.filter(o=>s.has(o.id))),map=new Map(a.map(o=>[o.id,uid()])),groups=new Map();for(const o of a){if(o.group&&!groups.has(o.group))groups.set(o.group,uid());o.id=map.get(o.id);o.name=derivedName(d,o);if(o.group)o.group=groups.get(o.group);if(o.type==='hole'&&map.has(o.host))o.host=map.get(o.host);if(o.type==='flowArrow'){o.from=map.get(o.from)||o.from;o.to=map.get(o.to)||o.to;}d.objects.push(o)}return a.map(o=>o.id)}
function migrate(old){if(old.version===3)return old;const p={format:'level-spatial-editor',version:3,documents:[],activeDocument:old.activeDocument};for(const a of old.documents||[]){const d={id:a.id,type:a.pacing?'curve':'space',name:a.name,width:a.width,height:a.height,background:a.background,gridVisible:a.gridVisible??true,objects:[],counters:{},unit:a.unit||'单位'};
 if(a.pacing){const q=a.pacing,stages=[...q.stages].sort((a,b)=>a.start-b.start);d.curve={title:q.title,subtitle:q.subtitle,xAxis:{mode:'numeric',title:'时间',unit:'min',min:0,max:q.duration,ticks:[0,.25,.5,.75,1].map(t=>({id:uid(),label:String(+(q.duration*t).toFixed(2)),value:q.duration*t}))},yAxis:{title:'强度',min:0,max:100,ticks:[0,25,50,75,100].map((v,i)=>({id:uid(),label:['平静','舒缓','紧张','激烈','高潮'][i],value:v}))},stages:stages.map(s=>({id:s.id,label:s.name,color:s.color,start:s.start/q.duration})),events:q.events.map(e=>{let j=0;for(let i=1;i<stages.length;i++)if(e.time>=stages[i].start)j=i;const s=stages[j],end=stages[j+1]?.start??q.duration;return {id:e.id,label:e.label,x:e.time/q.duration,y:e.intensity/100,labelPosition:e.labelPosition,stage:s.id,fraction:Math.max(0,Math.min(1,(e.time-s.start)/(end-s.start)))}}),showBands:true}}
 else{d.floors=clone(a.floors||[{id:uid(),name:'Base Floor',height:0,visible:true}]);d.activeFloor=a.activeFloor||d.floors[0].id}
 const links=new Map();for(const source of a.objects){const o={...clone(source),floor:a.floors?(source.floor||d.activeFloor):d.activeFloor,orientation:I(),position:[source.x||0,source.y||0,0]};if(o.points){const center=o.points.reduce((c,v)=>[c[0]+v[0]/o.points.length,c[1]+v[1]/o.points.length],[0,0]);o.position=[...center,0];o.points=o.points.map(v=>sub([...v,0],[...center,0]));if(o.type==='plane'){o.points=o.points.map(v=>v.slice(0,2));o.thickness=o.thickness||14;for(const ring of o.holes||[]){const h={...base(d,'hole'),host:o.id,floor:o.floor,points:ring.map(v=>[v[0]-center[0],v[1]-center[1]])};d.objects.push(h)}delete o.holes}}
 if(o.type==='text')Object.assign(o,{align:o.anchor||'start',colorMode:o.colorRole==='ink'?'auto':'manual',textAngle:0,padding:8,borderWidth:0,borderColor:'#72849b',borderStyle:'solid',glyphWidth:0,glyphColor:'#ffffff'});if(o.parent){let g=links.get(o.parent);if(!g){g=uid();links.set(o.parent,g)}o.group=g;delete o.parent}delete o.x;delete o.y;d.objects.push(o)}for(const [id,g] of links){const o=d.objects.find(o=>o.id===id);if(o)o.group=g}p.documents.push(d)}return p}
function validateFlowchart(d){
  const inRange=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
  if(d.curve||d.floors||d.gridSize!==undefined&&(!Number.isInteger(d.gridSize)||!inRange(d.gridSize,1,10000)))throw Error('流程图数据不正确');
  const nodes=new Set(d.objects.filter(o=>o.type==='flowNode').map(o=>o.id));
  const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
  for(const o of d.objects){
   if(o.type==='flowNode'){
    if(!Object.hasOwn(flowSymbols,o.symbol)||typeof o.label!=='string'||o.label.length>500||!inRange(o.nodeWidth,40,2048)||!inRange(o.nodeHeight,32,2048)||!color(o.fill)||!color(o.stroke))throw Error('流程符号的类型、文字、尺寸或颜色不正确');
   }else if(o.type==='flowArrow'){
    if(o.from===o.to||!nodes.has(o.from)||!nodes.has(o.to))throw Error('箭头须连接本图中两个不同的符号');
    if(!color(o.color)||!inRange(o.width,.5,16)||!inRange(o.headSize,4,48)||!['solid','dashed','dotted'].includes(o.style)||!['start','end','both','none'].includes(o.arrow)||!['straight','elbow'].includes(o.routing)||typeof o.condition!=='string'||o.condition.length>2000)throw Error('流程箭头的参数或条件不正确');
   }else throw Error('流程图只接受流程符号和箭头');
  }
 }
function validate(input){if(!input||!['level-spatial-editor','thunder-temple-spatial-editor'].includes(input.format)||![1,2,3].includes(input.version)||!Array.isArray(input.documents)||input.documents.length>30)throw Error('不是关卡设计工具箱工程');const p=migrate(clone(input)),num=v=>Number.isFinite(v)&&Math.abs(v)<1e6,id=v=>typeof v==='string'&&/^[\w-]+$/.test(v),color=v=>/^#[0-9a-f]{6}$/i.test(v),vec=v=>Array.isArray(v)&&v.length===3&&v.every(num),ring=r=>Array.isArray(r)&&r.length>=3&&r.length<=2000&&r.every(v=>Array.isArray(v)&&v.length===2&&v.every(num)),seen=new Set();
 for(const d of p.documents){if(!id(d.id)||seen.has(d.id)||!['space','curve','flowchart'].includes(d.type)||typeof d.name!=='string'||!num(d.width)||!num(d.height)||d.width<300||d.height<300||d.width>4096||d.height>4096||!color(d.background)||!Array.isArray(d.objects)||d.objects.length>3000)throw Error('图稿数据不正确');seen.add(d.id);if(d.type==='space'){if(!Array.isArray(d.floors)||!d.floors.length||d.floors.length>30)throw Error('楼层数据不正确');const fs=new Set();for(const f of d.floors){if(!id(f.id)||fs.has(f.id)||typeof f.name!=='string'||!num(f.height))throw Error('楼层数据不正确');fs.add(f.id)}if(!fs.has(d.activeFloor))d.activeFloor=d.floors[0].id}
 if(d.type==='flowchart')validateFlowchart(d);
 const ids=new Set();for(const o of d.objects){if((d.type==='flowchart')!==['flowNode','flowArrow'].includes(o.type)||!id(o.id)||ids.has(o.id)||!names[o.type]||typeof o.name!=='string'||!num(o.opacity)||o.opacity<0||o.opacity>1||!vec(o.position)||!Array.isArray(o.orientation)||o.orientation.length!==9||!o.orientation.every(num))throw Error('组件数据不正确');if(['plane','wall','stairs','ladder','spiral','solid'].includes(o.type)){if(o.scale===undefined)o.scale=[1,1,1];if(!vec(o.scale)||o.scale.some(v=>Math.abs(v)<1e-6))throw Error('缩放倍率须为有限且非零的数值')}ids.add(o.id);if(d.floors&&!d.floors.some(f=>f.id===o.floor))throw Error('组件所属楼层不存在');if(o.group&&!id(o.group))throw Error('编组不正确');for(const k of ['fill','stroke','color','borderColor','glyphColor'])if(o[k]!==undefined&&!color(o[k]))throw Error('颜色不正确');if(['plane','wall','hole'].includes(o.type)&&!ring(o.points))throw Error('轮廓不正确');if(['plane','wall'].includes(o.type)&&(!num(o.thickness)||o.thickness<=0||!color(o.fill)||!color(o.stroke)))throw Error('实体属性不正确');if(o.type==='stairs'&&(!Array.isArray(o.flights)||!o.flights.length||o.flights.length>20||o.flights.some(f=>!ring(f.points)||f.points.length!==4||!num(f.start)||!num(f.end)||!Number.isInteger(f.steps)||f.steps<0||f.steps>100)))throw Error('楼梯数据不正确');if(o.type==='ladder'&&(!num(o.span)||o.span<5||!num(o.start)||!num(o.end)||o.end<=o.start||!Number.isInteger(o.rungs)||o.rungs<2||o.rungs>200))throw Error('爬梯数据不正确');if(o.type==='spiral'&&(!num(o.inner)||!num(o.outer)||o.inner<0||o.outer<=o.inner||!num(o.turns)||o.turns<=0||o.turns>8||!Number.isInteger(o.steps)||o.steps<3||o.steps>200||!num(o.start)||!num(o.end)||o.end<=o.start))throw Error('旋转楼梯数据不正确');if(o.splineHandles!==undefined&&(o.type!=='route'||!Array.isArray(o.splineHandles)||o.splineHandles.length!==o.points?.length||o.splineHandles.some(h=>!h||!vec(h.in)||!vec(h.out))||!num(o.width)||o.width<.5||o.width>splineMaxWidth))throw Error('样条线控制柄或线宽不正确');if(o.type==='route'&&(!Array.isArray(o.points)||o.points.length<2||!o.points.every(vec)||!color(o.color)||!['smooth','straight'].includes(o.curve)||!['solid','dashed','dotted'].includes(o.style)||!['start','end','both','none'].includes(o.arrow)))throw Error('路线数据不正确');if(['text','marker'].includes(o.type)&&(typeof o.text!=='string'||!num(o.size)||o.size<8||o.size>200))throw Error('文字数据不正确')}
 for(const h of d.objects.filter(o=>o.type==='hole')){const host=d.objects.find(o=>o.id===h.host);if(!host||!['plane','wall'].includes(host.type)||host.floor!==h.floor||!validHole(d,h))throw Error('空洞归属或轮廓不正确')}
 if(d.type==='curve'){const c=d.curve;if(!c||typeof c.title!=='string'||typeof c.subtitle!=='string'||!Array.isArray(c.stages)||!c.stages.length||c.stages.length>50||!Array.isArray(c.events)||c.events.length>500)throw Error('曲线数据不正确');for(const axis of [c.xAxis,c.yAxis]){if(!axis||typeof axis.title!=='string'||!num(axis.min)||!num(axis.max)||axis.max<=axis.min||!Array.isArray(axis.ticks)||axis.ticks.length<2||axis.ticks.length>50||axis.ticks.some(t=>!id(t.id)||typeof t.label!=='string'||!num(t.value)||t.value<axis.min||t.value>axis.max)||new Set(axis.ticks.map(t=>t.value)).size!==axis.ticks.length)throw Error('坐标轴刻度不正确')}if(!['numeric','stages'].includes(c.xAxis.mode)||c.stages.some(s=>!id(s.id)||typeof s.label!=='string'||!color(s.color)))throw Error('阶段不正确');if(c.events.some(e=>!id(e.id)||typeof e.label!=='string'||!num(e.x)||!num(e.y)||e.x<0||e.x>1||e.y<0||e.y>1||!c.stages.some(s=>s.id===e.stage)||!num(e.fraction)||e.fraction<0||e.fraction>1))throw Error('事件不正确')}
 }p.format='level-spatial-editor';p.version=3;return p}
return {defaultComponentColor,splineMaxWidth,flowSymbols,faceNormal,treadMesh,stairProfile,clone,uid,names,I,add,sub,mul,dot,cross,mat,transpose,product,axisRotation,origin,worldVector,localVector,world,local,facePoint,faceLocal,normal,floor,holes,inside,simple,validHole,validGeometry,normalizeName,uniqueName,renameComponents,normalizeComponentNames,nextName,derivedName,createObject,createDocument,geometry,controls,viewBasis,project,unproject,rotate,move,expand,duplicate,validate};
})();
