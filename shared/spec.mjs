// Public scenario data shared by the handout and reference. No grading logic.
export const VERSION = 1
export const HZ = 20
export const SEED = 6158
export const MAX_WATER = 36
export const END = 1960
export const GRACE = 160
export const WARNING = 160
export const FRONTS = Object.freeze([
  { at: 600, side: 'W', x:-1, y:0 },
  { at:1200, side: 'E', x:1, y:0 },
  { at:1800, side: 'N', x:0, y:-1 }
])
// Wood, fibre, mass, lift.
export const PARTS = Object.freeze({
  deck: { wood:1, fiber:0, mass:1, lift:0 },
  lift: { wood:3, fiber:1, mass:1, lift:2 },
  tank: { wood:4, fiber:0, mass:4, lift:0 },
  bench:{ wood:2, fiber:1, mass:1, lift:0 }
})
export const REWARDS = Object.freeze({wood:3, fiber:2, water:10})
export const LANES = [
  // Material, origin x/y, step x/y per tick, span, initial progress
  ['wood', -5.5,3.25, 1,0,11,2.85], ['water',-5.5,3.25, 1,0,11,7.5],
  ['fiber',-4.45,-3.65,0,1,7.3,2.68], ['water',-4.45,-3.65,0,1,7.3,6.4],
  ['wood',4.45,3.65,0,-1,7.3,2.75], ['fiber',4.45,3.65,0,-1,7.3,6.3],
  ['fiber',5.5,-3.25,-1,0,11,3.3], ['wood',5.5,-3.25,-1,0,11,9.2]
]
export const DIRS = [[0,-1],[1,0],[0,1],[-1,0]]
export const inBounds = (x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<=3&&Math.abs(y)<=2
export const clamp = (v,l,h)=>Math.max(l,Math.min(v,h))
