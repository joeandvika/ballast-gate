import {surface,round,rng,hue,INK,GOLD,SUN} from '../../shared/pixels.mjs'

function gradient({box},W,H,stops){
  let i=0
  for(let y=0;y<H;y++){
    const a=y/H
    while(a>stops[i+1][0])i++
    const [lo,c]=stops[i],[hi,d]=stops[i+1]
    box(0,y,W,1,hue(c,d,(a-lo)/(hi-lo)))
  }
}
const skyStops=[[0,'#2c7fc2'],[.24,'#47b9dc'],[.55,'#9de4e3'],[.76,'#ffe19d'],[1,'#ebac99']]
const day=['#7fa7d2','#b9d7ed','#ffe4bb','#fff6cd','#fffde7']
const far=['#8fc1d9','#cbe6e1','#fbeac7','#fff9cb','#fffbe0']
const blue=['#6285bb','#87b2d9','#a1c9de','#f4dac3','#ffefcc']
function billow(p,x,y,r,colors){
  const {oval}=p,h=round(r*.74)
  oval(x,y,r,h,colors[0])
  oval(x-1,y-round(.1*r),r-1,h-1,colors[1])
  oval(x-round(.05*r),y-round(.21*r),r*.89,h*.79,colors[2])
  oval(x-round(.15*r),y-round(.28*r),r*.83,h*.68,colors[3])
  oval(x-round(.22*r),y-round(.41*r),r*.67,h*.52,colors[4])
}
function bank(p,x,y,w,h,seed,colors=day){
  const r=rng(seed)
  for(let i=0;i<25;i++){
    const d=r(-.94,.94),X=x+d*w*.5
    const rad=Math.max(3,h*r(.28,.7)*(1-.55*Math.abs(d)))
    billow(p,X,y-h*.55*(1-d*d)+r(-2,3),rad,colors)
  }
  p.oval(x,y,w*.51,h*.28,colors[1])
  for(let i=0;i<26;i++){
    const d=r(-1,1)
    billow(p,x+d*w*.51,y+r(-.2,.24)*h,Math.max(2,h*r(.08,.37)),colors)
  }
  for(let i=0;i<12;i++){
    const X=x+r(-.57,.57)*w,Y=y+r(-.12,.46)*h
    p.box(X,Y,r(5,w*.21),r(1,2.5),colors[i%3+1])
  }
}
function cirrus(p,x,y,w,c){
  for(let i=0;i<6;i++){
    p.box(x-i*i,y+i,w*.2+i*w*.11,1,c)
  }
  p.box(x-w*.24,y+5,w,1,c)
  p.box(x+w*.3,y+8,w*.85,1,c)
}
export function sky(W,H,hero=true){
  return surface(W,H,(p,w,h)=>{
    const {box,ctx,oval}=p
    const random=rng(1571)
    gradient(p,w,h,skyStops)
    const x=w*(hero?.541:.82),y=h*(hero?.49:.35)
    const r=Math.min(w*.055,h*.088)
    for(let i=7;i>0;i--){
      ctx.globalAlpha=.035+.008*(8-i)
      oval(x,y,r*(1+.54*i),r*(1+.54*i),'#fff8aa')
    }
    ctx.globalAlpha=.94
    oval(x,y,r,r,'#ffffd6')
    ctx.globalAlpha=1
    for(let n=0;n<42;n++){
      const X=random(-.1,1)*w,Y=random(.05,.67)*h
      ctx.globalAlpha=random(.06,.28)
      if(n%5===0)cirrus(p,X,Y,random(20,66),'#f6fff5')
      else box(X,Y,random(2,35),1,'#f6fff5')
    }
    ctx.globalAlpha=.6
    for(let i=0;i<=11;i++)bank(p,w*i/11,h*.7+random(-8,18),w*.155,h*random(.035,.14),i+71,far)
    ctx.globalAlpha=1
    // Mist over the far ridges.
    for(let i=0;i<26;i++){
      box(random(-30,w),random(.62,.93)*h,random(4,55),random(1,3),'#ffefca')
    }
    bank(p,w*-.03,h*.47,w*.35,h*.14,432,far)
    bank(p,w*.96,h*.39,w*.26,h*.11,158,far)
    bank(p,w*.52,h*.58,w*.18,h*.06,193,far)
  })
}
export function cloudLayer(w,h,index){
  return surface(w,h,(p)=>{
    const rand=rng(111+index*930)
    if(index===0){
      bank(p,w*.16,h*.23,w*.29,h*.076,1510,day)
      bank(p,w*.72,h*.16,w*.19,h*.055,999,far)
      bank(p,w*.96,h*.47,w*.28,h*.1,620,day)
      bank(p,w*.37,h*.57,w*.18,h*.05,812,far)
    }else{
      const tint=index===1?day:blue
      const base=index===1?.86:1.03
      p.box(0,h*(base+.04),w,h*.16,tint[1])
      for(let i=-1;i<=9;i++){
        const d=Math.abs(i-4)/4
        const hill=(index===1?.11:.17)*d*d
        const x=w*(i/8),y=h*(base-hill+rand(-.03,.04))
        const depth=h*rand(.075,.168)
        bank(p,x,y,w*rand(.18,.32),depth,180+index*173+i*19,tint)
        if(i%2===0)bank(p,x+w/24,y+depth*.45,w*.24,depth*.73,99+i,tint)
      }
    }
  })
}
// A floating basalt island, artisan harbour and rooftop windmill. Drawn at
// different depths so even nearby clouds can pass in front of the buildings.
export function island(seed=1,port=true){
  return surface(160,154,(p)=>{
    const {dot,line,oval,box,poly}=p
    const rand=rng(3000+seed)
    const dark='#344873',shade='#4f6994',mid='#6f93af',leaf='#3b9386',lime='#92d572',cream='#ffdf91',red='#cc5352'
    const spires=port?15:6
    for(let i=0;i<spires;i++){
      const x=rand(36,124),t=rand(28,68),w=rand(6,18)
      poly([[x-w,82],[x-5,t+10],[x,t],[x+6,t+11],[x+w,82]],mid)
      poly([[x+3,t+6],[x+6,t+11],[x+w,82],[x+2,82]],shade)
      box(x-3,t,6,3,lime)
    }
    poly([[15,79],[142,79],[130,95],[112,98],[93,128],[75,133],[60,113],[54,117],[32,100]],dark)
    for(let i=0;i<30;i++){
      const x=rand(25,136),w=rand(4,15),depth=(1-Math.abs(x-80)/64)*rand(28,64)
      const y=76
      poly([[x-w,y],[x+w,y],[x+5,y+depth*.78],[x-1,y+depth],[x-5,y+depth*.7]],i%2?dark:shade)
      poly([[x-w,y],[x-4,y],[x-1,y+depth],[x-5,y+depth*.7]],i%2?mid:shade)
    }
    for(const [x,h] of [[43,38],[49,43],[116,47]]){
      box(x,76,4,h,'#55d9ed');box(x,76,1,h*.9,'#efffd5')
      for(let j=0;j<9;j++)box(x+rand(-1,4),rand(78,78+h),1,rand(1,5),'#d2fff4')
      for(let j=0;j<7;j++)dot(x+rand(-3,8),h+rand(76,89),'#defbea',2)
    }
    oval(78,77,64,8,leaf);oval(78,74,63,6,lime)
    for(let i=0;i<48;i++){
      const x=rand(18,138),y=rand(67,78)
      oval(x,y,rand(2,8),rand(3,9),leaf)
      oval(x-1,y-3,rand(1,6),rand(2,6),lime)
    }
    if(port){
      const house=(x,y,w)=>{
        box(x,y,w,73-y,dark);box(x+1,y,w*.65,72-y,cream)
        poly([[x-3,y],[x+3,y-7],[x+w-3,y-7],[x+w+3,y]],red)
        line(x-3,y,x+3,y-7,'#ff975b')
        for(let i=x+3;i<x+w-3;i+=6)box(i,y+3,2,5,dark)
      }
      house(45,60,13);house(57,55,16);house(97,61,18);house(102,66,22)
      poly([[70,73],[75,35],[86,35],[91,73]],dark)
      poly([[71,72],[75,36],[82,36],[84,72]],cream)
      box(76,56,4,7,shade)
      poly([[70,36],[79,24],[91,36]],red)
      for(const [a,b] of [[9,19],[19,-9],[-9,-19],[-19,9]]){
        line(78,40,78+a,40+b,dark,2)
        line(78+a*.37,40+b*.37,78+a,40+b,cream,3)
        line(78+a*.39,40+b*.39,78+a,40+b,'#fff9bf')
      }
      oval(79,41,3,3,dark);oval(79,41,1,1,GOLD)
      for(let i=0;i<3;i++){
        const x=14-i*4,y=74-i%2*2
        box(x,y,18+i*3,3,'#905455');box(x,y,13,1,cream);box(x+4,y,2,7,dark)
      }
    }
    for(let i=0;i<10;i++){
      const x=rand(8,152),y=rand(93,134)
      if(x>39&&x<128)continue
      oval(x,y,rand(1,4),rand(2,5),shade);box(x-2,y-3,4,1,lime)
    }
  })
}
export function birds(frame){
  return surface(45,32,({line})=>{
    for(const [x,y,f] of [[4,21,1],[14,14,3],[26,17,0],[35,9,2],[41,15,1]]){
      const dy=round(2*Math.sin((frame+f)*Math.PI/4))
      line(x-3,y+dy,x,y,'#396692')
      line(x,y,x+3,y+dy,'#396692')
    }
  })
}
