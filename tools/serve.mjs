import { createServer } from 'node:http'
import { join,extname } from 'node:path'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { out, assemble, hasReference } from './build.mjs'

const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.txt':'text/plain'}
const assets = /^\/(?:vendor\/(?:phaser\.min\.js|NOTICES\.txt)|(?:reference|starter)\/(?:index\.html|game\.(?:css|js)))$/
export async function serve({port=4173, rebuild=true, starter=!hasReference}={}){
  if(rebuild)await assemble()
  const first = starter?'/starter/':'/reference/'
  const server=createServer(async (req,res)=>{
    const path=req.url.split('?')[0]
    if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
    if(path==='/'||path==='/starter'||path==='/reference'){
      res.writeHead(302,{Location:(path==='/'?first:path+'/')+req.url.slice(path.length)})
      return res.end()
    }
    if(path==='/favicon.ico')return res.writeHead(204).end()
    const file=path.endsWith('/')?path+'index.html':path
    if(!assets.test(file)||(!hasReference&&file.startsWith('/reference/')))return res.writeHead(404).end()
    try{
      const bytes=await readFile(join(out,file))
      res.writeHead(200,{'Content-Type':types[extname(file)]+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:bytes)
    }catch{res.writeHead(404).end()}
  })
  await new Promise((resolve,reject)=>server.once('error',reject).listen(port,'127.0.0.1',resolve))
  return {url:'http://127.0.0.1:'+server.address().port,first,close:()=>new Promise(done=>{server.close(done);server.closeAllConnections()})}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const idx=process.argv.indexOf('--port')
  const port=Number(idx>0?process.argv[idx+1]:process.env.PORT||4173)
  const app=await serve({port,rebuild:!process.argv.includes('--dist'),starter:process.argv.includes('--starter')||!hasReference})
  console.log('Skyraft Outpost • '+app.url+app.first)
  if(hasReference)console.log('Starter • '+app.url+'/starter/    Reference • '+app.url+'/reference/')
  console.log('Local server ready. Ctrl+C to stop.')
}
