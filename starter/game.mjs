import {SEED,LANES,clamp} from '../shared/spec.mjs'
import {cargoAtlas} from '../shared/cargo.mjs'
import {register} from '../shared/pixels.mjs'
import * as candidate from './candidate.mjs'

const echo=document.querySelector('#echo')
const freeze=document.querySelector('#freeze')
const tile=(x,y)=>[240+x*36,135+y*25]
const target=p=>({x:Math.round((p.x-240)/36),y:Math.round((p.y-135)/25)})
class Lab extends Phaser.Scene{
  create(){
    register(this,cargoAtlas())
    this.draft=candidate.create(SEED)
    this.frozen=false
    const grid=this.add.graphics().lineStyle(1,0x8ee4f4,.45)
    for(let y=-2;y<=2;y++)for(let x=-3;x<=3;x++){
      const [cx,cy]=tile(x,y)
      grid.strokeRect(cx-18,cy-12,36,24)
      if(Math.abs(x)<2&&Math.abs(y)<2)this.add.image(cx,cy,'deck'+(x+3*y+6)%5)
    }
    this.samples=LANES.map(([kind,x,y,dx,dy,span,d],i)=>({
      x,y,dx,dy,span,d,speed:[.24,.2,.28,.38][i>>1],image:this.add.image(...tile(x+dx*d,y+dy*d),kind)
    }))
    let x=0,y=1,down=null
    const marker=this.add.rectangle(...tile(x,y),32,21,0xfffaac,.23).setStrokeStyle(2,0xffffb8)
    freeze.onclick=()=>{
      this.frozen=!this.frozen
      freeze.textContent=this.frozen?'Resume drift':'Freeze drift'
      echo.value='Drift · '+(this.frozen?'paused':'running')
    }
    this.input.on('pointerdown',p=>{down=target(p)})
    this.input.on('pointerup',p=>{
      if(!down)return
      const stop=target(p)
      echo.value='Tile ('+down.x+', '+down.y+') → ('+stop.x+', '+stop.y+')'
      down=null
    })
    const handled=new WeakSet()
    this.input.keyboard.on('keydown',e=>{
      if(handled.has(e))return
      handled.add(e)
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
      if(e.code==='Space'){e.preventDefault();freeze.onclick();return}
      x=clamp(x+(e.code==='KeyD')-(e.code==='KeyA'),-3,3)
      y=clamp(y+(e.code==='KeyS')-(e.code==='KeyW'),-2,2)
      marker.setPosition(...tile(x,y))
      echo.value=e.code+' · tile ('+x+', '+y+')'
    })
  }
  update(time,delta){
    if(this.frozen)return
    // Tutorial drift only. Replace with candidate.step + a projection of its state.
    for(const v of this.samples){
      v.d=(v.d+v.speed*delta/1000)%v.span
      v.image.setPosition(...tile(v.x+v.dx*v.d,v.y+v.dy*v.d))
    }
  }
}
new Phaser.Game({type:Phaser.CANVAS,parent:'stage',width:480,height:270,backgroundColor:'#22648a',
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},pixelArt:true,audio:{noAudio:true},scene:Lab})
