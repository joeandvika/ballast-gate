import {goal,plate,limits,balls} from '../shared/level.mjs'
export const tolerance=0.5
export function stable(h,contacts){
  const r=balls[0].r
  return contacts.includes('pad') && h.x>=plate.left+r-tolerance && h.x<=plate.right-r+tolerance &&
    Math.abs(h.y+r-plate.y)<=1 && Math.abs(h.vx)<=100 && Math.abs(h.vy)<=30
}
export function inside(b){
  const r=balls[1].r
  return b.x-r>=goal.left-tolerance && b.x+r<=goal.right+tolerance &&
    b.y-r>=goal.top-tolerance && b.y+r<=goal.bottom+tolerance
}
export function counters(){return {charge:0,window:0,spent:false,hold:0,passed:false}}
export function updateSwitch(s,on){
  if(s.spent)return
  if(s.window){
    s.window=on?s.window-1:0
    if(s.window===0){s.spent=true;s.charge=0}
  }else{
    s.charge=on?s.charge+1:0
    if(s.charge===limits.press)s.window=limits.window
  }
}
export function updateGoal(s,inCup){
  s.hold=s.passed&&inCup?s.hold+1:0
  return s.hold>=limits.hold
}
