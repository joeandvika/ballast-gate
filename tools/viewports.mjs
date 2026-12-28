// Exercise the ordinary URL without observation hooks. Dimensions are CSS px.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {host} from './serve.mjs'
const sizes=[[320,568],[375,667],[390,844],[430,932],[568,320],[667,375],
  [844,390],[768,1024],[900,800],[941,741],[1024,768],[1280,720],[1366,768],[1600,900],[1920,1080]]
const site=await host()
let browser
try{
  browser=await chromium.launch()
  const p=await browser.newPage({reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(site.origin+'/reference/')
  await p.waitForSelector('body[data-ready]')
  assert.equal(await p.evaluate(()=>!!window.ballast),false)
  const measure=()=>p.evaluate(()=>{
    const box=k=>document.querySelector(k).getBoundingClientRect()
    const world=box('#world'),action=box('#launch')
    const clipped=[...document.querySelectorAll('aside button, .line label, #reason, #hint, .brand, header, #delay')]
      .filter(el=>el.clientWidth>1&&el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className)
    return {boardY:world.y,actionY:action.y,clipped,
      overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth,action.bottom-innerHeight,world.bottom-innerHeight)}
  })
  for(const [width,height] of sizes){
    const name=width+'x'+height
    await p.setViewportSize({width,height})
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
    const start=await measure()
    await p.keyboard.press('Space')
    await p.waitForSelector('body[data-mode=running]')
    await p.keyboard.press('Space')
    await p.waitForSelector('body[data-mode=paused]')
    const paused=await measure()
    for(const a of [start,paused]){
      assert.deepEqual(a.clipped,[],name+' clipped controls')
      assert.ok(a.overflow<1,name+' overflow '+a.overflow)
    }
    const jump=Math.abs(start.boardY-paused.boardY)
    assert.ok(jump<1,name+' board moved by '+jump)
    console.log('PASS '+name+' | board shift '+jump.toFixed(1)+' px | Launch and Resume in view')
    await p.keyboard.press('r')
  }
  assert.deepEqual(errors,[])
  console.log('PASS '+sizes.length+' viewports | ordinary URL | reduced motion | observer absent')
}finally{
  await browser?.close()
  await site.close()
}
