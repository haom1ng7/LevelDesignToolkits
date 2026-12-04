// Shared app fragment: presentation state never enters the project JSON/history.
const shellNarrow=window.matchMedia?.('(max-width: 990px)');
const shellDark=window.matchMedia?.('(prefers-color-scheme: dark)');
function shellIsDark(){return document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':!!shellDark?.matches}
function syncShellTheme(){const b=$('#theme-toggle'),dark=shellIsDark();b.setAttribute('aria-pressed',String(dark));b.setAttribute('aria-label',dark?'切换到浅色界面':'切换到深色界面');b.title=dark?'当前界面为深色':'当前界面为浅色';b.innerHTML=dark?'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>':'<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none"/></svg>'}
function syncShellPanes(){const active=document.body.dataset.pane||'canvas',narrow=!!shellNarrow?.matches;for(const button of document.querySelectorAll('[data-shell-pane]')){const selected=button.dataset.shellPane===active;document.getElementById(button.getAttribute('aria-controls')).inert=narrow&&!selected;button.setAttribute('aria-pressed',String(selected))}}
function setShellPane(name){if(!['tools','canvas','properties'].includes(name))return;finishEditing();document.body.dataset.pane=name;syncShellPanes();if(name==='canvas')requestAnimationFrame(()=>{if(doc())fit()})}
// Presentation changes follow real editor state, without per-frame observers or save writes.
let shellComposition='';
function syncShellComposition(d){
 const mode=d?.type==='flowchart'?'flowchart':d?.curve?'curve':d?view.mode:'empty',key=[current,mode,view.side,panel].join(':');
 if(document.body.dataset.inspector!==panel)$('#inspector-content').scrollTop=0;
 document.body.dataset.workspaceMode=mode;document.body.dataset.shellTool=tool;document.body.dataset.inspector=panel;
 document.body.dataset.hasSelection=String(!!(selection.length||eventId));
 const labels={empty:'START',plan:'LAYOUT',elevation:'ELEVATION',solid:'BLOCKOUT',curve:'RHYTHM',flowchart:'FLOWCHART'};
 $('#shell-view-index').textContent=d?String(project.documents.findIndex(item=>item.id===d.id)+1).padStart(2,'0'):'00';$('#shell-mode-label').textContent=labels[mode];
 if(key!==shellComposition){
  shellComposition=key;
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   const heading=$('.canvas-heading');heading.getAnimations?.().forEach(a=>a.cancel());
   heading.animate?.([{clipPath:'inset(0 8% 0 0)',transform:'translateX(-6px)'},{clipPath:'inset(0)',transform:'none'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'});
  }
 }
}
function updateShell(){
 const d=doc(),objects=new Map(d?.objects.map(o=>[o.id,o])||[]);document.body.dataset.document=d?.type||'empty';
 syncShellComposition(d);
 $('#workspace-count').textContent=d?.curve?d.curve.events.length:d?d.objects.length:project.documents.length;
 $('#workspace-count-label').textContent=d?.curve?'个事件':d?'个组件':'张图稿';
 $('#document-select').disabled=!project.documents.length;$('#layer-filter').disabled=!d;
 $('#drawing-hint [data-action="finish"]').hidden=['freehand','flow-link'].includes(drawing?.kind);
 $('[data-action="new"]').disabled=project.documents.length>=30;
 for(const attr of ['tool','view','side','panel','background'])document.querySelectorAll('[data-'+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('active'))));
 document.querySelectorAll('[data-layer]').forEach(b=>{b.setAttribute('aria-pressed',String(selection.includes(b.dataset.layer)))});
 document.querySelectorAll('[data-floor]').forEach(b=>b.setAttribute('aria-pressed',String(floorListIds().includes(b.dataset.floor))));
 document.querySelectorAll('[data-visible]').forEach(b=>{const o=objects.get(b.dataset.visible);b.setAttribute('aria-label',(o?.visible?'隐藏':'显示')+'组件：'+(o?.name||''))});
 document.querySelectorAll('[data-lock]').forEach(b=>{const o=objects.get(b.dataset.lock);b.setAttribute('aria-label',(o?.locked?'解除锁定：':'锁定组件：')+(o?.name||''))});
 syncToolGroups();syncShellPanes();
}
// Group menus only select existing tools; opening them never edits the project.
const toolGroups=[...document.querySelectorAll('.tool-group')];
let openToolGroup=null,toolMenuTimer;
function closeToolGroup(restoreFocus=false){
 clearTimeout(toolMenuTimer);if(!openToolGroup)return;
 const group=openToolGroup,menu=group.querySelector('.tool-menu'),trigger=group.querySelector('[data-tool-group]');
 openToolGroup=null;menu.hidePopover?.();menu.hidden=true;trigger.setAttribute('aria-expanded','false');
 if(restoreFocus)trigger.focus({preventScroll:true});
}
function syncToolGroups(){
 closeToolGroup();
 for(const group of toolGroups){
  const trigger=group.querySelector('[data-tool-group]'),items=[...group.querySelectorAll('[data-tool]')],active=items.find(b=>b.dataset.tool===tool);
  trigger.disabled=items.every(b=>b.disabled);trigger.classList.toggle('active',!!active);
  trigger.title=trigger.disabled?'当前图稿或视图不支持此组工具':active?toolDescription(active.dataset.tool):{flow:'放置流程符号并连接箭头',modeling:'放置基本形体、建筑组件或绘制平面轮廓',sets:'计算实体间的交集、差集与并集',annotations:'为图稿添加文字、标记与路线'}[trigger.dataset.toolGroup];
  for(const item of items)if(item.getAttribute('role')==='menuitemradio')item.setAttribute('aria-checked',String(item===active));
 }
}
function positionToolMenu(group){
 const trigger=group.querySelector('[data-tool-group]'),menu=group.querySelector('.tool-menu'),r=trigger.getBoundingClientRect(),gap=6,edge=8;
 menu.style.maxHeight='';
 const width=menu.offsetWidth,beside=!shellNarrow?.matches&&r.right+gap+width<=innerWidth-edge;
 const below=innerHeight-r.bottom-gap-edge,above=r.top-gap-edge;
 const opensBelow=menu.offsetHeight<=below||below>=above;
 if(!beside)menu.style.maxHeight=Math.max(1,opensBelow?below:above)+'px';
 const height=menu.offsetHeight,left=beside?r.right+gap:Math.min(r.left,innerWidth-width-edge);
 const top=beside?r.top:opensBelow?r.bottom+gap:r.top-gap-height;
 menu.style.left=Math.max(edge,left)+'px';menu.style.top=clamp(top,edge,Math.max(edge,innerHeight-height-edge))+'px';
}
function focusMenuItem(item){
 if(!item)return;
 const menu=item.closest('.tool-menu');
 item.focus({preventScroll:true});
 const bounds=menu.getBoundingClientRect(),row=item.getBoundingClientRect(),top=bounds.top+menu.clientTop,bottom=top+menu.clientHeight;
 if(row.top<top)menu.scrollTop+=row.top-top;
 else if(row.bottom>bottom)menu.scrollTop+=row.bottom-bottom;
}
function showToolGroup(group,focus=false,last=false){
 clearTimeout(toolMenuTimer);const trigger=group.querySelector('[data-tool-group]');if(trigger.disabled)return;
 if(openToolGroup!==group){closeToolGroup();openToolGroup=group;const menu=group.querySelector('.tool-menu');menu.hidden=false;menu.showPopover?.();trigger.setAttribute('aria-expanded','true');positionToolMenu(group);menu.scrollTop=0}
 if(focus){const items=[...group.querySelectorAll('[data-tool]:not(:disabled)')];focusMenuItem(last?items.at(-1):items.find(b=>b.dataset.tool===tool)||items[0])}
}
for(const group of toolGroups){
 const trigger=group.querySelector('[data-tool-group]');
 group.addEventListener('pointerenter',e=>{clearTimeout(toolMenuTimer);if(e.pointerType==='mouse'&&window.matchMedia?.('(hover: hover)').matches)showToolGroup(group)});
 group.addEventListener('pointerleave',()=>{clearTimeout(toolMenuTimer);if(openToolGroup===group)toolMenuTimer=setTimeout(()=>{if(!group.contains(document.activeElement))closeToolGroup()},180)});
 trigger.addEventListener('click',()=>showToolGroup(group,true));
}
document.addEventListener('pointerdown',e=>{if(openToolGroup&&!openToolGroup.contains(e.target))closeToolGroup()},true);
document.addEventListener('focusin',e=>{if(openToolGroup&&!openToolGroup.contains(e.target))closeToolGroup()});
document.addEventListener('keydown',e=>{
 if(composingKey(e)||textInput(e.target)||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
 const trigger=e.target.closest?.('[data-tool-group]');
 if(trigger&&['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();showToolGroup(trigger.closest('.tool-group'),true,e.key==='ArrowUp');return}
 if(!openToolGroup)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeToolGroup(true);return}
 if(e.key==='Tab'){closeToolGroup(true);return}
 if(!e.target.closest?.('.tool-menu'))return;
 const items=[...openToolGroup.querySelectorAll('[data-tool]:not(:disabled)')],index=items.indexOf(document.activeElement);
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();const next=e.key==='Home'?0:e.key==='End'?items.length-1:(index+(e.key==='ArrowUp'?-1:1)+items.length)%items.length;focusMenuItem(items[next]);
 }else if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();document.activeElement.click()}
},true);
window.addEventListener('blur',()=>closeToolGroup());
window.addEventListener('resize',()=>closeToolGroup());
document.addEventListener('scroll',e=>{
 if(!openToolGroup||e.target.closest?.('.tool-menu'))return;
 const r=openToolGroup.querySelector('[data-tool-group]').getBoundingClientRect(),rail=$('#workspace-tools').getBoundingClientRect();
 if(r.bottom<rail.top||r.top>rail.bottom)closeToolGroup();else positionToolMenu(openToolGroup);
},true);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.hasAttribute('data-shell-theme')){const theme=shellIsDark()?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('level-toolkits-ui-theme',theme)}catch{}syncShellTheme();return}if(b.dataset.shellPane){setShellPane(b.dataset.shellPane);return}if(shellNarrow?.matches&&(b.dataset.tool||b.dataset.template))setShellPane('canvas')});
// Native focus can leave a partly visible control clipped inside the single row.
document.addEventListener('focusin',e=>{const bar=e.target.closest('.canvas-top');if(!bar)return;const item=e.target.getBoundingClientRect(),area=bar.getBoundingClientRect();if(item.left<area.left+4)bar.scrollLeft-=area.left+4-item.left;else if(item.right>area.right-4)bar.scrollLeft+=item.right-area.right+4});
document.addEventListener('click',e=>{if(!e.target.closest('.skip-workspace'))return;e.preventDefault();setShellPane('canvas');$('#workspace-canvas').focus({preventScroll:true})});
shellNarrow?.addEventListener('change',()=>{syncShellPanes();if(!shellNarrow.matches||document.body.dataset.pane==='canvas')requestAnimationFrame(()=>{if(doc())fit()})});
shellDark?.addEventListener('change',syncShellTheme);
syncShellTheme();

