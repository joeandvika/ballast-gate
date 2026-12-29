// Whitelist only public exercise inputs. Refuse to replace a candidate's work.
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {join,dirname,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {root} from './build.mjs'

const {values}=parseArgs({options:{out:{type:'string',default:'handout'}}})
const target=resolve(values.out)
const files=[
  'LICENSE','.gitignore','package-lock.json','SOURCES.md',
  'task/brief.md','task/contract.md','task/requirements.zh.md',
  'starter/index.html','starter/game.css','starter/game.mjs','starter/candidate.mjs',
  'shared/spec.mjs','shared/pixels.mjs','shared/cargo.mjs',
  'tools/build.mjs','tools/portable.mjs','tools/serve.mjs',
  ...['phaser-MIT','eventemitter3-MIT','esbuild-MIT','playwright-Apache-2.0','playwright-NOTICE',
  'playwright-core-ThirdPartyNotices','playwright-ThirdPartyNotices','earcut-ISC','simplify-BSD'].map(s=>'licenses/'+s+'.txt')
]
const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'))
for(const k of Object.keys(pkg.scripts)){
  if(!['dev','start','starter','build','preview','portable'].includes(k))delete pkg.scripts[k]
}
pkg.description='Skyraft Outpost • programming task and starter lab'
for(const file of files)await readFile(join(root,file))
try{await mkdir(target)}
catch(error){
  if(error.code==='EEXIST')throw Error('Destination already exists. Choose a new folder with --out <new-path>.')
  throw error
}
for(const file of files){
  await mkdir(dirname(join(target,file)),{recursive:true})
  await copyFile(join(root,file),join(target,file))
}
await writeFile(join(target,'package.json'),JSON.stringify(pkg,null,2)+'\n')
const intro=await readFile(join(root,'task/START.md'),'utf8')
await writeFile(join(target,'README.md'),intro.replace(/\]\((?!https?:)/g,'](task/'))
console.log('Handout ready • '+(files.length+2)+' files • exercise, starter, shared assets, local tools and notices')
