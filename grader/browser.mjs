// External controller and read-only observations. Never imports a candidate module.
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {host} from '../tools/serve.mjs'
import {root} from '../tools/build.mjs'
import {inspectStarter} from '../tools/smoke.mjs'
import {validPlan} from '../shared/level.mjs'
import {cases,byName} from './cases.mjs'
import {audit,compareRuns,Divergence} from './oracle.mjs'
import {read,frames,configure,inspectAndResume,inputChecks} from './controls.mjs'
import {checkPixels} from './pixels.mjs'

const candidate=process.argv.includes('--candidate')
const arg=name=>process.argv.find(v=>v.startsWith('--'+name+'='))?.slice(name.length+3)
const just=arg('case')
const extra=arg('plan')
function challenge(value){
  if(just)throw Error('Choose either --case or --plan')
  if(!/^-?\d+(,-?\d+){6}$/.test(value))throw Error('Use --plan=A_slot,A_angle,B_slot,B_angle,C_slot,C_angle,delay_ticks')
  const v=value.split(',').map(Number)
  const plan={rails:[0,2,4].map(i=>({slot:v[i],deg:v[i+1]})),delay:v[6]}
  if(!validPlan(plan))throw Error('Illegal rail setup or delay')
  const reason=arg('expect')||'docked'
  if(!['docked','early','late','miss','pinched','heavy','light','timeout'].includes(reason))throw Error('Unknown outcome')
  const coverage=reason==='docked'?['H.pad']:[]
  return [30,60].map(hz=>({name:'custom'+hz,via:hz===30?'mouse':'keyboard',plan,hz,reason,coverage}))
}
const control=arg('control')
const job=candidate?(['good','mutant'].includes(control)?'probe-'+control:'candidate'):'reference'
const out=resolve(root,'artifacts',extra!=null?job+'-custom':job)
const report={node:process.version,job:candidate?'candidate':'reference',status:'started',
  selection:extra??(just||'all'),screens:[],pixels:[],cases:[],paired:[]}
let server,browser,probe,target,current,page
const save=()=>writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)
  .replace(/\{\s*"tick": [^{}]*?\}/g,obj=>JSON.stringify(JSON.parse(obj)))+'\n')
const image=async(p,key)=>{
  const name=key+'.jpg'
  await p.screenshot({path:resolve(out,name),fullPage:true,scale:'css',type:'jpeg',quality:87,animations:'disabled'})
  report.screens.push(name)
}
const pixels=async(p,state,label)=>report.pixels.push(await checkPixels(p,probe,state,label))
async function load(c){
  const touch=c.via==='touch'
  const viewport=touch?{width:390,height:844}:{width:1440,height:900}
  const p=page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1,serviceWorkers:'block'})
  const errors=[]
  p.setDefaultTimeout(8200)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  p.on('requestfailed',req=>errors.push('Request failed: '+req.failure()?.errorText))
  const url=new URL(target)
  url.searchParams.set('test','1')
  if(c.hz)url.searchParams.set('hz',String(c.hz))
  await p.context().route('**/*',r=>{
    if(new URL(r.request().url()).origin===url.origin)return r.continue()
    return r.abort()
  })
  const response=await p.goto(url.href)
  assert.equal(response?.ok(),true,'candidate response')
  assert.equal(new URL(p.url()).origin,url.origin)
  await p.waitForSelector('body[data-ready]')
  await frames(p)
  const a=await read(p)
  assert.equal(a.starter,false,'Connect a simulation factory first')
  assert.equal(a.engine,'2.25.0','PlayCanvas version')
  assert.equal(a.target,c.hz)
  assert.equal(await p.evaluate(()=>document.documentElement.lang),'en')
  assert.ok(await p.evaluate(()=>!!document.querySelector('#world').getContext('webgl2')))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow')
  assert.deepEqual(errors,[],'startup errors')
  return {p,errors}
}
async function end(p){
  await p.waitForFunction(()=>['won','lost'].includes(window.ballast.read().mode),null,{timeout:65000})
  await frames(p)
  return read(p)
}

