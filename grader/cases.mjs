// Private to evaluators. Every component of the input is available on the panel.
const bc=(name,triples,delay,reason,coverage,via='mouse',hz=30)=>
  ({name,plan:{rails:triples.map(([slot,deg])=>({slot,deg})),delay},reason,coverage,via,hz})
const split=[[1,12],[6,-24],[4,-24]]
const alternate=[[6,-24],[3,-24],[2,24]]
export const cases=[
  bc('ready-miss',[[2,-12],[4,12],[5,6]],72,'heavy',['H.A','L.B'],'mouse',0),
  bc('early',split,0,'early',['H.A','H.pad','L.C','L.B','L.gate','break35']),
  bc('split30',split,12,'docked',['H.A','H.pad','L.C','L.B','L.chute','L.cup','break35','edge']),
  bc('split60',split,12,'docked',['H.A','H.pad','L.C','L.B','L.chute','L.cup','break35','edge'],'keyboard',60),
  bc('alternate30',alternate,12,'docked',['H.C','H.pad','L.B','L.A','L.chute','L.cup','edge'],'touch'),
  bc('alternate60',alternate,12,'docked',['H.C','H.pad','L.B','L.A','L.chute','L.cup','edge'],'mouse',60),
  bc('late',split,192,'late',['H.pad','L.gate','close'],'keyboard'),
  bc('pinched',split,144,'pinched',['H.pad','L.chute','close']),
  bc('flat',[[1,0],[3,0],[5,0]],0,'timeout',['H.A','L.B'],'keyboard')
]
export const byName=name=>cases.find(c=>c.name===name)
