import {readFileSync as read,readdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const str=f=>read(f,'utf8').replaceAll('\r\n','\n').trim()
const lock=JSON.parse(str('package-lock.json'))
const expected={
  phaser:['3.90.0','MIT'],eventemitter3:['5.0.4','MIT'],esbuild:['0.28.2','MIT'],
  playwright:['1.66.1','Apache-2.0'],'playwright-core':['1.66.1','Apache-2.0']
}
let platforms=0
for(const [path,v] of Object.entries(lock.packages)){
  if(!path)continue
  const name=path.slice(13)
  assert.ok(path.startsWith('node_modules/'))
  assert.equal(new URL(v.resolved).origin,'https://registry.npmjs.org')
  assert.match(v.integrity,/^sha512-/)
  if(name.startsWith('@esbuild/')){
    assert.equal(v.optional,true);platforms++
    assert.deepEqual([v.version,v.license],expected.esbuild)
  }else{
    assert.deepEqual([v.version,v.license],expected[name],name)
    assert.equal(JSON.parse(str(path+'/package.json')).version,v.version)
  }
}
for(const name of Object.keys(expected))assert.ok(lock.packages['node_modules/'+name])
console.log('PASS lock | 5 named npm packages + '+platforms+' platform variants, registry, versions, digests, license IDs')
for(const [name,label,file] of [
  ['phaser','phaser-MIT','LICENSE.md'],['eventemitter3','eventemitter3-MIT','LICENSE'],
  ['esbuild','esbuild-MIT','LICENSE.md'],
  ...['playwright','playwright-core'].flatMap(s=>[[s,'playwright-Apache-2.0','LICENSE'],[s,'playwright-NOTICE','NOTICE'],[s,s+'-ThirdPartyNotices','ThirdPartyNotices.txt']])
]){
  assert.equal(str('licenses/'+label+'.txt'),str('node_modules/'+name+'/'+file),name+' license')
}
const phaser=str('node_modules/phaser/dist/phaser-arcade-physics.js')
for(const id of ['earcut-ISC','simplify-BSD'])assert.ok(phaser.includes(str('licenses/'+id+'.txt')))
console.log('PASS license texts | Phaser, eventemitter3, esbuild, Playwright + core, Earcut, Simplify')
for(const dir of ['starter','shared','reference']){
  for(const f of readdirSync(dir,{recursive:true})){
    const path=join(dir,f)
    if(!statSync(path).isFile())continue
    assert.match(path,/\.(?:html|css|mjs)$/)
    const source=str(path)
    assert.ok(!/https?:\/\/|\bfetch\s*\(|XMLHttpRequest|\bWebSocket\b|localStorage|document\.cookie/i.test(source),path+' network or persistence')
    if(dir!=='reference')assert.ok(!/\.\.\/(reference|grader)\//.test(source))
  }
}
assert.match(str('SOURCES.md'),/AI model training/)
console.log('PASS browser sources | local code and generated art, no remote URL or storage API matches')