const pairing=new Map()
async function trial(c){
  const row=current={name:c.name,via:c.via,clock:c.hz||'elapsed',plan:c.plan,
    expected:{cause:c.reason,coverage:c.coverage},actions:[]}
  report.cases.push(row)
  const {p,errors}=await load(c)
  if(c.name==='ready-miss'||c.via==='touch'){
    await image(p,c.via==='touch'?'phone':'setup')
    await pixels(p,null,c.name+'-setup')
  }
  const controls=await configure(p,c,row.actions)
  if(c.name==='split30'||c.via==='touch')await image(p,c.name+'-plan')
  await controls.launch()
  assert.equal((await read(p)).mode,'running')
  if(c.name==='late')await inspectAndResume(p,c,controls,image,pixels,row)
  const state=await end(p)
  const {trace,draws}=await p.evaluate(()=>({trace:window.ballast.history(),draws:window.ballast.draws()}))
  row.actual={cause:state.state.cause,mode:state.mode,tick:state.state.tick,draws:draws.length,events:state.events}
  row.audit=audit(c,trace,state.events)
  assert.deepEqual(state.state,trace.at(-1),'final state disagrees with history')
  assert.equal(state.mode,state.state.result)
  assert.equal(await p.locator('#elapsed').innerText(),(state.state.tick/120).toFixed(2)+' s')
  assert.deepEqual(state.plan,c.plan)
  if(c.hz&&!row.inspection){
    const stride=120/c.hz
    for(let i=0;i<draws.length;i++){
      if(draws[i]!==Math.min((i+1)*stride,state.state.tick))
        throw new Divergence(draws[i],'R5','wrong number of steps per draw')
    }
    assert.equal(draws.length,Math.ceil(state.state.tick/stride))
  }
  if(c.reason==='docked'){
    assert.equal(await p.locator('#hold').innerText(),'60 / 60')
    await pixels(p,state.state,c.name+'-finish')
  }
  if(c.reason==='docked'||extra!=null){
    const key=c.name.replace(/(30|60)$/,'')
    const first=pairing.get(key)
    if(first){
      compareRuns(first.trace,trace)
      assert.deepEqual(first.events.map(e=>[e.tick,e.type,e.ball,e.body,e.reason,e.steps]),
        state.events.map(e=>[e.tick,e.type,e.ball,e.body,e.reason,e.steps]))
      report.paired.push([first.name,c.name])
    }else pairing.set(key,{name:c.name,trace,events:state.events})
  }
  await image(p,c.name)
  if(c.name==='early'||c.via==='touch'){
    const before=await p.locator('#world').boundingBox()
    await controls.button('#review')
    if(c.name==='early'){
      const cut=state.events.find(e=>e.type==='break'&&e.steps===35).tick
      const scrub=p.locator('#scrub')
      for(let i=0;i<10&&Number(await scrub.inputValue())>cut;i++)await controls.button('#prevEvent')
      assert.equal(await scrub.inputValue(),String(cut))
      assert.equal(await p.locator('#charge').innerText(),'0 / 36')
      await controls.button('#prevEvent')
      assert.equal(await scrub.inputValue(),String(cut-1))
      assert.equal(await p.locator('#charge').innerText(),'35 / 36')
      await frames(p)
      await image(p,'review')
      await pixels(p,trace[cut-1],'review')
      await controls.button('#nextEvent')
      assert.equal(await scrub.inputValue(),String(cut))
      await scrub.press('Home')
      assert.equal(await p.locator('#elapsed').innerText(),'0.00 s')
      await scrub.press('ArrowRight')
      assert.equal(await scrub.inputValue(),'1')
      await p.keyboard.press('Escape')
    }else{
      await controls.button('#prevEvent')
      assert.equal(await p.locator('#hold').innerText(),'59 / 60')
      await image(p,'phone-review')
      await controls.button('#done')
    }
    assert.equal(await p.locator('#reviewBar').isVisible(),false)
    assert.deepEqual(await read(p),state,'review changed the result')
    assert.deepEqual(await p.locator('#world').boundingBox(),before)
    row.review='pass'
  }
  if(c.name==='ready-miss'){
    await controls.button('#replay')
    const second=await end(p)
    assert.deepEqual(second.events,state.events,'R4 replay drift')
    compareRuns(trace,await p.evaluate(()=>window.ballast.history()))
    row.replay=true
  }
  await controls.reset()
  const reset=await read(p)
  assert.equal(reset.mode,'ready')
  assert.equal(reset.state,null)
  assert.deepEqual(reset.events,[])
  assert.deepEqual(reset.plan,c.plan)
  assert.deepEqual(await p.evaluate(()=>window.ballast.history()),[])
  if(c.name==='early'){
    assert.equal(await p.locator('#trace').getAttribute('aria-pressed'),'true')
    assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#prior path')].every(el=>el.getAttribute('d').length>100)))
    await image(p,'last-path')
    await p.keyboard.press('t')
    assert.equal(await p.locator('#trace').getAttribute('aria-pressed'),'false')
  }
  assert.deepEqual(errors,[],'page or console error')
  await p.close()
  row.status='pass'
  console.log('PASS '+[c.name,c.via,row.actual.cause,'t='+row.audit.steps,'draws='+draws.length,'events='+state.events.length].join(' | '))
  await save()
}

