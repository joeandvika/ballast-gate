// Run only locally trusted submissions. The submitted module executes JS with
// this process's permissions. For untrusted work use a disposable offline VM.
import {pathToFileURL} from 'node:url'
import {resolve,basename} from 'node:path'
import {parseArgs} from 'node:util'
import {cases} from './cases.mjs'
const {values}=parseArgs({options:{target:{type:'string'},only:{type:'string'}}})
const subject=values.target?pathToFileURL(resolve(values.target)):new URL('../reference/sim.mjs',import.meta.url)
const api=await import(subject.href)
for(const f of ['create','step','action'])if(typeof api[f]!=='function')throw Error('Missing export '+f)
let failed=0,passed=0
if(values.only&&!Object.hasOwn(cases,values.only))throw Error('Unknown case '+values.only)
console.log('Skyraft contract v1 • seed 6158 • '+basename(subject.pathname))
for(const [id,verify]of Object.entries(cases)){
  if(values.only&&id!==values.only)continue
  try{const msg=verify(api);passed++;console.log('PASS '+id+' | '+msg)}
  catch(error){failed++;console.error('FAIL '+id+' | '+String(error.message).slice(0,420))}
}
console.log(passed+' passed, '+failed+' failed')
process.exitCode=failed?1:0
