import {build as bundle} from 'esbuild'
import {readFile,writeFile,mkdir,access} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
export const root=fileURLToPath(new URL('../',import.meta.url))
export const has=async path=>access(resolve(root,path)).then(()=>true,()=>false)
export async function build(){
  const shell=await readFile(resolve(root,'shared/index.html'),'utf8')
  const styles=await readFile(resolve(root,'shared/panel.css'))
  const versions=await has('reference/index.mjs')?['starter','reference']:['starter']
  for(const version of versions){
    const folder=resolve(root,'dist',version)
    await mkdir(folder,{recursive:true})
    await bundle({
      absWorkingDir:root,entryPoints:[version+'/index.mjs'],bundle:true,format:'iife',
      target:'es2022',platform:'browser',minify:true,legalComments:'eof',
      outfile:resolve(folder,'main.js'),logLevel:'warning'
    })
    await writeFile(resolve(folder,'index.html'),shell.replaceAll('%%VERSION%%',version))
    await writeFile(resolve(folder,'panel.css'),styles)
  }
  await writeFile(resolve(root,'dist/index.html'),shellFor(versions))
  console.log('built '+versions.join(' + ')+' (local assets only)')
  return versions
}
function shellFor(versions){
  const entry=versions.includes('reference')?'reference':'starter'
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/'+entry+'/"><title>Ballast Gate</title><a href="/'+entry+'/">Play</a></html>'
}
if(resolve(process.argv[1]||'.')===fileURLToPath(import.meta.url))await build()
