import {PARTS,MAX_WATER,HZ} from '../shared/spec.mjs'
import {meters,edge,exposed,repairTarget,preview,reclaimCheck} from './sim.mjs'
import {dictionaries,directions} from './strings.mjs'
import {forecast} from './field.mjs'
import {icon} from './theatre.mjs'
import {Foley} from './feedback.mjs'

export const $=id=>document.getElementById(id)
export const tools=['deck','lift','tank','bench','repair','scrap']
const keys=['1','2','3','4','E','X']
const resource=['wood','fiber','water','load']
const signs={
  triangle:'<path d="M5 2L20 12 5 22Z"/>',
  pause:'<path d="M5 3H10V21H5ZM14 3H19V21H14Z"/>',
  book:'<path d="M2 4Q8 2 11 5V21Q8 18 2 19Z M22 4Q16 2 13 5V21Q16 18 22 19Z"/>',
  on:'<path d="M2 9H6L12 4V20L6 15H2Z"/><path d="M15 8Q19 12 15 16M18 5Q25 12 18 19" fill="none" stroke="currentColor" stroke-width="2.5"/>',
  off:'<path d="M2 9H6L12 4V20L6 15H2Z"/><path d="M15 9L21 15M21 9L15 15" stroke="currentColor" stroke-width="2.5"/>'
}
const sign=id=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">'+signs[id]+'</svg>'
const set=(id,t)=>{if($(id).textContent!==String(t))$(id).textContent=String(t)}
const tag=(btn,txt)=>{btn.setAttribute('aria-label',txt);btn.title=txt}
export class Hud{
  constructor(atlas,control){
    this.art=atlas
    this.control=control
    this.foley=new Foley()
    this.lang=new URLSearchParams(location.search).get('lang')==='zh'||(!new URLSearchParams(location.search).has('lang')&&navigator.language.startsWith('zh'))?'zh':'en'
    this.notice=null
    $('title').querySelector('h1').append(icon(atlas.logo))
    $('start').onclick=()=>control.start()
    $('guide').onclick=()=>control.modal('help')
    $('pause').onclick=()=>control.modal('pause')
    $('audio').onclick=()=>{this.foley.toggle();this.soundIcon();$('audio').blur()}
    $('language').onclick=()=>{
      this.lang=this.lang==='en'?'zh':'en'
      this.translate()
      $('language').blur()
      control.reflow()
    }
    $('popup').addEventListener('cancel',e=>{e.preventDefault();control.dismiss()})
    this.translate()
  }
  soundIcon(){
    const key=this.foley.muted?'off':'on'
    $('audio').innerHTML=sign(key);tag($('audio'),this.d[key]);$('audio').setAttribute('aria-pressed',!this.foley.muted)
  }
  translate(){
    const d=this.d=dictionaries[this.lang]
    document.documentElement.lang=this.lang==='zh'?'zh-CN':'en'
    $('start').innerHTML=sign('triangle')+d.start
    $('guide').innerHTML=sign('book')+d.guide
    set('tag',d.tag)
    set('language',d.language)
    $('pause').innerHTML=sign('pause')
    tag($('pause'),d.pause+' (P)')
    this.soundIcon()
    this.notice=null
    const bar=$('bars')
    bar.replaceChildren()
    for(const id of resource){
      const div=document.createElement('div')
      div.className='stat '+id;div.id='stat-'+id
      div.innerHTML='<div><span>'+d[id]+'</span><strong id="n-'+id+'"></strong></div>'
      div.prepend(icon(this.art[id==='load'?'main':id]))
      if(['load','water'].includes(id))div.insertAdjacentHTML('beforeend','<i><i id="meter-'+id+'"></i></i>')
      bar.append(div)
    }
    const actions=$('tools')
    actions.replaceChildren()
    for(const [i,id]of tools.entries()){
      const btn=document.createElement('button')
      const p=PARTS[id],pic={deck:'deck2',repair:'axe',scrap:'hook'}[id]||id
      btn.id='tool-'+id;btn.className='key tool'
      const cost=document.createElement('span')
      cost.className='cost'
      if(p){
        for(const mat of ['wood','fiber'])if(p[mat]>0)cost.append(icon(this.art[mat]),String(p[mat]))
      }else if(id==='repair'){
        const num=document.createElement('span');num.id='patchCost'
        cost.append(icon(this.art.fiber),num)
      }else{cost.append('+',icon(this.art.wood))}
      btn.innerHTML='<kbd>'+keys[i]+'</kbd><span class="tool-text"><b>'+d[id]+'</b></span>'
      btn.querySelector('.tool-text').append(cost)
      btn.prepend(icon(this.art[pic],'part'))
      tag(btn,keys[i]+' · '+(p?d.table[i]:id==='repair'?d.repair:d.unload))
      btn.onclick=()=>{btn.blur();this.control.choose(id)}
      actions.append(btn)
    }
    $('voyage').innerHTML='<div><span id="stage"></span><b id="countdown"></b></div><div id="track"><i></i><i></i><i></i></div>'
    set('hint',d.first)
  }
  play(on){
    $('title').hidden=on
    $('play').hidden=!on
    $('pause').hidden=!on
    $('app').classList.toggle('flying',on)
    this.notice=null
    set('alerts','')
    set('hint',this.d.first)
  }
  event(e){
    const d=this.d
    this.foley.play(e.type)
    let text=''
    switch(e.type){
      case 'blocked':text=d.errors[e.code]||e.code
        if(e.code==='heavy')text+='  '+e.mass+'/'+e.lift
        break
      case 'collect':text=e.amount?'+'+e.amount+' '+d[e.kind]:d.waterFull;break
      case 'build':text=d.build+' · '+d[e.part];break
      case 'repair':text=d.repaired+' · '+d[e.part];break
      case 'scrap':text=d.salvage+' · +'+e.wood+' '+d.wood;break
      case 'stable':text=d.safe;break
      case 'miss':text=d.miss;break
      case 'storm':text=d.stormHit+' '+e.index+' · '+d[e.part||'main']+'  '+(e.rain?'+'+e.rain+' '+d.caughtRain:'');break
      case 'warning':text=d.warning+' · '+d[e.side]+' '+directions[e.side];break
    }
    if(text){
      this.notice={text,until:e.tick+(e.type==='blocked'?44:32),fail:e.type==='blocked'||e.type==='miss'}
      set('live',text)
    }
  }
  update(s,ui){
    const m=meters(s),d=this.d
    for(const id of resource){
      const value=id==='load'?m.mass:s.stock[id]
      const max=id==='load'?m.lift:id==='water'?MAX_WATER:0
      set('n-'+id,value+(max?' / '+max:''))
      if(max){
        $('meter-'+id).style.width=Math.min(100,value*100/max)+'%'
        $('stat-'+id).classList.toggle('danger',id==='load'?m.spare<0:value<=6)
      }
    }
    const {front,warning,next}=forecast(s)
    const side=front?.side??'N'
    const dir=d[side]+' '+directions[side]
    set('stage',front?d.front+' '+(s.storms+1)+'/3 · '+dir:d.port+' · 3/3')
    set('countdown',Math.ceil(next/HZ)+'s')
    const progress=$('track').children
    for(let i=0;i<3;i++){
      const v=Math.max(0,Math.min(1,(s.tick-i*600)/600))
      progress[i].style.setProperty('--rate',v*100+'%')
    }
    $('voyage').classList.toggle('warning',warning)
    const priority=repairTarget(s)
    set('patchCost',m.repairCost)
    for(const id of tools){
      const b=$('tool-'+id),p=PARTS[id]
      b.classList.toggle('chosen',ui.tool===id)
      b.setAttribute('aria-pressed',ui.tool===id)
      b.classList.toggle('patch',id==='repair'&&!!priority)
      b.classList.toggle('short',!!p&&(p.wood>s.stock.wood||p.fiber>s.stock.fiber))
    }
    const falling=s.fallAt!==null
    let alert=''
    if(falling)alert=d.falling+' +'+(-m.spare)+' · '+Math.ceil((s.fallAt-s.tick)/HZ)+'s · '+d.save
    else if(warning)alert=d.warning+' · '+dir+' · '+d.target+' '+d[exposed(s)?.part??'main']
    else if(s.stock.water<=6)alert=d.dryLow
    else if(priority)alert=d.repairNow+' · '+d[priority.part]+' (E)'
    set('alerts',alert)
    $('alerts').classList.toggle('urgent',falling||s.stock.water<=6)
    let hint='',warn=false
    if(this.notice&&s.tick<this.notice.until){
      hint=this.notice.text;warn=this.notice.fail
    }else if(ui.tool){
      const {x,y}=ui.cursor
      if(ui.tool==='scrap'){
        const problem=reclaimCheck(s,x,y)
        hint=ui.pointed&&problem?d.errors[problem]:d.unload
      }else{
        const p=preview(s,ui.tool,x,y),i=tools.indexOf(ui.tool)
        const info=ui.pointed&&!p.ok?d.errors[p.code]:d.table[i]
        hint=info+'  ·  '+d.loadShort+' '+p.mass+'/'+p.lift
        warn=ui.pointed&&!p.ok||p.mass>p.lift
      }
    }else if(ui.drag)hint=d.drag
    else if(s.cast)hint=s.cast.returning?d.reeling:d.casting
    else if(!edge(s))hint=d.noEdge
    else if(ui.lock)hint=d.aimed+' · '+d[s.loot.find(v=>v.id===ui.lock)?.kind??'none']
    else if(!s.stats.catches)hint=d.first
    else hint=[d.moveHint,d.plan,d.keyHint][Math.floor(s.tick/105)%3]
    set('hint',hint)
    $('hint').classList.toggle('bad',warn)
  }
  dialog(mode,s,reduced){
    const popup=$('popup'),d=this.d,c=this.control
    popup.replaceChildren()
    const help=mode==='help',pause=mode==='pause',won=s?.reason==='home'
    const heading=help?d.guide:pause?d.paused:d[s.reason]
    const h=document.createElement('h2');h.textContent=heading;h.id='popup-title'
    popup.setAttribute('aria-labelledby','popup-title')
    popup.className=mode;popup.append(h)
    const text=document.createElement('div')
    text.className='scroll';popup.append(text)
    if(help){
      text.innerHTML='<p class="goal">'+d.goal+'</p>'+d.tasks.map(([n,a,b])=>'<section><h3>'+n+' · '+a+'</h3><p>'+b+'</p></section>').join('')
      const row=document.createElement('div');row.className='table'
      d.table.forEach((value,i)=>{
        const cell=document.createElement('div');cell.append(icon(this.art[i?tools[i]:'deck2']),value);row.append(cell)
      })
      text.append(row)
    }else if(pause)text.textContent=d.goal
    else{
      text.innerHTML='<p>'+d[won?'endWon':s.reason==='dry'?'endDry':'endFall']+'</p>'
      const results=document.createElement('div');results.className='summary'
      for(const [label,value]of [[d.time,Math.floor(s.tick/HZ)+'s'],[d.storms,s.storms+'/3'],[d.caught,s.stats.catches],[d.water,s.stock.water]]){
        const r=document.createElement('div');r.innerHTML='<b>'+value+'</b><span>'+label+'</span>';results.append(r)
      }
      text.append(results)
    }
    if(help||pause){
      const label=document.createElement('label'),check=document.createElement('input')
      check.type='checkbox';check.checked=reduced;check.onchange=()=>c.motion(check.checked)
      label.append(check,d.effects);text.append(label)
    }
    const footer=document.createElement('footer')
    function button(id,label,click,primary=false){
      const btn=document.createElement('button')
      btn.textContent=label;btn.className=primary?'key primary':'key'
      btn.type='button';btn.id=id;btn.onclick=click;footer.append(btn)
    }
    if(help)button('back',d.back,c.dismiss,true)
    else{
      if(pause){button('resume',d.resume,c.dismiss,true);button('read',d.guide,()=>c.modal('help'))}
      else button('retry',won?d.again:d.restart,c.start,true)
      button('quit',d.title,c.quit)
    }
    popup.append(footer)
    if(!popup.open)popup.showModal()
    footer.firstElementChild.focus({preventScroll:true})
    text.scrollTop=0
  }
}
