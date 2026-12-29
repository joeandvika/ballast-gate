// Five single-rule variants, plus an unchanged copy. Never patch the submission.
// The CLI is exercised via its external target path, including a space in the path.
import {mkdtemp,rm,readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const temp=await mkdtemp(join(tmpdir(),'skyraft test-'))
const target=join(temp,'candidate','slot.mjs')
try{
  await mkdir(join(temp,'candidate'));await mkdir(join(temp,'shared'))
  const baseline=await readFile('reference/sim.mjs','utf8')
  await copyFile('shared/spec.mjs',join(temp,'shared','spec.mjs'))
  const check=async(code,name='')=>{
    await writeFile(target,code)
    const child=spawnSync(process.execPath,['grader/check.mjs','--target',target,...(name?['--only',name]:[])],{encoding:'utf8',timeout:10000})
    if(child.error)throw child.error
    if(!name){
      assert.equal(child.status,0,child.stderr)
      assert.match(child.stdout,/8 passed, 0 failed/)
      console.log('PASS external target | unchanged copy passes all eight cases')
    }else{
      assert.equal(child.status,1,'unexpected grader exit '+child.status)
      assert.ok(child.stderr.startsWith('FAIL '+name+' |'),child.stderr)
    }
  }
  await check(baseline)
  for(const [id,old,change,what]of [
    ['R1','mass>lift','mass>=lift','reject exactly full load'],
    ['R2','!DIRS.some(([dx,dy])=>tile(s,x+dx,y+dy))','false','allow isolated decks'],
    ['R3','s.stock[kind]+=amount','s.stock[kind]+=amount*2','credit cargo twice'],
    ['R4',"if(dest.part==='main')s.mainTorn=false","if(dest.part==='main')s.mainTorn=true",'leave main balloon torn after charging'],
    ['R5','const fresh=create(s.seed)','const fresh=create(s.seed);fresh.tick=s.tick','carry old clock into retry']
  ]){
    assert.equal(baseline.split(old).length,2,'mutation anchor '+id)
    await check(baseline.replace(old,change),id)
    console.log('PASS detected '+id+' | '+what)
  }
}finally{await rm(temp,{recursive:true,force:true})}
