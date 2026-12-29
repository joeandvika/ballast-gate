import {surface,INK,RIM,SUN,GOLD,RED,rng,round} from '../../shared/pixels.mjs'

// At each height interpolate the silhouette radius. Longitude lines follow
// the gore curvature so repairs, ropes and seams share the same contour.
const contour=[[0,3],[2,19],[5,29],[9,38],[16,47],[24,54],[32,58],[43,61],[56,62],[68,60],[77,56],[86,50],[98,39],[109,25],[117,15],[121,12]]
function radius(y){
  for(let i=1;i<contour.length;i++){
    const [u,v]=contour[i-1],[U,V]=contour[i]
    if(y<=U)return v+(V-v)*(y-u)/(U-u)
  }
  return 12
}
const red=['#ffad64','#ff7750','#f14c41','#c63241','#8f2541','#622040']
const ivory=['#fffde1','#ffe6a0','#ffca78','#ea8d4b','#b6583e','#743143']
const brass=['#fff09a','#ffc65b','#f3993e','#bf5434','#823243','#552940']
export function star(p,x,y,r=8,dark=INK,light=SUN){
  const points=[[0,-1],[.24,-.24],[.95,0],[.24,.24],[0,1],[-.24,.24],[-.95,0],[-.24,-.24]]
  for(const [size,col] of [[r+2,dark],[r,light]])p.poly(points.map(([a,b])=>[x+round(a*size),y+round(b*size)]),col)
  p.line(x,y,x+round(r*.5),y,brass[1])
  p.line(x,y,x,y+round(r*.6),brass[2])
}
export function balloon(broken=false){
  return surface(140,140,(p)=>{
    const {box,oval,dot,line,poly}=p
    const rand=rng(1881)
    const cx=70,top=9
    for(let i=0;i<=121;i++){
      const r=round(radius(i))
      box(cx-r-2,top+i-1,2*r+5,4,INK)
    }
    for(let i=0;i<=121;i++){
      const r=round(radius(i))
      for(let x=-r;x<=r;x++){
        const u=x/(r+.5)
        const sphere=Math.sqrt(Math.max(.001,1-u*u))
        const long=Math.asin(u)*3.28+.29
        const n=Math.floor(long+.5)
        const f=long-n,edge=Math.abs(f)
        const offset=i-6*sphere
        let level=.94+(.81-sphere)*1.6+.73*u+(i/121)**2*2.8+edge*edge*3.5
        if(i<8)level-=.55
        if(i>88)level+=.49
        if(i>108)level-=.56
        if(i<42&&x<0&&(Math.abs(f+.16)<.12||Math.abs(f-.02)<.01))level-=.59
        let colors=n%2?ivory:red
        if(offset>=92&&offset<=97||offset>=104&&offset<=105)colors=brass
        if(offset>=106)colors=n%2?red:ivory
        let shade=Math.min(5,Math.max(0,Math.floor(level)))
        if(edge>.46)shade=Math.min(5,shade+1)
        if(Math.abs(f+.38)<.024)shade=Math.max(0,shade-1)
        if(i>3&&i<87&&rand()<.008)shade=Math.max(0,shade-1)
        if(x===-r&&i<78)shade=0
        if(x>=r-1)shade=Math.min(5,shade+1)
        dot(cx+x,top+i,colors[shade])
      }
    }
    // The portside signal mast and polished crown.
    oval(cx-1,top,14,4,INK)
    oval(cx-1,top,12,3,'#b54d36')
    oval(cx-2,top-1,10,2,GOLD)
    box(cx-6,top-6,10,5,INK);box(cx-4,top-6,6,4,GOLD)
    box(cx-4,top-6,3,3,SUN)
    for(const n of [-3,-1,1,3]){
      const point=i=>[cx+round(radius(i)*Math.sin((n-.29)/3.28)),top+i]
      for(let i=7;i<112;i++){
        const [x,y]=point(i)
        const [X,Y]=point(i+1)
        line(x-1,y,X-1,Y,'#73403b',2)
        line(x-1,y,X-1,Y,i>72?'#d97938':'#ffcb70')
        if(i%14===5)box(x-2,y,4,2,'#8e3e32')
      }
    }
    // A dark indigo belt keeps the silhouette legible on a light sky.
    const belt=x=>round(top+65+9*Math.sqrt(Math.max(0,1-(x/61)**2)))
    for(let x=-59;x<=59;x++){
      const y=belt(x)
      box(cx+x,y,1,8,INK);box(cx+x,y+1,1,5,'#5f3c52')
      dot(cx+x,y+1,x<30?GOLD:'#ad5235')
      dot(cx+x,y+5,'#96543e')
      if((x+6)%9===0)dot(cx+x,y+3,SUN)
    }
    for(const x of [-45,-25,14,39]){
      const X=cx+x,y=belt(x)
      oval(X,y+4,4,5,INK);oval(X,y+4,3,4,GOLD)
      box(X-2,y+1,3,2,SUN);box(X-1,y+3,3,3,'#9f4e3d')
      dot(X,y+3,INK)
    }
    const x=cx-6,y=top+49
    // Patch with a four-point navigation star.
    oval(x,y,16,17,'#a83438')
    oval(x,y-1,15,16,'#fff1b3')
    oval(x,y-1,13,14,'#352952')
    oval(x,y-2,11,12,'#236187')
    for(const [a,b] of [[-6,-7],[6,6],[7,-6],[-6,7]])dot(x+a,y-1+b,'#93e8cb')
    star(p,x,y-1,10,'#243253')
    for(const [xx,yy,w] of [[32,36,8],[36,32,5],[39,29,6],[29,41,3],[62,22,4],[59,27,2]]){
      line(xx,yy,xx+w-2,yy-w+3,'#fffbda',2)
    }
    for(const [X,Y] of [[101,48],[36,90]]){
      poly([[X,Y],[X+8,Y-3],[X+10,Y+5],[X+3,Y+8]],'#ac4031')
      poly([[X,Y],[X+7,Y-2],[X+9,Y+4],[X+3,Y+6]],'#ff9c56')
      for(let j=0;j<3;j++)line(X+1+j*3,Y-1-j,X+2+j*3,Y+1-j,'#743342')
    }
    box(cx-14,126,29,9,INK)
    box(cx-12,127,25,6,'#663044')
    box(cx-11,128,23,2,GOLD)
    box(cx-11,128,7,2,SUN)
    for(let j=-9;j<10;j+=5)box(cx+j,131,2,2,'#dd7f37')
    box(cx-8,135,17,4,INK);box(cx-6,135,13,3,RED);box(cx-3,135,7,3,GOLD)
    if(broken){
      for(const [xx,yy] of [[35,48],[102,59]]){
        poly([[xx,yy-9],[xx+10,yy-15],[xx+6,yy-3],[xx+13,yy+1],[xx+1,yy+4],[xx+1,yy+15],[xx-6,yy+1],[xx-12,yy-5],[xx-4,yy-5]],INK)
        line(xx-11,yy-4,xx-5,yy+1,SUN,2)
        line(xx-5,yy+1,xx,yy+14,'#faa74c',2)
      }
    }
  })
}
export function pennant(frame){
  return surface(44,35,({box,line,dot,oval})=>{
    box(2,4,4,31,INK);box(3,3,1,31,GOLD)
    oval(3,3,3,3,INK);oval(3,2,2,2,GOLD);dot(2,1,SUN)
    for(let x=0;x<36;x++){
      const y=round(8+Math.sin(x*.2-frame*Math.PI*.25)*x*.115)
      const h=round(13-.31*x)
      box(6+x,y-1,1,h+2,INK)
      box(6+x,y,1,h,x>19?'#ca3741':RED)
      box(6+x,y,1,1,'#ffac59')
      if(x<6)box(6+x,y+1,1,h-1,GOLD)
      if(Math.abs(x-13)<4)line(6+x,y+4-(3-Math.abs(x-13)),6+x,y+4+(3-Math.abs(x-13)),SUN)
    }
  })
}
