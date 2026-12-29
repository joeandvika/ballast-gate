// Optional single-file edition. No URLs are loaded by the game at runtime.
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {out,assemble} from './build.mjs'

const variants=await assemble()
for(const name of variants){
  const read=path=>readFile(join(out,path),'utf8')
  const [template,css,phaser,game,notice]=await Promise.all([
    name+'/index.html',name+'/game.css','vendor/phaser.min.js',name+'/game.js','vendor/NOTICES.txt'
  ].map(read))
  const inline=src=>src.replace(/<\/script/gi,'<\\/script')
  const page=template
    .replace('<link rel="stylesheet" href="./game.css">',()=>'<style>'+css+'</style>')
    .replace(/<script defer[^>]*><\/script>/g,'')
    .replace('</body>',()=>'<script>\n/*!\n'+notice.replaceAll('*/','* /')+'\n*/\n'+inline(phaser)+'\n;\n'+inline(game)+'\n</script>\n</body>')
  const file='skyraft-'+name+'.html'
  await writeFile(join(out,file),page)
  console.log('Wrote dist/'+file+' • '+Buffer.byteLength(page)+' bytes')
}
