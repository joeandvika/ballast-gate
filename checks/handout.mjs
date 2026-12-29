import {spawnSync} from 'node:child_process'
import {mkdtemp,rm,readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const temp=await mkdtemp(join(tmpdir(),'skyraft-lab-'))
const out=join(temp,'exercise')
function child(bin,args,cwd,code=0){
  const proc=spawnSync(bin,args,{cwd,encoding:'utf8',timeout:100000})
  if(proc.error)throw proc.error
  assert.equal(proc.status,code,proc.stderr.slice(0,550))
  return proc.stdout.trim()
}
try{
  const args=['tools/handout.mjs','--out',out]
  console.log(child(process.execPath,args))
  child(process.execPath,args,undefined,1)
  const paths=await readdir(out,{recursive:true})
  assert.ok(paths.includes('starter/candidate.mjs'))
  assert.ok(!paths.some(s=>/^(reference|evaluation|checks|grader|evidence|node_modules|dist)/.test(s)))
  const example=await readFile(join(out,'starter/candidate.mjs'),'utf8')
  assert.ok(example.includes('todo'))
  const guide=await readFile(join(out,'README.md'),'utf8')
  assert.ok(guide.includes('](http://127.0.0.1:4173/starter/)'))
  for(const match of guide.matchAll(/\]\(([^)]+)\)/g)){
    if(match[1].startsWith('http'))continue
    assert.ok(paths.includes(match[1]),'missing exercise guide link '+match[1])
  }
  const npm=(...words)=>child(process.execPath,[process.env.npm_execpath,...words],out)
  npm('ci','--offline','--no-audit','--no-fund')
  npm('run','portable')
  console.log('PASS isolated exercise | clean offline install, no answer or evaluator, refuses overwrite')
  const {serve}=await import(pathToFileURL(join(out,'tools/serve.mjs')))
  const server=await serve({port:0})
  const browser=await chromium.launch()
  try{
    const p=await browser.newPage({viewport:{width:1024,height:768}})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const dest=await p.goto(server.url)
    assert.equal(dest.url(),server.url+'/starter/')
    assert.equal((await fetch(server.url+'/reference/')).status,404)
    await p.waitForTimeout(250)
    await p.keyboard.press('a')
    assert.match(await p.locator('#echo').innerText(),/KeyA.+\(-1, 1\)/)
    await p.goto(pathToFileURL(join(out,'dist/skyraft-starter.html')).href)
    await p.waitForTimeout(250)
    await p.keyboard.press('w')
    assert.match(await p.locator('#echo').innerText(),/KeyW.+\(0, 0\)/)
    await p.goto(pathToFileURL(join(process.cwd(),'dist/skyraft-reference.html')).href)
    await p.locator('#start').click()
    await p.keyboard.press('q');await p.keyboard.press('Space')
    await p.waitForFunction(()=>document.getElementById('n-wood').textContent==='12')
    assert.equal(await p.evaluate(()=>typeof window.readVoyage),'undefined')
    assert.deepEqual(errors,[])
    console.log('PASS standalone | lab HTTP + file, reference file, salvage 9 -> 12, observer off')
  }finally{await browser.close();await server.close()}
}finally{await rm(temp,{recursive:true,force:true})}
