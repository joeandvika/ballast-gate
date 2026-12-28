import Matter from 'matter-js'
import {W,H,balls,fixed,gate,limits,beam,validPlan,DT,radians} from '../shared/level.mjs'
import {stable,inside,counters,updateSwitch,updateGoal} from './rules.mjs'
const {Bodies,Body,Composite,Engine}=Matter
const point=n=>Math.round(n*1000)/1000
function solid({id,x,y,w,h,deg=0}){
  return Bodies.rectangle(x,y,w,h,{label:id,isStatic:true,angle:radians(deg),
    friction:0.28,restitution:0,slop:0.01})
}
function marble({id,x,y,r,mass}){
  const b=Bodies.circle(x,y,r,{label:id,friction:0.20,frictionAir:0.004,restitution:0.075,slop:0.01},48)
  Body.setMass(b,mass)
  return b
}
function sample(b){
  const v=Body.getVelocity(b)
  return {x:b.position.x,y:b.position.y,vx:v.x*60,vy:v.y*60,rotation:b.angle}
}
function pack(p,active,contacts){
  return {active,x:point(p.x),y:point(p.y),vx:point(p.vx),vy:point(p.vy),rotation:point(p.rotation),contacts:contacts.slice()}
}
export function run(layout){
  if(!validPlan(layout)) throw new TypeError('Invalid layout')
  const plan=structuredClone(layout)
  const engine=Engine.create({positionIterations:10,velocityIterations:8,enableSleeping:false})
  engine.gravity.y=1
  engine.gravity.scale=0.00118
  const [h,l]=balls.map(marble)
  const door=solid({id:'gate',...gate})
  const walls=fixed.map(solid)
  const rails=plan.rails.map((r,i)=>solid(beam(i,r)))
  Composite.add(engine.world,[...walls,...rails,door,h])
  let tick=0,result='running',cause='',live=false,high=[],low=[],heavy=sample(h),light=sample(l)
  const events=[],s=counters()
  const log=(type,extra={})=>events.push({tick,type,...extra})
  const finish=(value,reason)=>{if(result==='running'){result=value;cause=reason;log(value,{reason})}}
  const release=()=>{Composite.add(engine.world,l);live=true;log('release-L')}
  log('release-H')
  if(!plan.delay)release()
  function step(){
    if(result!=='running')return
    const openBefore=s.window>0
    const prev=light
    Engine.update(engine,DT)
    tick++
    heavy=sample(h);light=sample(l)
    const lastHigh=high,lastLow=low
    high=[];low=[]
    for(const pair of engine.pairs.list){
      if(!pair.isActive)continue
      const a=pair.bodyA,b=pair.bodyB
      if(a===h||b===h) high.push((a===h?b:a).label)
      if(a===l||b===l) low.push((a===l?b:a).label)
    }
    high.sort();low.sort()
    for(const [name,list,old,p] of [['H',high,lastHigh,heavy],['L',low,lastLow,light]]){
      for(const id of list)if(!old.includes(id))log('contact',{ball:name,body:id,x:point(p.x),y:point(p.y)})
    }
    const edge=gate.x-gate.w/2
    if(live&&!s.passed){
      if(!openBefore&&low.includes('gate'))finish('lost',s.spent?'late':'early')
      if(prev.x+balls[1].r>edge&&light.x+balls[1].r<=edge){
        if(openBefore&&light.y>gate.y-gate.h/2&&light.y<gate.y+gate.h/2){s.passed=true;log('through')}
        else finish('lost','miss')
      }
    }
    const oldCharge=s.charge
    updateSwitch(s,stable(heavy,high))
    if(s.charge===1)log('press')
    if(oldCharge>0&&oldCharge<limits.press&&s.charge===0)log('break',{steps:oldCharge})
    if(s.window&&!openBefore){Composite.remove(engine.world,door);log('open')}
    if(!s.window&&openBefore){
      log('close')
      if(!s.passed&&live&&Math.abs(light.x-gate.x)<gate.w/2+balls[1].r&&Math.abs(light.y-gate.y)<gate.h/2+balls[1].r)finish('lost','pinched')
      Composite.add(engine.world,door)
    }
    const oldHold=s.hold
    const won=updateGoal(s,live&&inside(light))
    if(s.hold===1)log('inside')
    if(oldHold&&!s.hold)log('exit',{steps:oldHold})
    if(won)finish('won','docked')
    const out=p=>p.y>H+28||p.x< -28||p.x>W+28
    if(!s.passed&&out(heavy))finish('lost','heavy')
    if(live&&out(light))finish('lost','light')
    if(tick>=limits.timeout)finish('lost','timeout')
    if(result==='running'&&!live&&tick===plan.delay)release()
  }
  function snapshot(){
    return {tick,result,cause,...s,heavy:pack(heavy,true,high),light:pack(light,live,low)}
  }
  return {step,snapshot,events,get result(){return result}}
}
