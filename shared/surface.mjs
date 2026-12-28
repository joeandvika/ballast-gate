// Original etched backboard. Drawn once into a PlayCanvas texture, never used for collisions.
import {W,H,slots,balls,goal} from './level.mjs'
export function backplate(){
  const c=document.createElement('canvas'), g=c.getContext('2d')
  c.width=W*2;c.height=H*2;g.scale(2,2)
  function paint(color){g.fillStyle=color;g.fill()}
  function line(color,width=1){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
  function disc(x,y,r,color,edge,width=1){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2)
    if(color)paint(color)
    if(edge)line(edge,width)
  }
  function rect(x,y,w,h,r,fill,edge,width=1){
    g.beginPath();g.roundRect(x,y,w,h,r)
    if(fill)paint(fill)
    if(edge)line(edge,width)
  }
  function trace(path,color,w=1){
    g.beginPath();path.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));line(color,w)
  }
  function glow(x,y,r,color){
    const m=g.createRadialGradient(x,y,0,x,y,r);m.addColorStop(0,color);m.addColorStop(1,'transparent')
    disc(x,y,r,m)
  }
  function label(text,x,y,size,color='#b6dad3',align='center',weight=650){
    g.font=weight+' '+size+'px system-ui, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y)
  }
  function screw(x,y,rot){
    disc(x,y,9,'#09262a','#548079',1.4);disc(x-1,y-1,6.6,'#69908b','#214043',1)
    g.save();g.translate(x-1,y-1);g.rotate(rot);trace([[-4,1],[4,1]],'#b0c8ba',2.3);trace([[-4,0],[4,0]],'#193532',2);g.restore()
  }
  let seed=74271
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const base=g.createLinearGradient(150,0,225,H)
  base.addColorStop(0,'#1a5056');base.addColorStop(.52,'#103f49');base.addColorStop(1,'#0d303c')
  rect(0,0,W,H,0,base)
  glow(203,81,280,'#73a59b2c');glow(826,108,408,'#4eab9c26')
  for(let i=0;i<5;i++){
    g.save()
    g.beginPath();g.moveTo(i*215-150,0);g.lineTo(i*215-78,0);g.lineTo(i*215-266,H);g.lineTo(i*215-442,H);g.closePath()
    const sun=g.createLinearGradient(0,0,0,430)
    sun.addColorStop(0,'#bdfce70a');sun.addColorStop(1,'#bdfce700');paint(sun);g.restore()
  }
  // Graduations and flooded workshop blueprint.
  for(let i=0;i<=W;i+=25)trace([[i,0],[i,H]],i%100?'#9ad6cd09':'#a0ded417',1)
  for(let j=0;j<=H;j+=25)trace([[0,j],[W,j]],j%100?'#9ad6cd09':'#a0ded417',1)
  for(let x=50;x<W;x+=50)for(let y=50;y<H;y+=50)disc(x,y,1.28,'#9ad6cd44')
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(0,H)
    for(let i=0;i<=W;i+=8){
      const yy=568+26*j+20*Math.sin(i/78+j)+11*Math.cos(i/48-2*j)+rnd()*6
      g.lineTo(i,yy)
    }
    g.lineTo(W,H);g.closePath();paint(['#103643a5','#092e3adf','#092834'][j]);line('#82c9bd2b',1)
  }
  // Ghosted circular echo scale. Completely outside the active mechanism.
  for(let r=36;r<=180;r+=36)disc(847,535,r,null,'#69c3b523',1.3)
  for(let i=0;i<120;i++){
    const a=i*Math.PI/60,d=i%5?5:12
    trace([132,132+d].map(r=>[847+r*Math.cos(a),535+r*Math.sin(a)]),'#72b9b036',1.7)
  }
  trace([[671,535],[996,535]],'#69c3b52c');trace([[847,364],[847,643]],'#69c3b52c')
  g.beginPath();g.moveTo(847,535);g.arc(847,535,129,-1.2,-.6);g.closePath();paint('#4ba99812')
  for(let i=0;i<88;i++)disc(24+rnd()*950,35+rnd()*565,1+rnd()*2.3,null,'#b8ddd41f',.9)
  for(let i=0;i<28500;i++)rect(rnd()*W,rnd()*H,1+rnd(),1,0,i%2?'#09213112':'#a4dcca0b')
  // Backing strip, etched seal, scale.
  rect(9,9,W-18,H-18,14,null,'#8dbcb04b',1.4)
  rect(13,13,W-26,H-26,11,null,'#08202963',1.3)
  for(const x of [11,989])for(let i=45;i<617;i+=10){
    const sign=x<500?1:-1
    trace([[x,i],[x+sign*(i%50===5?13:6),i]],'#b9ded45a',1.5)
  }
  for(const x of [30,970])for(const y of [30,620])screw(x,y,rnd()*4)
  // Copper pressure line from the dial to pad and gate.
  g.lineCap='round';g.lineJoin='round'
  for(const path of [[[368,153],[368,230],[333,265],[333,340]],[[372,348],[372,380],[326,380]],[[416,134],[524,134],[560,98]]]){
    trace(path,'#03292e99',11);trace(path,'#598282',6);trace(path,'#173f44',4);trace(path,'#ba996951',1)
  }
  for(const [x,y] of slots){
    g.save();g.translate(x,y)
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const a=j*Math.PI/30
        for(let k=-1;k<=1;k+=2)trace([41,50].map(r=>[side*r*Math.cos(a),k*r*Math.sin(a)]),'#96c4bd80',2)
      }
      trace([[side*55,0],[side*98,0]],'#9ad9cd48',1.7)
    }
    disc(0,0,31,'#0d333aca','#668d86',1)
    disc(0,0,25,'#123039','#082129',3)
    disc(0,0,20,null,'#759b96',1.5)
    g.restore()
  }
  for(const [i,{x,y,r}] of balls.entries()){
    const ink=i?'#71f5d8':'#ffb35b',n=i?-1:1
    rect(x-24,-14,48,82,10,'#071e28','#426367',3)
    rect(x-18,-10,36,72,9,'#102e35')
    for(let j=0;j<4;j++)trace([[x-13,j*10+5],[x+13,j*10+5]],'#5b8380',2)
    disc(x,y,r+15,'#08252c','#5e827f',2)
    disc(x,y,r+9,null,ink+'80',2)
    glow(x,y,64,ink+'55')
    label(i?'PEARL':'BALLAST',x+66*n,y-3,19,ink,i?'right':'left')
    for(const j of [0,1])trace([[x+48*n,64+9*j],[x+55*n,64+9*j]],ink,3)
  }
  // Brass measuring instrument.
  const x=368,y=131
  glow(x+5,y+13,99,'#001721c8')
  disc(x,y,75,'#122934','#739997',2)
  disc(x,y,70,'#8c714a','#f1d49a',2)
  disc(x,y,65,'#143438','#493c2c',3)
  for(let j=0;j<=36;j++){
    const a=(-215+j*250/36)*Math.PI/180
    trace([j%6===0?44:50,56].map(r=>[x+r*Math.cos(a),y+r*Math.sin(a)]),j>28?'#ffab51':'#cbe1c9',j%6?1.7:3.2)
  }
  label('OF 36',x,y+33,16,'#ffd48a')
  label('GATE',550,58,17,'#b5d9cf','left')
  rect(545,79,134,43,8,'#0a282e','#49736b',2)
  // Receiving tank. There is a single visible fill line at the physical target.
  const mid=(goal.left+goal.right)/2
  rect(goal.left,goal.top,goal.right-goal.left,goal.bottom-goal.top,0,'#2bc7aa30')
  g.setLineDash([8,7]);trace([[goal.left,goal.top],[goal.right,goal.top]],'#76f7db',2.5);g.setLineDash([])
  for(let j=0;j<4;j++)trace([[mid-25+j*17,574],[mid-19+j*17,581],[mid-13+j*17,574]],'#94eed0b3',3)
  label('DOCK',128,501,20,'#8eecd7')
  label('B A L L A S T    /    B 2',841,534,15,'#78aaa489')
  // Gentle edge occlusion.
  for(let i=0;i<15;i++)rect(i,i,W-i*2,H-i*2,12,null,'#04192315',2)
  return c
}