// This is a workspace preference, independent of project data and undo history.
(()=>{
 const sidebar=$('#workspace-sidebar'),divider=$('#sidebar-divider'),key='level-toolkits-component-height';
 let preferred=40,gesture=null;
 try{const saved=Number(localStorage.getItem(key));if(saved>=20&&saved<=80)preferred=saved}catch{}
 function limits(){
  const height=sidebar.clientHeight;
  const min=Math.min(45,Math.max(20,16000/height)),max=Math.max(52,Math.min(80,100-18000/height));
  return {height,min,max};
 }
 function layout(){
  const {height,min,max}=limits();if(!height)return;
  const percent=clamp(preferred,min,max);
  sidebar.style.setProperty('--component-height',percent+'%');
  divider.setAttribute('aria-valuemin',String(Math.round(min)));divider.setAttribute('aria-valuemax',String(Math.round(max)));
  divider.setAttribute('aria-valuenow',String(Math.round(percent)));
 }
 function save(){try{localStorage.setItem(key,String(preferred))}catch{}}
 function finish(cancel){
  if(!gesture)return;
  const {pointer,start}=gesture;gesture=null;
  if(cancel){preferred=start;layout()}else save();
  delete divider.dataset.dragging;
  if(divider.hasPointerCapture?.(pointer))divider.releasePointerCapture(pointer);
 }
 divider.addEventListener('pointerdown',e=>{
  if(e.button!==0||gesture)return;e.preventDefault();divider.focus({preventScroll:true});
  gesture={pointer:e.pointerId,start:preferred,offset:e.clientY-divider.getBoundingClientRect().top};
  divider.dataset.dragging='';divider.setPointerCapture(e.pointerId);
 });
 divider.addEventListener('pointermove',e=>{
  if(gesture?.pointer!==e.pointerId)return;
  const {height,min,max}=limits();if(!height)return;
  preferred=clamp((e.clientY-gesture.offset-sidebar.getBoundingClientRect().top)*100/height,min,max);layout();
 });
 divider.addEventListener('pointerup',e=>{if(gesture?.pointer===e.pointerId)finish(false)});
 divider.addEventListener('lostpointercapture',()=>finish(true));
 divider.addEventListener('pointercancel',()=>finish(true));window.addEventListener('blur',()=>finish(true));
 divider.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&gesture){e.preventDefault();e.stopPropagation();finish(true);return}
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();const {min,max}=limits(),current=clamp(preferred,min,max);
  preferred=clamp(({ArrowUp:current-2,ArrowDown:current+2,Home:min,End:max})[e.key],min,max);layout();save();
 });
 if(window.ResizeObserver)new ResizeObserver(layout).observe(sidebar);else window.addEventListener('resize',layout);
 layout();
})();

