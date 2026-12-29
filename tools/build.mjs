// Assemble only public browser files. The starter never depends on reference code.
import { build } from 'esbuild'
import { mkdir, writeFile, readFile, copyFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { join } from 'node:path'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const out = join(root,'dist')
export const hasReference = existsSync(join(root,'reference/game.mjs'))

export async function assemble(){
  const variants = hasReference ? ['starter','reference'] : ['starter']
  const vendor = join(out,'vendor')
  await mkdir(vendor,{recursive:true})
  await copyFile(join(root,'node_modules/phaser/dist/phaser-arcade-physics.min.js'),join(vendor,'phaser.min.js'))
  const notices=['LICENSE','licenses/phaser-MIT.txt','licenses/eventemitter3-MIT.txt','licenses/earcut-ISC.txt','licenses/simplify-BSD.txt']
  const body=await Promise.all(notices.map(async file=>file+'\n'+await readFile(join(root,file),'utf8')))
  await writeFile(join(vendor,'NOTICES.txt'),body.join('\n\n'))
  for(const name of variants){
    const dir=join(out,name)
    await mkdir(dir,{recursive:true})
    await build({
      entryPoints:[join(root,name,'game.mjs')],outfile:join(dir,'game.js'),
      bundle:true,format:'iife',platform:'browser',target:['es2021'],legalComments:'inline'
    })
    await copyFile(join(root,name,'game.css'),join(dir,'game.css'))
    const page = await readFile(join(root,name,'index.html'),'utf8')
    await writeFile(join(dir,'index.html'),page)
  }
  await writeFile(join(out,'index.html'),'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./'+variants.at(-1)+'/"><title>Skyraft Outpost</title>')
  return variants
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log('Built '+(await assemble()).join(' + ')+' in dist/ • local Phaser 3.90.0')
}
