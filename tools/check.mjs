// Run the rule tests and the browser checks in separate processes. Propagate failure.
import {spawnSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
import {root} from './build.mjs'
const tests=readdirSync(new URL('../tests/',import.meta.url)).filter(f=>f.endsWith('.test.mjs')).sort()
if(!tests.length)throw Error('Rule suite missing')
for(const args of [['--test',...tests.map(t=>'tests/'+t)],['grader/browser.mjs']]){
  const r=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'})
  if(r.error)throw r.error
  if(r.status!==0)process.exit(r.status??2)
}
