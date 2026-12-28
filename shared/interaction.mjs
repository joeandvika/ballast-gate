import {W,H,slots,lengths,radians} from './level.mjs'

export function interaction(layer,tabs,ui){
  // The production pointer, keyboard and accessibility paths use the same edit functions.
  const buttons=slots.map(([x,y],i)=>{
    const b=document.createElement('button')
    b.style.left=100*x/W+'%';b.style.top=100*y/H+'%'
    b.dataset.slot=i+1
    b.addEventListener('click',e=>{if(e.detail===0)ui.tap(i+1)})
    layer.appendChild(b);return b
  })
  const rails=lengths.map((length,i)=>{
    const b=document.createElement('button')
    b.dataset.rail='ABC'[i]
    b.innerHTML='ABC'[i]+'<span></span><small></small>'
    b.style.setProperty('--l',Math.round(length*.3)+'%')
    b.addEventListener('click',()=>ui.choose(i))
    tabs.appendChild(b);return b
  })
  function refresh(plan,selection,locked){
    layer.classList.toggle('locked',locked)
    buttons.forEach((b,i)=>{
      const index=plan.rails.findIndex(r=>r.slot===i+1)
      b.disabled=locked
      b.setAttribute('aria-label','Socket '+(i+1)+(index===-1?', empty':', rail '+'ABC'[index]))
    })
    rails.forEach((b,i)=>{
      b.setAttribute('aria-label','Select rail '+'ABC'[i]+', length '+lengths[i]+', socket '+plan.rails[i].slot)
      b.setAttribute('aria-pressed',selection===i)
      const pos=plan.rails[i]
      b.style.setProperty('--tilt',pos.deg*.42+'deg')
      b.querySelector('small').textContent=pos.slot+' · '+(pos.deg>0?'+':'')+pos.deg+'°'
    })
  }
  let drag=null
  function point(e){
    const r=layer.getBoundingClientRect()
    return [W*(e.clientX-r.left)/r.width,H*(e.clientY-r.top)/r.height]
  }
  function nearest([x,y],radius){
    let closest=0
    slots.forEach(([sx,sy],i)=>{
      const d=Math.hypot(x-sx,y-sy)
      if(d<radius){radius=d;closest=i+1}
    })
    return closest
  }
  function hit([x,y]){
    const rails=ui.plan().rails
    return rails.findIndex(({slot,deg},i)=>{
      const [a,b]=slots[slot-1],dx=x-a,dy=y-b,c=Math.cos(radians(deg)),s=Math.sin(radians(deg))
      return Math.abs(c*dx+s*dy)<lengths[i]/2+7&&Math.abs(-s*dx+c*dy)<21
    })
  }
  layer.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag||ui.locked())return
    const xy=point(e)
    const slot=nearest(xy,Math.min(57,Math.max(35,19*W/layer.clientWidth))), i=slot?ui.plan().rails.findIndex(r=>r.slot===slot):hit(xy)
    if(i<0&&!slot)return
    e.preventDefault()
    layer.setPointerCapture(e.pointerId)
    const origin=i<0?xy:slots[ui.plan().rails[i].slot-1]
    drag={i,slot,xy,id:e.pointerId,dx:origin[0]-xy[0],dy:origin[1]-xy[1],moving:false}
  })
  layer.addEventListener('pointermove',e=>{
    if(!drag&&e.pointerType==='mouse'){
      const xy=point(e)
      layer.style.cursor=hit(xy)>=0?'grab':nearest(xy,48)?'pointer':'default'
    }
    if(!drag||drag.id!==e.pointerId||drag.i<0||ui.locked())return
    const [x,y]=point(e),d=drag
    if(!d.moving&&Math.hypot(x-d.xy[0],y-d.xy[1])<9)return
    d.moving=true
    layer.style.cursor='grabbing'
    ui.preview({i:d.i,x:x+d.dx,y:y+d.dy,target:nearest([x+d.dx,y+d.dy],76)})
  })
  layer.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const [x,y]=point(e),d=drag
    drag=null
    layer.style.cursor='default'
    if(ui.locked())return
    if(d.moving)ui.move(d.i,nearest([x+d.dx,y+d.dy],76))
    else if(Math.hypot(x-d.xy[0],y-d.xy[1])<12){
      if(d.slot)ui.tap(d.slot)
      else if(d.i>=0)ui.choose(d.i)
    }
  })
  function cancel(){
    if(drag){drag=null;layer.style.cursor='default';ui.preview(null)}
  }
  for(const e of ['lostpointercapture','pointercancel'])layer.addEventListener(e,cancel)
  addEventListener('blur',cancel)
  return {refresh,cancel}
}
