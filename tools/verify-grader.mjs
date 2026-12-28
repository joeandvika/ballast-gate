// Prove candidate replacement works. Only the previously exported shell is
// copied, in a uniquely named temporary directory under this project's root.
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,copyFile,readFile,writeFile,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {root} from './build.mjs'
import {writeStarter} from './starter.mjs'

const out=resolve(root,'artifacts')
await mkdir(out,{recursive:true})
const dir=await mkdtemp(resolve(out,'probe-tmp-'))
const learner=resolve(dir,'learner')
try{
  await writeStarter(learner)
  // Inject the answer *only* into this disposable learner copy. Its host
  // must expose /starter/ independently of the evaluator's /reference/.
  for(const file of ['index.mjs','rules.mjs','sim.mjs'])
    await copyFile(resolve(root,'reference',file),resolve(learner,'starter',file))
  const {host}=await import(pathToFileURL(resolve(learner,'tools/serve.mjs')))
  async function check(kind){
    const site=await host()
    try{
      assert.deepEqual(site.versions,['starter'])
      const args=['grader/browser.mjs','--candidate','--case=split30',
        '--url='+site.origin+'/starter/','--control='+kind]
      const child=spawn(process.execPath,args,{cwd:root,stdio:'inherit'})
      const [exit]=await once(child,'exit')
      const data=JSON.parse(await readFile(resolve(out,'probe-'+kind,'report.json'),'utf8'))
      if(kind==='good'){
        assert.equal(exit,0)
        assert.equal(data.status,'pass')
        console.log('PASS isolated candidate | solver connected under starter | exit 0')
      }else{
        assert.equal(exit,1)
        assert.equal(data.failure.rule,'R2')
        assert.equal(data.failure.firstMismatchTick,430)
        console.log('PASS negative control | 35-tick switch rejected | first mismatch 430 | exit 1')
      }
    }finally{await site.close()}
  }
  await check('good')
  const rules=resolve(learner,'starter/rules.mjs')
  const original=await readFile(rules,'utf8')
  const changed=original.replace('s.charge===limits.press','s.charge===35')
  assert.notEqual(original,changed)
  await writeFile(rules,changed)
  console.log('Negative control follows. The nested grader must reject this build.')
  await check('mutant')
}finally{
  await rm(dir,{recursive:true,force:true})
}
