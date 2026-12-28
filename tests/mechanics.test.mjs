import {test} from 'node:test'
import assert from 'node:assert/strict'
import {run} from '../reference/sim.mjs'
import {updateGoal,updateSwitch,inside,counters,stable} from '../reference/rules.mjs'
import {defaults,validPlan,shifted,turned,angles,slots,beam,balls,fixed} from '../shared/level.mjs'
import {cases,byName} from '../grader/cases.mjs'
import {audit,compareRuns,Divergence} from '../grader/oracle.mjs'

function simulate(plan){
  const world=run(plan),trace=[world.snapshot()]
  for(let i=0;i<=960&&world.result==='running';i++){world.step();trace.push(world.snapshot())}
  return {world,trace,events:world.events}
}
const when=(ev,what)=>ev.filter(e=>e.type===what).map(e=>e.tick)

test('R1 | six unique sockets, legal increments, immutable swap',()=>{
  const start=defaults(),after=shifted(start,0,4)
  assert.deepEqual(after.rails.map(r=>r.slot),[4,2,5])
  assert.deepEqual(start,defaults())
  for(const deg of angles)assert.ok(validPlan(turned(start,1,deg)))
  for(const slot of [0,7,.25,null])assert.equal(shifted(start,1,slot),start)
  for(const delay of [-12,241,4,null,Infinity])assert.throws(()=>run({...start,delay}))
  for(const deg of [-36,1,30.5,Infinity])assert.equal(turned(start,1,deg),start)
  assert.throws(()=>run({...start,rails:[start.rails[0],...start.rails.slice(0,2)]}))
  assert.throws(()=>run({...start,rails:start.rails.slice(1)}))
})
function corners(b){
  const a=b.deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.x+(u*b.w*c-v*b.h*s)/2,b.y+(u*b.w*s+v*b.h*c)/2])
}
function apart(a,b){
  const aa=corners(a),bb=corners(b)
  for(const d of [a.deg,b.deg,a.deg+90,b.deg+90]){
    const angle=d*Math.PI/180,dot=([x,y])=>x*Math.cos(angle)+y*Math.sin(angle)
    const p=aa.map(dot),q=bb.map(dot)
    if(Math.max(...p)<Math.min(...q)||Math.max(...q)<Math.min(...p))return true
  }
  return false
}
test('R1 | every legal rail clears fixed parts, ball starts and every other legal rail',()=>{
  const all=[]
  for(let i=0;i<3;i++)for(let slot=1;slot<=slots.length;slot++)for(const deg of angles){
    const a=beam(i,{slot,deg})
    for(const b of [...fixed,{id:'gate',x:326,y:443,w:18,h:171,deg:0}])assert.ok(apart(a,b),JSON.stringify([a,b]))
    for(const ball of balls){
      const rad=a.deg*Math.PI/180,dx=ball.x-a.x,dy=ball.y-a.y
      const sep=Math.hypot(Math.max(0,Math.abs(dx*Math.cos(rad)+dy*Math.sin(rad))-a.w/2),Math.max(0,Math.abs(dy*Math.cos(rad)-dx*Math.sin(rad))-a.h/2))
      assert.ok(sep>ball.r,'overlapping start')
    }
    for(const old of all)if(old.i!==i&&old.slot!==slot)assert.ok(apart(a,old.box),JSON.stringify([a,old.box]))
    all.push({i,slot,box:a})
  }
  assert.equal(all.length,198)
})
test('R2 | exact stability and pressure thresholds, loss of support and single-use switch',()=>{
  const s=counters(),p={x:345,y:317,vx:100,vy:30}
  assert.ok(stable(p,['pad']))
  for(const alt of [{vx:100.1},{vy:-30.01},{x:304.49},{x:403.51},{y:318.01}])assert.equal(stable({...p,...alt},['pad']),false)
  assert.equal(stable(p,['lip']),false)
  for(let i=1;i<=35;i++){updateSwitch(s,true);assert.equal(s.window,0)}
  updateSwitch(s,false);assert.deepEqual(s,counters())
  for(let i=0;i<36;i++)updateSwitch(s,true)
  assert.equal(s.window,150)
  updateSwitch(s,false);assert.equal(s.spent,true)
  for(let i=0;i<40;i++)updateSwitch(s,true)
  assert.equal(s.window,0)
})
test('R2 | gate is open on exactly 150 subsequent collision steps',()=>{
  const s=counters()
  for(let i=0;i<36;i++)updateSwitch(s,true)
  for(let i=0;i<150;i++){assert.equal(s.window,150-i);updateSwitch(s,true)}
  assert.equal(s.window,0);assert.ok(s.spent)
})
test('R3 | center-only or partial entry, a one-tick exit, 59 vs 60 ticks',()=>{
  const s=counters()
  for(const p of [{x:80,y:584},{x:196,y:584},{x:135,y:572},{x:135,y:590}])assert.equal(inside(p),false)
  assert.equal(inside({x:81.5,y:573.5}),true)
  assert.equal(inside({x:195.5,y:589.5}),true)
  assert.equal(updateGoal(s,true),false);assert.equal(s.hold,0)
  s.passed=true
  for(let i=0;i<59;i++)assert.equal(updateGoal(s,true),false)
  assert.equal(updateGoal(s,false),false);assert.equal(s.hold,0)
  for(let i=0;i<59;i++)assert.equal(updateGoal(s,true),false)
  assert.equal(updateGoal(s,true),true)
})
for(const c of cases) test('R1–R5 | '+c.name+' → '+c.reason,()=>{
  const {world,trace,events}=simulate(c.plan)
  assert.equal(audit(c,trace,events).steps,trace.at(-1).tick)
  const frozen=world.snapshot(),count=events.length
  for(let i=0;i<24;i++)world.step()
  assert.deepEqual(world.snapshot(),frozen);assert.equal(events.length,count)
})
test('R2 | same geometry, one release notch: 35-step break, impact vs crossing',()=>{
  const a=byName('early').plan,b=byName('split30').plan
  assert.deepEqual(a.rails,b.rails);assert.equal(b.delay-a.delay,12)
  const first=simulate(a),second=simulate(b)
  const cut=first.events.find(e=>e.type==='break'&&e.steps===35)
  assert.ok(cut);assert.equal(first.trace[cut.tick].charge,0)
  assert.equal(first.trace[cut.tick-1].charge,35)
  assert.equal(when(first.events,'open').length,0)
  assert.equal(first.trace.at(-1).cause,'early')
  assert.deepEqual(when(second.events,'open').map(t=>second.trace[t-1].charge),[35])
  assert.equal(second.trace.at(-1).cause,'docked')
})
test('R2 | the last available crossing counts, the next delay gets pinched',()=>{
  const p=byName('pinched').plan,a=simulate({...p,delay:p.delay-12}),b=simulate(p)
  assert.deepEqual(when(a.events,'through'),when(a.events,'close'))
  assert.equal(a.trace.at(-1).cause,'docked');assert.equal(b.trace.at(-1).cause,'pinched')
})
test('R4 | no stale contacts, displacement or count after an independent replay',()=>{
  const p=byName('split30').plan
  const a=simulate(p)
  simulate(byName('flat').plan)
  const b=simulate(p)
  assert.deepEqual(a.trace,b.trace);assert.deepEqual(a.events,b.events)
  const old=b.world.snapshot();old.light.x=0;old.heavy.contacts.push('fake')
  assert.deepEqual(a.world.snapshot(),b.world.snapshot())
})
test('R5 | observation audit rejects premature gate, fake dock, teleport and forged event',()=>{
  const c=byName('split30'),{trace,events}=simulate(c.plan)
  const expect=(tick,alter)=>{
    const a=structuredClone(trace),e=structuredClone(events)
    alter(a[tick],e)
    assert.throws(()=>audit(c,a,e),err=>err instanceof Divergence&&err.tick===tick)
  }
  expect(12,s=>s.heavy.x+=100)
  expect(430,s=>s.window=150)
  expect(587,s=>s.hold=1)
  expect(646,s=>{s.result='won';s.cause='docked'})
  expect(0,(_,e)=>e[0].type='fake')
  const copy=structuredClone(trace);copy[99].light.x+=1
  assert.throws(()=>compareRuns(trace,copy),e=>e.tick===99)
})
