import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step,action,meters,edge,pathTo,tile,preview,exposed,repairTarget} from '../reference/sim.mjs'
import {PARTS} from '../shared/spec.mjs'

const perform=(s,type,args={})=>action(s,{type,...args})
const build=(s,part,x,y)=>perform(s,'build',{part,x,y})
const cmd=(s,c)=>assert.equal(action(s,c).ok,true)

test('drift wraps with new IDs and uses the seed, independent of input',()=>{
  const a=create(),b=create(),c=create(1818)
  cmd(a,{type:'cast',id:1})
  step(a,40);step(b,40);step(c,40)
  assert.notEqual(b.loot[0].x,c.loot[0].x)
  assert.equal(a.loot[0].visible,false)
  assert.equal(a.loot[0].x,b.loot[0].x)
  step(a,560);step(b,560)
  for(const s of [a,b])cmd(s,{type:'repair'})
  step(a,96);step(b,96)
  assert.deepEqual(a.loot,b.loot)
  assert.equal(a.loot[0].id,9)
  assert.equal(a.loot[0].visible,true)
  assert.equal(a.stock.wood,12)
})
test('two early barrels cap at 36 before the first drink boundary',()=>{
  const s=create()
  for(const id of [2,4]){
    cmd(s,{type:'cast',id})
    for(let i=0;i<32&&s.cast;i++)step(s)
  }
  assert.ok(s.tick<40)
  assert.equal(s.stock.water,36)
  assert.equal(s.stats.overflow,2)
  step(s,40-s.tick)
  assert.equal(s.stock.water,35)
})
test('failed builds and read-only previews never spend stock',()=>{
  const s=create()
  const before=structuredClone(s)
  for(const part of Object.keys(PARTS))for(let x=-5;x<=5;x++)for(let y=-3;y<=3;y++)preview(s,part,x,y)
  assert.deepEqual(s,before)
  for(const kind of ['unknown','__proto__','constructor',null])assert.equal(build(s,kind,1,0).ok,false)
  assert.equal(perform(s,'cast',{x:NaN,y:5}).ok,false)
  assert.equal(build(s,'deck',1.3,2).ok,false)
  assert.deepEqual(s.stock,before.stock)
  assert.deepEqual(s.tiles,before.tiles)
  assert.throws(()=>step(s,-1),RangeError)
})
test('stepwise connectivity and automatic repair priority',()=>{
  const s=create()
  assert.ok(edge(s));assert.ok(!edge(s,0,0))
  assert.equal(build(s,'lift',-1,0).ok,true)
  assert.equal(build(s,'bench',1,0).ok,true)
  assert.equal(build(s,'deck',-2,-1).ok,true)
  assert.equal(pathTo(s,-2,-1).length,4)
  assert.equal(pathTo(s,-3,-1),null)
  step(s,600)
  assert.equal(meters(s).repairCost,1)
  assert.equal(repairTarget(s).part,'main')
  assert.equal(perform(s,'repair').cost,1)
  assert.equal(repairTarget(s).part,'lift')
  assert.equal(perform(s,'repair').cost,1)
  assert.equal(repairTarget(s),null)
})
test('exposure uses depth then centreline then reading order',()=>{
  const s=create()
  for(const [x,y] of [[-1,1],[-1,-1],[-1,0]])assert.ok(build(s,'bench',x,y).ok)
  assert.equal(exposed(s).y,0)
  perform(s,'scrap',{x:-1,y:0})
  assert.equal(exposed(s).y,-1)
  step(s,600)
  assert.ok(tile(s,-1,-1).broken)
  assert.equal(exposed(s).y,1)
  assert.equal(meters(s).benches,1)
})
test('shedding a heavy collector buys stability with one main patch',()=>{
  const s=create()
  for(const c of [{type:'build',part:'lift',x:-1,y:0},{type:'build',part:'tank',x:1,y:0},{type:'cast',id:2}])cmd(s,c)
  step(s,600)
  assert.equal(meters(s).spare,-6)
  cmd(s,{type:'scrap',x:1,y:0})
  assert.equal(meters(s).spare,-2)
  assert.equal(s.fallAt,760)
  cmd(s,{type:'repair'})
  assert.equal(meters(s).spare,2)
  assert.equal(s.fallAt,null)
  assert.equal(s.stock.wood,4)
})
test('random legal and illegal commands preserve conservation and a connected raft',()=>{
  let seed=13171
  const pick=a=>{seed=(Math.imul(seed,22695477)+1)>>>0;return a[(seed>>>8)%a.length]}
  let built=0,caught=0,refused=0
  for(let i=0;i<50;i++){
    const s=create(i+1)
    for(let j=0;j<200&&s.phase==='active';j++){
      const x=pick([-3,-2,-1,0,1,2,3]),y=pick([-2,-1,0,1,2])
      const c=pick([
        {type:'scrap',x,y},{type:'build',x,y,part:pick(['deck','lift','tank','bench'])},
        {type:'build',x,y,part:'deck'},{type:'move',dx:pick([-1,1]),dy:0},
        {type:'repair'},{type:'cast',id:pick(s.loot).id}
      ])
      const before=JSON.stringify([s.tiles,s.stock,s.fallAt])
      if(!action(s,c).ok){refused++;assert.equal(JSON.stringify([s.tiles,s.stock,s.fallAt]),before)}
      step(s,pick([0,1,3,6,12,24]))
      assert.ok(s.stock.wood>=0&&s.stock.fiber>=0&&s.stock.water>=0&&s.stock.water<=36)
      assert.ok(s.storms<=3)
      assert.equal(s.fallAt===null,meters(s).spare>=0)
      assert.equal(s.tiles.length,new Set(s.tiles.map(t=>t.x+','+t.y)).size)
      for(const t of s.tiles)assert.ok(pathTo(s,t.x,t.y))
    }
    built+=s.stats.builds;caught+=s.stats.catches
  }
  assert.ok(built>60&&caught>90&&refused>1000)
})
test('unloading alone can arrest descent without repairing the main envelope',()=>{
  const s=create()
  build(s,'bench',-1,0);build(s,'lift',1,0)
  step(s,600)
  assert.equal(meters(s).spare,-1)
  assert.equal(meters(s).repairCost,2)
  cmd(s,{type:'scrap',x:-1,y:0})
  assert.equal(meters(s).spare,0)
  assert.equal(s.mainTorn,true)
  assert.equal(s.fallAt,null)
})
test('adding rain on a drink boundary can revive zero before the final verdict',()=>{
  // Three unassisted ticks are enough to isolate the ordering from other mechanics.
  const s=create()
  build(s,'lift',-1,0);build(s,'tank',1,0)
  step(s,597)
  s.stock.water=1
  step(s,3)
  assert.equal(s.phase,'active')
  assert.equal(s.stock.water,14)
  assert.equal(s.fallAt,760)
})
