import {
 Application,Entity,Color,Mesh,MeshInstance,PlaneGeometry,SphereGeometry,StandardMaterial,Texture,
 PROJECTION_ORTHOGRAPHIC,ADDRESS_CLAMP_TO_EDGE,TONEMAP_LINEAR,GAMMA_SRGB,version
} from 'playcanvas'
import {W,H,balls,gate,fixed,slots,lengths,railHeight,radians} from './level.mjs'
import {backplate} from './surface.mjs'
import {casting,enamel,glaze,shadow} from './materials.mjs'

export function createWorld(canvas){
  const app=new Application(canvas,{graphicsDeviceOptions:{alpha:false,antialias:true,powerPreference:'low-power'}})
  const dev=app.graphicsDevice
  const scene=app.scene
  app.autoRender=false
  const entity=(name,parent=app.root)=>{
    const el=new Entity(name);parent.addChild(el);return el
  }
  const tilt=radians(5)
  const cam=entity('Orthographic instrument camera')
  cam.addComponent('camera',{projection:PROJECTION_ORTHOGRAPHIC,orthoHeight:H/2,
    nearClip:1,farClip:2400,clearColor:new Color(.03,.16,.18),
    toneMapping:TONEMAP_LINEAR,gammaCorrection:GAMMA_SRGB})
  cam.setPosition(0,Math.sin(tilt)*1000,Math.cos(tilt)*1000);cam.lookAt(0,0,0)
  scene.ambientLight=new Color(.66,.71,.73)
  function lamp(x,y,z,brightness,tint){
    const e=entity('Work light')
    e.addComponent('light',{type:'directional',intensity:brightness,castShadows:false,color:new Color().fromString(tint)})
    e.setEulerAngles(x,y,z)
  }
  lamp(53,0,38,1.06,'#fff3da');lamp(19,0,-135,.41,'#92ecff')
  const layer=entity('Mechanism')
  layer.setLocalScale(1,1/Math.cos(tilt),1)
  const cache=new Map(),colors=new Map()
  function material(rgb){
    if(!colors.has(rgb))colors.set(rgb,enamel(rgb))
    return colors.get(rgb)
  }
  function draw(name,g,m,p){
    const el=entity(name,p)
    el.addComponent('render',{meshInstances:[new MeshInstance(g,m,el)],castShadows:false,receiveShadows:false})
    return el
  }
  const rect=(parent,name,w,h,d,r,color,x=0,y=0,z=0)=>{
    const key=[w,h,d,r].join('-')
    if(!cache.has(key))cache.set(key,casting(dev,w,h,d,r))
    const el=draw(name,cache.get(key),material(color),parent)
    el.setLocalPosition(x,y,z)
    return el
  }
  function at(el,x,y,z=0){el.setLocalPosition(x-W/2,H/2-y+z*Math.sin(tilt),z)}
  const plane=Mesh.fromGeometry(dev,new PlaneGeometry({widthSegments:1,lengthSegments:1}))
  function quad(name,parent,w,h,m,x,y,z){
    const e=draw(name,plane,m,parent)
    e.setLocalPosition(x,y,z)
    e.setLocalEulerAngles(90,0,0);e.setLocalScale(w,1,h)
    return e
  }
  const tex=new Texture(dev,{name:'Etched glass',mipmaps:true,addressU:ADDRESS_CLAMP_TO_EDGE,addressV:ADDRESS_CLAMP_TO_EDGE})
  tex.setSource(backplate())
  const backing=new StandardMaterial()
  backing.useLighting=false
  backing.diffuse=new Color(0,0,0);backing.emissive=new Color(1,1,1);backing.emissiveMap=tex;backing.update()
  const bed=quad('Pressure chamber',layer,W,H,backing,0,0,-54)
  at(bed,W/2,H/2,-54)
  function occlude(p,w,h,r,blur=14,strength=.58,xd=5,yd=-13){
    const z=-29
    return quad('Occlusion',p,w+2*blur,h+2*blur,shadow(w,h,r,blur,strength),xd,yd+Math.sin(tilt)*z,z)
  }
  function pivot(name,x,y,deg=0){
    const p=entity(name,layer)
    at(p,x,y)
    p.setLocalEulerAngles(0,0,-deg)
    return p
  }
  function bolt(p,x,y,z,r=4){
    rect(p,'Sleeve',r*2,r*2,2,r,'#213e40',x,y,z)
    rect(p,'Bolt',r*1.4,r*1.4,2,r*.7,'#a5bbb1',x,y,z+1.2)
    rect(p,'Slot',r,.98,.7,.35,'#253637',x,y,z+2.4).setLocalEulerAngles(0,0,32)
  }
  const blocks={}
  for(const {id,x,y,w,h,deg} of fixed){
    const p=blocks[id]=pivot(id,x,y,deg)
    const isPad=id==='pad',isCup=['cup','left-wall','right-wall'].includes(id),isSmall=id==='lip'
    occlude(p,w,h,4)
    rect(p,'Carbon foot',w+1,h+1,11,3.5,'#071f28',0,-3,-9)
    rect(p,'Coating',w,h,22,3,isPad||isSmall?'#f59a43':isCup?'#56c5ae':'#b4c7ba')
    if(!isSmall){
      const horiz=w>h,span=Math.max(w,h)
      const edge=entity('Edge',p);if(!horiz)edge.setLocalEulerAngles(0,0,90)
      rect(edge,'Inset',span-17,6,1,2,isPad?'#9b5727':isCup?'#146f6c':'#556c68',0,0,11.5)
      rect(edge,'Guide stripe',span-24,1.7,1,.8,isPad?'#ffe5aa':isCup?'#beffda':'#c8d8c7',0,.8,12.2)
      for(const side of [-1,1])bolt(edge,(span/2-7)*side,0,12.8,3.8)
    }
  }
  const door=pivot('Gate',gate.x,gate.y)
  occlude(door,gate.w,gate.h,4)
  rect(door,'Moving pin',gate.w,gate.h,21,3,'#ef9850')
  for(let j=-4;j<=4;j++)rect(door,'Caution band',16,7,1,.5,'#233836',0,j*17,11).setLocalEulerAngles(0,0,28)
  rect(door,'Toe',23,10,23,2,'#314b48',0,-gate.h/2+5,0)
  const housing=pivot('Gate housing',326,366)
  rect(housing,'Fixed head',62,23,14,5,'#263d42',0,0,5)
  const signal=rect(housing,'Indicator',39,10,5,3,'#ff9754',0,0,13)
  const arms=lengths.map((length,i)=>{
    const p=pivot('Adjustable rail '+'ABC'[i],0,0)
    occlude(p,length,railHeight,7)
    rect(p,'Underlay',length,railHeight+2,13,5,'#123138',0,-3,-9)
    const paint=rect(p,'Enamel',length,railHeight,23,5,'#f3edcf')
    rect(p,'Race',length-22,4.8,1,2,'#627574',0,0,11.5)
    rect(p,'Edge',length-29,1.7,.7,.7,'#e8f2d2',0,.7,12.3)
    for(const side of [-1,1])bolt(p,(length/2-7)*side,0,12,3.4)
    rect(p,'Hub',46,46,8,23,'#061f29',0,0,15)
    const cap=rect(p,'Lock ring',41,41,5,20.5,'#eee2bb',0,0,20)
    rect(p,'Recess',32,32,3,16,'#143638',0,0,22)
    return {p,paint,cap}
  })
  const sphere=Mesh.fromGeometry(dev,new SphereGeometry({radius:1,latitudeBands:36,longitudeBands:48}))
  const beads=balls.map(({id,x,y,r},i)=>{
    const p=pivot(id,x,y)
    occlude(p,2*r+1,2*r+1,r,16,.69,6,-12)
    const ball=draw('Glazed ball',sphere,glaze(i===1),p)
    ball.setLocalScale(r,r,r);ball.setLocalPosition(0,0,6)
    return {p,ball}
  })
  function size(){
    const ratio=Math.min(devicePixelRatio||1,2.5)
    const width=Math.max(500,Math.min(2040,Math.round(canvas.clientWidth*ratio)))
    dev.resizeCanvas(width,Math.round(width*H/W))
    canvas.style.width='100%';canvas.style.height='100%'
    app.renderNextFrame=true
  }
  new ResizeObserver(size).observe(canvas.parentElement);size()
  let lastGate=null,lastConfig=''
  function paint(plan,sel,s,ghost=null){
    const key=JSON.stringify([plan,sel,ghost])
    if(lastConfig!==key){
      plan.rails.forEach(({slot,deg},i)=>{
        const {p,paint,cap}=arms[i],dragging=ghost&&ghost.i===i
        const [x,y]=dragging?[ghost.x,ghost.y]:slots[slot-1]
        at(p,x,y,dragging?77:0)
        p.setLocalEulerAngles(0,0,-deg)
        const color=material(i===sel?'#ffa34c':'#ece5c8')
        paint.render.meshInstances[0].material=color
        cap.render.meshInstances[0].material=color
      })
      lastConfig=key
    }
    beads.forEach(({ball,p},i)=>{
      const d=s?s[i?'light':'heavy']:balls[i]
      at(p,d.x,d.y)
      ball.setLocalEulerAngles(0,0,-(d.rotation||0)*180/Math.PI)
    })
    const open=!!s?.window
    if(open!==lastGate){
      door.enabled=!open
      signal.render.meshInstances[0].material=material(open?'#81ffcb':'#ff8a43')
      lastGate=open
    }
    app.renderNextFrame=true
  }
  app.start()
  return {app,paint,version,dimensions:()=>[dev.width,dev.height]}
}
