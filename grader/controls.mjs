import assert from 'node:assert/strict'
import {slots} from '../shared/level.mjs'
export const read=p=>p.evaluate(()=>window.ballast.read())
export async function frames(p){
  await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok)))))
}
export async function configure(p,c,actions){
  const control=selector=>p.locator(selector)
  const touch=c.via==='touch',keys=c.via==='keyboard'
  async function press(key){
    await p.keyboard.press(key);actions.push(key)
  }
  async function button(selector){
    if(touch)await control(selector).tap()
    else await control(selector).click()
    actions.push((touch?'tap ':'click ')+selector)
  }
  for(const [i,goal] of c.plan.rails.entries()){
    const letter='ABC'[i],old=(await read(p)).plan.rails[i]
    if(keys){
      await press(letter.toLowerCase())
      await press(String(goal.slot))
    }else if(touch){
      await button('[data-rail="'+letter+'"]')
      await button('[data-slot="'+goal.slot+'"]')
    }else if(old.slot!==goal.slot){
      const point=async id=>{
        const {x,y,width,height}=await control('#board').boundingBox()
        const [u,v]=slots[id-1]
        return [x+width*u/1000,y+height*v/650]
      }
      await p.mouse.move(...await point(old.slot))
      await p.mouse.down()
      await p.mouse.move(...await point(goal.slot),{steps:6})
      await p.mouse.up()
      actions.push('drag '+letter+' '+old.slot+' to '+goal.slot)
    }else await button('[data-rail="'+letter+'"]')
    const delta=(goal.deg-old.deg)/6
    for(let n=0;n<Math.abs(delta);n++){
      if(keys)await press(delta>0?'e':'q')
      else await button(delta>0?'#plus':'#minus')
    }
    assert.deepEqual((await read(p)).plan.rails[i],goal,'R1 placement '+letter)
  }
  const lag=c.plan.delay, current=(await read(p)).plan.delay
  if(current!==lag){
    if(keys){
      for(let i=0;i<Math.abs(lag-current)/12;i++)await press(lag<current?'ArrowLeft':'ArrowRight')
    }else{
      const box=await control('#delay').boundingBox()
      const pt={position:{x:11+(box.width-22)*lag/240,y:box.height/2}}
      if(touch)await control('#delay').tap(pt);else await control('#delay').click(pt)
      actions.push((touch?'tap':'click')+' delay '+lag)
    }
  }
  const s=await read(p)
  assert.deepEqual(s.plan,c.plan,'R1 player inputs must match the requested plan')
  assert.equal(s.mode,'ready')
  assert.equal(s.state,null)
  return {
    button,
    launch:async()=>keys?press('Space'):button('#launch'),
    reset:async()=>keys?press('r'):button('#reset')
  }
}

// The production page has no API to set positions or decide an outcome.
export async function inspectAndResume(p,c,controls,shot,pixelCheck,report){
  const waitForTick=async n=>p.waitForFunction(min=>window.ballast.read().state?.tick>=min,n,{timeout:40000})
  await waitForTick(116)
  await controls.launch()
  const pause=await read(p)
  assert.equal(pause.mode,'paused','R4 pause')
  const frozen=pause.state
  assert.ok(frozen.tick>=116&&frozen.tick<396)
  await p.keyboard.press('q')
  await p.keyboard.press('1')
  await p.keyboard.press('ArrowRight')
  await p.waitForTimeout(135)
  assert.deepEqual((await read(p)).state,frozen,'R4 pause did not freeze counters and positions')
  assert.deepEqual((await read(p)).plan,c.plan,'R1 layout lock')
  await pixelCheck(p,frozen,c.name+'-flight')
  await controls.button('#step')
  assert.equal((await read(p)).state.tick,frozen.tick+1,'R4 step must advance exactly one tick')
  await controls.button('#advance')
  assert.equal((await read(p)).state.tick,frozen.tick+13,'R4 0.1 s is 12 ticks')
  report.inspection={pauseTick:frozen.tick,afterSteps:frozen.tick+13,layoutLocked:true,wallMilliseconds:135}
  // Reach the first open sample from the real controls, without seeking into a saved trace.
  for(let i=0;i<42;i++){
    const z=await read(p)
    if(z.state.window||z.state.result!=='running')break
    await controls.button('#advance')
  }
  const opening=await read(p)
  if(!opening.state.window)throw Error('R2 no opening observed during inspection')
  await frames(p)
  await shot(p,'gate-open')
  await pixelCheck(p,opening.state,'gate-open')
  report.inspection.openSample=opening.state.tick
  await controls.launch()
  assert.equal((await read(p)).mode,'running','R4 resume')
}

export async function inputChecks(p){
  const a=await read(p)
  const board=await p.locator('#world').boundingBox()
  const slot2=slots[1]
  await p.mouse.move(board.x+board.width*slot2[0]/1000,board.y+board.height*slot2[1]/650)
  await p.mouse.down()
  await p.mouse.move(board.x+board.width*.58,board.y+board.height*.2,{steps:5})
  await p.keyboard.press('Escape')
  await p.mouse.up()
  assert.deepEqual((await read(p)).plan,a.plan,'R1 cancelled drag')
  await p.keyboard.press('a')
  await p.keyboard.press('4')
  assert.deepEqual((await read(p)).plan.rails.map(t=>t.slot),[4,2,5])
  for(let i=0;i<14;i++)await p.keyboard.press('e')
  assert.equal((await read(p)).plan.rails[0].deg,30)
  assert.ok(await p.locator('#plus').isDisabled())
  await p.locator('#delay').press('End')
  assert.equal((await read(p)).plan.delay,240)
  await p.locator('#clear').click()
  assert.deepEqual((await read(p)).plan,a.plan)
  await p.locator('#sound').click()
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true')
  await p.locator('#sound').click()
  await p.locator('#launch').click()
  await p.locator('#help').click()
  assert.equal((await read(p)).mode,'paused')
  await p.locator('#back').click()
  assert.equal((await read(p)).mode,'paused')
  await p.locator('#reset').click()
  const clean=await read(p)
  assert.equal(clean.mode,'ready');assert.equal(clean.state,null);assert.deepEqual(clean.events,[])
  assert.deepEqual(clean.plan,a.plan)
}
