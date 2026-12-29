// The only authority over gameplay. All state is plain data and all time is in ticks.
import {PARTS, FRONTS, GRACE, WARNING, END, MAX_WATER, SEED, REWARDS, DIRS, LANES, inBounds, clamp} from '../shared/spec.mjs'

export function create(seed=SEED) {
  const s={
    seed:seed>>>0,tick:0,phase:'active',reason:null,storms:0,mainTorn:false,fallAt:null,
    stock:{wood:9,fiber:5,water:18}, player:{x:0,y:1,face:1}, tiles:[],loot:[],cast:null,seq:0,events:[],
    stats:{catches:0,misses:0,builds:0,repairs:0,salvaged:0,drank:0,rain:0,overflow:0}
  }
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)s.tiles.push({x,y,base:true,part:null,broken:false})
  // Paired supply carriers keep their separation. No input changes the orbit.
  let a=s.seed
  for(let i=0;i<LANES.length;i+=2){
    a=(Math.imul(a,1664525)+1013904223)>>>0
    const speed=[0.012,0.01,0.014,0.019][i/2]+(a%5)*0.0003
    for(let j=i;j<i+2;j++){
      const [kind,x,y,dx,dy,span,d]=LANES[j]
      s.loot.push({id:j+1,kind,x:x+dx*d,y:y+dy*d,dx,dy,d,span,speed,lane:j,visible:true})
    }
  }
  return s
}
export function tile(s,x,y){return s.tiles.find(t=>t.x===x&&t.y===y)}
export function edge(s,x=s.player.x,y=s.player.y) {
  return !!tile(s,x,y)&&DIRS.some(([dx,dy])=>!tile(s,x+dx,y+dy))
}
export function meters(s){
  let mass=7, lift=s.mainTorn?6:10, tanks=0,benches=0,cells=0
  for(const t of s.tiles){
    if(!t.base)mass+=PARTS.deck.mass
    if(!t.part)continue
    const p=PARTS[t.part]
    mass+=p.mass
    if(!t.broken){
      lift+=p.lift
      if(t.part==='tank')tanks++
      if(t.part==='bench')benches++
      if(t.part==='lift')cells++
    }
  }
  return {mass,lift,spare:lift-mass,tanks,benches,cells,repairCost:benches>0?1:2}
}
function log(s,type,extra={}){
  const e={n:++s.seq,tick:s.tick,type,...extra}
  s.events.push(e)
  if(s.events.length>72)s.events.shift()
  return e
}
function feedback(s,code,data={}){log(s,'blocked',{code,...data});return {ok:false,code}}
function result(data={}){return {ok:true,...data}}
function refresh(s){
  const m=meters(s)
  if(m.spare>=0){
    if(s.fallAt!==null)log(s,'stable')
    s.fallAt=null
  }else if(s.fallAt===null){
    s.fallAt=s.tick+GRACE
    log(s,'falling',{until:s.fallAt,deficit:-m.spare})
  }
}
// A preview never spends inventory. Previews and committed builds use exactly the same checks.
export function preview(s,part,x,y){
  const p=Object.hasOwn(PARTS,part)?PARTS[part]:null
  const m=meters(s)
  let code=null
  const t=tile(s,x,y)
  if(!p||!inBounds(x,y))code='outside'
  else if(part==='deck'){
    if(t)code='occupied'
    else if(!DIRS.some(([dx,dy])=>tile(s,x+dx,y+dy)))code='adjacent'
  }else if(!t)code='floor'
  else if(t.part)code='occupied'
  const mass=m.mass+(p?.mass||0),lift=m.lift+(p?.lift||0)
  if(!code&&s.stock.wood<p.wood)code='wood'
  if(!code&&s.stock.fiber<p.fiber)code='fiber'
  if(!code&&mass>lift)code='heavy'
  return {ok:!code,code,mass,lift}
}
function construct(s,part,x,y){
  const check=preview(s,part,x,y)
  if(!check.ok)return feedback(s,check.code,{part,x,y,mass:check.mass,lift:check.lift})
  const p=PARTS[part]
  s.stock.wood-=p.wood
  s.stock.fiber-=p.fiber
  if(part==='deck')s.tiles.push({x,y,base:false,part:null,broken:false})
  else {const t=tile(s,x,y);t.part=part;t.broken=false}
  s.stats.builds++
  log(s,'build',{part,x,y,wood:-p.wood,fiber:-p.fiber})
  refresh(s)
  return result()
}
export function pathTo(s,x,y,from=s.player,skip=null){
  if(!tile(s,x,y))return null
  const queue=[{x:from.x,y:from.y,via:[]}],seen=new Set()
  for(let i=0;i<queue.length;i++){
    const p=queue[i],k=p.x+','+p.y
    if(seen.has(k))continue
    seen.add(k)
    if(p.x===x&&p.y===y)return p.via
    for(const [dx,dy] of DIRS){
      const t=tile(s,p.x+dx,p.y+dy)
      if(t&&t!==skip)queue.push({x:t.x,y:t.y,via:p.via.concat([[dx,dy]])})
    }
  }
  return null
}
export function reclaimCheck(s,x,y){
  const t=tile(s,x,y)
  if(!t)return 'floor'
  if(t.part)return null
  if(t.base)return 'original'
  if(t.x===s.player.x&&t.y===s.player.y)return 'standing'
  for(const p of s.tiles)if(p!==t&&!pathTo(s,p.x,p.y,{x:0,y:0},t))return 'split'
  return null
}
function reclaim(s,x,y){
  const code=reclaimCheck(s,x,y)
  if(code)return feedback(s,code,{x,y})
  const t=tile(s,x,y)
  const part=t.part||'deck'
  const gain=Math.max(1,Math.floor(PARTS[part].wood/2))
  if(t.part){t.part=null;t.broken=false}
  else s.tiles.splice(s.tiles.indexOf(t),1)
  s.stock.wood+=gain
  s.stats.salvaged++
  log(s,'scrap',{part,x,y,wood:gain})
  refresh(s)
  return result({wood:gain})
}
// Tie-break by centreline, then y and x. Sorting a copy never reorders deck data.
export function exposed(s,wind=FRONTS[s.storms]){
  if(!wind)return null
  const depth=t=>t.x*wind.x+t.y*wind.y
  const cross=t=>Math.abs(t.y*wind.x-t.x*wind.y)
  return s.tiles.filter(t=>t.part&&!t.broken).sort((a,b)=>
    depth(b)-depth(a)||cross(a)-cross(b)||a.y-b.y||a.x-b.x)[0]||null
}
export function repairTarget(s){
  if(s.mainTorn)return {part:'main',x:0,y:-1}
  const weight=t=>t.part==='lift'?0:t.part==='bench'?1:2
  return s.tiles.filter(t=>t.broken).sort((a,b)=>weight(a)-weight(b)||a.y-b.y||a.x-b.x)[0]||null
}
function mend(s){
  const dest=repairTarget(s)
  if(!dest)return feedback(s,'intact')
  const cost=meters(s).repairCost
  if(s.stock.fiber<cost)return feedback(s,'needFiber',{cost})
  s.stock.fiber-=cost
  if(dest.part==='main')s.mainTorn=false
  else dest.broken=false
  s.stats.repairs++
  log(s,'repair',{part:dest.part,x:dest.x,y:dest.y,fiber:-cost})
  refresh(s)
  return result({part:dest.part,cost})
}
export function drift(s){
  for(const item of s.loot){
    const lane=LANES[item.lane]
    item.d+=item.speed
    if(item.d>=item.span){
      item.d-=item.span
      item.id+=LANES.length
      item.visible=true
    }
    item.x=lane[1]+item.d*item.dx
    item.y=lane[2]+item.d*item.dy
  }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function aim(s,item){
  const d=distance(item,s.player)/0.48
  return {x:item.x+item.dx*item.speed*d,y:item.y+item.dy*item.speed*d}
}
function cast(s,c){
  if(s.cast)return feedback(s,'busy')
  if(!edge(s))return feedback(s,'edge')
  const item=c.id==null?null:s.loot.find(t=>t.visible&&t.id===c.id)
  if(c.id!=null&&!item)return feedback(s,'gone')
  const p=s.player,end=item?aim(s,item):c
  if(!Number.isFinite(end.x)||!Number.isFinite(end.y)||distance(p,end)<0.25)return feedback(s,'aim')
  const size=distance(p,end),range=Math.min(size,12)
  const dx=(end.x-p.x)/size,dy=(end.y-p.y)/size
  s.cast={x:p.x,y:p.y,dx,dy,left:range,returning:false,cargo:null}
  log(s,'cast',{x:p.x,y:p.y})
  return result()
}
function addWater(s,n){
  const gain=Math.min(n,MAX_WATER-s.stock.water)
  s.stats.overflow+=n-gain;s.stock.water+=gain
  return gain
}
function advanceHook(s){
  const c=s.cast
  if(!c)return
  if(!c.returning){
    const len=Math.min(c.left,0.48)
    // Continuous segment check, nearest forward point first, then persistent lane order.
    let first=null,hit=Infinity
    for(const v of s.loot)if(v.visible){
      const t=clamp((v.x-c.x)*c.dx+(v.y-c.y)*c.dy,0,len)
      if(t<hit&&Math.hypot(c.x+t*c.dx-v.x,c.y+t*c.dy-v.y)<=0.42){first=v;hit=t}
    }
    if(first){
      c.x=first.x;c.y=first.y;first.visible=false
      c.cargo={id:first.id,kind:first.kind};c.returning=true
      log(s,'hook',{...c.cargo})
    }else{
      c.x+=len*c.dx;c.y+=len*c.dy;c.left-=len
      if(c.left<0.0001)c.returning=true
    }
    return
  }
  const d=distance(c,s.player)
  if(d>0.66){
    c.x+=0.66*(s.player.x-c.x)/d
    c.y+=0.66*(s.player.y-c.y)/d
    return
  }
  if(c.cargo){
    const {kind,id}=c.cargo
    let amount=REWARDS[kind]
    if(kind==='water')amount=addWater(s,amount)
    else s.stock[kind]+=amount
    s.stats.catches++
    log(s,'collect',{kind,id,amount})
  }else{s.stats.misses++;log(s,'miss')}
  s.cast=null
}
function impact(s,f){
  const t=exposed(s,f)
  const rain=addWater(s,meters(s).tanks*14)
  s.stats.rain+=rain
  s.mainTorn=true
  if(t)t.broken=true
  s.storms++
  log(s,'storm',{index:s.storms,side:f.side,rain,part:t?.part??null,x:t?.x,y:t?.y})
  refresh(s)
}
function finish(s,reason){
  s.phase=reason==='home'?'won':'lost'
  s.reason=reason
  s.cast=null
  log(s,'finish',{reason})
}
export function action(s,c){
  if(c?.type==='reset'){
    const fresh=create(s.seed)
    for(const k of Object.keys(s))delete s[k]
    Object.assign(s,fresh)
    return result()
  }
  if(!c||s.phase==='won'||s.phase==='lost')return {ok:false,code:'ended'}
  if(c.type==='pause'){s.phase='paused';return result()}
  if(c.type==='resume'){s.phase='active';return result()}
  if(s.phase!=='active')return {ok:false,code:'paused'}
  switch(c.type){
    case 'move':{
      const {dx,dy}=c
      if(!DIRS.some(([u,v])=>u===dx&&v===dy))return feedback(s,'direction')
      const p=s.player
      if(!tile(s,p.x+dx,p.y+dy))return feedback(s,'waterEdge')
      p.x+=dx;p.y+=dy
      if(dx)p.face=dx
      return result()
    }
    case 'build':return construct(s,c.part,c.x,c.y)
    case 'scrap':return reclaim(s,c.x,c.y)
    case 'repair':return mend(s)
    case 'cast':return cast(s,c)
    default:return {ok:false,code:'command'}
  }
}
export function step(s,count=1){
  if(!Number.isSafeInteger(count)||count<0||count>100000)throw new RangeError('Use 0 to 100000 whole ticks')
  for(let i=0;i<count&&s.phase==='active';i++){
    s.tick++
    drift(s)
    advanceHook(s)
    if(s.tick%40===0&&s.stock.water>0){s.stock.water--;s.stats.drank++}
    const front=FRONTS[s.storms]
    if(front&&s.tick===front.at-WARNING)log(s,'warning',{index:s.storms+1,side:front.side})
    if(front&&s.tick===front.at)impact(s,front)
    if(s.stock.water<=0)finish(s,'dry')
    else if(s.fallAt!==null&&s.tick>=s.fallAt)finish(s,'fall')
    else if(s.tick>=END)finish(s,meters(s).spare>=0?'home':'fall')
  }
  return s
}
