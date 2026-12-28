import {slots,limits,balls,W,H} from './level.mjs'
const ns='http://www.w3.org/2000/svg'
function shape(parent,name,attrs){
  const el=document.createElementNS(ns,name)
  for(const [a,v] of Object.entries(attrs))el.setAttribute(a,String(v))
  parent.append(el);return el
}
function label(parent,x,y,text,size,fill,klass){
  const e=shape(parent,'text',{x,y,'text-anchor':'middle','dominant-baseline':'central',fill,'class':klass||''})
  e.style.fontSize=size+'px';e.textContent=text
  return e
}
export function instruments(host){
  const marks=slots.map(([x,y],i)=>{
    const g=shape(host,'g',{})
    const halo=shape(g,'circle',{class:'select-ring',cx:x,cy:y,r:33,fill:'none',stroke:'#ffd288','stroke-dasharray':'4 5','stroke-width':'2.5'})
    const num=label(g,x,y-1,i+1,22,'#c8dfd0','tech')
    return {g,halo,num}
  })
  const letters=Array.from('ABC',v=>label(host,0,0,v,21,'#fff8df','tech'))
  const flags=balls.map(({x,y,r},i)=>{
    const k=shape(host,'g',{fill:'none',stroke:i?'#83fbe1':'#ffbf75','stroke-width':3,'stroke-linecap':'round'})
    for(const d of [0,9]){
      const t=y+r+16+d
      shape(k,'path',{d:'M'+(x-7)+' '+t+'l7 5 7 -5'})
    }
    return k
  })
  const arc=shape(host,'circle',{cx:368,cy:131,r:42,fill:'none',stroke:'#ffae4a','stroke-width':5,'stroke-linecap':'round',transform:'rotate(145 368 131)'})
  const dial=label(host,368,130,'00',37,'#ffdc8a','tech')
  const pin=shape(host,'path',{d:'M368 70l-5 -9h10z',fill:'#fff3bf'})
  const countdown=shape(host,'circle',{cx:900,cy:72,r:31,'stroke-linecap':'round',stroke:'#98ffe2','stroke-width':5,fill:'none',transform:'rotate(-90 900 72)'})
  const gateText=label(host,612,100,'CLOSED',19,'#ffbf73')
  const flash=shape(host,'path',{d:'M295 350H416',stroke:'#ffe193','stroke-width':4,fill:'none'})
  label(host,419,390,'PLATE',17,'#ffe0a5')
  const pulse=shape(host,'g',{})
  const openBand=shape(host,'rect',{x:314,y:383,width:24,height:139,rx:5,fill:'#99ffdb',opacity:.1})
  const edge=shape(host,'line',{x1:326,y1:384,x2:326,y2:521,'stroke-width':2,'stroke-dasharray':'6 12',stroke:'#85ffdc'})
  const rush=shape(host,'path',{d:'M333 338V265L368 230V207',fill:'none',stroke:'#f9be56','stroke-width':3,'stroke-linecap':'round'})
  const targetRing=shape(host,'circle',{cx:368,cy:131,r:72,stroke:'#fff4a4','stroke-width':6,fill:'none'})
  for(let i=0;i<3;i++)shape(pulse,'path',{d:'M'+(335+i*22)+' 466l-8 8 8 8',stroke:'#80ffcb','stroke-width':'4','stroke-linecap':'round',fill:'none'})
  const tank=shape(host,'rect',{x:66,y:601,width:145,height:4,fill:'#a0ffe0'})
  const ping=shape(host,'circle',{class:'victory',cx:0,cy:0,r:27,stroke:'#fff5bf','stroke-width':2,fill:'none'})
  const dots=balls.map((v,i)=>Array.from({length:10},(_,j)=>shape(host,'circle',{cx:0,cy:0,r:(10-j)*.55,fill:i?'#96ffe5':'#ffb25e',opacity:(10-j)*.067})))
  const impacts=balls.map((v,i)=>shape(host,'circle',{fill:'none','stroke-width':2,stroke:i?'#9cffdf':'#ffd284'}))
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const vis=(el,on)=>el.style.display=on?'':'none'
  let old=''
  function paint(plan,sel,s,ghost,trail,armed){
    const key=JSON.stringify([plan,sel,ghost,!!s,armed])
    if(key!==old){
      marks.forEach(({g,halo,num},i)=>{
        const index=plan.rails.findIndex(r=>r.slot===i+1)
        const empty=index<0||ghost?.i===index
        vis(g,!s);vis(num,empty&&!s);vis(halo,ghost?ghost.target===i+1:!s&&sel===index)
        halo.setAttribute('r',ghost?43:32)
        halo.setAttribute('fill',ghost?'#ffdb6738':'none')
        halo.setAttribute('stroke-width',ghost?4:2.5)
        num.setAttribute('fill',armed?'#ffd28a':'#c8dfd0')
      })
      plan.rails.forEach(({slot},i)=>{
        const [x,y]=ghost?.i===i?[ghost.x,ghost.y]:slots[slot-1]
        letters[i].setAttribute('x',x+1);letters[i].setAttribute('y',y+2)
        letters[i].setAttribute('fill',sel===i?'#ffcf81':'#fff8df')
      })
      old=key
    }
    vis(flags[0],!s);vis(flags[1],!s||!s.light.active)
    const charge=s?.charge||0, opened=s?.window||0
    pin.setAttribute('transform','rotate('+(-125+250*charge/limits.press)+' 368 131)')
    vis(countdown,s&&!s.light.active&&plan.delay>0)
    countdown.setAttribute('stroke-dasharray',((s&&plan.delay?Math.max(0,1-s.tick/plan.delay):0)*194.78)+' 200')
    vis(openBand,!!opened);vis(edge,!!opened);vis(rush,charge>0&&!opened)
    rush.setAttribute('stroke-dasharray',Math.round(146*charge/limits.press)+' 160')
    vis(targetRing,opened>limits.window-18&&!reduced.matches)
    if(opened)targetRing.setAttribute('opacity',Math.max(0,1-(limits.window-opened)/18))
    if(opened&&!reduced.matches){
      pulse.setAttribute('transform','translate('+(opened%28-14)+' 0)')
      edge.setAttribute('stroke-dashoffset',opened%18)
    }
    const full=2*Math.PI*42
    dial.textContent=String(charge).padStart(2,'0')
    arc.setAttribute('stroke-dasharray',(charge/limits.press*full*250/360)+' '+full)
    vis(arc,!!charge);vis(flash,!!charge);vis(pulse,!!opened&&!s.passed)
    gateText.textContent=s?.passed?'CLEAR':opened?(opened/120).toFixed(2)+' s':s?.spent?'EXPIRED':'CLOSED'
    gateText.setAttribute('fill',opened||s?.passed?'#8bffdc':'#ffbf73')
    tank.setAttribute('width',145*(s?.hold||0)/limits.hold)
    if(s?.result==='won'){
      vis(ping,true);ping.setAttribute('cx',s.light.x);ping.setAttribute('cy',s.light.y)
    }else vis(ping,false)
    impacts.forEach((ring,i)=>{
      const name=i?'light':'heavy'
      const index=trail.findLastIndex((v,j)=>j>0&&v[name].contacts.length&&!trail[j-1][name].contacts.length&&Math.hypot(trail[j-1][name].vx,trail[j-1][name].vy)>145)
      const age=trail.length-1-index
      const show=index>=0&&age<17&&s?.result==='running'&&!reduced.matches
      vis(ring,show)
      if(show){
        const p=trail[index][name]
        ring.setAttribute('cx',p.x);ring.setAttribute('cy',p.y)
        ring.setAttribute('r',balls[i].r+age*1.6)
        ring.setAttribute('opacity',.7*(1-age/17))
      }
    })
    dots.forEach((group,i)=>group.forEach((d,j)=>{
      const t=trail[trail.length-1-j*3]
      const b=t?.[i?'light':'heavy']
      const show=b?.active&&Math.hypot(b.vx,b.vy)>20&&b.x>0&&b.x<W&&b.y>0&&b.y<H
      vis(d,show)
      if(show){d.setAttribute('cx',b.x);d.setAttribute('cy',b.y)}
    }))
  }
  return paint
}
