// A compact index into the run the player just made. Keep the first touch per
// surface, skip contact chatter and expose both sides of key rule boundaries.
export function checkpoints(events){
  const labels=new Map()
  const put=(t,name)=>labels.set(t,name)
  const touched=new Set()
  const name={'release-H':'Ballast released','release-L':'Pearl released',
    press:'Plate charging',open:'Gate opened',close:'Gate closed',through:'Pearl cleared gate',
    inside:'Dock timer started',exit:'Pearl left dock',won:'Pearl docked'}
  const lost={early:'Pearl hit closed gate',late:'Pearl arrived late',pinched:'Trailing edge trapped',
    miss:'Pearl missed gate',heavy:'Ballast lost',light:'Pearl lost',timeout:'Time ran out'}
  const target={pad:'plate',back:'stop',cup:'dock floor','left-wall':'left wall','right-wall':'right wall',
    heavy:'ballast',light:'pearl',A:'rail A',B:'rail B',C:'rail C'}
  for(const e of events){
    const t=e.tick
    if(e.type==='contact'){
      const key=e.ball+e.body
      if(touched.has(key))continue
      touched.add(key)
      if(!labels.has(t))put(t,(e.ball==='H'?'Ballast':'Pearl')+' hit '+(target[e.body]||e.body))
    }else if(e.type==='break'){
      if(e.steps>=6){
        put(t-1,'Last steady tick')
        put(t,'Plate reset after '+e.steps+' ticks')
      }
    }else if(e.type==='lost')put(t,lost[e.reason]||'Run finished')
    else if(e.type==='release-L'&&t===0)put(0,'Both balls released')
    else if(name[e.type]){
      if(['open','won','through','close'].includes(e.type)&&!labels.has(t-1))put(t-1,'One tick before '+({open:'opening',won:'success',through:'clearance',close:'closure'}[e.type]))
      if(!(e.type==='close'&&labels.get(t)===name.through))put(t,name[e.type])
    }
  }
  return [...labels].sort((a,b)=>a[0]-b[0])
}