// Keep native scroll containers and overlay only the scrollbar controls.
// Older environments retain their native bars when observers are unavailable.
(()=>{
 if(!window.ResizeObserver||!window.MutationObserver)return;
 const workspace=$('.workspace');
 for(const pane of workspace.querySelectorAll('.sidebar-content')){
  const bar=document.createElement('div'),thumb=document.createElement('div');
  bar.className='sidebar-scrollbar';bar.hidden=true;bar.tabIndex=0;bar.setAttribute('role','scrollbar');bar.setAttribute('aria-label',pane.getAttribute('aria-label')+'滚动条');bar.setAttribute('aria-controls',pane.id);bar.setAttribute('aria-orientation','vertical');bar.setAttribute('aria-valuemin','0');
  thumb.className='sidebar-scrollbar-thumb';thumb.setAttribute('aria-hidden','true');bar.append(thumb);workspace.append(bar);
  let frame=0,hideTimer=0,drag=null,travel=0,maximum=0;
  function release(){if(drag&&bar.hasPointerCapture?.(drag.pointer))bar.releasePointerCapture(drag.pointer);drag=null;bar.classList.remove('is-dragging')}
  function paint(){
   frame=0;const box=pane.getBoundingClientRect(),root=workspace.getBoundingClientRect();maximum=Math.max(0,pane.scrollHeight-pane.clientHeight);
   bar.hidden=!box.width||!box.height||maximum<1;
   if(bar.hidden){release();return}
   const height=pane.clientHeight,size=Math.min(height,Math.max(28,height*pane.clientHeight/pane.scrollHeight));travel=height-size;
   bar.style.left=box.right-root.left+'px';bar.style.top=box.top-root.top+'px';bar.style.height=height+'px';
   thumb.style.height=size+'px';thumb.style.top=(maximum?pane.scrollTop/maximum*travel:0)+'px';
   bar.setAttribute('aria-valuemax',String(maximum));bar.setAttribute('aria-valuenow',String(Math.round(pane.scrollTop)));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
  function move(e){if(!drag||e.pointerId!==drag.pointer)return;pane.scrollTop=clamp((e.clientY-bar.getBoundingClientRect().top-drag.offset)/Math.max(1,travel),0,1)*maximum;schedule()}
  bar.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;e.preventDefault();e.stopPropagation();bar.focus({preventScroll:true});
   const box=thumb.getBoundingClientRect();drag={pointer:e.pointerId,offset:e.clientY>=box.top&&e.clientY<=box.bottom?e.clientY-box.top:box.height/2};
   bar.classList.add('is-dragging');bar.setPointerCapture(e.pointerId);move(e);
  });
  bar.addEventListener('pointermove',move);bar.addEventListener('pointerup',release);bar.addEventListener('pointercancel',release);bar.addEventListener('lostpointercapture',release);window.addEventListener('blur',release);
  bar.addEventListener('keydown',e=>{
   const delta={ArrowUp:-40,ArrowDown:40,PageUp:-pane.clientHeight*.9,PageDown:pane.clientHeight*.9,Home:-maximum,End:maximum}[e.key];
   if(delta===undefined)return;e.preventDefault();e.stopPropagation();pane.scrollTop+=delta;schedule();
  });
  // Wheel events over the overlay must reach the same native scroll container.
  bar.addEventListener('wheel',e=>{e.preventDefault();pane.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?pane.clientHeight:1);schedule()},{passive:false});
  pane.addEventListener('pointerenter',()=>bar.classList.add('is-hovered'));pane.addEventListener('pointerleave',()=>bar.classList.remove('is-hovered'));
  pane.addEventListener('scroll',()=>{bar.classList.add('is-scrolling');clearTimeout(hideTimer);hideTimer=setTimeout(()=>bar.classList.remove('is-scrolling'),800);schedule()},{passive:true});window.addEventListener('resize',schedule);
  const observed=new Set(),resize=new ResizeObserver(schedule);resize.observe(pane);resize.observe(pane.closest('aside'));
  function observeContent(){for(const el of observed)if(el.parentElement!==pane){resize.unobserve(el);observed.delete(el)}for(const el of pane.children)if(!observed.has(el)){observed.add(el);resize.observe(el)}schedule()}
  new MutationObserver(observeContent).observe(pane,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open']});observeContent();
 }
 workspace.classList.add('overlay-scrollbars');
})();
