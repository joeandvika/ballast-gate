import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build,root} from './build.mjs'
export async function host(port=0){
  const versions=await build()
  const files=new Map()
  for(const ver of ['',...versions]){
    const prefix=ver?'/'+ver+'/':'/'
    for(const file of ver?['index.html','panel.css','main.js']:['index.html']){
      const body=await readFile(resolve(root,'dist',ver,file))
      const item={body,type:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'}
      files.set(prefix+file,item)
      if(file==='index.html')files.set(prefix,item)
    }
  }
  const server=createServer((req,res)=>{
    const path=req.url.split('?')[0]
    if(versions.includes(path.slice(1))){
      res.writeHead(308,{Location:path+'/'}).end()
      return
    }
    const item=files.get(path)
    if(!item||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return}
    res.writeHead(200,{'content-type':item.type+'; charset=utf-8','cache-control':'no-store',
      'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      'x-content-type-options':'nosniff'})
    res.end(req.method==='HEAD'?undefined:item.body)
  })
  await new Promise((ok,bad)=>server.once('error',bad).listen(port,'127.0.0.1',ok))
  return {origin:'http://127.0.0.1:'+server.address().port,versions,close:async()=>{
    server.closeAllConnections()
    await new Promise(done=>server.close(done))
  }}
}
if(resolve(process.argv[1]||'.')===fileURLToPath(import.meta.url)){
  const arg=process.argv.find(s=>s.startsWith('--port='))
  const {origin,versions}=await host(arg?Number(arg.slice(7)):4176)
  console.log(versions.map(v=>origin+'/'+v+'/').join('\n'))
}
