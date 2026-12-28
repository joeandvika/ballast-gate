import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises'
import {root,has} from './build.mjs'

const files=[
  'package-lock.json','.gitignore','starter/index.mjs',
  'tools/build.mjs','tools/serve.mjs','tools/smoke.mjs',
  ...['boot.mjs','index.html','instruments.mjs','interaction.mjs','level.mjs','materials.mjs','panel.css','sound.mjs','surface.mjs','world.mjs','journal.mjs'].map(n=>'shared/'+n),
  'brief/TASK.md','brief/INTERFACE.md','RIGHTS.md','NOTICES.txt'
]
export async function writeStarter(out=resolve(root,'artifacts/student')){
  await mkdir(resolve(root,'artifacts'),{recursive:true})
  if(await has(out))throw Error('Move artifacts/student aside first. No existing work will be overwritten.')
  await mkdir(out)
  for(const file of files){
    const path=resolve(out,file)
    await mkdir(resolve(path,'..'),{recursive:true})
    await copyFile(resolve(root,file),path)
  }
  const p=JSON.parse(await readFile(resolve(root,'package.json')))
  p.scripts={dev:p.scripts.dev,build:p.scripts.build,test:'node tools/smoke.mjs'}
  await writeFile(resolve(out,'package.json'),JSON.stringify(p,null,2)+'\n')
  await copyFile(resolve(root,'brief/START.md'),resolve(out,'README.md'))
  return files.length+2
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
  const count=await writeStarter()
  console.log('Student copy ready in artifacts/student — '+count+' files. No reference, grader or evidence.')
}
