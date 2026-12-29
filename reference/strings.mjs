// The language selector changes presentation only. Nothing in the simulation
// reads locale or the rendered labels.
const en={
  language:'中文',start:'Cast off',guide:'Flight manual',tag:'Salvage. Build. Outlast three storms.',
  pause:'Pause',on:'Sound on',off:'Sound off',resume:'Resume',restart:'Try again',again:'Fly again',back:'Back',title:'Title screen',
  paused:'Flight paused',home:'Home port in sight!',dry:'Out of water',fall:'Lift lost',port:'Home port',
  endDry:'Your last drop ran out. Hook a blue barrel or build a collector before the next storm.',
  endFall:'The raft stayed too heavy. Patch the main balloon with E, or remove heavy parts with X.',
  endWon:'Three storms behind you. Your crew and cargo reached port.',
  caught:'Hauled',fixed:'Repairs',time:'Time',parts:'Built',water:'Water',wood:'Wood',fiber:'Fibre',load:'Load / lift',
  deck:'Deck',lift:'Balloon',tank:'Collector',bench:'Bench',main:'Main balloon',scrap:'Dismantle',repair:'Patch',
  W:'West',E:'East',N:'North',front:'Storm',from:'from',storms:'Storms',safe:'Stable',dryLow:'Low water! Hook a blue barrel.',
  falling:'Too heavy',save:'E to patch or X to unload',repairNow:'Patch',torn:'Main balloon torn',
  first:'Drag from the pilot to cargo, or tap it to hook',moveHint:'WASD or tap to walk  ·  Cast from a deck edge',
  keyHint:'Q targets cargo  ·  Space casts  ·  1–4 build  ·  P pauses',
  plan:'Build on deck  ·  2 adds lift, 3 stores rain, 4 cuts repair cost',
  noEdge:'Walk to a deck edge before casting',reeling:'Reeling in',casting:'Hook away',
  select:'Tap a tile or use arrows + Enter',cancel:'Esc cancels',unload:'Remove a part or spare plank',
  drag:'Release over cargo',aimed:'Space to hook',waterFull:'Water full',caughtRain:'Rain',miss:'Missed. Aim ahead of the cargo.',
  stormHit:'Gust',warning:'Incoming',target:'At risk',newDeck:'Extends your deck',cost:'Cost',
  build:'Built',repaired:'Patched',salvage:'Recovered',loadShort:'Load',weight:'Mass',power:'Lift',none:'None',
  effects:'Reduced motion',flight:'Flight',return:'Return',enter:'Start flight',goal:'Keep water above 0 and load within lift for 98 s.',
  tasks:[
   ['1','Walk & hook','WASD or tap a plank to walk. At an edge, drag to a bundle and release, or tap cargo. Q cycles targets. Space casts. Haul wood +3, fibre +2 or water +10. Only one hook at a time.'],
   ['2','Build & trim','Pick 1–4 or tap a tool, then click a cell. You can also use arrows and Enter. Esc or tap the same tool to cancel. Extend orthogonally. Red blocks are invalid. X removes a part first, then an empty extension.'],
   ['3','Survive the gusts','Water drops by 1 every 2 s. At 30, 60 and 90 s, intact collectors catch rain before the main balloon and one exposed part tear. Watch the wind direction. A lift deficit gives 8 s to patch or unload.'],
   ['4','Patch & reach port','E repairs the main balloon first, then balloons, benches and collectors. Each patch costs 2 fibre or 1 with a working bench. A load equal to lift is safe. Stay afloat and hydrated until 98 s. P pauses.']
  ],
  table:['Deck · +1 mass','Balloon · +1 mass, +2 lift','Collector · +4 mass, +14 rain','Bench · +1 mass, cheaper patches'],
  errors:{
    outside:'Choose a cell inside the build area',occupied:'This cell is already occupied',adjacent:'Extend from a shared side, not a corner',
    floor:'Add a deck plank first',wood:'Hook more wood',fiber:'Hook more fibre',heavy:'Too heavy. Build a balloon first',
    original:'Keep the original nine planks',standing:'Step off the plank first',split:'That would cut the raft in two',intact:'No damage to patch',
    needFiber:'Not enough fibre for a patch',waterEdge:'Stay on the deck',busy:'Wait for the hook to return',edge:'Walk to a deck edge first',
    gone:'That cargo drifted away',aim:'Aim away from the pilot',command:'Unknown input'
  }
}
const zh={
  language:'EN',start:'起航',guide:'飞行手册',tag:'云筏补给站 · 收集物资，造筏闯过三场风暴',
  pause:'暂停',on:'音效已开',off:'音效已关',resume:'继续航行',restart:'再试一次',again:'再次出航',back:'返回',title:'返回标题',
  paused:'航行暂停',home:'平安抵达母港！',dry:'饮水耗尽',fall:'升力不足，云筏坠落',port:'母港',
  endDry:'最后一滴水用完了。钩取蓝色雨桶，或在风暴前建造集水舱。',
  endFall:'超重持续了 8 秒。按 E 修复主气囊，或按 X 拆除较重的部件。',
  endWon:'穿过三场风暴，船员和物资已平安抵港。',
  caught:'打捞',fixed:'修复',time:'用时',parts:'建造',water:'饮水',wood:'木材',fiber:'纤维',load:'重量 / 升力',
  deck:'木板',lift:'气囊',tank:'集水舱',bench:'修补台',main:'主气囊',scrap:'拆除',repair:'抢修',
  W:'西',E:'东',N:'北',front:'风暴',from:'来风',storms:'已过风暴',safe:'平稳',dryLow:'饮水不足！快钩取蓝色雨桶',
  falling:'超重',save:'按 E 抢修或按 X 卸重',repairNow:'待修',torn:'主气囊破损',
  first:'从船员拖向物资，松手投钩，或直接点物资',moveHint:'WASD 或点击木板行走，走到边缘投钩',
  keyHint:'Q 选物资 · 空格投钩 · 1–4 建造 · P 暂停',
  plan:'在木板上建造 · 2 提升升力，3 接雨，4 节省修补材料',
  noEdge:'走到木筏边缘才能投钩',reeling:'收钩中',casting:'投钩中',
  select:'点击格子或用方向键和回车放置',cancel:'Esc 取消',unload:'拆除部件或空置的扩建木板',
  drag:'对准物资松手',aimed:'空格投钩',waterFull:'饮水已满',caughtRain:'集雨',miss:'未钩中，瞄准物资漂移的前方',
  stormHit:'阵风',warning:'风暴将至',target:'迎风',newDeck:'扩建木筏',cost:'成本',
  build:'建成',repaired:'已修复',salvage:'回收',loadShort:'重量',weight:'重量',power:'升力',none:'无',
  effects:'减少动态效果',flight:'航行',return:'返回',enter:'开始航行',goal:'坚持 98 秒，保持有水且重量不超过升力。',
  tasks:[
   ['1','移动与投钩','WASD 或点击木板行走。在边缘拖向漂移物后松手，或直接点击物资。Q 切换目标，空格投钩。木材 +3、纤维 +2、饮水 +10。每次只能抛一钩。'],
   ['2','建造与卸重','按 1–4 或选择工具，再点击格位。也能用方向键和回车放置。Esc 或再次选择工具可取消。木板必须沿边相连，红格不可建。X 先拆部件，再拆空置的扩建木板。'],
   ['3','风暴与集雨','每 2 秒耗水 1。第 30、60、90 秒，完好的集水舱先接雨，随后主气囊与一个迎风部件受损。注意来风方向，超重时有 8 秒抢修或卸重。'],
   ['4','修复与抵港','按 E 依次修复主气囊、气囊、修补台和集水舱，每次花 2 纤维，有完好的修补台时花 1 纤维。重量等于升力仍安全。有水并保持升力到第 98 秒即可抵港。按 P 暂停。']
  ],
  table:['木板 · 重量 +1','气囊 · 重量 +1，升力 +2','集水舱 · 重量 +4，接雨 +14','修补台 · 重量 +1，修理省纤维'],
  errors:{
    outside:'请选择建造区内的格位',occupied:'这里已有部件或木板',adjacent:'新木板需要和旧木板共边',
    floor:'请先铺设木板',wood:'木材不足，先钩取木材',fiber:'纤维不足，先钩取纤维',heavy:'超重，先造气囊增加升力',
    original:'开局的九块木板无法拆除',standing:'先走到另一块木板上',split:'拆掉这块木板会分断木筏',intact:'没有需要修补的地方',
    needFiber:'抢修所需纤维不足',waterEdge:'不能走出木筏',busy:'等钩索收回后再投',edge:'走到边缘才能投钩',
    gone:'物资已漂走',aim:'朝远处瞄准',command:'未识别的操作'
  }
}
export const dictionaries={en,zh}
export const directions={E:'←',W:'→',N:'↓'}
