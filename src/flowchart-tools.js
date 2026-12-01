const flow=window.StudioFlow;
const flowSymbolTool=t=>Object.hasOwn(flow.symbols,t);
const flowTool=t=>flowSymbolTool(t)||t==='flowArrow';
const flowLabels={top:'上',right:'右',bottom:'下',left:'左'};
function flowFields(o){
 const identity=inspectorSection('identity','组件',field('组件名称','name',o.name));
 if(o.type==='flowNode'){
  const symbols=Object.entries(flow.symbols).map(([v,label])=>[v,label+' · '+({terminator:'Terminator',process:'Process',decision:'Decision',data:'Data'}[v])]);
  return identity+inspectorSection('parameters','符号',selectField('符号类型','symbol',o.symbol,symbols)+field('显示文字','label',o.label,'text','prop','maxlength="500"')+
   field('宽度','nodeWidth',o.nodeWidth,'number','prop','min="40" max="2048"')+field('高度','nodeHeight',o.nodeHeight,'number','prop','min="32" max="2048"')+field('填充颜色','fill',o.fill,'color')+field('描边颜色','stroke',o.stroke,'color'));
 }
 const nodes=doc().objects.filter(n=>n.type==='flowNode'),options=nodes.map(n=>[n.id,n.name+' · '+n.label]);
 const ends=selection.length===1?selectField('起点','from',o.from,options.filter(([id])=>id!==o.to))+selectField('终点','to',o.to,options.filter(([id])=>id!==o.from)):'';
 const conditions='<div class="property"><label for="prop-condition">分支条件</label><textarea id="prop-condition" data-scope="prop" data-key="condition" rows="2" maxlength="2000" placeholder="每行一个条件">'+R.esc(o.condition)+'</textarea></div>';
 return identity+inspectorSection('parameters','箭头',ends+selectField('连接路径','routing',o.routing,[['straight','直线'],['elbow','直角折线']])+selectField('箭头位置','arrow',o.arrow,[['end','终点'],['start','起点'],['both','双端'],['none','无']])+
  field('箭头大小','headSize',o.headSize,'number','prop','min="4" max="48"')+field('线宽','width',o.width,'number','prop','min="0.5" max="16" step=".5"')+
  selectField('线型','style',o.style,[['solid','实线'],['dashed','虚线'],['dotted','点线']])+field('线条颜色','color',o.color,'color')+conditions);
}
function addFlowNode(symbol,position,width=152,height=72){
 const o=M.createObject(doc(),'flowNode',[...position,0]);
 Object.assign(o,{symbol,label:flow.symbols[symbol],nodeWidth:width,nodeHeight:height});
 doc().objects.push(o);return o;
}
function addFlowArrow(from,to){
 const o=M.createObject(doc(),'flowArrow',[0,0,0]);Object.assign(o,{from,to});doc().objects.push(o);return o;
}
function selectNewFlow(o){clear();selection=[o.id];primary=o.id;panel='properties';tool='select';drawing=null}
function placeFlowNode(symbol,q,w,h){mutate(()=>selectNewFlow(addFlowNode(symbol,q,w,h)),'已放置流程符号')}
function extendFlow(side){
 const source=obj();if(source?.type!=='flowNode'||locked()||!source.visible||!Object.hasOwn(flow.directions,side))return;
 const success=mutate(()=>{
  const [dx,dy]=flow.directions[side],w=152,h=72;
  let x=source.position[0]+dx*((source.nodeWidth+w)/2+72),y=source.position[1]+dy*((source.nodeHeight+h)/2+72);
  // Repeated branching leaves the previously placed process accessible.
  const obstacles=doc().objects.filter(o=>o.type==='flowNode'&&o.visible);
  while(obstacles.some(n=>Math.abs(x-n.position[0])<(w+n.nodeWidth)/2+12&&Math.abs(y-n.position[1])<(h+n.nodeHeight)/2+12)){if(dx)y+=h+40;else x+=w+40}
  const node=addFlowNode('process',[x,y],w,h);addFlowArrow(source.id,node.id);selectNewFlow(node);
 },'已新增处理符号和连接箭头');
 if(success){
  const node=obj(),pad=pixel()*28;
  const reveal=(start,size,center,span)=>span+2*pad>=size?center-size/2:clamp(start,center+span/2+pad-size,center-span/2-pad);
  camera.x=reveal(camera.x,camera.w,node.position[0],node.nodeWidth);
  camera.y=reveal(camera.y,camera.h,node.position[1],node.nodeHeight);
  drawCanvas(true);
 }
}
function flowHandles(){
 const o=obj(),px=pixel();let html='';
 if(o?.type==='flowNode'&&selection.length===1&&o.visible&&!locked()&&['move','select'].includes(tool)){
  const ports=flow.ports(o);
  for(const [side,[dx,dy]] of Object.entries(flow.directions)){
   const [x,y]=ports[side],r=9*px,cx=x+dx*16*px,cy=y+dy*16*px;
   html+='<g data-flow-add="'+side+'" role="button" tabindex="0" aria-label="向'+flowLabels[side]+'添加处理符号" transform="translate('+cx+' '+cy+')" style="cursor:pointer"><circle r="'+(12*px)+'" fill="transparent"/><circle r="'+r+'" fill="#fff" stroke="#007aff" stroke-width="'+(1.5*px)+'"/><path d="M '+(-4*px)+' 0 H '+(4*px)+' M 0 '+(-4*px)+' V '+(4*px)+'" fill="none" stroke="#007aff" stroke-width="'+(1.7*px)+'" stroke-linecap="round"/></g>';
  }
 }
 if(drag?.kind==='flow-place'){
  const box=flowBox(drag);html+='<g pointer-events="none" fill="#007aff" fill-opacity=".08" stroke="#007aff" stroke-width="'+(1.5*px)+'">'+flow.nodeShape({symbol:drag.symbol,...box})+'</g>';
 }
 if(drawing?.kind==='flow-link'){
  const source=doc().objects.find(n=>n.id===drawing.from);
  if(source){const p=source.position.slice(0,2);html+='<g pointer-events="none" fill="none" stroke="#007aff" stroke-width="'+(2*px)+'">'+flow.nodeShape(source)+'<path stroke-dasharray="'+(5*px)+' '+(4*px)+'" d="'+R.path([p,drawing.hover||p])+'"/></g>'}
 }
 return html;
}
function flowBox(a){
 const [dx,dy]=M.sub(a.last,a.start);
 if(Math.hypot(dx,dy)<pixel()*4)return {position:a.last,nodeWidth:152,nodeHeight:72};
 return {position:M.mul(M.add(a.start,a.last),.5),nodeWidth:clamp(Math.abs(dx),40,2048),nodeHeight:clamp(Math.abs(dy),32,2048)};
}
function flowNodeAt(q){return R.pickAll(q,scene,doc(),view).map(hit=>doc().objects.find(o=>o.id===hit.id)).find(o=>o?.type==='flowNode')}
function completeFlowArrow(to){
 const from=drawing?.from;if(!from||!to||from===to.id)return false;
 return mutate(()=>selectNewFlow(addFlowArrow(from,to.id)),'已连接两个流程符号');
}
function beginFlowPointer(e,q){
 if(doc().type!=='flowchart')return false;
 const add=e.target.closest('[data-flow-add]');if(add){e.preventDefault();extendFlow(add.dataset.flowAdd);return true}
 if(flowSymbolTool(tool)){drag={kind:'flow-place',symbol:tool,start:q,last:q,pointer:e.pointerId};capture(e);drawHandles();return true}
 if(tool!=='flowArrow')return false;
 const node=flowNodeAt(q);
 if(!node){status(drawing?'请选择终点符号':'请选择起点符号');return true}
 if(drawing?.kind==='flow-link'){if(!completeFlowArrow(node))status('请选择另一个符号作为终点');return true}
 drawing={kind:'flow-link',from:node.id,hover:q,points:[]};drag={kind:'flow-connect',pointer:e.pointerId,start:q,last:q};
 capture(e);render();status('点击终点符号，或拖到终点松开');return true;
}
function finishFlowPointer(a,cancel){
 if(a.kind==='flow-place'&&!cancel){const box=flowBox(a);placeFlowNode(a.symbol,box.position,box.nodeWidth,box.nodeHeight);return}
 if(a.kind==='flow-connect'&&!cancel&&completeFlowArrow(flowNodeAt(a.last)))return;
 if(cancel)drawing=null;render();
}
const flowDragType='application/x-level-studio-flow-symbol';
document.addEventListener('dragstart',e=>{
 const t=e.target.closest('[draggable="true"][data-tool]')?.dataset.tool;
 if(doc()?.type!=='flowchart'||!flowSymbolTool(t))return;
 e.dataTransfer.setData(flowDragType,t);e.dataTransfer.effectAllowed='copy';
});
canvas.addEventListener('dragover',e=>{if(doc()?.type==='flowchart'&&e.dataTransfer.types.includes(flowDragType)){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
canvas.addEventListener('drop',e=>{
 const t=e.dataTransfer.getData(flowDragType);
 if(doc()?.type!=='flowchart'||!flowSymbolTool(t))return;e.preventDefault();placeFlowNode(t,point(e));
});
canvas.addEventListener('keydown',e=>{const b=e.target.closest('[data-flow-add]');if(b&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();extendFlow(b.dataset.flowAdd);canvasFocus()}});
