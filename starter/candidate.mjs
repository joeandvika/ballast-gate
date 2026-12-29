// Implement the v1 contract in task/contract.md without browser globals.
// Each function has the same signature in the browser and the grading harness.
import {SEED} from '../shared/spec.mjs'
export function create(seed=SEED){
  return {seed,tick:0,phase:'active'} // TODO add stock, player, tiles, debris, etc.
}
export function action(s,command){
  return {ok:false,code:'todo'}
}
export function step(s,count=1){
  // TODO implement fixed updates and respect pause and terminal states.
  return s
}