await mkdir(out,{recursive:true})
try{
  if(just&&!byName(just))throw Error('Unknown case')
  if(arg('expect')&&extra==null)throw Error('Use --expect with --plan')
  const subset=extra!=null||!!just
  const chosen=extra!=null?challenge(extra):just?[byName(just)]:cases
  if(candidate){
    const u=new URL(arg('url'))
    if(u.protocol!=='http:'||u.hostname!=='127.0.0.1'||u.username||u.password||u.hash||u.search)
      throw Error('Pass a local HTTP URL including the trailing slash, without credentials, query or fragment')
    if(!u.pathname.endsWith('/'))throw Error('Include the trailing slash')
    target=u.href
  }else{
    server=await host()
    target=server.origin+'/reference/'
  }
  browser=await chromium.launch()
  report.chromium=browser.version()
  console.log('Node '+report.node+' | Chromium '+report.chromium+' | PlayCanvas 2.25.0 | WebGL2')
  probe=await browser.newPage()
  if(!candidate&&!subset)await inspectStarter(browser,server.origin,image,true)
  if(!subset){
    const {p,errors}=await load({hz:30})
    await inputChecks(p)
    assert.deepEqual(errors,[])
    await p.close()
    report.controls='pass'
    console.log('PASS controls | cancel, swap, limits, sound, help, pause, reset')
  }
  for(const c of chosen)await trial(c)
  if(!subset)assert.equal(report.paired.length,2)
  if(extra!=null)assert.equal(report.paired.length,1)
  report.status='pass'
  console.log('PASS '+report.job+' | '+report.cases.length+' cases | '+report.paired.length+' cadence pairs | '+report.pixels.length+' pixel checks')
}catch(e){
  report.status='fail'
  if(current)current.status='fail'
  const failure=report.failure={name:current?.name||'startup',rule:e.rule||'check',firstMismatchTick:e.tick??null,detail:e.message.slice(0,800)}
  if(page&&!page.isClosed()){
    try{
      failure.lastObservedTick=(await read(page)).state?.tick??0
      await image(page,'failure')
    }catch{}
  }
  console.error('FAIL '+failure.name+' | '+failure.detail)
  process.exitCode=browser?1:2
}finally{
  await save()
  await browser?.close()
  await server?.close()
}
