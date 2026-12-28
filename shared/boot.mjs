import {angles,defaults,shifted,turned,lengths,limits,HZ,validPlan} from './level.mjs'
import {createWorld} from './world.mjs'
import {instruments} from './instruments.mjs'
import {interaction} from './interaction.mjs'
import {checkpoints} from './journal.mjs'
import {sounds} from './sound.mjs'

const $=id=>document.getElementById(id)
const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
const icon=(id,k)=>$(id).querySelector('use').setAttribute('href','#i-'+k)
const names={ready:'Setup',running:'Live',paused:'Paused',won:'Docked',lost:'Retry'}
const reasons={
  heavy:'Ballast missed the plate. Tilt its rail down to the right.',
  light:'The pearl fell off. Close the gap between the two right rails.',
  early:'Too early. Delay the pearl or get the ballast settled sooner.',
  late:'Too late. Release the pearl sooner or steepen its path.',
  pinched:'The gate caught the trailing edge. Send the pearl a little sooner.',
  miss:'The pearl missed the gate. Aim for the sloping chute.',
  timeout:'Time is up. Check for flat rails or a trapped ball.',
  docked:'Both paths lined up. Can you dock it with a different arrangement?'
}
function measureSetup(){
  for(const [id,title] of [['charge','Plate'],['window','Gate time'],['hold','Dock']]){
    const row=document.createElement('div')
    row.innerHTML='<p>'+title+'<b id="'+id+'"></b></p><div class="meter '+(id==='charge'?'brass':'')+'"><i></i></div>'
    $('measures').append(row)
  }
}
function measure(k,v,max){
  set(k,k==='window'?(v/HZ).toFixed(2)+' s':v+' / '+max)
  $(k).parentElement.nextElementSibling.firstElementChild.style.transform='scaleX('+v/max+')'
}
export function boot(factory){
  const starter=!factory
  const params=new URLSearchParams(location.search)
  const checking=params.get('test')==='1'
  // A reproducible input clock for comparing one draw per 2 or 4 physics steps.
  const target=checking&&['30','60'].includes(params.get('hz'))?Number(params.get('hz')):0
  const fail=err=>{
    $('fatal').hidden=false;set('fatal','The lab could not start. Check WebGL 2 support and reload.')
    $('launch').disabled=true;console.error(err)
  }
  try{
    const view=createWorld($('world')),art=instruments($('overlay')),audio=sounds()
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let plan=defaults(),sel=0,armed=false,mode='ready',ghost=null,world=null,s=null
    let cursor=0,trail=[],history=[],frames=[],owed=0,skip=false,phase=null
    let review=null,marks=[]
    let paths=['',''],previous=null,showPath=false
    const pathsUI=()=>{
      $('trace').hidden=mode!=='ready'||!previous
      const active=!!(showPath&&previous&&mode==='ready')
      $('trace').setAttribute('aria-pressed',active)
      $('trace').setAttribute('aria-label',active?'Hide last path':'Show last path')
      $('prior').style.display=active?'':'none'
      if(active)for(let i=0;i<2;i++)$('prior').children[i].setAttribute('d',previous[i])
    }
    const ready=()=>mode==='ready'
    const terminal=()=>mode==='won'||mode==='lost'
    const hint=t=>set('hint',t)
    const paint=()=>{
      const sample=review===null?s:history[review]
      const tail=review===null?trail:history.slice(Math.max(0,review-31),review+1)
      view.paint(plan,ready()?sel:-1,sample,ghost)
      art(plan,ready()?sel:-1,sample,ghost,media.matches?[]:tail,armed)
    }
    function choose(i){
      if(!ready()||!plan.rails[i])return
      sel=i;armed=true;audio.hit()
      hint('Rail '+ 'ABC'[i]+' selected. Tap a socket to move or swap.')
      sync()
    }
    function move(i,slot){
      if(!ready())return
      ghost=null
      if(!slot){hint('No socket there. Rail returned.');sync();return}
      const before=plan.rails[i].slot
      sel=i;plan=shifted(plan,i,slot);armed=false
      hint('Rail '+'ABC'[i]+(before===slot?' selected. ':' in socket '+slot+'. ')+'Use − / + to tilt.')
      audio.hit(.15,.8);sync()
    }
    function turn(delta){
      if(!ready())return
      const next=turned(plan,sel,plan.rails[sel].deg+delta)
      if(next===plan)return
      plan=next;ghost=null;armed=false
      const deg=plan.rails[sel].deg
      hint('Rail '+'ABC'[sel]+(deg===0?' is level.':deg>0?' slopes to the right.':' slopes to the left.'))
      audio.hit();sync()
    }
    function lag(n){
      if(!ready()||!validPlan({...plan,delay:n}))return
      plan.delay=n;armed=false
      hint(n?'Pearl releases after '+(n/HZ).toFixed(1)+' s.':'Both balls launch together.');sync()
    }
    const control=interaction($('targets'),$('tabs'),{
      plan:()=>plan,locked:()=>!ready(),choose,move,
      tap(slot){
        const i=plan.rails.findIndex(r=>r.slot===slot)
        if(armed||i===-1)move(sel,slot)
        else choose(i)
      },
      preview(d){ghost=d;paint()}
    })
    function sync(){
      if(phase!==mode){
        phase=mode;document.body.dataset.mode=mode
        pathsUI()
        set('phase',names[mode])
        $('launch').disabled=starter
        $('launch').querySelector('span').textContent=starter?'Starter only':ready()?'Launch':mode==='running'?'Pause':mode==='paused'?'Resume':'Adjust'
        $('launch').querySelector('kbd').textContent=terminal()?'R':'Space'
        icon('launch',terminal()?'reset':mode==='running'?'pause':'play')
        $('layout').hidden=!ready()
        $('telemetry').hidden=ready()
        $('pauseflag').hidden=mode!=='paused'
        $('steps').hidden=mode!=='paused'
        $('resultTools').hidden=!terminal()
        $('reviewBar').hidden=true
        $('reason').hidden=false
        document.body.removeAttribute('data-review')
        $('clear').disabled=!ready()
        if(!ready()){
          set('diagTitle',mode==='won'?'Pearl docked':mode==='lost'?'Try again':mode==='paused'?'Inspection':'Live readings')
        }
      }
      control.refresh(plan,sel,!ready())
      if(ready()){
        const r=plan.rails[sel]
        set('degree',(r.deg>0?'+':r.deg<0?'−':'')+Math.abs(r.deg)+'°')
        set('slotText',lengths[sel]+' mm  ·  Socket '+r.slot)
        $('minus').disabled=r.deg===angles[0];$('plus').disabled=r.deg===angles.at(-1)
        $('delay').value=plan.delay
        $('delay').setAttribute('aria-valuetext',(plan.delay/HZ).toFixed(1)+' seconds')
        $('delay').style.setProperty('--progress',100*plan.delay/limits.maxDelay+'%')
        set('lag',(plan.delay/HZ).toFixed(1)+' s')
        set('elapsed','0.00 s')
      }
      paint()
    }
    function meters(a){
      set('elapsed',(a.tick/HZ).toFixed(2)+' s')
      set('diagStamp','T '+a.tick)
      measure('charge',a.charge,limits.press)
      if(a.spent)set('charge','Spent')
      measure('window',a.window,limits.window)
      measure('hold',a.hold,limits.hold)
    }
    function inspect(tick){
      if(!terminal())return
      const t=review=Math.max(0,Math.min(tick,s.tick))
      const last=marks.findLast(([i])=>i<=t)
      document.body.dataset.review='true'
      $('resultTools').hidden=$('reason').hidden=true
      $('reviewBar').hidden=false
      const range=$('scrub')
      range.max=s.tick;range.value=t
      range.style.setProperty('--progress',100*t/s.tick+'%')
      range.setAttribute('aria-valuetext','Tick '+t+' of '+s.tick)
      $('prevEvent').disabled=t===0
      $('nextEvent').disabled=t===s.tick
      set('phase','Review')
      set('diagTitle','Run review')
      set('logline',last?'T '+last[0]+' · '+last[1]:'Start')
      hint('Drag the slider or jump to an event.')
      meters(history[t]);paint()
    }
    function done(){
      if(review===null)return
      review=null;phase=null;sync();live()
      $('review').focus({preventScroll:true})
    }
    $('review').onclick=()=>{
      marks=checkpoints(world.events)
      inspect(s.tick)
      $('scrub').focus({preventScroll:true})
    }
    $('scrub').oninput=e=>inspect(e.target.valueAsNumber)
    $('nextEvent').onclick=()=>inspect(marks.find(([t])=>t>review)?.[0]??s.tick)
    $('prevEvent').onclick=()=>inspect(marks.findLast(([t])=>t<review)?.[0]??0)
    $('done').onclick=done
    function live(){
      meters(s)
      const bits=[]
      for(const [type,label] of [['open','Open'],['through','Pass'],['inside','Dock']]){
        const e=world.events.find(e=>e.type===type)
        if(e)bits.push(label+' '+e.tick)
      }
      set('logline',bits.length?bits.join('  /  '):'Delay '+(plan.delay/HZ).toFixed(1)+' s')
      let text=!s.light.active?'Ballast in motion. Pearl on standby.':s.passed?'Through the gate. Waiting for the dock.':s.window?'Gate open. The whole pearl must clear it.':s.spent?'The gate has closed.':s.charge?'Ballast settling on the plate.':'Watch the two paths.'
      if(s.hold)text='Pearl inside. Counting dwell time.'
      if(mode==='paused')text='Inspect one step at a time or resume.'
      hint(terminal()?mode==='won'?'Gate cleared. Pearl secure.':'Adjust to try again with this layout.':text)
      set('reason',terminal()?reasons[s.cause]:mode==='paused'?'Inspect one step or advance 0.1 s.':'Rails locked. Reset keeps your layout.')
    }
    function reset(clear=false){
      control.cancel()
      if(terminal()){previous=paths.slice();showPath=mode==='lost'}
      if(clear){previous=null;showPath=false}
      paths=['',''];review=null;marks=[]
      if(clear){plan=defaults();sel=0}
      s=null;world=null;mode='ready';cursor=0;owed=0;ghost=null;trail=[];history=[];frames=[];armed=false
      hint(starter?'Starter. Set up the rails, then implement the simulation.':clear?'Original layout restored.':'Layout kept. Adjust a rail or the delay.')
      sync();pathsUI()
      if(showPath&&previous)hint('Last path shown. Adjust a rail or the delay.')
    }
    function capture(){
      s=world.snapshot()
      history.push(s)
      if(s.tick%3===0||s.result!=='running'){
        for(const [i,b] of [s.heavy,s.light].entries())if(b.active&&(paths[i]||b.y>=(i?91:97))){
          const cmd=(paths[i]?'L':'M')+Math.round(b.x)+' '+Math.round(b.y)
          if(!paths[i].endsWith(cmd))paths[i]+=cmd
        }
      }
      trail.push(s);if(trail.length>32)trail.shift()
      for(;cursor<world.events.length;cursor++){
        const e=world.events[cursor]
        if(e.type==='contact'&&e.body!=='cup'&&e.body!=='pad')audio.hit(.15,e.ball==='H'?.7:1.2)
        if(e.type==='open'||e.type==='won')audio.hit(.42,.26)
      }
    }
    function launch(){
      if(starter||$('manual').open)return
      if(terminal()){reset();return}
      control.cancel()
      if(ready()){
        armed=false;world=factory(structuredClone(plan));mode='running';owed=0
        capture();audio.hit(.22,.6)
      }else mode=mode==='running'?'paused':'running'
      skip=true;sync();live()
    }
    measureSetup()
    $('trace').onclick=()=>{
      if(!ready()||!previous)return
      showPath=!showPath;pathsUI()
      hint(showPath?'Dotted lines show your last run.':'Last path hidden.')
    }
    $('replay').onclick=()=>{if(terminal()){reset();launch()}}
    const step=n=>{if(mode==='paused'&&!$('manual').open)drawSteps(n)}
    $('step').onclick=()=>step(1)
    $('advance').onclick=()=>step(12)
    $('launch').onclick=launch;$('reset').onclick=()=>reset();$('clear').onclick=()=>reset(true)
    $('minus').onclick=()=>turn(-6);$('plus').onclick=()=>turn(6)
    $('delay').oninput=e=>lag(e.target.valueAsNumber)
    $('help').onclick=()=>{if(mode==='running')launch();$('manual').showModal()}
    $('back').onclick=$('dismiss').onclick=()=>$('manual').close()
    $('sound').onclick=()=>{
      try{
        const on=audio.enable()
        $('sound').setAttribute('aria-pressed',on);$('sound').setAttribute('aria-label',on?'Mute sound':'Enable sound')
        icon('sound',on?'sound':'off');if(on)audio.hit(.2)
      }catch{hint('Audio is unavailable in this browser.')}
    }
    // Pointer activation can leave a stepper focused. Space resumes the lab
    // after a click, while Tab-focused controls keep native keyboard activation.
    let pointerButton=null
    addEventListener('pointerdown',e=>{pointerButton=e.target.closest('button')},true)
    addEventListener('keydown',e=>{
      if(e.key==='Tab')pointerButton=null
      if(e.altKey||e.ctrlKey||e.metaKey||$('manual').open)return
      const k=e.key.toLowerCase()
      if(k==='escape'&&review!==null){done();return}
      if(k==='escape'){armed=false;control.cancel();paint();return}
      if(k===' '){
        if(e.target!==pointerButton&&e.target.matches('button:focus-visible'))return
        e.preventDefault();if(!e.repeat)launch();return
      }
      if(k==='r'){if(!e.repeat)reset();return}
      if(!ready())return
      if(k==='t'&&!e.repeat)$('trace').click()
      else if(['a','b','c'].includes(k))choose('abc'.indexOf(k))
      else if(/^[1-6]$/.test(k))move(sel,Number(k))
      else if(k==='q'||k==='e')turn(k==='q'?-6:6)
      else if(k==='arrowleft'||k==='arrowright'){e.preventDefault();lag(plan.delay+(k==='arrowleft'?-12:12))}
    })
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&mode==='running')launch()
    })
    $('world').addEventListener('webglcontextlost',e=>{
      e.preventDefault();if(mode==='running')launch()
      $('fatal').hidden=false;set('fatal','WebGL context lost. Reload to restart.')
    })
    function drawSteps(n){
      while(n-->0&&world.result==='running'){
        world.step();capture()
      }
      if(checking)frames.push(s.tick)
      if(s.result!=='running'){mode=s.result;sync()}
      else paint()
      live()
    }
    view.app.on('update',delta=>{
      if(mode!=='running')return
      if(skip){skip=false;return}
      owed+=target?HZ/target:Math.min(.25,delta)*HZ
      const count=Math.floor(owed)
      if(!count)return
      owed-=count
      drawSteps(count)
    })
    if(checking)Object.defineProperty(window,'ballast',{value:Object.freeze({
      read:()=>structuredClone({mode,plan,sel,armed,state:s,events:world?.events||[],engine:view.version,target,starter,canvas:view.dimensions()}),
      history:()=>structuredClone(history),draws:()=>frames.slice()
    })})
    sync()
    if(starter)hint('Starter. Set up the rails, then implement the simulation.')
    else if(document.documentElement.dataset.version==='starter')document.querySelector('.starter-tag').textContent='Candidate'
    $('fatal').hidden=true
    document.body.dataset.ready=starter?'starter':'reference'
  }catch(e){fail(e)}
}
