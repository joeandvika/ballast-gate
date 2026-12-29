import {makeArt,Scenery,Airship} from './theatre.mjs'
import {Field,forecast} from './field.mjs'
import {Hud,tools,$} from './hud.mjs'
import {create,action,step,meters,tile,pathTo,exposed} from './sim.mjs'
import {clamp,HZ,END} from '../shared/spec.mjs'

const directions={KeyW:[0,-1],KeyA:[-1,0],KeyS:[0,1],KeyD:[1,0]}
const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
const TICK=1000/HZ
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')

class Flight extends Phaser.Scene{
  create(){
    const art=makeArt(this)
    this.ui={reduced:reduced.matches}
    this.backdrop=new Scenery(this)
    this.airship=new Airship(this)
    this.field=new Field(this)
    this.hud=new Hud(art,{
      start:()=>this.startFlight(),quit:()=>this.title(),choose:id=>this.choose(id),
      motion:v=>{this.ui.reduced=v},modal:mode=>this.modal(mode),dismiss:()=>this.dismiss(),
      reflow:()=>{if(this.s)this.hud.update(this.s,this.ui);this.resize()}
    })
    this.game.canvas.setAttribute('aria-label','Skyraft Outpost')
    this.game.canvas.setAttribute('role','img')
    // Phaser can replay an input queue when several DOM events arrive in one
    // animation frame. Handle every distinct DOM event exactly once.
    const handled=new WeakSet()
    const once=fn=>e=>{if(handled.has(e))return;handled.add(e);fn(e)}
    this.input.keyboard.on('keydown',once(e=>this.key(e)))
    this.input.keyboard.on('keyup',once(e=>{if(this.held===e.code)this.held=null}))
    this.input.on('pointerdown',p=>this.press(p))
    this.input.on('pointermove',p=>this.hover(p))
    this.input.on('pointerup',p=>this.release(p))
    this.input.on('pointerupoutside',()=>this.drop())
    this.game.events.on(Phaser.Core.Events.BLUR,()=>this.sleepFlight())
    this.game.events.on(Phaser.Core.Events.HIDDEN,()=>this.sleepFlight())
    this.scale.on('resize',()=>this.resize())
    this.visualTime=0
    this.title()
    this.ready=true
    // Optional telemetry is a newly serialized, detached observation. No command
    // channel, clock control, network or live references are exposed here.
    if(new URLSearchParams(location.search).get('observe')==='1'){
      Object.defineProperty(window,'readVoyage',{value:()=>JSON.stringify(this.observe())})
    }
    $('app').dataset.ready='true'
  }
  observe(){
    if(!this.s)return {phase:'title',modal:this.mode,lang:this.hud.lang,phaser:Phaser.VERSION}
    const f=this.field,s=this.s
    return {...s,modal:this.mode,lang:this.hud.lang,phaser:Phaser.VERSION,meters:meters(s),
      camera:{cx:f.cx,cy:f.cy,tw:f.tw,th:f.th,size:f.size},
      selection:this.ui.tool,cursor:this.ui.cursor,locked:this.ui.lock,
      target:exposed(s),drifting:s.loot.filter(v=>v.visible).map(v=>({id:v.id,kind:v.kind,...f.point(v.x,v.y)}))}
  }
  resize(){
    const {width:w,height:h}=this.scale
    if(!w||!h)return
    this.backdrop.resize(w,h,!this.s)
    this.airship.resize(w,h)
    if(this.s){
      const top=Math.max(...['bars','voyage','options'].map(id=>$(id).getBoundingClientRect().bottom))
      const hint=$('hint').getBoundingClientRect().top
      this.field.resize(w,h,top+(h<500?31:46),hint-6)
    }
    this.drop()
  }
  title(){
    if($('popup').open)$('popup').close()
    this.s=null
    this.mode=null
    this.field.show(false)
    this.airship.show(true)
    this.hud.play(false)
    this.resize()
  }
  startFlight(){
    if($('popup').open)$('popup').close()
    this.mode=null
    if(this.s)action(this.s,{type:'reset'})
    else this.s=create()
    this.ui={reduced:this.ui.reduced,walk:{x:0,y:1,hop:0,motion:false},tool:null,cursor:{x:0,y:0},pointed:false,lock:null,over:null,drag:null}
    this.held=null;this.path=[];this.walkTimer=0;this.from=null
    this.accumulator=0;this.lastEvent=0
    this.field.show(true);this.airship.show(false)
    this.hud.play(true)
    this.hud.update(this.s,this.ui)
    this.resize()
    document.activeElement?.blur()
  }
  modal(mode){
    if(mode!=='end'&&this.s?.phase==='active')action(this.s,{type:'pause'})
    this.held=null;this.path=[]
    this.drop();this.mode=mode
    this.hud.dialog(mode,this.s,this.ui.reduced)
  }
  dismiss(){
    if(this.mode==='end')return
    if(this.mode==='help'&&this.s){this.modal('pause');return}
    $('popup').close()
    this.mode=null
    if(this.s)action(this.s,{type:'resume'})
    document.activeElement?.blur()
  }
  sleepFlight(){
    if(this.s?.phase==='active'&&!this.mode)this.modal('pause')
  }
  choose(id){
    if(!this.running)return
    const ui=this.ui
    this.drop()
    if(id==='repair'){
      ui.tool=null
      this.execute({type:'repair'})
      return
    }
    this.hud.notice=null
    ui.tool=ui.tool===id?null:id
    ui.lock=null;ui.pointed=false;ui.over=null
    ui.cursor=id==='deck'?{x:0,y:2}:{x:0,y:0}
    this.path=[]
    this.hud.update(this.s,ui)
  }
  get running(){return this.s?.phase==='active'&&!this.mode}
  execute(command){
    if(!this.running)return
    const r=action(this.s,command)
    this.consumeEvents()
    this.hud.update(this.s,this.ui)
    return r
  }
  place(){
    const ui=this.ui,{x,y}=ui.cursor
    const command=ui.tool==='scrap'?{type:'scrap',x,y}:{type:'build',x,y,part:ui.tool}
    const r=this.execute(command)
    if(r?.ok){ui.tool=null;ui.pointed=false;this.path=[]}
  }
  drop(){this.down=null;this.ui.drag=null}
  press(p){
    if(!this.running||this.down||p.rightButtonDown())return
    document.activeElement?.blur()
    this.down={id:p.id,x:p.x,y:p.y}
    this.hover(p)
  }
  hover(p){
    if(!this.running||this.down&&this.down.id!==p.id)return
    const ui=this.ui
    if(ui.tool){
      const cell=this.field.cell(p.x,p.y)
      ui.cursor={x:clamp(cell.x,-3,3),y:clamp(cell.y,-2,2)}
      ui.pointed=cell.x===ui.cursor.x&&cell.y===ui.cursor.y
      return
    }
    ui.over=this.field.pick(this.s,p.x,p.y)?.id??null
    if(this.down&&Math.hypot(this.down.x-p.x,this.down.y-p.y)>6){
      ui.drag={x:p.x,y:p.y};ui.lock=null
    }
  }
  release(p){
    if(!this.running||!this.down||p.id!==this.down.id)return
    const ui=this.ui,s=this.s
    const {x,y}=this.field.cell(p.x,p.y)
    const drag=!!ui.drag||Math.hypot(this.down.x-p.x,this.down.y-p.y)>6
    this.drop()
    if(ui.tool){
      ui.cursor={x,y};ui.pointed=true
      this.place()
      ui.cursor={x:clamp(x,-3,3),y:clamp(y,-2,2)}
      return
    }
    const item=this.field.pick(s,p.x,p.y)
    ui.lock=null
    if(!drag&&!item&&tile(s,x,y)){
      this.path=pathTo(s,x,y)||[]
      if(this.path.length&&this.walkTimer<=0)this.walk(this.path.shift())
      return
    }
    this.path=[]
    this.execute(item?{type:'cast',id:item.id}:{type:'cast',...this.field.world(p.x,p.y)})
  }
  walk([dx,dy]){
    const origin={...this.ui.walk}
    if(this.execute({type:'move',dx,dy})?.ok){
      this.from=origin
      this.hud.foley.play('step')
    }else{this.path=[];this.held=null}
    this.walkTimer=165
  }
  key(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
    const k=e.code
    if(this.mode){
      if(k==='KeyP'&&this.mode==='pause'){e.preventDefault();this.dismiss()}
      return
    }
    if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(k))return
    if(!this.s){
      if(k==='Enter'||k==='Space'){e.preventDefault();this.startFlight()}
      return
    }
    if(!this.running)return
    const ui=this.ui
    if(k==='Escape'&&(ui.tool||ui.drag||ui.lock)){
      ui.tool=null;ui.lock=null;this.drop();this.hud.notice=null
      return
    }
    if(k==='Escape'||k==='KeyP'){e.preventDefault();this.modal('pause');return}
    if(k==='KeyH'){this.modal('help');return}
    if(k==='KeyE'||k==='KeyX'){this.choose(k==='KeyE'?'repair':'scrap');return}
    if(/^Digit[1-4]$/.test(k)){this.choose(tools[Number(k.at(-1))-1]);return}
    if(ui.tool&&(arrows[k]||k==='Enter')){
      e.preventDefault()
      if(k==='Enter'){this.place();return}
      const [dx,dy]=arrows[k]
      ui.cursor.x=clamp(ui.cursor.x+dx,-3,3)
      ui.cursor.y=clamp(ui.cursor.y+dy,-2,2)
      ui.pointed=true;this.hud.notice=null
      return
    }
    if(directions[k]||arrows[k]){
      e.preventDefault();this.path=[];this.held=k
      this.walk(directions[k]||arrows[k])
      return
    }
    if(k==='KeyQ'||k==='Space'){
      e.preventDefault()
      ui.tool=null;this.hud.notice=null
      const items=this.s.loot.filter(v=>v.visible)
      const i=items.findIndex(v=>v.id===ui.lock)
      if(k==='KeyQ'){
        ui.lock=items[(i+1)%items.length]?.id??null
        return
      }
      const id=items[i]?.id??items[0]?.id
      if(id){this.execute({type:'cast',id});ui.lock=null}
      else this.hud.event({type:'blocked',code:'gone',tick:this.s.tick})
    }
  }
  consumeEvents(){
    for(const e of this.s.events)if(e.n>this.lastEvent){
      this.lastEvent=e.n
      this.hud.event(e)
      if(e.type==='storm'&&!this.ui.reduced)this.cameras.main.shake(220,.003)
      if(e.type==='collect'&&!this.ui.reduced){
        const f=this.field,p=f.point(this.s.player.x,this.s.player.y)
        const b=this.add.image(p.x,p.y-f.th*.67,e.kind).setDepth(80).setDisplaySize(f.size*.68,f.size*.68)
        this.tweens.add({targets:b,y:p.y-f.th*1.65,alpha:0,duration:640,ease:'Quad.out',onComplete:()=>b.destroy()})
      }
    }
  }
  update(time,delta){
    if(!this.ready)return
    const s=this.s,ui=this.ui
    if(!this.mode&&!ui.reduced)this.visualTime+=Math.min(100,delta)/1000
    const t=this.visualTime
    if(!s){this.backdrop.paint(t);this.airship.paint(t);return}
    if(this.running){
      const dt=Math.min(250,delta)
      this.walkTimer-=dt
      if(this.walkTimer<=0){
        if(this.held)this.walk(directions[this.held]||arrows[this.held])
        else if(this.path.length)this.walk(this.path.shift())
      }
      const k=this.from&&!ui.reduced?clamp(1-this.walkTimer/148,0,1):1
      const from=this.from??s.player
      ui.walk={x:from.x+(s.player.x-from.x)*k,y:from.y+(s.player.y-from.y)*k,hop:Math.sin(k*Math.PI),motion:k<1}
      this.accumulator+=dt
      while(this.accumulator>=TICK&&this.running){step(s);this.accumulator-=TICK}
      this.consumeEvents()
      if(ui.lock&&!s.loot.some(v=>v.visible&&v.id===ui.lock))ui.lock=null
      this.hud.update(s,ui)
      if(s.phase==='lost'||s.phase==='won')this.modal('end')
    }
    const w=forecast(s)
    const storm=w.active?1:w.warning?1-w.next/180:0
    this.backdrop.paint(t,storm,ui.reduced?0:clamp(1-(END-s.tick)/150,0,1))
    this.field.paint(s,t,ui)
  }
}
new Phaser.Game({
  type:Phaser.CANVAS,parent:'world',backgroundColor:'#4eadca',pixelArt:true,roundPixels:true,
  banner:false,scale:{mode:Phaser.Scale.RESIZE},audio:{noAudio:true},scene:Flight,
  input:{activePointers:2,windowEvents:true},fps:{smoothStep:false}
})
