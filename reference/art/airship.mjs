import {surface,round,rng,INK,RIM,SUN,GOLD,RED} from '../../shared/pixels.mjs'
import {star} from './balloon.mjs'
export function cable(p,x,y,X,Y){
  p.line(x-1,y,X-1,Y,INK,3)
  p.line(x,y,X,Y,'#d88644')
  for(let i=4;i<Y-y-2;i+=9)p.dot(x+(X-x)*i/(Y-y),y+i,'#ffc368')
}
export function mooring(){
  return surface(196,238,(p)=>{
    for(const [x,y,X,Y] of [[48,85,27,165],[148,85,167,165],[63,102,54,167],[130,102,142,167]])cable(p,x,y,X,Y)
    const {box,line,dot,poly}=p
    line(41,115,151,115,INK,2)
    for(let i=0;i<10;i++){
      const x=41+i*12,y=115+round(Math.sin(i/9*Math.PI)*8)
      if(i<9){
        line(x,y,x+12,y+(i<5?2:-2),INK)
        poly([[x+1,y],[x+10,y],[x+6,y+10]],INK)
        poly([[x+2,y+1],[x+9,y+1],[x+6,y+8]],[GOLD,RED,'#4edfc3'][i%3])
      }
    }
    box(93,133,10,21,INK);box(95,135,6,16,'#8f4152');box(95,135,2,16,GOLD)
    for(let j=0;j<4;j++)box(92,139+j*4,12,2,INK)
  })
}
export function hull(atlas){
  return surface(196,238,(p)=>{
    const {box,line,oval,stamp,poly,dot}=p
    const rand=rng(1619)
    // Two transverse hoops under the deck and a ladder down to the mooring.
    for(const x of [43,143]){
      line(x,190,x+8,221,INK,5)
      line(x+1,190,x+9,221,'#b0613e',2)
      oval(x+10,224,6,6,INK);oval(x+10,224,4,4,GOLD);oval(x+10,224,2,2,INK)
    }
    box(26,148,144,63,INK)
    box(21,173,154,32,INK)
    box(29,179,138,35,INK)
    box(34,207,128,10,INK)
    for(let i=0;i<15;i++){
      const x=24+i*10,y=round(206+8*Math.sin(Math.PI*i/14))
      box(x,180,9,y-180,'#914044');box(x,184,2,y-184,'#c96e3e')
      box(x+1,y-5,7,3,'#6b3043')
      dot(x+4,y-3,GOLD)
    }
    box(21,197,155,9,INK)
    box(24,199,149,4,'#895044')
    box(23,198,149,2,GOLD)
    for(let j=0;j<3;j++){
      const y=150+16*j,offset=27-j*2
      for(let i=0;i<4;i++)stamp(atlas['deck'+((i+2*j)%5)],offset+i*(35+j),y,35+j,16)
    }
    for(const x of [21,165,61,126]){
      box(x,197,10,15,INK);box(x+2,198,6,12,'#5d7688')
      box(x+2,199,6,2,'#aec7b8')
      box(x+4,202,2,2,GOLD)
    }
    for(const x of [33,135]){
      box(x,195,22,12,INK);box(x+2,197,18,8,'#7d3b47')
      for(let j=0;j<4;j++)box(x+4+j*4,198,2,5,'#ffc461')
      box(x+4,198,14,2,SUN)
    }
    oval(98,205,16,14,INK);oval(98,204,14,12,GOLD)
    oval(98,204,11,10,INK);oval(98,203,9,8,'#235175')
    star(p,98,204,8,INK,SUN)
    for(const x of [25,163]){
      for(let i=0;i<3;i++){
        const u=x+round((1-i)*(x<60?3:-3)),y=135+i*24
        box(u,y,8,13,INK);box(u+1,y+2,6,10,'#8a4541');box(u+1,y+1,6,3,GOLD)
        box(u+1,y+8,6,2,'#ffba61')
      }
      line(x+6,145,x+3,191,INK,2)
    }
    for(const x of [35,135]){
      box(x,134,24,19,INK);box(x+2,136,20,15,'#c57437')
      box(x+2,136,20,2,SUN);box(x+2,146,20,4,'#a54d3b')
      line(x+3,137,x+17,149,INK,3);line(x+4,137,x+18,149,GOLD,2)
      line(x+19,137,x+5,149,INK,3);line(x+19,137,x+5,149,GOLD,2)
    }
    stamp(atlas.water,129,149,27,28)
    stamp(atlas.wood,40,146)
    stamp(atlas.fiber,44,163,22,20)
    oval(98,182,18,3,'#ae533c')
  })
}
