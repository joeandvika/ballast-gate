import {surface,INK,RIM,SUN,GOLD,SEA,MINT,RED,round} from '../../shared/pixels.mjs'
const pal={k:INK,b:RIM,z:'#843949',r:RED,a:'#fd8650',c:'#b65235',d:'#e27b33',e:GOLD,f:SUN,g:'#573755',h:'#351f38',
  i:'#864744',j:'#cd6b4a',l:'#f79f62',m:'#ffd58e',n:'#fff4bd',o:'#235273',p:SEA,q:'#19bcb8',s:MINT,t:'#b2fff2',
  u:'#334072',v:'#5b75a1',w:'#b7c7d3',x:'#fffefa',y:'#c4edf1'}
export function pilot(frame=0){
  return surface(38,39,({sprite,box,dot,line})=>{
    const y=frame%2===1?-1:0
    const scarf=round(2*Math.sin(frame*Math.PI/2))
    for(let i=0;i<11;i++){
      const z=20+round(scarf*Math.cos(i*.2))+(i>6?1:0)
      box(i+1,z,1,i<3?4:6,INK)
      box(i+1,z+1,1,i<3?2:4,RED)
      dot(i+1,z+1,'#ff9249')
    }
    for(const [x,j] of [[12,1],[21,3]]){
      const offset=frame===j?-2:0
      sprite(['.kkkkkk.','.kubbuk.','.kciick.','kceddick','kddcccbk','kkkkkkkk'],pal,x,32+offset)
    }
    sprite([
      '.........kkkkkkkk........',
      '.......kkeeffeeeekk......',
      '.....kkeeefeedeeeefk.....',
      '....keefeedcceeeeefek....',
      '...kefeedccdeeeeedeedk...',
      '..kefeedcdddeeeeeddddk...',
      '..keeedckkkkkkkdckkkkk...',
      '.kddgcckgeeefegkkgeeegk..',
      '.kcccbkekqtytpkeekqtykek.',
      '.kbbbgkdktyxypkddktyxkdk.',
      '.kkkkgkdkqyyqokddkqyqkdk.',
      'kgeeegkckooopokcckoopkck.',
      'keeeegbckkkkkkbhhkkkkkk..',
      'kedccgbhihhhlmmmmmmllck..',
      'kcdccgbhlmlmmnmmnmnmmlk..',
      '.kcccbghllmmkhmmnmmhmlk..',
      '..kkkkghlllmmhmmmmmhmlk..',
      '....kgbhijllmmnmmnmmllk..',
      '.....kkhijalllmllmmmak...',
      '......kzzijlllmmmmmkk....',
      '.....karrzzzzzzkkk.......',
      '....krrarraarrrrrak......',
      '...kqkzzrrrraaaazkk......',
      '..ksqqkpooorrrrqpqk......',
      '..kqqpkqsqppoddpsqpk.....',
      '.kpppokqpppooddpqppk.....',
      '.koookkqpppooeeopookk....',
      '.kceckgpprqookkpoceck....',
      '.kdeekkoooobeefdboeek....',
      '..kddkkgggbkekkegkdkk....',
      '...kkkkuuoogggggukkk.....',
      '......kuuuukkkuuuk.......',
      '......kkkkk..kkkkk.......'
    ],pal,7,1+y)
    if(frame===4)for(const x of [19,26]){box(x,16,2,3,'#ffd58e');line(x-1,17,x+1,17,INK)}
  })
}
export function moduleSprite(type){
  return surface(34,36,(p)=>{
    const {box,dot,oval,line,poly}=p
    oval(17,30,15,4,'#703848')
    box(4,25,26,7,INK);box(5,27,24,3,'#a04736')
    for(const x of [6,25])box(x,27,2,3,GOLD)
    if(type==='lift'){
      for(const x of [8,24])box(x,15,2,13,'#642844')
      oval(16,13,13,12,INK);oval(16,13,11,11,'#a83240')
      oval(15,11,10,9,RED);oval(13,8,6,5,'#ff9861')
      oval(12,6,3,2,SUN)
      for(let j=0;j<22;j++){
        const x=round(3*Math.sin(Math.PI*j/21))
        box(16-x,j+3,2*x+1,1,j<11?SUN:GOLD)
      }
      box(4,15,25,4,INK);box(5,16,23,1,'#fc9a48')
      box(14,14,5,6,INK);box(15,15,3,4,GOLD)
      box(13,24,8,4,RIM);box(15,24,4,3,GOLD)
    }else if(type==='tank'){
      box(6,10,22,17,INK);box(8,14,18,12,'#155586')
      box(9,15,16,9,'#248dc2');box(11,15,2,10,'#80ffff')
      for(const x of [6,25]){box(x,11,3,15,RIM);box(x,11,1,15,GOLD)}
      poly([[1,5],[33,5],[26,15],[8,15]],INK)
      poly([[4,7],[30,7],[25,13],[9,13]],'#5780a1')
      oval(16,6,16,5,INK);oval(16,6,14,4,'#fcd172')
      oval(16,6,12,3,'#204c83');oval(16,7,11,2,'#33dddf')
      line(9,7,16,7,SUN)
      poly([[18,13],[14,21],[22,21]],SUN);oval(18,21,3,2,SUN)
    }else if(type==='bench'){
      box(4,8,25,19,INK);box(6,9,21,10,'#924337')
      box(2,18,30,6,INK);box(3,19,28,2,'#f6b148')
      for(const x of [5,23]){box(x,22,5,8,INK);box(x+1,23,2,6,GOLD)}
      box(11,23,11,5,'#775363');box(14,24,4,2,SUN)
      line(15,17,23,6,INK,4);line(16,17,24,6,GOLD,2)
      line(18,3,27,9,INK,5);line(19,4,28,10,'#89b8d1',3)
      line(20,4,27,9,SUN)
      box(8,9,5,9,INK);box(9,10,3,7,MINT);box(7,16,6,2,'#fff1b3')
    }
  })
}
export function rotor(frame=0){
  return surface(27,40,({line,oval,box})=>{
    box(1,14,13,12,INK);box(2,16,10,8,'#436684')
    box(3,16,9,2,'#c1dece');box(4,22,8,3,'#202545')
    for(let x=4;x<12;x+=3)box(x,18,2,4,'#172346')
    oval(14,20,6,7,INK);oval(14,20,4,5,GOLD)
    const r=frame*Math.PI/6
    for(const m of [-1,1]){
      const x=17+m*Math.sin(r)*6,y=20+m*Math.cos(r)*16
      line(16,18,x-2,y-2,INK,5)
      line(17,19,x-1,y-1,m===1?'#83b0cb':'#c5f5dc',3)
      line(x-1,y-1,x,y,'#df6e43',2)
    }
    oval(18,20,4,4,INK)
    oval(18,20,3,3,'#d5763a')
    oval(19,19,2,2,SUN)
  })
}
export function hook(){
  return surface(19,19,({line,oval,dot})=>{
    for(const [n,c,d] of [[3,INK,-1],[1,SUN,0]]){
      for(const [x,y,X,Y] of [[9,3,9,15],[3,10,3,13],[3,13,9,16],[9,16,15,13],[15,13,15,10],[2,10,5,11],[13,11,16,10]]){
        line(x+d,y+d,X+d,Y+d,c,n)
      }
    }
    oval(9,4,4,4,INK);oval(9,4,3,3,GOLD);oval(9,4,1,1,INK);dot(7,3,SUN)
  })
}
export function hatchet(){
  return surface(23,23,({line,box})=>{
    line(2,17,14,4,INK,5);line(3,18,15,5,'#ff9944',3)
    line(8,1,16,8,INK,6);line(9,2,17,9,'#8acacf',4);line(10,2,18,9,SUN,2)
    box(15,11,6,3,INK);box(15,11,5,1,'#aae2e7')
  })
}
