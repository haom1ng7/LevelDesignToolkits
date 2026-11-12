// Real pointer defaults and keyboard focus cannot be reproduced by jsdom.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER?{executablePath:process.env.STUDIO_BROWSER}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],network=[],checks=[],out=path.join(__dirname,'../qa/text-editing');
  fs.mkdirSync(out,{recursive:true});page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  await page.goto(pathToFileURL(path.join(__dirname,'../dist/index.html')).href);
  const editor=page.locator('#inline-editor'),font=page.locator('#inline-font-size'),canvas=page.locator('#canvas');
  const state=()=>page.evaluate(()=>JSON.stringify(SpatialEditor.project)),history=()=>page.evaluate(()=>SpatialEditor.undoCount),tool=()=>page.evaluate(()=>SpatialEditor.tool);
  const object=id=>page.evaluate(id=>JSON.parse(JSON.stringify(SpatialEditor.document.objects.find(o=>o.id===id))),id);
  const canvasPoint=async(x=.55,y=.45)=>{const c=await canvas.boundingBox();return {x:c.x+c.width*x,y:c.y+c.height*y}};
  const chooseText=async(narrow=false)=>{
   if(narrow)await page.locator('[data-shell-pane="tools"]').click();
   await page.locator('#tool-annotations').click();await page.locator('[data-tool="text"]').click();assert.equal(await tool(),'text');
  };
  const place=async(x,y)=>{
   const p=await canvasPoint(x,y);await page.mouse.move(p.x,p.y);await page.mouse.down();
   assert.equal(await editor.isVisible(),true);assert.equal(await editor.evaluate(e=>e===document.activeElement),true,'pointerdown must preserve inline focus');
   await page.mouse.up();assert.equal(await editor.evaluate(e=>e===document.activeElement),true,'pointerup must preserve inline focus');
   assert.equal(await page.evaluate(()=>String(getSelection())),await editor.textContent(),'placeholder is selected for immediate replacement');
   return page.evaluate(()=>SpatialEditor.selection.id);
  };
  for(const [mode,narrow]of [['plan',false],['solid',false],['curve',false],['plan',true]]){
   await page.setViewportSize(narrow?{width:700,height:900}:{width:1440,height:1000});
   await page.evaluate(mode=>{const d=StudioModel.createDocument(mode==='curve'?'curve':'space','文字输入回归');d.objects=[];SpatialEditor.loadProject({format:'level-spatial-editor',version:7,documents:[d],activeDocument:d.id})},mode);
   if(mode==='solid')await page.locator('[data-view="solid"]').click();
   await chooseText(narrow);const beforeCreate=await state(),beforeHistory=await history(),id=await place(.4,.4),original=await object(id);
   assert.equal(await history(),beforeHistory+1,'placement is one history entry');
   await page.keyboard.type('text werpl 123');await page.keyboard.insertText(' 入口文字');
   assert.equal((await object(id)).text,'text werpl 123 入口文字');assert.equal(await tool(),'text','typing tool letters must stay in the editor');
   await font.fill('42');await font.press('Enter');assert.equal(await editor.evaluate(e=>e===document.activeElement),true);assert.equal((await object(id)).size,42);
   assert.equal(await history(),beforeHistory+1,'live text and font input do not split history');
   await page.keyboard.press('Control+Enter');assert.equal(await editor.isVisible(),false);assert.equal(await history(),beforeHistory+2);
   const committed=await state();await canvas.focus();await page.keyboard.press('Control+z');assert.deepEqual(await object(id),original);
   await page.keyboard.press('Control+z');assert.equal(await state(),beforeCreate);await page.keyboard.press('Control+Shift+z');await page.keyboard.press('Control+Shift+z');assert.equal(await state(),committed);
   await page.keyboard.press('Escape');assert.equal(await tool(),'select');
   await chooseText(narrow);const cancelId=await place(.35,.65),beforeCancel=await state(),cancelHistory=await history();
   await page.keyboard.insertText('应取消的内容');await font.fill('72');await font.press('Escape');
   assert.equal(await editor.isVisible(),false);assert.equal(await tool(),'select','one Escape from the font control exits text placement');
   assert.equal(await canvas.evaluate(e=>e===document.activeElement),true);assert.equal(await state(),beforeCancel);assert.equal(await history(),cancelHistory);assert.equal((await object(cancelId)).text,'文字');
   const count=await page.evaluate(()=>SpatialEditor.document.objects.length),p=await canvasPoint(.75,.75);await page.mouse.click(p.x,p.y);
   assert.equal(await page.evaluate(()=>SpatialEditor.document.objects.length),count,'canvas click after Escape must not place another text');
   checks.push(mode+(narrow?' narrow':'')+': immediate pointer focus, replacement input, font, commit, atomic undo/redo and Escape from font control');
  }
  await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>SpatialEditor.createDocument('space','输入法与已有文字'));
  await chooseText();const id=await place(.55,.45),beforeCancel=await state(),beforeHistory=await history();
  await editor.dispatchEvent('compositionstart',{data:''});await page.keyboard.insertText('中文候选');
  await editor.dispatchEvent('keydown',{key:'Escape',code:'Escape',isComposing:true});
  await editor.dispatchEvent('keydown',{key:'Enter',code:'Enter',ctrlKey:true,isComposing:true});
  assert.equal(await editor.isVisible(),true);assert.equal(await tool(),'text');assert.equal((await object(id)).text,'中文候选');
  await editor.dispatchEvent('compositionend',{data:'中文候选'});await page.keyboard.press('Escape');
  assert.equal(await tool(),'select','one Escape from text input exits placement after composition');assert.equal(await state(),beforeCancel);assert.equal(await history(),beforeHistory);
  // Existing text still supports actual double-click editing and cancellation.
  const textPoint=await page.evaluate(id=>{const A=SpatialEditor,l=A.scene.textBoxes.get(id),p=new DOMPoint(...l.center).matrixTransform(document.querySelector('#canvas').getScreenCTM());return {x:p.x,y:p.y}},id);
  await page.mouse.dblclick(textPoint.x,textPoint.y);assert.equal(await editor.isVisible(),true);assert.equal(await editor.evaluate(e=>e===document.activeElement),true);
  await page.keyboard.insertText('已有文字修改');await page.screenshot({path:path.join(out,'inline-editing.png')});await page.keyboard.press('Escape');
  assert.equal(await state(),beforeCancel);assert.equal(await tool(),'select');assert.equal(await canvas.evaluate(e=>e===document.activeElement),true);
  // The document Escape path must agree when focus was moved off the overlay.
  await page.keyboard.press('t');await place(.3,.6);const offEditor=await state();await page.keyboard.insertText('取消');await canvas.focus();await page.keyboard.press('Escape');
  assert.equal(await state(),offEditor);assert.equal(await tool(),'select');assert.equal(await editor.isVisible(),false);
  await page.keyboard.press('t');await page.keyboard.press('Escape');assert.equal(await tool(),'select','Escape also exits before placement');
  checks.push('IME Escape/Enter guards; one Escape from text input and document; existing-text double-click/cancel; Escape before placement');
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({pass:true,checks,errors,network,note:'Chrome mouse/keyboard/input are real; IME composition events are simulated.'},null,2));
  console.log('PASS text editing: '+checks.join('; '));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
