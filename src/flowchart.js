// The graph stores node IDs. All drawn and pickable geometry derives from those IDs.
window.StudioFlow=(()=>{
 'use strict';
 const M=window.StudioModel,R=window.StudioRender;
 const directions={top:[0,-1],right:[1,0],bottom:[0,1],left:[-1,0]};
 function ports(o){
  const [x,y]=o.position,w=o.nodeWidth/2,h=o.nodeHeight/2,inset=o.symbol==='data'?Math.min(w*.3,h*.55):0;
  return {left:[x-w+inset/2,y],right:[x+w-inset/2,y],top:[x,y-h],bottom:[x,y+h]};
 }
 function outline(o){
  const [x,y]=o.position,w=o.nodeWidth/2,h=o.nodeHeight/2;
  if(o.symbol==='decision')return [[x,y-h],[x+w,y],[x,y+h],[x-w,y]];
  if(o.symbol==='data'){const inset=Math.min(w*.3,h*.55);return [[x-w+inset,y-h],[x+w,y-h],[x+w-inset,y+h],[x-w,y+h]]}
  const r=Math.min(w,h,o.symbol==='terminator'?Infinity:12),points=[];
  for(const [cx,cy,start] of [[x+w-r,y-h+r,-90],[x+w-r,y+h-r,0],[x-w+r,y+h-r,90],[x-w+r,y-h+r,180]]){
   for(let i=0;i<=8;i++){const a=(start+90*i/8)*Math.PI/180;points.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}
  }
  return points.filter((p,i)=>Math.hypot(...M.sub(p,points[(i+points.length-1)%points.length]))>1e-8);
 }
 function connection(a,b,routing){
  const dx=b.position[0]-a.position[0],dy=b.position[1]-a.position[1];
  const horizontal=Math.abs(dx)/(a.nodeWidth+b.nodeWidth)>=Math.abs(dy)/(a.nodeHeight+b.nodeHeight);
  const direction=horizontal?(dx>=0?'right':'left'):(dy>=0?'bottom':'top'),opposite={right:'left',left:'right',bottom:'top',top:'bottom'};
  const start=ports(a)[direction],end=ports(b)[opposite[direction]];
  if(routing==='straight')return [start,end];
  const axis=horizontal?0:1,mid=(start[axis]+end[axis])/2,first=start.slice(),last=end.slice();first[axis]=last[axis]=mid;
  return [start,first,last,end].filter((p,i,ps)=>!i||Math.hypot(...M.sub(p,ps[i-1]))>1e-8);
 }
 function arrowHead(tip,near,size){
  const delta=M.sub(tip,near),length=Math.hypot(...delta);
  if(length<.01)return [];
  const v=M.mul(delta,Math.min(size,length*.48)/length),base=M.sub(tip,v),side=[-v[1]*.46,v[0]*.46];
  return [tip,M.add(base,side),M.sub(base,side)];
 }
 function nodeShape(o){
  const [x,y]=o.position,w=o.nodeWidth,h=o.nodeHeight;
  if(o.symbol==='decision'||o.symbol==='data')return '<path d="'+R.path(outline(o),true)+'"/>';
  const radius=Math.min(w/2,h/2,o.symbol==='terminator'?Infinity:12);
  return '<rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+radius+'"/>';
 }
 function renderNode(o){
  const [x,y]=o.position,ink=R.contrast(o.fill)==='#ffffff'?'#ffffff':'#1d1d1f';
  const available=o.nodeWidth*(o.symbol==='decision'?.57:.80),font=Math.min(18,o.nodeHeight*.34);
  const measured=R.textLayout({text:o.label,size:font,align:'middle',font:R.diagramFont,weight:550},[x,y]).w;
  const length=measured>available?' textLength="'+available+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<g data-object="'+o.id+'" opacity="'+o.opacity+'"><g fill="'+o.fill+'" stroke="'+o.stroke+'" stroke-width="1.6" stroke-linejoin="round">'+nodeShape(o)+'</g><text x="'+x+'" y="'+(y+font*.34)+'" text-anchor="middle" font-size="'+font+'" font-weight="550" fill="'+ink+'"'+length+'>'+R.esc(o.label)+'</text></g>';
 }
 function addArrow(d,s,o,from,to){
  const line=connection(from,to,o.routing),heads=[];
  if(line.length>1){
   if(['start','both'].includes(o.arrow))heads.push(arrowHead(line[0],line[1],o.headSize));
   if(['end','both'].includes(o.arrow))heads.push(arrowHead(line.at(-1),line.at(-2),o.headSize));
  }
  const dash={solid:'',dashed:'8 6',dotted:'1 5'}[o.style],path=R.path(line);
  let html='<path d="'+path+'" fill="none" stroke="'+o.color+'" stroke-width="'+o.width+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+(dash||'none')+'"/>';
  for(const h of heads)if(h.length){html+='<path d="'+R.path(h,true)+'" fill="'+o.color+'"/>';s.hits.push({id:o.id,poly:h})}
  s.hits.push({id:o.id,line});s.outlines.set(o.id,{line,heads});
  const labels=o.condition.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(labels.length){
   const p=M.mul(M.add(line[0],line.at(-1)),.5),size=14,lineHeight=19;
   const width=Math.max(...labels.map(label=>R.textLayout({text:label,size,font:R.diagramFont},p).w))+16,height=labels.length*lineHeight+4;
   const x=p[0]-width/2,y=p[1]-height/2,ink=R.contrast(d.background)==='#ffffff'?'#f5f5f7':'#3a3a3c';
   html+='<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="7" fill="'+d.background+'"/><text text-anchor="middle" font-size="'+size+'" fill="'+ink+'">'+labels.map((label,i)=>'<tspan x="'+p[0]+'" y="'+(y+16+i*lineHeight)+'">'+R.esc(label)+'</tspan>').join('')+'</text>';
   s.hits.push({id:o.id,poly:[[x,y],[x+width,y],[x+width,y+height],[x,y+height]]});
  }
  return '<g data-object="'+o.id+'" opacity="'+o.opacity+'">'+html+'</g>';
 }
 const scene=R.scene;
 R.scene=(d,view,options={})=>{
  if(d.type!=='flowchart')return scene(d,view,options);
  const s=scene({...d,objects:[]},view,options),nodes=new Map(d.objects.filter(o=>o.visible&&o.type==='flowNode').map(o=>[o.id,o]));
  let html=d.gridVisible?R.viewportGrid(d,view,s.basis,options.camera):'';
  for(const o of d.objects)if(o.visible&&o.type==='flowArrow'&&nodes.has(o.from)&&nodes.has(o.to))html+=addArrow(d,s,o,nodes.get(o.from),nodes.get(o.to));
  for(const o of nodes.values()){const poly=outline(o);s.outlines.set(o.id,{poly});s.hits.push({id:o.id,poly});html+=renderNode(o)}
  s.geom='<g font-family="'+R.diagramFont+'">'+html+'</g>';s.flow=true;return s;
 };
 const pick=R.pickAll;
 R.pickAll=(q,s,d,view)=>{
  if(!s.flow)return pick(q,s,d,view);
  const seen=new Set(),hits=[];
  for(let i=s.hits.length-1;i>=0;i--){const h=s.hits[i];if(!seen.has(h.id)&&(h.poly?M.inside(q,h.poly):R.distance(q,h.line)<=s.tolerance)){hits.push(h);seen.add(h.id)}}
  return hits;
 };
 return {symbols:M.flowSymbols,directions,ports,nodeShape};
})();
