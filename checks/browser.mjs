// Exercise public controls in real time. Read-only state observations close the
// loop. No time skips, event injection into Phaser, direct commands or setters.
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'

const capture=process.argv.includes('--capture')
const quick=process.argv.includes('--quick')
const dir='artifacts/live'
if(capture)await mkdir(dir,{recursive:true})
const app=await serve({port:0})
const browser=await chromium.launch({headless:true})
const issues=[],transcript={}
const read=p=>p.evaluate(()=>JSON.parse(window.readVoyage()))
const snap=async(p,name)=>{if(capture)await p.screenshot({path:join(dir,name+'.png')})}
const at=async(p,tick)=>{
  await p.waitForFunction(t=>{
    const s=JSON.parse(window.readVoyage())
    return s.tick>=t||s.phase!=='active'
  },tick,{polling:60,timeout:52000})
  const s=await read(p)
  assert.ok(s.tick>=tick,'stopped at '+s.tick+' ('+s.phase+') before '+tick)
  return s
}
async function open(w,h,touch=false,lang='en',starter=false){
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:touch,locale:lang==='zh'?'zh-CN':'en-US'})
  p.setDefaultTimeout(7500)
  p.on('pageerror',e=>issues.push(e.message))
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
  await p.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin===app.url)return route.continue()
    issues.push('non-local request '+url.origin)
    return route.abort()
  })
  await p.goto(app.url+(starter?'/starter/':'/reference/?observe=1&lang='+lang))
  if(starter)await p.locator('#stage canvas').waitFor()
  else{
    await p.waitForSelector('#app[data-ready="true"]')
    const obs=await read(p)
    assert.equal(obs.phase,'title');assert.equal(obs.phaser,'3.90.0')
  }
  return p
}
async function click(p,id,touch=false){
  if(touch)await p.locator('#'+id).tap()
  else await p.locator('#'+id).click()
}
const rect=async(p,id)=>p.locator(id).boundingBox()
async function visible(p,ids){
  const {width,height}=p.viewportSize()
  for(const id of ids){
    const r=await rect(p,id)
    assert.ok(r&&r.x>=-.6&&r.y>=-.6&&r.x+r.width<=width+1&&r.y+r.height<=height+1,'outside '+width+'x'+height+' '+id+': '+JSON.stringify(r))
  }
}
async function layout(p){
  const ids=['#bars','#voyage','#options','#hint','#tools']
  await visible(p,[...ids,'#tool-deck','#tool-scrap','#tool-repair'])
  const boxes=await Promise.all(ids.map(id=>rect(p,id)))
  const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y
  for(let i=0;i<boxes.length;i++)for(let k=0;k<i;k++){
    assert.ok(!overlaps(boxes[i],boxes[k]),p.viewportSize().width+' overlap '+[ids[i],ids[k]])
  }
  const s=await read(p)
  for(const v of s.drifting){
    assert.ok(!boxes.some(b=>overlaps({x:v.x-8,y:v.y-8,width:16,height:16},b)),'covered cargo '+v.id)
  }
}
function log(run,s,action){
  transcript[run]??=[]
  transcript[run].push({tick:s.tick,input:action,stock:s.stock,load:[s.meters.mass,s.meters.lift],
    storms:s.storms,phase:s.phase,reason:s.reason,catches:s.stats.catches,repairs:s.stats.repairs})
}
async function point(p,x,y,touch=false){
  const {cx,cy,tw,th}=(await read(p)).camera
  const X=cx+tw*x,Y=cy+th*y
  if(touch)await p.touchscreen.tap(X,Y)
  else await p.mouse.click(X,Y)
}
async function catchOne(p,id,style,run){
  const s=await read(p),v=s.drifting.find(v=>v.id===id)
  assert.ok(v,'missing cargo '+id+' at '+s.tick)
  if(style==='drag'){
    const {cx,cy,tw,th}=s.camera
    await p.mouse.move(cx+s.player.x*tw,cy+s.player.y*th);await p.mouse.down()
    await p.mouse.move(v.x,v.y,{steps:8});await p.mouse.up()
    await p.waitForTimeout(106);await snap(p,'03-hook')
  }else if(style==='touch')await p.touchscreen.tap(v.x,v.y)
  else await p.mouse.click(v.x,v.y)
  await p.waitForFunction(n=>JSON.parse(readVoyage()).stats.catches>n,s.stats.catches)
  const after=await read(p)
  const item=after.events.filter(e=>e.type==='collect').at(-1)
  assert.equal(item.id,id,'hooked a different object')
  assert.equal(item.kind,v.kind)
  assert.equal(after.stats.catches,s.stats.catches+1)
  assert.equal(after.cast,null)
  log(run,after,style+' '+v.kind+' #'+id)
}
async function patch(p,count,touch,run){
  const n=(await read(p)).stats.repairs
  for(let i=0;i<count;i++){
    if(touch)await click(p,'tool-repair',true)
    else await p.keyboard.press('e')
    const s=await read(p)
    assert.equal(s.stats.repairs,n+i+1)
    log(run,s,touch?'tap Patch':'E')
  }
  assert.equal((await read(p)).fallAt,null)
}
async function reset(p,touch,run){
  await click(p,'retry',touch)
  const s=await read(p)
  assert.equal(s.phase,'active')
  assert.ok(s.tick<20);assert.equal(s.storms,0)
  assert.deepEqual(s.stock,{wood:9,fiber:5,water:18})
  assert.equal(s.stats.catches,0);assert.equal(s.tiles.length,9)
  assert.deepEqual(s.drifting.map(v=>v.id),[1,2,3,4,5,6,7,8])
  log(run,s,'retry')
}
async function starterSmoke(){
  const p=await open(1024,820,false,'en',true)
  await p.waitForTimeout(200)
  await p.keyboard.press('w')
  assert.match(await p.locator('#echo').innerText(),/KeyW.+\(0, 0\)/)
  const r=await rect(p,'#stage canvas')
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down()
  await p.mouse.move(r.x+r.width*.65,r.y+r.height/2,{steps:4});await p.mouse.up()
  assert.match(await p.locator('#echo').innerText(),/\(0, 0\).+\(2, 0\)/)
  await click(p,'freeze');assert.match(await p.locator('#echo').innerText(),/paused/)
  await snap(p,'00-starter')
  await p.close()
  console.log('PASS starter | canvas, marker, drag echo, freeze')
}
async function sizes(){
  const sizes=[[320,568],[390,844],[768,1024],[568,320],[667,375],[720,480],[768,480],[844,390],[1024,768],[1280,720],[1440,900]]
  for(const [w,h] of sizes){
    const p=await open(w,h,w<900,w===390?'zh':'en')
    await visible(p,['#title canvas','#start','#guide','#audio','#language'])
    if(w===1280)await snap(p,'01-title')
    if(w===390)await snap(p,'01-title-mobile')
    await click(p,'language')
    assert.equal((await read(p)).lang,w===390?'en':'zh')
    await click(p,'language')
    await click(p,'start')
    await layout(p)
    await snap(p,'layout-'+w)
    await click(p,'pause')
    const paused=await read(p)
    assert.equal(paused.phase,'paused')
    await click(p,'read')
    await p.locator('#popup input').check()
    await click(p,'back')
    assert.equal((await read(p)).tick,paused.tick)
    await click(p,'resume')
    await at(p,paused.tick+2)
    await p.close()
  }
  console.log('PASS layouts | '+sizes.map(d=>d.join('x')).join(' ')+' | locale and pause/manual')
}
async function keyboard(){
  const p=await open(1024,768)
  await click(p,'audio')
  assert.equal(await p.locator('#audio').getAttribute('aria-pressed'),'true')
  await click(p,'audio')
  assert.equal(await p.locator('#audio').getAttribute('aria-pressed'),'false')
  await click(p,'guide');await p.keyboard.press('Escape')
  await p.locator('#popup').waitFor({state:'hidden'})
  await p.keyboard.press('Enter')
  await at(p,2)
  await p.keyboard.press('w');await p.keyboard.press('Space')
  assert.equal((await read(p)).events.at(-1).code,'edge')
  await p.keyboard.press('s');await p.keyboard.press('q')
  assert.equal((await read(p)).locked,1)
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>JSON.parse(readVoyage()).stats.catches===1)
  assert.equal((await read(p)).stock.wood,12)
  for(const k of ['1','ArrowRight','ArrowRight','Enter'])await p.keyboard.press(k)
  assert.equal((await read(p)).events.at(-1).code,'adjacent')
  for(const k of ['ArrowLeft','Enter'])await p.keyboard.press(k)
  assert.equal((await read(p)).tiles.length,10)
  await point(p,1,2)
  await p.waitForFunction(()=>JSON.parse(readVoyage()).player.y===2)
  await p.keyboard.press('w')
  for(const k of ['x','ArrowRight','ArrowDown','ArrowDown','Enter'])await p.keyboard.press(k)
  assert.equal((await read(p)).tiles.length,9)
  assert.equal((await read(p)).stock.wood,12)
  await p.keyboard.press('p');assert.equal((await read(p)).phase,'paused')
  await p.keyboard.press('p')
  await p.setViewportSize({width:390,height:844})
  await p.waitForFunction(()=>JSON.parse(readVoyage()).camera.cx===195)
  await layout(p)
  await p.close()
  console.log('PASS keyboard | edge refusal, Q + Space, arrows + Enter, walk, dismantle, P, resize')
}
async function rain(){
  const p=await open(1280,720,false,'zh')
  await click(p,'start');await at(p,5)
  await snap(p,'02-launch')
  const build=async(k,x,y)=>{
    await p.keyboard.press(k);await point(p,x,y)
    const s=await read(p)
    log('rain',s,k+' click '+x+','+y)
    return [s.stock.wood,s.meters.mass,s.meters.lift]
  }
  assert.deepEqual(await build('3',1,0),[9,7,10])
  assert.equal((await read(p)).events.at(-1).code,'heavy')
  await p.waitForTimeout(120);await snap(p,'02-reject')
  assert.deepEqual(await build('2',-1,0),[6,8,12])
  assert.deepEqual(await build('3',1,0),[2,12,12])
  assert.deepEqual(await build('2',1,1),[2,12,12])
  assert.equal((await read(p)).events.at(-1).code,'wood')
  await p.keyboard.press('Escape')
  await catchOne(p,1,'drag','rain')
  for(const id of [3,7])await catchOne(p,id,'click','rain')
  await build('2',0,-1);await build('4',0,0)
  const ready=await read(p)
  assert.equal(ready.meters.benches,1)
  assert.equal(ready.meters.repairCost,1)
  assert.equal(ready.meters.tanks,1)
  assert.equal(ready.meters.cells,2)
  assert.equal(ready.meters.spare,0)
  const warning=await at(p,466)
  assert.equal(warning.target.part,'lift')
  assert.match(await p.locator('#alerts').innerText(),/迎风/)
  await snap(p,'04-warning')
  for(let i=1;i<=3;i++){
    const hit=await at(p,600*i+12)
    assert.equal(hit.storms,i)
    assert.ok(hit.fallAt)
    assert.equal(hit.stats.rain,i*14)
    assert.equal(hit.meters.spare,i===2?-4:-6)
    if(i===1){
      assert.match(await p.locator('#stage').innerText(),/东/)
      await snap(p,'05-storm')
    }
    log('rain',hit,'gust '+i)
    await patch(p,2,false,'rain')
    if(i===1){await at(p,682);await catchOne(p,11,'click','rain')}
  }
  const end=await at(p,1960)
  assert.equal(end.reason,'home')
  assert.equal(end.stats.repairs,6)
  assert.equal(end.stats.catches,4)
  assert.deepEqual(end.stock,{wood:0,fiber:2,water:11})
  log('rain',end,'port')
  await snap(p,'06-home');await reset(p,false,'rain');await p.close()
  return 'desktop rain | exact R1, drag, four builds, three storms, six repairs, home 1960, water 11, retry'
}
async function barrels(){
  const p=await open(390,844,true)
  await click(p,'start',true);await at(p,4)
  for(const id of [2,3])await catchOne(p,id,'touch','barrels')
  await point(p,0,0,true)
  await p.waitForFunction(()=>JSON.parse(readVoyage()).player.y===0)
  await point(p,0,1,true)
  await p.waitForFunction(()=>JSON.parse(readVoyage()).player.y===1)
  for(const [tick,id] of [[420,12],[617,0],[760,10],[1050,20],[1217,0],[1530,18],[1817,0]]){
    await at(p,tick)
    if(id)await catchOne(p,id,'touch','barrels')
    else await patch(p,1,true,'barrels')
  }
  const end=await at(p,1960)
  assert.equal(end.reason,'home')
  assert.equal(end.stats.rain,0)
  assert.equal(end.stats.catches,6)
  assert.deepEqual(end.stock,{wood:9,fiber:1,water:19})
  log('barrels',end,'port')
  await snap(p,'07-mobile');await reset(p,true,'barrels');await p.close()
  return 'mobile touch | walk, five barrels, fibre, three repairs, home 1960, water 19, retry'
}
async function loss(kind){
  const p=await open(960,640)
  await click(p,'start');await at(p,6)
  if(kind==='fall')await catchOne(p,2,'click','fall')
  const desired=kind==='fall'?760:720
  const end=await at(p,desired)
  assert.equal(end.phase,'lost');assert.equal(end.tick,desired);assert.equal(end.reason,kind)
  log(kind,end,'loss')
  await snap(p,'08-'+kind);await reset(p,false,kind);await p.close()
  return kind+' | lost at '+desired+', retry clean'
}
try{
  console.log('Browser | Chromium '+browser.version()+' | Phaser 3.90.0 | loopback only')
  await starterSmoke()
  await sizes()
  await keyboard()
  if(!quick){
    const routes=[rain,barrels,()=>loss('dry'),()=>loss('fall')]
    const results=await Promise.allSettled(routes.map(run=>run()))
    for(const result of results){
      if(result.status==='fulfilled')console.log('PASS '+result.value)
      else console.error(result.reason)
    }
    assert.ok(results.every(r=>r.status==='fulfilled'),'browser route failure')
    if(capture)await writeFile(join(dir,'input-log.json'),JSON.stringify(transcript,null,2)+'\n')
  }
  assert.deepEqual(issues,[])
  console.log('PASS no uncaught errors or external requests')
}finally{await browser.close();await app.close()}
