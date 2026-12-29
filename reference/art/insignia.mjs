import {surface,INK,SUN,GOLD,round} from '../../shared/pixels.mjs'
import {star} from './balloon.mjs'

const glyphs={
  S:['0111110','1111111','1100011','1100000','0111110','0000011','1100011','1111111','0111110'],
  K:['1100011','1100111','1101110','1111100','1111000','1111100','1101110','1100111','1100011'],
  Y:['1100011','1100011','1100011','1110111','0111110','0011100','0011100','0011100','0011100'],
  R:['1111110','1111111','1100011','1100011','1111110','1111100','1101110','1100111','1100011'],
  A:['0011100','0111110','1100011','1100011','1100011','1111111','1111111','1100011','1100011'],
  F:['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1100000','1100000'],
  T:['1111111','1111111','0011100','0011100','0011100','0011100','0011100','0011100','0011100'],
  O:['0111110','1111111','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
  U:['1100011','1100011','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
  P:['1111110','1111111','1100011','1100011','1111110','1111100','1100000','1100000','1100000']
}
function drawText(p,str,x,y,d,gap,style){
  const {box}=p
  const points=[]
  for(const [i,ch] of [...str].entries()){
    const map=glyphs[ch]
    map.forEach((s,j)=>[...s].forEach((v,k)=>{
      if(v==='0')return
      const up=map[j-1]?.[k]!=='1',down=map[j+1]?.[k]!=='1'
      points.push([x+i*(7*d+gap)+k*d,y+j*d+(style?round(Math.abs(i-3)**1.65):0),j,up,down])
    }))
  }
  if(style){
    for(const [size,dy,color] of [[6,7,'#36294a'],[5,4,INK],[5,0,INK],[2,4,'#af4936'],[2,1,'#dd6a36']]){
      for(const [a,b] of points)box(a-size,b+dy-size,d+2*size,d+2*size,color)
    }
  }
  const tones=['#fffde0','#fffde0','#fff5bd','#ffedac','#ffe494','#ffda7c','#ffca5b','#ffba4e','#ffa248']
  for(const [a,b,j,up,down] of points){
    box(a,b,d,d,style?tones[j]:SUN)
    if(style&&up)box(a,b,d,2,'#fffef0')
    if(style&&down)box(a,b+d-1,d,1,'#f68638')
  }
}
export function logo(){
  return surface(270,110,p=>{
    const {box,poly,line,dot}=p
    const flag=(x,sgn)=>{
      for(let i=0;i<3;i++){
        const y=74+i*7,len=38-i*8
        const shape=[[x,y],[x+sgn*len,y-3],[x+sgn*(len-4),y+4],[x,y+7]]
        poly(shape,INK)
        line(x,y+3,x+sgn*(len-5),y, GOLD,3)
        line(x,y+2,x+sgn*(len-5),y-1,SUN)
      }
    }
    flag(56,-1);flag(214,1)
    poly([[43,64],[227,64],[219,82],[225,98],[45,98],[51,82]],INK)
    box(50,98,171,3,'#723844')
    box(54,94,162,2,'#d46a40')
    box(54,67,162,2,GOLD)
    drawText(p,'SKYRAFT',19,15,4,6,true)
    drawText(p,'OUTPOST',68,73,2,6,false)
    for(const x of [58,211])star(p,x,82,5,'#93414b',GOLD)
    star(p,15,9,5,'#67354a')
    star(p,251,7,3,'#67354a')
    for(const x of [35,231]){dot(x,15,'#ffe88c',2);dot(x,12,'#fff7d4')}
  })
}
