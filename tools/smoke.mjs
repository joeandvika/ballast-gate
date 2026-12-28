import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {host} from './serve.mjs'

export async function inspectStarter(browser,origin,capture,requireEmpty=false){
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  try{
    const r=await p.goto(origin+'/starter/?test=1')
    assert.ok(r?.ok())
    await p.waitForSelector('body[data-ready]',{timeout:10000})
    const inspect=()=>p.evaluate(()=>window.ballast.read())
    const before=await inspect()
    assert.equal(before.engine,'2.25.0')
    assert.equal(await p.evaluate(()=>document.documentElement.lang),'en')
    assert.ok(await p.evaluate(()=>!!document.querySelector('#world').getContext('webgl2')))
    if(requireEmpty)assert.equal(before.starter,true)
    assert.equal(await p.locator('#launch').isDisabled(),before.starter)
    assert.equal(before.mode,'ready')
    if(capture)await capture(p,'starter')
    await p.getByRole('button',{name:/Select rail B/}).click()
    await p.locator('[data-slot="1"]').click()
    await p.locator('#plus').click()
    const after=await inspect()
    assert.equal(after.plan.rails[1].slot,1)
    assert.equal(after.plan.rails[1].deg,before.plan.rails[1].deg+6)
    await p.locator('#clear').click()
    assert.deepEqual((await inspect()).plan,before.plan)
    assert.deepEqual(errors,[])
    console.log('PASS starter | WebGL2 | select, move, tilt, restore | '+(before.starter?'physics stub':'factory connected'))
  }finally{await p.close()}
}
if(resolve(process.argv[1]||'.')===fileURLToPath(import.meta.url)){
  const site=await host()
  let browser
  try{
    browser=await chromium.launch()
    await inspectStarter(browser,site.origin)
    if(site.versions.length===1){
      assert.equal((await fetch(site.origin+'/reference/')).status,404)
      console.log('PASS student host | reference unavailable')
    }
  }finally{await browser?.close();await site.close()}
}
