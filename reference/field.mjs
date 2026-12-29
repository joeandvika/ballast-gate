import {tile,exposed,preview,reclaimCheck,edge} from './sim.mjs'
import {FRONTS,WARNING,END,clamp,inBounds} from '../shared/spec.mjs'
import {round} from '../shared/pixels.mjs'
import {resizeImage} from './theatre.mjs'

const INK=0x24203e,BEAM=0xffdf78,ICE=0x95fff0,FIRE=0xff5948,WHITE=0xfffada
function stroke(g,color,size,x,y,X,Y,alpha=1){
  g.lineStyle(size,color,alpha).lineBetween(round(x),round(y),round(X),round(Y))
}
function braces(g,x,y,w,h,c,n=2){
  const l=round(x-w/2),r=round(x+w/2),t=round(y-h/2),b=round(y+h/2)
  for(const [a,dx]of [[l,1],[r,-1]])for(const [v,dy] of [[t,1],[b,-1]]){
    stroke(g,INK,n+3,a+dx*w*.19,v,a,v)
    stroke(g,INK,n+3,a,v,a,v+dy*h*.25)
    stroke(g,c,n,a+dx*w*.19,v,a,v)
    stroke(g,c,n,a,v,a,v+dy*h*.25)
  }
}
function sparkle(g,x,y,size,col){
  g.fillStyle(col).fillRect(round(x-size),round(y),size*2,2)
  g.fillRect(round(x),round(y-size),2,size*2+1)
}
export function forecast(s){
  const front=FRONTS[s.storms]
  const warning=front&&front.at-s.tick<=WARNING
  const last=FRONTS[s.storms-1]
  const active=last&&s.tick-last.at<85
  return {front,warning:!!warning,active:!!active,side:(active?last:front)?.side??'N',next:(front?.at??END)-s.tick}
}
// The very same camera transform handles pointer picking, hover, drawing and
// observations. Vertical space is stretched on tall narrow phones.
export class Field{
  constructor(scene){
    this.scene=scene
    this.pool=[];this.active=0
    this.base=scene.add.graphics().setDepth(0)
    this.overlay=scene.add.graphics().setDepth(60)
    this.air=scene.add.graphics().setDepth(10)
    this.effect=scene.add.graphics().setDepth(65)
    this.objects=[this.base,this.overlay,this.air,this.effect]
  }
  show(on){
    for(const item of this.objects)item.visible=on
    if(!on)for(const im of this.pool)im.visible=false
  }
  put(id,x,y,w,z=5,h=null){
    if(!this.pool[this.active])this.pool.push(this.scene.add.image(0,0,id))
    const image=this.pool[this.active++]
    image.setTexture(id).setOrigin(.5).setVisible(true).setAlpha(1).setFlip(false,false).setRotation(0).setDepth(z)
    return resizeImage(image,x,y,w,h??w*image.height/image.width)
  }
  resize(w,h,top,bottom){
    this.w=w;this.h=h
    const available=Math.max(120,bottom-top)
    this.th=Math.max(12,Math.floor(Math.min(available/8.48,w/9.5)))
    this.tw=Math.floor(Math.min(w/12.25,this.th*(w/h>=1.76?1.82:1.53)))
    this.cx=round(w*.5)
    this.cy=round((bottom+top)/2)
    this.size=Math.max(25,Math.min(this.tw*1.1,this.th*1.17))
  }
  world(x,y){return {x:(x-this.cx)/this.tw,y:(y-this.cy)/this.th}}
  point(x,y){return {x:round(this.cx+x*this.tw),y:round(this.cy+y*this.th)}}
  cell(x,y){
    const p=this.world(x,y)
    return {x:round(p.x),y:round(p.y)}
  }
  pick(s,x,y){
    let item=null,dist=Math.max(22,this.size*.65)
    for(const v of s.loot)if(v.visible){
      const q=this.point(v.x,v.y)
      const d=Math.hypot(x-q.x,y-q.y)
      if(d<dist){item=v;dist=d}
    }
    return item
  }
  paint(s,t,ui){
    this.active=0
    const g=this.base.clear(),fg=this.overlay.clear(),air=this.air.clear(),fx=this.effect.clear()
    const {tw,th,cx,cy,size}=this
    const q=Math.max(1,round(th/25))
    const weather=forecast(s)
    const shift=ui.reduced?0:Math.sin(t*2.6)*q
    const rear=this.point(0,-2.58)
    // The main envelope stays on the stern. All its rigging is underneath the working deck.
    const bagSize=th*2.45
    for(const dir of [-1,1]){
      const a=rear.x+dir*bagSize*.34,b=rear.y+shift+bagSize*.131
      const X=cx+dir*tw*1.31,Y=cy-th*1.35
      stroke(g,INK,3*q,a,b,X,Y);stroke(g,0xf5bf67,q,a,b,X,Y)
      g.fillStyle(INK).fillRect(X-3*q,Y-q*6,q*6,q*8)
      g.fillStyle(BEAM).fillRect(X-q,Y-q*5,q*2,q*5)
    }
    this.put(s.mainTorn?'tear':'main',rear.x,rear.y+shift,bagSize,1).setAlpha(ui.tool==='deck'?.7:1)
    const flag=this.put('flag'+(Math.floor(t*9)%8),cx+tw*1.26,cy-th*1.96,th*.98,2)
    flag.flipX=weather.side==='E'
    if(s.mainTorn)braces(fg,rear.x,rear.y,bagSize*.95,bagSize*.85,FIRE,q+1)
    // Under-deck faces of every exposed plank.
    for(const v of s.tiles){
      const {x,y}=this.point(v.x,v.y)
      const X=round(x-tw/2),Y=round(y-th/2)
      g.fillStyle(INK).fillRect(X-2*q,Y-2*q,tw+q*4,th+q*4)
      if(tile(s,v.x,v.y+1))continue
      g.fillStyle(INK).fillRect(X-2*q,Y+th-1,tw+4*q,8*q+1)
      g.fillStyle(0x844044).fillRect(X,Y+th,tw,5*q)
      g.fillStyle(0xd1763f).fillRect(X,Y+th,tw,2*q)
      for(const a of [X+q,X+tw-5*q]){
        g.fillStyle(INK).fillRect(a,Y+th,4*q,7*q)
        g.fillStyle(0x789ead).fillRect(a+q,Y+th,2*q,5*q)
        g.fillStyle(BEAM).fillRect(a+q,Y+th,2*q,2*q)
      }
    }
    for(const dir of [-1,1]){
      const x=dir*1.5
      if(!tile(s,dir*2,1))this.put('rotor'+(Math.floor(t*20)%6),cx+tw*x+dir*.24*th,cy+th*1.3,th*.82,3).setFlipX(dir<0)
    }
    const risk=weather.warning?exposed(s):null
    for(const v of s.tiles){
      const {x,y}=this.point(v.x,v.y)
      this.put('deck'+(33+v.x+v.y*4)%5,x,y,tw,4,th)
      if(!v.part)continue
      const span=Math.min(th*1.12,tw*.95)
      const Z=20+v.y*3
      const piece=this.put(v.part,x,y+th*.35-span*.56,span,Z)
      if(v.broken){
        piece.setAlpha(.68)
        const a=x+span*.32,b=y-span*.38
        fg.fillStyle(INK).fillCircle(a,b,6*q)
        for(const f of [-1,1])stroke(fg,0xff8262,q*2,a-3*q,b-3*q*f,a+3*q,b+3*q*f)
      }
      if(v===risk)braces(fg,x,y,tw-3,th-3,FIRE,q+1)
    }
    const man=this.point(ui.walk.x,ui.walk.y)
    const frame=ui.walk.motion?Math.floor(t*14)%4:(Math.floor(t*12)%46===0?4:0)
    const pilotWidth=Math.min(th*1.51,tw*1.3)
    air.fillStyle(0x683449,.62).fillEllipse(man.x,man.y+th*.29,pilotWidth*.65,th*.23)
    const pilot=this.put('pilot'+frame,man.x,man.y+th*.31-pilotWidth*.48-ui.walk.hop*th*.14,pilotWidth,22+s.player.y*3)
    pilot.setFlipX(s.player.face<0)
    if(ui.tool||tile(s,s.player.x,s.player.y)?.part)pilot.setAlpha(ui.tool?.46:.8)
    if(!ui.tool&&!s.cast&&!ui.drag&&s.tick<195&&s.stats.catches===0){
      const b=man.y-pilotWidth*.86+shift
      fg.fillStyle(INK).fillTriangle(man.x-6*q,b-4*q,man.x+6*q,b-4*q,man.x,b+3*q)
      fg.fillStyle(BEAM).fillTriangle(man.x-4*q,b-3*q,man.x+4*q,b-3*q,man.x,b+q)
    }
    if(ui.tool)this.showGrid(s,ui,t)
    // Cargo drift marks, glints and target brackets are in front of the ropes.
    for(const v of s.loot){
      if(!v.visible)continue
      const {x,y}=this.point(v.x,v.y)
      const d=size*.45
      for(let j=0;j<3;j++){
        const dx=v.dx,dy=v.dy
        const a=x-dx*d*(1.25+j*.19)+dy*(j-1)*d*.32
        const b=y-dy*d*(1.25+j*.19)+dx*(j-1)*d*.32
        stroke(air,WHITE,q,a,b,a-dx*d*.56,b-dy*d*.56,.83)
      }
      const float=ui.reduced?0:Math.sin(t*3+v.id)*q
      this.put(v.kind,x,y+float,size,42).setRotation(ui.reduced?0:Math.sin(t*1.68+v.id)*.068)
      if(Math.sin(t*2.1+v.lane*2.38)>.44)sparkle(fg,x+d*.74,y-d*.67,q*2,WHITE)
      if(v.id===ui.lock||v.id===ui.over&&!ui.tool)braces(fg,x,y,size*.97,size*.97,BEAM,q+1)
    }
    if(!ui.tool&&(s.cast||ui.drag||ui.lock)){
      const a={x:man.x,y:man.y-pilotWidth*.17}
      const target=s.cast?this.point(s.cast.x,s.cast.y):s.loot.find(v=>v.id===ui.lock&&v.visible)
      const b=s.cast?target:ui.drag||target&&this.point(target.x,target.y)
      if(b){
        const n=Math.max(5,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/12))
        let prev=a
        for(let i=1;i<=n;i++){
          const k=i/n
          const next={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k+Math.sin(k*Math.PI)*(s.cast?th*.24:0)}
          if(s.cast||i%2){
            stroke(fg,INK,q+2,prev.x,prev.y,next.x,next.y)
            stroke(fg,edge(s)?BEAM:FIRE,q,prev.x,prev.y,next.x,next.y)
          }
          prev=next
        }
        if(s.cast?.cargo)this.put(s.cast.cargo.kind,b.x,b.y,size*.78,61)
        this.put('hook',b.x,b.y,Math.max(20,size*.48),62).setRotation(Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2)
      }
    }
    if((weather.warning||weather.active)&&!ui.reduced){
      const heavy=weather.active
      const N=weather.side==='N',r=weather.side==='E'?-1:1
      for(let i=0;i<(heavy?68:28);i++){
        const x=(i*71.51+t*(N?57:r*320)+this.w*500)%this.w
        const y=(i*83.6+t*(N?380:heavy?196:18))%this.h
        stroke(fx,0xeaffff,i%3?1:2,x,y,x+(N?3:r*18),y+(N?20:heavy?11:1),heavy?.61:.46)
      }
    }
    while(this.active<this.pool.length)this.pool[this.active++].visible=false
  }
  showGrid(s,ui,t){
    const fg=this.overlay,{tw,th}=this
    for(let j=-2;j<=2;j++)for(let i=-3;i<=3;i++){
      const {x,y}=this.point(i,j)
      const floor=tile(s,i,j),choose=i===ui.cursor.x&&j===ui.cursor.y
      const ok=ui.tool==='scrap'?!reclaimCheck(s,i,j):preview(s,ui.tool,i,j).ok
      const possible=ui.tool==='deck'?!floor:!!floor
      if(!choose&&!possible)continue
      const color=ok?ICE:FIRE
      const X=round(x-tw/2),Y=round(y-th/2)
      fg.fillStyle(ok?0x087c74:0x522744,floor?.16:.32).fillRect(X+2,Y+2,tw-4,th-4)
      fg.lineStyle(choose?3:1,color,choose?1:ok?.84:.34).strokeRect(X+2,Y+2,tw-4,th-4)
      if(!floor&&ok&&tw>22){
        stroke(fg,ICE,2,x-4,y,x+4,y)
        stroke(fg,ICE,2,x,y-4,x,y+4)
      }
      if(!choose)continue
      braces(fg,x,y,tw,th,color,3)
      if(ok&&ui.tool!=='scrap'){
        const img=ui.tool==='deck'?'deck1':ui.tool
        this.put(img,x,y,ui.tool==='deck'?tw:Math.min(tw,th),45,th).setAlpha(.64)
      }
    }
  }
}
