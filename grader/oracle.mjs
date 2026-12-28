// Independent audit over *observations*. No imports of the solver or its rule helpers.
import {balls,beam,fixed,gate,limits} from '../shared/level.mjs'

export class Divergence extends Error{
  constructor(tick,rule,detail){
    super(rule+' @ tick '+tick+' — '+detail)
    this.tick=tick;this.rule=rule;this.name='Divergence'
  }
}

const gap=(b,box)=>{
  const a=(box.deg||0)*Math.PI/180
  const x=b.x-box.x,y=b.y-box.y
  const dx=Math.abs(x*Math.cos(a)+y*Math.sin(a))-box.w/2
  const dy=Math.abs(y*Math.cos(a)-x*Math.sin(a))-box.h/2
  return Math.hypot(Math.max(0,dx),Math.max(0,dy))
}
const finite=p=>['x','y','vx','vy','rotation'].every(k=>Number.isFinite(p?.[k]))
const contactRows=(tick,prev,next,id)=>next.contacts.filter(c=>!prev.contacts.includes(c))
  .map(body=>({tick,type:'contact',body,ball:id}))
function milestone(tick,type,extra={}){return {tick,type,...extra}}
function canonical(e){
  return [e.tick,e.type,e.ball,e.body,e.steps,e.reason].join('|')
}

