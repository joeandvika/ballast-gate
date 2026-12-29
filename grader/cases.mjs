// Independent black-box assertions. No game imports, no private methods and no
// calls to the subject's preview, meters, navigation, or event-processing code.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const routes=JSON.parse(readFileSync(new URL('./routes.json',import.meta.url)))
const {deepStrictEqual:eq,ok}=assert
const floor=(s,x,y)=>s.tiles.find(v=>v.x===x&&v.y===y)
const stock=s=>[s.stock.wood,s.stock.fiber,s.stock.water]
const sent=(type,data={})=>({type,...data})
const cast=id=>sent('cast',{id})
const build=(part,x,y)=>sent('build',{part,x,y})
const move=(dx,dy)=>sent('move',{dx,dy})
const scrap=(x,y)=>sent('scrap',{x,y})
const physical=s=>structuredClone([stock(s),s.tiles,s.player,s.mainTorn,s.fallAt,s.loot,s.cast,s.tick,s.phase,s.storms])
function load(s){
  let mass=7,lift=s.mainTorn?6:10
  const cells=new Set()
  for(const t of s.tiles){
    const k=t.x+','+t.y
    ok(!cells.has(k),'stacked plank '+k)
    cells.add(k)
    if(Math.abs(t.x)>1||Math.abs(t.y)>1)mass++
    if(t.part){
      ok(['lift','bench','tank'].includes(t.part),'unknown part')
      mass+=t.part==='tank'?4:1
      if(t.part==='lift'&&!t.broken)lift+=2
    }
  }
  return [mass,lift]
}
function reject(api,s,c,code){
  const snapshot=physical(s)
  const result=api.action(s,c)
  eq(result.ok,false,'must reject '+JSON.stringify(c))
  eq(result.code,code)
  eq(physical(s),snapshot,'rejected action changed the world')
}
function commit(api,s,c){
  const r=api.action(s,c)
  eq(r.ok,true,JSON.stringify(c)+' at '+s.tick+' returned '+r.code)
}
const initial=api=>api.create(routes.seed)
function R1(api){
  const s=initial(api),record=[]
  const log=()=>record.push([s.stock.wood,...load(s)])
  eq(stock(s),[9,5,18]);eq(s.tiles.length,9);eq(load(s),[7,10])
  reject(api,s,build('tank',1,0),'heavy');log()
  commit(api,s,build('lift',-1,0));log()
  commit(api,s,build('tank',1,0));log()
  reject(api,s,build('lift',0,0),'wood');log()
  eq(record,[[9,7,10],[6,8,12],[2,12,12],[2,12,12]])
  eq(s.stock.fiber,4)
  eq(floor(s,-1,0).part,'lift');eq(floor(s,1,0).part,'tank')
  reject(api,s,build('bench',1,0),'occupied')
  reject(api,s,build('deck',2,0),'heavy')
  return JSON.stringify(record)
}
function R2(api){
  const s=initial(api)
  reject(api,s,build('deck',2,2),'adjacent')
  reject(api,s,build('deck',3,0),'adjacent')
  reject(api,s,build('lift',2,0),'floor')
  reject(api,s,build('deck',4,0),'outside')
  reject(api,s,build('deck',0,1),'occupied')
  reject(api,s,move(0,1),'waterEdge')
  reject(api,s,move(1,-1),'direction')
  for(const x of [2,3])commit(api,s,build('deck',x,0))
  eq(stock(s),[7,5,18]);eq(load(s),[9,10])
  reject(api,s,scrap(2,0),'split')
  reject(api,s,scrap(0,0),'original')
  for(const delta of [[0,-1],[1,0],[1,0],[1,0]])commit(api,s,move(...delta))
  eq([s.player.x,s.player.y],[3,0])
  reject(api,s,scrap(3,0),'standing')
  commit(api,s,build('bench',3,0));eq(stock(s),[5,4,18])
  commit(api,s,scrap(3,0))
  eq(floor(s,3,0).part,null);eq(stock(s),[6,4,18])
  commit(api,s,move(-1,0));commit(api,s,scrap(3,0))
  eq(floor(s,3,0),undefined);eq(load(s),[8,10])
  return 'side only, no holes, bridges and standing tiles protected'
}
function R3(api){
  const s=initial(api)
  commit(api,s,move(0,-1))
  reject(api,s,cast(1),'edge')
  commit(api,s,move(0,1));commit(api,s,cast(1))
  reject(api,s,cast(2),'busy')
  api.step(s,7)
  eq(s.stock.wood,9,'outbound hook must not pay')
  eq(s.loot.find(v=>v.id===1)?.visible,false)
  eq(s.cast?.cargo?.id,1)
  api.step(s,6);eq(stock(s),[12,5,18]);eq(s.cast,null)
  reject(api,s,cast(1),'gone')
  api.step(s,33);eq(stock(s),[12,5,17])
  commit(api,s,cast(3));api.step(s,30);eq(stock(s),[12,7,17])
  commit(api,s,cast(2));api.step(s,32);eq(stock(s),[12,7,26])
  commit(api,s,sent('cast',{x:0,y:0}));api.step(s,20)
  eq(s.stats.misses,1)
  eq(s.events.filter(e=>e.type==='collect').map(e=>e.id),[1,3,2])
  const full=initial(api)
  for(const id of [2,4]){commit(api,full,cast(id));api.step(full,28)}
  eq(full.stock.water,36);eq(full.stats.overflow,1)
  return 'wood #1 hooked at 7, paid once at 13; fibre +2, water +10 capped at 36'
}
function R4(api){
  const s=initial(api)
  for(const c of [build('lift',-1,0),build('tank',1,0)])commit(api,s,c)
  api.step(s,439)
  eq(s.events.filter(e=>e.type==='warning').length,0)
  api.step(s,1);eq(s.events.at(-1).type,'warning');eq(s.events.at(-1).side,'W')
  api.step(s,159);eq([s.storms,s.stock.water,s.mainTorn],[0,4,false])
  api.step(s,1)
  eq([s.tick,s.storms,s.stock.water,s.mainTorn,s.fallAt],[600,1,17,true,760])
  eq(load(s),[12,6]);eq(floor(s,-1,0).broken,true);eq(floor(s,1,0).broken,false)
  commit(api,s,sent('repair'))
  eq([s.tick,s.stock.fiber,s.fallAt,...load(s)],[600,2,760,12,10])
  commit(api,s,sent('repair'))
  eq([s.tick,s.stock.fiber,s.fallAt,...load(s)],[600,0,null,12,12])
  reject(api,s,sent('repair'),'intact')
  api.step(s,600);eq(s.storms,2)
  eq(floor(s,1,0).broken,true);eq(s.stock.water,16,'rain must precede damage')
  reject(api,s,sent('repair'),'needFiber')
  commit(api,s,scrap(1,0))
  eq([s.tick,s.stock.wood,s.fallAt,...load(s)],[1200,4,null,8,8])
  return 'warning 440; front 600; immediate lift 6 -> 10 -> 12; unload to 8/8'
}
function R5(api){
  const fresh=initial(api)
  const s=initial(api)
  commit(api,s,build('bench',0,0))
  commit(api,s,cast(3));api.step(s,31)
  commit(api,s,move(1,0));api.step(s,569)
  commit(api,s,sent('repair'));commit(api,s,cast(10))
  api.step(s,2);ok(s.cast)
  commit(api,s,sent('pause'))
  const paused=structuredClone(s)
  api.step(s,199);eq(s,paused)
  reject(api,s,move(-1,0),'paused')
  commit(api,s,sent('reset'));eq(s,fresh)
  api.step(s,3000);eq(s.phase,'lost')
  commit(api,s,sent('reset'));eq(s,fresh)
  api.step(s,403)
  const t=initial(api);for(let i=0;i<403;i++)api.step(t,1)
  eq(s,t,'bulk and single ticks diverge')
  return 'pause freezes, reset restores full seed, single and bulk time agree'
}
function survival(api){
  for(const [barrel,tick,reason]of [[false,720,'dry'],[true,760,'fall']]){
    const s=initial(api)
    if(barrel)commit(api,s,cast(2))
    api.step(s,tick-1);eq(s.phase,'active')
    api.step(s,1);eq([s.phase,s.reason,s.tick],['lost',reason,tick])
    const snapshot=structuredClone(s)
    api.step(s,2000);eq(api.action(s,sent('repair')).ok,false);eq(s,snapshot)
  }
  const save=initial(api)
  commit(api,save,cast(2));api.step(save,759)
  commit(api,save,sent('repair'));api.step(save,2)
  eq(save.phase,'active');eq(save.fallAt,null)
  return 'dry at 720, fall at 760, rescue on tick 759 accepted'
}

