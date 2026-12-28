// Optional single-file build. Keep upstream notices with the offline copy.
import {build,root} from './build.mjs'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
await build()
const read=name=>readFile(resolve(root,name),'utf8')
const [shell,js,css,rights,licenses]=await Promise.all([
  'dist/reference/index.html','dist/reference/main.js','dist/reference/panel.css','RIGHTS.md','NOTICES.txt'
].map(read))
if(/<\/script/i.test(js+rights+licenses)||/<\/style/i.test(css))throw Error('Unsafe inline delimiter')
const output=shell.replace('<link rel="stylesheet" href="./panel.css">',()=>'<style>'+css+'</style>')
  .replace('<script src="./main.js" defer></script>','')
  .replace('</body>',()=>'<script id="credits" type="text/plain">\n'+rights+'\n'+licenses+
    '</script>\n<script>\n'+js+'\n</script></body>')
await mkdir(resolve(root,'artifacts'),{recursive:true})
const file=resolve(root,'artifacts/Ballast-Gate.html')
await writeFile(file,output)
const browser=await chromium.launch()
try{
  const p=await browser.newPage({offline:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected network request')})
  await p.goto(pathToFileURL(file).href)
  await p.waitForSelector('body[data-ready=reference]',{timeout:10000})
  for(const key of 'a1eeeeb6qqqqqqc4qqqqq')await p.keyboard.press(key)
  for(let i=0;i<5;i++)await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('Space')
  await p.waitForSelector('body[data-mode=won]',{timeout:35000})
  assert.equal(await p.locator('#hold').innerText(),'60 / 60')
  assert.equal(await p.locator('#diagStamp').innerText(),'T 647')
  assert.deepEqual(errors,[])
  console.log('PASS offline | artifacts/Ballast-Gate.html | normal clock | docked at 647 | no HTTP requests')
}finally{await browser.close()}
