// Component details share one schema for single and multiple selections.
const inspectorSections=new Map();
const propertyClipboardHint='Shift＋右键复制，Shift＋左键粘贴';
function propertyObjects(){return selected().filter(o=>o.type!=='hole'||!selection.includes(o.host))}
function inspectorSection(key,label,html){return `<details class="inspector-section" data-inspector-section="${key}" ${inspectorSections.get(key)!==false?'open':''}><summary>${label}</summary><div class="inspector-section-body">${html}</div></details>`}
function componentActionsMarkup(){
 const isLocked=locked();
 return `<div class="button-row inspector-actions" role="group" aria-label="组件操作"><button data-action="front">上移</button><button data-action="back">下移</button><button data-action="lock" aria-label="${isLocked?'解除锁定编辑':'锁定编辑'}">${isLocked?'解锁':'锁定'}</button><button class="danger" data-action="delete">删除</button></div>`;
}
document.addEventListener('toggle',e=>{const key=e.target.dataset?.inspectorSection;if(key)inspectorSections.set(key,e.target.open)},true);
document.addEventListener('focusin',e=>{if(e.target.closest('#properties')&&e.target.dataset.scope)lastFormKey=null});

// Select on a completed first click, so pressing and dragging can still scrub.
let numberEntryClick=null;
document.addEventListener('pointerdown',e=>{
 numberEntryClick=null;const input=e.target;
 if(e.button!==0||e.isPrimary===false||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||!input.matches('input[type="number"]')||input.disabled||input.readOnly||document.activeElement===input)return;
 numberEntryClick={input,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
},true);
document.addEventListener('pointermove',e=>{const a=numberEntryClick;if(a&&a.pointer===e.pointerId&&Math.hypot(e.clientX-a.x,e.clientY-a.y)>=4)a.moved=true},true);
document.addEventListener('click',e=>{
 const a=numberEntryClick;numberEntryClick=null;
 if(a&&!a.moved&&!e.defaultPrevented&&e.target===a.input&&document.activeElement===a.input)a.input.select();
},true);
document.addEventListener('focusin',e=>{if(e.target.matches('input[type="number"]')&&numberEntryClick?.input!==e.target)e.target.select()});
document.addEventListener('focusout',e=>{if(numberEntryClick?.input===e.target)numberEntryClick=null});
document.addEventListener('pointercancel',()=>numberEntryClick=null,true);
document.addEventListener('keydown',()=>numberEntryClick=null,true);
window.addEventListener('blur',()=>numberEntryClick=null);

function propertyRotation(o){
 const m=o.orientation,y=Math.asin(clamp(-m[6],-1,1)),regular=Math.abs(Math.cos(y))>1e-7;
 return [regular?Math.atan2(m[7],m[8]):Math.atan2(-m[5],m[4]),y,regular?Math.atan2(m[3],m[0]):0].map(v=>v*180/Math.PI);
}
function propertyOrientation(angles){return M.product(M.product(M.axisRotation([0,0,1],angles[2]*Math.PI/180),M.axisRotation([0,1,0],angles[1]*Math.PI/180)),M.axisRotation([1,0,0],angles[0]*Math.PI/180))}
function propertyDimensions(o){const b=solidLocalBounds(o);return M.sub(b.max,b.min)}
function propertyRectangle(o){
 if(o.type!=='plane'||o.shape==='ellipse'||o.points.length!==4||o.curves?.some(v=>Math.abs(v)>1e-7))return false;
 return o.points.every((p,i)=>{const a=M.sub(o.points[(i+1)%4],p),b=M.sub(o.points[(i+2)%4],o.points[(i+1)%4]);return (Math.abs(a[0])<1e-7||Math.abs(a[1])<1e-7)&&Math.abs(M.dot(a,b))<1e-7});
}
const axisRow=(label,keys,values,titles)=>`<div class="transform-row" role="group" aria-label="${label}"><span class="transform-label" title="组件的三轴${label}参数">${label}</span><div class="transform-values">${keys.map((key,i)=>`<label class="axis-field axis-${i}" data-property-scrub="${key}" title="${titles[i]}"><span aria-hidden="true">${'XYZ'[i]}</span><input id="prop-${key}" data-scope="prop" data-key="${key}" type="number" step="any" ${key.startsWith('dimension')?'min="0.01"':''} value="${+values[i].toFixed(4)}" aria-label="${titles[i]}"></label>`).join('')}</div></div>`;
function transformFields(o){
 if(o.type==='hole')return '';
 let html=axisRow('位置',['px','py','pz'],o.position,['组件在世界 X 轴上的位置','组件在世界 Y 轴上的位置','组件相对楼层的高度']);
 if(solidTypes.includes(o.type))html+=axisRow('旋转',['rx','ry','rz'],propertyRotation(o),['组件绕 X 轴的旋转角度','组件绕 Y 轴的旋转角度','组件绕 Z 轴的旋转角度'])+axisRow('缩放',['scaleX','scaleY','scaleZ'],o.scale||[1,1,1],['本地 X 轴缩放倍率','本地 Y 轴缩放倍率','本地 Z 轴缩放倍率']);
 return inspectorSection('transform','变换',html);
}
function stairMetrics(o){
 const f=o.flights[0],p=M.stairProfile(f).points;
 const start=M.mul(M.add(p[0],p[1]),.5),end=M.mul(M.add(p[3],p[2]),.5);
 const run=M.sub(end,start),widths=[M.sub(p[1],p[0]),M.sub(p[2],p[3])];
 return {f,run,width:Math.max(...widths.map(v=>Math.hypot(...v))),start,end};
}
function shapeValue(o,key){
 if(key==='radius'||key==='height')return o.geometry[key];
 if(key==='sideThickness'||key==='topThickness')return o.geometry[key];
 if(key==='openingWidth'||key==='openingHeight')return M.doorOpening(o.geometry)[key==='openingWidth'?'width':'height'];
 const {f,run,width}=stairMetrics(o);
 if(key==='stairWidth')return width;
 return key==='stepHeight'?Math.abs(f.end-f.start)/f.steps:Math.hypot(...run)/f.steps;
}
const shapeLabels={radius:'半径',height:'高度',openingWidth:'洞口宽度',openingHeight:'洞口高度',sideThickness:'侧框厚度',topThickness:'上框厚度',stepHeight:'踏步高度',stepDepth:'踏步深度',stairWidth:'梯段宽度'};
function geometryFields(o){
 if(!solidTypes.includes(o.type))return '';
 const shape=M.blockoutShapes[o.primitive];
 if(shape&&o.geometry)return shape.fields.map(([key,label,min,max,step])=>{
  const value=o.geometry[key],property='shape_'+key;
  if(key==='stairsType')return selectField(label,property,value,[[0,'盒形踏步'],[1,'斜底'],[2,'封闭底座']]);
  if(min===0&&max===1&&step===1)return selectField(label,property,value,[[0,'否'],[1,'是']]);
  const limits=[min!==undefined?'min="'+min+'"':'',max!==undefined?'max="'+max+'"':'',step!==undefined?'step="'+step+'"':''].join(' ');
  return field(label,property,value,'number','prop',limits);
 }).join('');
 const dimensions=o.geometry?.size||propertyDimensions(o);
 let html=o.geometry?.radius!==undefined?'':axisRow(o.primitive==='doorway'?'外框尺寸':'尺寸',['dimensionX','dimensionY','dimensionZ'],dimensions,o.primitive==='doorway'?['墙厚 X（cm）','外框总宽 Y（cm）','外框总高 Z（cm）']:['本地长度（cm）','本地宽度（cm）','本地高度（cm）']);
 let keys=[];
 if(o.geometry?.radius!==undefined)keys=o.primitive==='sphere'?['radius']:['radius','height'];
 if(o.primitive==='doorway'&&o.geometry)keys=['openingWidth','openingHeight','sideThickness','topThickness'];
 if(o.type==='stairs')html+=selectField('楼梯样式','stairsType',o.stairsType||'original',[['original','原梯板'],['box','盒形踏步'],['sloped','斜底'],['closed','封闭底座']]);
 if(o.type==='stairs')keys=o.flights[0].steps?['stepHeight','stepDepth','stairWidth']:['stairWidth'];
 for(const key of keys)html+=field(shapeLabels[key],key,+shapeValue(o,key).toFixed(5),'number','prop',key==='stepHeight'?'min="0"':'min="0.01"');
 if(o.geometry?.radius!==undefined){
  html+=field('网格精度','quality',o.geometry.quality??3,'number','prop','min="1" max="4" step="1"');
  if(o.primitive==='sphere')html+=selectField('形状','hemisphere',o.geometry.hemisphere?1:0,[[0,'球体'],[1,'半球']]);
 }
 return html;
}
function setShapeValue(o,key,value){
 if(key==='radius'||key==='height'){
  o.geometry[key]=value;return;
 }
 if(key==='sideThickness'||key==='topThickness'){o.geometry[key]=value;return}
 if(key==='openingWidth'){o.geometry.size[1]=value+2*o.geometry.sideThickness;return}
 if(key==='openingHeight'){o.geometry.size[2]=value+o.geometry.topThickness;return}
 const {f,run,width,start,end}=stairMetrics(o),{ends}=M.stairProfile(f);
 o.countMode='manual';
 if(key==='stepHeight'){f.end=f.start+(f.end<f.start?-1:1)*value*f.steps;return}
 if(key==='stepDepth'){
  const length=Math.hypot(...run);if(length<1e-7)throw Error('梯段长度须大于零');
  const delta=M.mul(run,value*f.steps/length-1);
  f.points=f.points.map((p,i)=>ends[i]?M.add(p,delta):p);return;
 }
 f.points=f.points.map((p,i)=>{const center=ends[i]?end:start;return M.add(center,M.mul(M.sub(p,center),value/width))});
}
function propertyValue(o,scope,key){
 if(key==='stairsType')return o.stairsType||'original';
 if(key==='quality')return o.geometry.quality??3;
 if(key==='hemisphere')return Number(!!o.geometry.hemisphere);
 if(key.startsWith('shape_'))return o.geometry[key.slice(6)];
 if(Object.hasOwn(shapeLabels,key))return shapeValue(o,key);
 if(key.startsWith('scale'))return (o.scale||[1,1,1])['XYZ'.indexOf(key.slice(-1))];
 if(scope==='flight')return o.flights[flight][key];
 if(['px','py','pz'].includes(key))return o.position[{px:0,py:1,pz:2}[key]];
 if(['rx','ry','rz'].includes(key))return propertyRotation(o)[{rx:0,ry:1,rz:2}[key]];
 if(key.startsWith('dimension'))return propertyDimensions(o)['XYZ'.indexOf(key.slice(-1))];
 if(key==='totalDegrees')return o.turns*360;if(key==='wallHeight')return o.wallPath.height;
 if(key==='width'&&solidTypes.includes(o.type))return o.width??1;
 return o[key];
}
function propertyControls(root){return [...root.querySelectorAll('[data-scope="prop"],[data-scope="flight"]')]}
function sameProperty(a,b){return typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<1e-7:a===b}
function selectionPropertyMarkup(){
 const objects=propertyObjects(),templates=objects.map(o=>{const t=document.createElement('template');t.innerHTML=componentFields(o);return t.content}),root=templates[0];
 if(!root)return '';
 const controls=templates.map(t=>new Map(propertyControls(t).map(i=>[i.dataset.scope+':'+i.dataset.key,i])));
 for(const input of propertyControls(root)){
  const {scope,key}=input.dataset,others=controls.map(m=>m.get(scope+':'+key));
  if(others.some(i=>!i||i.type!==input.type)){(input.closest('.property,.transform-row')||input).remove();continue}
  if(input.type==='number'){
   const mins=others.filter(i=>i.min!=='').map(i=>+i.min),maxs=others.filter(i=>i.max!=='').map(i=>+i.max);
   if(mins.length)input.min=Math.max(...mins);if(maxs.length)input.max=Math.min(...maxs);
  }
  const values=objects.map(o=>propertyValue(o,scope,key)),mixed=values.some(v=>!sameProperty(v,values[0]));
  if(key==='thickness'&&new Set(objects.map(o=>o.type)).size>1)input.closest('.property').querySelector('label').textContent='厚度';
  if(!mixed)continue;
  input.dataset.mixed='true';input.setAttribute('aria-description','多个值：输入后统一应用到所选组件');
  if(input.tagName==='SELECT'){
   const option=document.createElement('option');option.value='';option.textContent='多个值';option.disabled=true;option.setAttribute('selected','');input.prepend(option);
   for(const opt of input.options)if(opt!==option)opt.removeAttribute('selected');
  }else if(input.type==='color'){
   input.value='#000000';input.setAttribute('value','#000000');const wrapper=document.createElement('div');wrapper.className='mixed-color';input.replaceWith(wrapper);wrapper.append(input);const note=document.createElement('span');note.textContent='多个值';wrapper.append(note);
  }else{input.value='';input.setAttribute('value','');input.placeholder='多个值';if(input.tagName==='TEXTAREA')input.textContent=''}
 }
 if(objects.length>1){root.querySelectorAll('small,.group-note,button').forEach(e=>e.remove());root.querySelectorAll('.paired-fields').forEach(e=>{if(!e.children.length)e.remove()})}
 root.querySelectorAll('.inspector-section').forEach(e=>{if(!e.querySelector('[data-scope]'))e.remove()});
 root.querySelectorAll('[data-inspector-section="parameters"] .property').forEach(e=>e.title='组件参数：'+e.querySelector('label').textContent.trim());
 const holder=document.createElement('div');holder.append(root);return holder.innerHTML;
}
function syncPropertyInputs(active){
 const template=document.createElement('template');template.innerHTML=selectionPropertyMarkup();
 const next=new Map(propertyControls(template.content).map(i=>[i.dataset.scope+':'+i.dataset.key,i]));
 for(const input of propertyControls($('#properties'))){
  const fresh=next.get(input.dataset.scope+':'+input.dataset.key);if(!fresh)continue;
  if(input!==active){if(input.tagName==='SELECT')input.innerHTML=fresh.innerHTML;input.value=fresh.value}
  if(fresh.dataset.mixed){input.dataset.mixed='true';input.setAttribute('aria-description',fresh.getAttribute('aria-description'));if(fresh.placeholder)input.placeholder=fresh.placeholder}
  else{delete input.dataset.mixed;input.removeAttribute('aria-description');if(input.placeholder==='多个值')input.placeholder='';const wrapper=input.closest('.mixed-color');if(wrapper)wrapper.replaceWith(input)}
 }
}
function resizeProperty(o,axis,value){
 const extent=propertyDimensions(o),factors=[1,1,1];if(extent[axis]<1e-8)throw Error('当前组件无法调整此尺寸');
 // Inspector values stay exact; grid snapping belongs to canvas gestures.
 if(sameProperty(extent[axis],value))return;
 factors[axis]=value/extent[axis];
 constrainSolidFactors(o,factors,[axis]);
 const labels=doc().objects.filter(t=>t.type==='text').map(t=>({t,position:[...t.position]}));
 // Keep the rectangle's starting edges fixed, including after rigid rotation.
 // Its top face remains the thickness anchor, as in the existing plane model.
 const b=propertyRectangle(o)?solidLocalBounds(o):null,anchor=b?M.world(doc(),o,[b.min[0],b.min[1],0]):M.origin(doc(),o);
 scaleHost(o,worldAxes,factors,anchor);if(['stairs','spiral'].includes(o.type))o.thickness*=factors[2];
 for(const {t,position} of labels)t.position=position;
}
function applyObjectProperty(o,scope,key,value){
  const target=scope==='flight'?o.flights[flight]:o;
  if(scope==='prop'&&['px','py','pz'].includes(key)){const axis={px:0,py:1,pz:2}[key];o.position[axis]=value}
  else if(scope==='prop'&&['rx','ry','rz'].includes(key)){const angles=propertyRotation(o),axis={rx:0,ry:1,rz:2}[key];if(sameProperty(angles[axis],value))return;angles[axis]=value;const matrix=propertyOrientation(angles);if(matrix.every((v,i)=>sameProperty(v,o.orientation[i])))return;o.orientation=matrix}
  else if(key==='stairsType'){if(value==='original')delete o.stairsType;else o.stairsType=value}
  else if(key==='quality')o.geometry.quality=Number(value);
  else if(key==='hemisphere')o.geometry.hemisphere=Number(value)===1;
  else if(key.startsWith('shape_'))o.geometry[key.slice(6)]=Number(value);
  else if(Object.hasOwn(shapeLabels,key))setShapeValue(o,key,value);
  else if(key.startsWith('scale')){if(Math.abs(value)<1e-6)throw Error('缩放倍率不能为零');(o.scale??=[1,1,1])['XYZ'.indexOf(key.slice(-1))]=value}
  else if(scope==='prop'&&key.startsWith('dimension'))resizeProperty(o,'XYZ'.indexOf(key.slice(-1)),value);
  else if(key==='totalDegrees')o.turns=value/360;
  else if(key==='wallHeight'){o.wallPath.height=value;o.points=o.points.map(p=>[p[0],p[1]?value:0])}
  else if(key==='thickness'&&o.wallFootprint)scaleHost(o,[[0,1,0]],[value/o.thickness],M.origin(doc(),o));
  else{target[key]=key==='direction'?Number(value):value;if(['steps','rungs'].includes(key))o.countMode='manual'}
  M.updateCounts(o);
}
function applyComponentProperty(scope,key,value){
 if(scope==='prop'&&key==='name'){M.renameComponents(doc(),propertyObjects().map(o=>o.id),value);return}
 if(key==='floor'){
  const ids=childIds();doc().objects.filter(o=>ids.has(o.id)).forEach(o=>o.floor=value);doc().activeFloor=value;if(!floorListIds().includes(value))resetFloorListSelection();return;
 }
 for(const o of propertyObjects())applyObjectProperty(o,scope,key,value);
}

// A separate in-editor clipboard keeps property values independent of copied components.
let propertyClipboard=null,propertyClipboardGesture=null,propertyClipboardClickUntil=0,propertyClipboardContextUntil=0;
const propertyFlashTimers=new WeakMap();
function flashPropertyValue(target){
 const {scope,key}=target.inputs[0].dataset,input=$(`#properties [data-scope="${scope}"][data-key="${key}"]`),row=input?.closest('.transform-row,.property');if(!row)return;
 clearTimeout(propertyFlashTimers.get(row));row.classList.remove('property-flash');void row.offsetWidth;row.classList.add('property-flash');
 propertyFlashTimers.set(row,setTimeout(()=>row.classList.remove('property-flash'),window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?160:400));
}
function propertyClipboardTarget(target){
 const section=target.closest('#properties [data-inspector-section="transform"],#properties [data-inspector-section="geometry"],#properties [data-inspector-section="parameters"]');
 if(!section)return null;
 const field=target.closest('.axis-field,.property,.transform-row');if(!field)return null;
 const inputs=propertyControls(field);if(!inputs.length)return null;
 return {inputs,label:field.getAttribute('aria-label')||field.querySelector('label')?.textContent||inputs[0].getAttribute('aria-label'),group:inputs.length>1?inputs.map(i=>i.dataset.key).join(','):null};
}
function propertyClipboardKind(input){return input.tagName==='SELECT'?'select':input.type==='number'?'number':input.type==='color'?'color':'text'}
function copyPropertyValue(target){
 const objects=propertyObjects();if(!objects.length)return;
 const entries=target.inputs.map(input=>{
  const {scope,key}=input.dataset,kind=propertyClipboardKind(input),values=objects.map(o=>propertyValue(o,scope,key));
  if(values.some(v=>!sameProperty(v,values[0])))throw Error('多个值无法复制，请先选择单个组件或相同值');
  const value=kind==='number'?values[0]:String(values[0]??'');
  if(kind==='number'&&!Number.isFinite(value))throw Error('当前属性没有可复制的数值');
  return {kind,value};
 });
 propertyClipboard={group:target.group,entries};flashPropertyValue(target);status(`已复制${target.label} · ${propertyClipboardHint}`);
}
function pastePropertyValue(target){
 if(locked()||target.inputs.some(i=>i.disabled)){status('请先解除组件锁定再粘贴属性');return}
 if(!propertyClipboard){status('请先 Shift＋右键复制属性');return}
 if(propertyClipboard.group!==target.group||propertyClipboard.entries.some((entry,i)=>entry.kind!==propertyClipboardKind(target.inputs[i]))){status('属性类型不兼容，请复制相同类型的属性');return}
 const entries=target.inputs.map((input,i)=>{
  const {kind,value}=propertyClipboard.entries[i];
  if(kind==='select'&&![...input.options].some(o=>!o.disabled&&o.value===value))throw Error('此属性不支持复制的选项');
  if(kind==='number'&&(!Number.isFinite(value)||input.min!==''&&value<+input.min||input.max!==''&&value>+input.max))throw Error('复制的数值超出此属性的有效范围');
  return {scope:input.dataset.scope,key:input.dataset.key,value};
 });
 lastFormKey=null;
 const ok=mutate(()=>{
  // Apply Euler triples together so intermediate gimbal lock cannot discard an axis.
  if(target.group==='rx,ry,rz')for(const o of propertyObjects())o.orientation=propertyOrientation(entries.map(e=>e.value));
  else for(const {scope,key,value} of entries)applyComponentProperty(scope,key,value);
 },`已粘贴${target.label} · Ctrl＋Z 可撤销`);
 if(ok)flashPropertyValue(target);
}
document.addEventListener('pointerdown',e=>{
 propertyClipboardGesture=null;propertyClipboardClickUntil=0;propertyClipboardContextUntil=0;
 if(!e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||![0,2].includes(e.button)||e.isPrimary===false||drag||propertyScrub?.started)return;
 const target=propertyClipboardTarget(e.target);if(!target)return;
 // Delay the click action until release: Shift-drag still performs fine scrubbing.
 propertyClipboardGesture={target,pointer:e.pointerId,button:e.button,x:e.clientX,y:e.clientY,moved:false};
 e.preventDefault();
},true);
document.addEventListener('pointermove',e=>{
 const a=propertyClipboardGesture;if(a&&e.pointerId===a.pointer&&Math.hypot(e.clientX-a.x,e.clientY-a.y)>=4)a.moved=true;
},true);
document.addEventListener('pointerup',e=>{
 const a=propertyClipboardGesture;if(!a||e.pointerId!==a.pointer||e.button!==a.button)return;propertyClipboardGesture=null;
 propertyClipboardClickUntil=performance.now()+250;
 if(a.button===2)propertyClipboardContextUntil=performance.now()+250;
 if(a.moved||Math.hypot(e.clientX-a.x,e.clientY-a.y)>=4||propertyScrub?.started||!a.target.inputs.every(i=>i.isConnected))return;
 const released=propertyClipboardTarget(e.target);if(!released||released.inputs[0]!==a.target.inputs[0]||released.group!==a.target.group)return;
 e.preventDefault();e.stopImmediatePropagation();finishPropertyScrub(true);
 try{if(a.button===2)copyPropertyValue(a.target);else pastePropertyValue(a.target)}catch(error){status(error.message)}
},true);
document.addEventListener('contextmenu',e=>{
 if(propertyClipboardTarget(e.target)&&(e.shiftKey||propertyClipboardGesture?.button===2||performance.now()<propertyClipboardContextUntil)){e.preventDefault();e.stopImmediatePropagation();if(!propertyClipboardGesture)propertyClipboardContextUntil=0}
},true);
document.addEventListener('click',e=>{
 if(performance.now()<propertyClipboardClickUntil&&e.target.closest('#properties')){propertyClipboardClickUntil=0;propertyScrubClickUntil=0;e.preventDefault();e.stopImmediatePropagation()}
},true);
document.addEventListener('auxclick',e=>{if(performance.now()<propertyClipboardClickUntil&&e.target.closest('#properties')){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('pointercancel',()=>propertyClipboardGesture=null,true);
document.addEventListener('lostpointercapture',()=>propertyClipboardGesture=null,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')propertyClipboardGesture=null},true);
window.addEventListener('blur',()=>propertyClipboardGesture=null);
window.addEventListener('resize',()=>propertyClipboardGesture=null);

// Scrubbing previews from the original state and commits one history entry on release.
let propertyScrub=null,propertyScrubClickUntil=0;
function finishPropertyScrub(cancel=false){
 const a=propertyScrub;if(!a)return;propertyScrub=null;
 document.body.classList.remove('property-scrubbing');a.capture.querySelector('.scrubbing')?.classList.remove('scrubbing');
 if(a.capture.hasPointerCapture?.(a.pointer))a.capture.releasePointerCapture(a.pointer);
 if(!a.started)return;
 propertyScrubClickUntil=performance.now()+250;
 if(cancel){project=JSON.parse(a.before);prune();status('已取消属性拖动')}
 else if(a.changed)history(a.before);
 lastFormKey=null;persist();render();
}
document.addEventListener('pointerdown',e=>{
 const field=e.target.closest('[data-property-scrub],.property'),input=field?.querySelector('input[type="number"][data-scope]');
 const capture=input?.closest('#properties,#floor-properties,#document-properties');
 if(!capture||input.disabled||input.readOnly||e.button!==0||e.isPrimary===false||drag||propertyScrub)return;
 // A focused number keeps native caret placement and text selection.
 if(e.target===input&&document.activeElement===input&&!e.shiftKey)return;
 const {scope,key}=input.dataset,component=scope==='prop'||scope==='flight';
 if(component&&locked())return;
 finishEditing();
 const values=component?propertyObjects().map(o=>propertyValue(o,scope,key)):[input.valueAsNumber];
 if(!values.length||!values.every(Number.isFinite))return;
 const min=input.min===''?-Infinity:+input.min,max=input.max===''?Infinity:+input.max;
 const integer=input.step==='1'||['steps','rungs'].includes(key);
 const speed=key.startsWith('scale') ? .01 : Math.min(parseFloat(input.step)||1,(max-min)/100,1);
 propertyScrub={input,field,capture,scope,key,component,values,min,max,integer,speed,
  pointer:e.pointerId,before:snapshot(),document:current,selection:selection.join(','),start:[e.clientX,e.clientY],lastX:e.clientX,delta:0,started:false,changed:false};
},true);
document.addEventListener('pointermove',e=>{
 const a=propertyScrub;if(!a||e.pointerId!==a.pointer)return;
 if(current!==a.document||selection.join(',')!==a.selection||!a.input.isConnected||(a.component&&locked())){finishPropertyScrub(true);return}
 if(!a.started){
  const dx=e.clientX-a.start[0],dy=e.clientY-a.start[1];
  if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>4){finishPropertyScrub(true);return}
  if(Math.abs(dx)<4)return;
  document.activeElement?.blur();clearTimeout(timer);a.started=true;
  a.capture.setPointerCapture?.(a.pointer);document.body.classList.add('property-scrubbing');
  a.field.classList.add('scrubbing');window.getSelection()?.removeAllRanges();
 }
 e.preventDefault();e.stopPropagation();
 const movement=(e.clientX-a.lastX)*a.speed*(e.shiftKey ? .1 : 1);
 a.delta=clamp(a.delta+movement,a.min-Math.min(...a.values),a.max-Math.max(...a.values));a.lastX=e.clientX;
 const delta=a.integer?Math.round(a.delta):a.delta,previous=project;
 try{
  project=JSON.parse(a.before);
  if(delta!==0){
   const valueAt=i=>clamp(+(a.values[i]+delta).toFixed(10),a.min,a.max);
   if(a.component)propertyObjects().forEach((o,i)=>applyObjectProperty(o,a.scope,a.key,valueAt(i)));
   else applySettingsProperty(a.scope,a.key,valueAt(0));
   if(!valid())throw Error('轮廓或空洞无效，保留上一次有效值');
   M.validate(project);
  }
  a.changed=snapshot()!==a.before;
  if(!a.component)a.input.value=+(a.values[0]+delta).toFixed(10);
  const label=a.input.getAttribute('aria-label')||a.input.labels?.[0]?.textContent||'属性';
  status(`${label} · ${delta>=0?'+':''}${+delta.toFixed(4)} · Esc 取消`);
 }catch(error){project=previous;status(error.message)}
 drawCanvas();if(a.component)syncPropertyInputs();
},true);
document.addEventListener('pointerup',e=>{if(propertyScrub&&e.pointerId===propertyScrub.pointer)finishPropertyScrub()},true);
document.addEventListener('pointercancel',e=>{if(propertyScrub&&e.pointerId===propertyScrub.pointer)finishPropertyScrub(true)},true);
document.addEventListener('lostpointercapture',e=>{if(propertyScrub?.started&&e.pointerId===propertyScrub.pointer)finishPropertyScrub(true)},true);
document.addEventListener('click',e=>{if(performance.now()<propertyScrubClickUntil&&e.target.closest('#properties,#document-properties,#floor-properties')){propertyScrubClickUntil=0;e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('keydown',e=>{
 if(!propertyScrub?.started)return;
 if(e.key==='Escape'||(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();e.stopImmediatePropagation();finishPropertyScrub(true)}
 else if(!['Shift','Control','Meta','Alt'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation()}
},true);
window.addEventListener('blur',()=>finishPropertyScrub(true));
window.addEventListener('resize',()=>finishPropertyScrub(true));
window.addEventListener('beforeunload',()=>finishPropertyScrub(true));
