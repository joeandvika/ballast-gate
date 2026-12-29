import {surface,register,round,rng} from '../shared/pixels.mjs'
import {cargoAtlas} from '../shared/cargo.mjs'
import {sky,cloudLayer,island,birds} from './art/sky.mjs'
import {balloon,pennant} from './art/balloon.mjs'
import {pilot,moduleSprite,rotor,hook,hatchet} from './art/crew.mjs'
import {hull,mooring} from './art/airship.mjs'
import {logo} from './art/insignia.mjs'

function frames(images,key,n,draw){
  for(let i=0;i<n;i++)images[key+i]=draw(i)
}
export function makeArt(scene){
  const atlas=cargoAtlas()
  Object.assign(atlas,{main:balloon(),tear:balloon(true),lift:moduleSprite('lift'),tank:moduleSprite('tank'),bench:moduleSprite('bench'),
    hook:hook(),axe:hatchet(),hull:hull(atlas),rope:mooring(),port:island(61,true),rock:island(97,false),logo:logo()})
  frames(atlas,'pilot',5,pilot)
  frames(atlas,'rotor',6,rotor)
  frames(atlas,'bird',8,birds)
  frames(atlas,'flag',8,pennant)
  register(scene,atlas)
  return atlas
}
export function icon(asset,className=''){
  const c=surface(asset.width,asset.height,({stamp})=>stamp(asset,0,0))
  c.className=className
  c.setAttribute('aria-hidden','true')
  return c
}
export function resizeImage(im,x,y,w,h=w*im.height/im.width){
  im.setPosition(round(x),round(y)).setDisplaySize(round(w),round(h))
  return im
}
export class Scenery {
  constructor(scene){
    this.scene=scene
    this.sky=[]
    this.birds=scene.add.image(0,0,'bird0').setDepth(-50)
    this.port=scene.add.image(0,0,'port').setDepth(-58)
    this.rock=scene.add.image(0,0,'rock').setDepth(-62)
    this.tint=scene.add.rectangle(0,0,1,1,0x1b2853).setOrigin(0).setDepth(-35).setAlpha(0)
  }
  resize(w,h,hero){
    this.w=w;this.h=h;this.hero=hero
    const density=Math.min(3.7,Math.max(1.6,Math.min(w/430,h/274)))
    const W=round(w/density),H=round(h/density)
    for(const s of this.sky){
      const key=s.texture.key
      s.destroy()
      this.scene.textures.remove(key)
    }
    this.sky=[]
    for(let i=-1;i<3;i++){
      const key='sky'+i
      this.scene.textures.addCanvas(key,i===-1?sky(W,H,hero):cloudLayer(W,H,i))
      const image=this.scene.add.image(0,0,key).setOrigin(.5).setDepth([-100,-80,-70,-45][i+1])
      resizeImage(image,w*.5,h*.5,i===-1?w:w*1.14,h)
      this.sky.push(image)
    }
    const unit=Math.min(h,w*.91)
    resizeImage(this.rock,w*.93,h*.48,unit*.23).setAlpha(hero?.66:.45)
    resizeImage(this.port,w*.064,h*.655,unit*.34).setAlpha(hero?.8:.49)
    resizeImage(this.birds,w*.49,h*.28,unit*.128)
    this.tint.setDisplaySize(w,h)
  }
  paint(t,danger=0,home=0){
    const {w,h}=this
    for(let i=1;i<4;i++)this.sky[i].x=round(w*(.5+.064*Math.sin(t*(i+1)*.026+1.5*i)))
    this.tint.setAlpha(danger*.42)
    this.birds.setTexture('bird'+(Math.floor(t*8)%8))
    this.birds.x=round(w*(.49+.205*Math.sin(t*.125-.55)))
    this.birds.y=round(h*(.28+.06*Math.sin(t*.49)))
    this.port.x=round(w*(.064+.02*Math.sin(t*.2)+.19*home))
    this.port.y=round(h*(.66+.005*Math.sin(t*.7)-.19*home))
    this.port.setAlpha(this.hero?.8:.49+home*.51)
    this.rock.y=round(h*(.48+.014*Math.sin(t*.76)))
  }
}

export class Airship {
  constructor(scene){
    this.scene=scene
    this.images={}
    const layers=['rope','flag0','main','hull','pilot0','rotor0','rotor1','fiber','wood','water']
    for(const id of layers)this.images[id]=scene.add.image(0,0,id).setDepth(30)
    this.images.rotor0.setFlipX(true)
    this.images.pilot0.setFlipX(true)
  }
  show(on){for(const im of Object.values(this.images))im.setVisible(on)}
  resize(w,h){
    this.small=w/h<.94
    this.w=w;this.h=h
    this.base=this.small?Math.min(w*.71/196,h*.462/238):Math.min(w*.484/196,h*.879/238)
    this.cx=w*(this.small?.5:.732)
    this.cy=h*(this.small?.299:.505)
  }
  paint(t){
    const {images:g,w,h,small,base:u}=this
    const bob=Math.sin(t*1.7)*2.5
    const x=this.cx+Math.sin(t*.64)*2*u,y=this.cy+bob*u
    const put=(im,a,b,width)=>resizeImage(im,x+(a-98)*u,y+(b-119)*u,width*u)
    put(g.rope,98,119,196)
    put(g.main,98,70,140)
    put(g.hull,98,119,196)
    put(g.flag0.setTexture('flag'+(Math.floor(t*10)%8)),153,125,41)
    put(g.pilot0.setTexture('pilot'+(Math.floor(t*12)%49===0?4:0)),96,160+bob*.22,48)
    for(const i of [0,1])put(g['rotor'+i].setTexture('rotor'+(Math.floor(t*23)%6)),i?181:15,185,27)
    for(const [i,[id,a,b,s]]of [['fiber',.913,.204,.067],['wood',.502,.766,.093],['water',.934,.655,.103]].entries()){
      const im=g[id],scale=small?.85:1
      im.visible=!small||id!=='wood'
      resizeImage(im,w*(small?(a<.92?.116:.875):a)+Math.sin(t*.5+i)*6,h*(small?b*.73:b)+Math.sin(t*1.4+i*2)*7,Math.min(h,w)*s*scale)
      im.rotation=Math.sin(t+i*2)*.09
    }
  }
}