export function audit({plan,reason,coverage},frames,events){
  let t=0,lastContact='',charge=0,window=0,spent=false,through=false,hold=0,alreadyOpened=false
  const facts=new Set(),transitions=[milestone(0,'release-H')],seen={}
  const require=(ok,rule,detail)=>{if(!ok)throw new Divergence(t,rule,detail)}
  require(Array.isArray(frames)&&frames.length>1&&frames.length<=961,'R5','missing or oversized trace')
  require(Array.isArray(events)&&events.length,'R5','missing events')
  const solids=[...fixed,{id:'gate',...gate},...plan.rails.map((r,i)=>beam(i,r))]
  const bodyMap=Object.fromEntries(solids.map(d=>[d.id,d]))
  if(plan.delay===0)transitions.push(milestone(0,'release-L'))
  for(t=0;t<frames.length;t++){
    const now=frames[t],prev=frames[t-1]
    require(now?.tick===t,'R5','non-contiguous step numbers')
    const h=now.heavy,l=now.light
    for(const [i,b] of [h,l].entries()){
      const id=i?'L':'H',start=i?plan.delay:0,p=prev?.[i?'light':'heavy']
      const {x,y,r}=balls[i]
      require(finite(b)&&Array.isArray(b.contacts)&&new Set(b.contacts).size===b.contacts.length,'R1',id+' malformed body')
      const releaseSkipped=i===1&&start===t&&t>0&&now.result!=='running'
      require(b.active===(t>=start&&!releaseSkipped),'R1',id+' wrong release state')
      if(t<=start){
        require(b.x===x&&b.y===y&&b.vx===0&&b.vy===0&&b.contacts.length===0,'R1',id+' must start at rest')
      }else{
        const distance=Math.hypot(p.x-b.x,p.y-b.y)
        require(distance<14,'R1',id+' jump of '+distance.toFixed(2))
        if(t-start<=18){
          const elapsed=(t-start)/120
          require(Math.abs(b.x-x)<.1&&Math.abs(b.y-y-590*elapsed*elapsed)<1.1&&b.vy>0,'R1',id+' must free fall after release')
        }
        for(const surface of b.contacts){
          const solid=bodyMap[surface]
          const other=i?'heavy':'light'
          if(surface===other)require(h.active&&l.active&&Math.hypot(h.x-l.x,h.y-l.y)<=42,'R1','false ball contact')
          else{
            require(solid&&gap(b,solid)<=r+2.6,'R1',id+' claims a distant hit on '+surface)
            require(surface!=='gate'||!window,'R2','contact while door is open')
          }
          facts.add(id+'.'+surface)
          const ref=id+'.'+surface
          if(!(ref in seen))seen[ref]=t
          lastContact=ref
        }
        // In active motion a ball may hit an edge, but not occupy the center of a rail.
        for(const rail of solids.slice(-3))require(gap(b,rail)>r-3,'R1',id+' intersecting rail '+rail.id)
      }
    }
    if(t===0){
      require(now.result==='running'&&!now.cause&&![now.window,now.hold,now.charge,now.spent,now.passed].some(Boolean),'R4','dirty start')
      continue
    }
    transitions.push(...contactRows(t,prev.heavy,h,'H'),...contactRows(t,prev.light,l,'L'))
    let finish=''
    const completeCross=prev.light.x>301&&l.x<=301
    if(!through&&l.active){
      if(!window&&l.contacts.includes('gate'))finish=spent?'late':'early'
      if(completeCross){
        if(window&&l.y>357.5&&l.y<528.5){through=true;transitions.push(milestone(t,'through'))}
        else finish||='miss'
      }
      if(!window&&l.y>360&&l.y<517&&l.x>=317&&prev.light.x>=349)
        require(l.x>=348.5,'R2','closed door penetration')
    }
    // Independent counter reconstruction using the measured pose and contact state.
    const steady=h.contacts.includes('pad')&&h.x>=304.5&&h.x<=403.5&&h.y>=316&&h.y<=318&&Math.abs(h.vx)<=100&&Math.abs(h.vy)<=30
    const oldCharge=charge,wasOpen=window>0
    if(!spent&&!wasOpen){
      charge=steady?charge+1:0
      if(charge===1)transitions.push(milestone(t,'press'))
      if(oldCharge&&!charge){
        transitions.push(milestone(t,'break',{steps:oldCharge}))
        facts.add('break'+oldCharge)
      }
      if(charge===36){
        require(!alreadyOpened,'R2','second activation')
        alreadyOpened=true
        window=150;transitions.push(milestone(t,'open'))
      }
    }else if(wasOpen){
      if(!steady||window===1){
        spent=true;window=0;charge=0;facts.add('close')
        transitions.push(milestone(t,'close'))
        if(!through&&l.active&&l.x>301&&l.x<351&&l.y>341.5&&l.y<544.5)finish||='pinched'
      }else window--
    }
    require(now.charge===charge&&now.window===window&&now.spent===spent,'R2','plate or gate count, wanted '+[charge,window,spent]+' saw '+[now.charge,now.window,now.spent])
    require(now.passed===through,'R2','whole-ball crossing mismatch')
    const complete=l.x>=81.5&&l.x<=195.5&&l.y>=573.5&&l.y<=589.5
    if(through&&l.x>=66&&l.x<=211&&l.y>=558&&l.y<=605&&!complete)facts.add('edge')
    const oldHold=hold
    hold=complete&&through?hold+1:0
    if(hold===1)transitions.push(milestone(t,'inside'))
    if(oldHold&&!hold)transitions.push(milestone(t,'exit',{steps:oldHold}))
    if(hold===60)finish||='docked'
    const out=b=>b.y>678||b.x< -28||b.x>1028
    if(!through&&out(h))finish||='heavy'
    if(l.active&&out(l))finish||='light'
    if(t===limits.timeout)finish||='timeout'
    require(now.hold===hold,'R3','whole-ball dwell expected '+hold+' saw '+now.hold)
    require(now.result===(finish==='docked'?'won':finish?'lost':'running')&&now.cause===finish,'R3','terminal reason expected '+(finish||'running')+' saw '+now.result+'/'+now.cause)
    if(finish){
      transitions.push(milestone(t,now.result,{reason:finish}))
      require(t===frames.length-1,'R3','ticks after finish')
    }else if(t===plan.delay)transitions.push(milestone(t,'release-L'))
  }
  t=frames.at(-1).tick
  require(frames.at(-1).cause===reason,'R5','expected '+reason+' got '+frames.at(-1).cause+', latest contact '+lastContact)
  for(const name of coverage)require(facts.has(name),'R5','missing evidence for '+name)
  for(let i=0;i<Math.max(events.length,transitions.length);i++){
    const actual=events[i],observed=transitions[i]
    t=observed?.tick??actual?.tick??t
    require(actual&&observed&&canonical(actual)===canonical(observed),'R5','event '+i+' expected '+(observed?canonical(observed):'none')+' saw '+(actual?canonical(actual):'none'))
    if(observed.type==='contact'){
      const body=frames[t][actual.ball==='H'?'heavy':'light']
      require(Math.abs(actual.x-body.x)<=.002&&Math.abs(actual.y-body.y)<=.002,'R5','contact log coordinate drift')
    }
  }
  return {firstHit:seen,conditions:[...facts].sort(),steps:frames.length-1}
}

export function compareRuns(left,right){
  for(let t=0;t<Math.max(left.length,right.length);t++){
    const a=left[t],b=right[t]
    if(!a||!b)throw new Divergence(t,'R5','different trace lengths')
    for(const k of ['result','cause','charge','window','passed','spent','hold'])if(a[k]!==b[k])throw new Divergence(t,'R5','frame-dependent '+k)
    for(const key of ['heavy','light']){
      const x=a[key],y=b[key]
      if(x.contacts.join()!==y.contacts.join()||Math.hypot(x.x-y.x,x.y-y.y)>.5)
        throw new Divergence(t,'R5','frame-dependent movement or contact')
    }
  }
}