// Independently budget every drink, catch, rain collection, build and patch.
// IDs and payment times come from the public route fixture and contract.
// No resource deltas or "passed" fields from the game are used as the oracle.
const receipts={
  rain:[[23,1,'wood'],[67,3,'fiber'],[146,7,'fiber'],[697,11,'fiber']],
  barrels:[[11,2,'water'],[57,3,'fiber'],[436,12,'water'],[768,10,'water'],[1066,20,'water'],[1539,18,'water']]
}
function voyage(api,variant){
  const rain=variant==='rain',s=initial(api)
  let wood=9,fiber=5,water=18,storms=0,paid=0,patches=0
  const actions=routes[variant]
  for(let tick=0;tick<=1960;tick++){
    if(tick){
      api.step(s,1)
      for(const [at,id,kind]of receipts[variant])if(at===tick){
        if(kind==='wood')wood+=3
        if(kind==='fiber')fiber+=2
        if(kind==='water')water=Math.min(36,water+10)
        paid++
        const event=s.events.find(e=>e.tick===tick&&e.type==='collect')
        eq([event?.id,event?.kind],[id,kind],variant+' collect at '+tick)
      }
      if(tick%40===0)water--
      if([600,1200,1800].includes(tick)){
        storms++
        if(rain)water=Math.min(36,water+14)
        const storm=s.events.find(e=>e.tick===tick&&e.type==='storm')
        eq(storm?.side,['W','E','N'][storms-1])
        eq(storm?.part,rain?['lift','tank','lift'][storms-1]:null)
      }
    }
    for(const [i,[at,c]] of actions.entries())if(at===tick&&c){
      if(c.type==='build'){
        if(i===0||i===3){reject(api,s,c,i?'wood':'heavy');continue}
        wood-=({lift:3,tank:4,bench:2})[c.part]
        if(c.part!=='tank')fiber--
      }
      if(c.type==='repair'){fiber-=rain?1:2;patches++}
      commit(api,s,c)
    }
    eq([s.tick,s.storms,s.phase,s.stats.catches,s.stats.repairs,...stock(s)],
      [tick,storms,tick<1960?'active':'won',paid,patches,wood,fiber,water],variant+' ledger at tick '+tick)
    ok(water>0&&fiber>=0&&wood>=0)
    eq(s.fallAt===null,load(s)[0]<=load(s)[1])
  }
  eq(s.reason,'home')
  eq(s.events.filter(e=>e.type==='warning').map(e=>[e.tick,e.side]),[[440,'W'],[1040,'E'],[1640,'N']])
  eq(s.events.filter(e=>e.type==='storm').map(e=>e.tick),[600,1200,1800])
  eq(s.stats.rain,rain?42:0)
  const done=structuredClone(s);api.step(s,2000);eq(s,done)
  commit(api,s,sent('reset'));eq(s,initial(api))
  return variant+' • 1961 snapshots • 3 fronts • '+paid+' catches • '+patches+' repairs • stock '+[wood,fiber,water].join('/')+' • home'
}
export const cases={R1,R2,R3,R4,R5,survival,rain:a=>voyage(a,'rain'),barrels:a=>voyage(a,'barrels')}
