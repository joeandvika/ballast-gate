import { surface, INK, RIM, SUN, GOLD, SEA, MINT, RED, rng } from './pixels.mjs'
const pal={a:INK,b:RIM,c:'#904335',d:'#c26a39',e:'#ef9741',f:GOLD,g:SUN,h:'#986359',i:'#592f37',
  j:'#13768f',k:'#11c1c4',l:'#83f1e1',m:'#436195',n:'#6e86a1',o:'#286291',p:'#398de0',q:'#6edfff',
  r:'#fffef4',s:'#de8641',t:'#ffa753',u:'#bd6645',v:'#f2cc87',w:'#95a0aa',x:'#66485e',y:'#35759a',z:RED}
function drawCargo(kind){
  return surface(28,26,({sprite})=>{
    if(kind==='wood')sprite([
      '.............aaaaa......',
      '...........aaefggga.....',
      '.........aaeffggeeda....',
      '.......aaefggfeecdca....',
      '.....aaefggfeecddicaaa..',
      '....aafggfeecgviiafggea.',
      '...aedeeecddgviifgggeda.',
      '...aefgeccdgvafgffecdia.',
      '...afgfedcgvaeffecdcicca',
      '..aafeeccaaggeecddicceea',
      '.afgaaaaaagveedciacdefda',
      'afgfeeecaaefvedcaedcdcca',
      'afdddgddecagvacieccdiaa.',
      'agdeefdddcaggveecdaa....',
      'agdcdefdccaggdebaa......',
      'afeccfeecaadicaa........',
      '.aefeeecabcaaa..........',
      '..accccbaaa.............',
      '...aaaaa................'
    ],pal,2,4)
    if(kind==='water')sprite([
      '........aaaaaaa.......',
      '.......agfffeeia......',
      '......aagddddcaa......',
      '....aagggggggffaaa....',
      '...agggfvvvvvvvffea...',
      '...avvveeeedddeeeea...',
      '...aabwwwwwwwwmmbaa...',
      '..aabdgaoqqqopagcbaa..',
      '..aagfapqrrqqpapecaa..',
      '..awwgapqrrqqpaggwna..',
      '..anmlaqrqqqppagwmaa..',
      '..adgfaqrrqqpoafdcia..',
      '..acffaoqqppooafdcia..',
      '..abdgaoppppooafecia..',
      '..awnwaooooommavwnaa..',
      '..anmmwaaaaaaawnmmaa..',
      '...abddgeefffedccba...',
      '...aifegggffeedccia...',
      '....aaccdddddccbaa....',
      '......aaaaaaaaaa......'
    ],pal,3,3)
    if(kind==='fiber')sprite([
      '.......aaaaaa.........',
      '.....aagllgglaa.......',
      '....aglkjjjjklla......',
      '...agkjalllllajla.....',
      '..alkjllkkkklgkjla....',
      '..akjlkljjjjklgkjaa...',
      '.algllkjagggajlkkjja..',
      '.aljkkaagfffgajlkjja..',
      '.aljkjagfdddfgakjjka..',
      '.alkkjafdcicdfajjjka..',
      '.aljkjagfdddggajkjja..',
      '.akkjjjaggfggaakkjla..',
      '..ajlkjjaaaaajjkjllaa.',
      '...ajlkkjjjjkklljkjka.',
      '....ajjllkkklkjjaajla.',
      '.....aajjjjjjjaa..aja.',
      '.......aaaaaaa....aaa.'
    ],pal,3,4)
  })
}
export function plank(seed=1){
  return surface(36,25,({box,line,dot})=>{
    const rand=rng(2719+seed*904)
    box(0,0,36,25,'#663748')
    for(let j=0;j<3;j++){
      const y=j*8
      const dark=rand()>.5
      box(1,y+1,34,7,dark?'#cd7744':'#dc8447')
      box(1,y+1,34,1,dark?'#faae60':'#ffc273')
      box(1,y+2,33,4,dark?'#e99751':'#eba15d')
      box(1,y+7,34,1,'#a8543f')
      for(let k=0;k<6;k++){
        const x=Math.floor(rand(2,31))
        box(x,y+Math.floor(rand(2,6.8)),Math.min(34-x,rand(1,7)),1,k%3?'#d98749':'#f5b467')
      }
      for(const x of [3,32]){dot(x,y+4,'#91413d');dot(x,y+3,'#fccc83')}
    }
    line(0,1,0,23,'#94503c')
    line(35,1,35,23,'#813c39')
    box(1,17,34,1,'#ffcc7c')
  })
}
export function cargoAtlas(){
  const images={wood:drawCargo('wood'),water:drawCargo('water'),fiber:drawCargo('fiber')}
  for(let i=0;i<5;i++)images['deck'+i]=plank(i+1)
  return images
}
