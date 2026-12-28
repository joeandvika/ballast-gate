// Coordinates are in board units: +x right, +y down. Time is in ticks.
export const W=1000, H=650, HZ=120, DT=1000/HZ
export const angles=[-30,-24,-18,-12,-6,0,6,12,18,24,30]
export const lengths=[154,188,222]
export const railHeight=16
export const slots=[[155,154],[161,282],[839,158],[846,286],[601,307],[607,427]]
export const defaults=()=>({rails:[{slot:2,deg:-12},{slot:4,deg:12},{slot:5,deg:6}],delay:72})
export const limits={press:36,window:150,hold:60,timeout:960,maxDelay:240,delayStep:12}
export const balls=[
  {id:'heavy',x:100,y:72,r:23,mass:4},
  {id:'light',x:900,y:72,r:16,mass:1}
]
export const plate={left:282,right:426,y:340}
export const goal={left:66,right:211,top:558,bottom:605}
export const gate={x:326,y:443,w:18,h:171}
// The top faces of the plate and cup base are exactly plate.y and goal.bottom.
export const fixed=[
  {id:'pad',x:354,y:350,w:144,h:20,deg:0},
  {id:'back',x:436,y:300,w:20,h:120,deg:0},
  {id:'lip',x:285,y:339,w:6,h:12,deg:0},
  {id:'chute',x:356,y:535,w:314,h:18,deg:-9},
  {id:'cup',x:138.5,y:616,w:185,h:22,deg:0},
  {id:'left-wall',x:56,y:567,w:20,h:98,deg:0},
  {id:'right-wall',x:221,y:588,w:20,h:56,deg:0}
]
export const radians=d=>d*Math.PI/180
export function beam(i,r){
  const [x,y]=slots[r.slot-1]
  return {id:'ABC'[i],x,y,w:lengths[i],h:railHeight,deg:r.deg}
}
export function validPlan(p){
  return Array.isArray(p?.rails)&&p.rails.length===3&&p.rails.every(r=>r&&Number.isInteger(r.slot)&&r.slot>=1&&r.slot<=slots.length&&angles.includes(r.deg))
   &&new Set(p.rails.map(r=>r.slot)).size===3&&Number.isInteger(p.delay)&&p.delay>=0&&p.delay<=limits.maxDelay&&p.delay%limits.delayStep===0
}
export function shifted(p,i,slot){
  if(!p.rails[i])return p
  const next=structuredClone(p), other=next.rails.findIndex(r=>r.slot===slot)
  if(other!==-1) next.rails[other].slot=p.rails[i].slot
  next.rails[i].slot=slot
  return validPlan(next)?next:p
}
export function turned(p,i,deg){
  const next=structuredClone(p)
  if(next.rails[i]) next.rails[i].deg=deg
  return validPlan(next)?next:p
}
