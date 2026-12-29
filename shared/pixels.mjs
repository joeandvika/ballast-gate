// All art in this project starts with integer rectangles. Keep the palette small
// at sprite scale so lights and shadows remain legible against moving clouds.
export const INK='#242042', RIM='#423051', SUN='#fff6c6', GOLD='#ffbc4b'
export const SEA='#137a94', MINT='#59e5ce', RED='#e55341'
export const round=Math.round
export function rng(seed){
  let x=seed>>>0
  return (lo=0,hi=1)=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return lo+(hi-lo)*x/4294967296}
}
export function pixel(ctx){
  ctx.imageSmoothingEnabled=false
  let prev=null
  function box(x,y,w,h,c){
    if(w<=0||h<=0)return
    if(prev!==c||ctx.fillStyle!==prev)ctx.fillStyle=prev=c
    ctx.fillRect(round(x),round(y),Math.max(1,round(w)),Math.max(1,round(h)))
  }
  function dot(x,y,c,n=1){box(x,y,n,n,c)}
  function line(x,y,X,Y,c,n=1){
    x=round(x);y=round(y);X=round(X);Y=round(Y)
    const len=Math.max(1,Math.abs(X-x),Math.abs(Y-y))
    for(let i=0;i<=len;i++)dot(x+(X-x)*i/len,y+(Y-y)*i/len,c,n)
  }
  function oval(x,y,w,h,c){
    // Radii inclusive.
    h=Math.max(1,round(h))
    for(let j=-h;j<=h;j++){
      const r=Math.floor(w*Math.sqrt(1-(j/(h+.23))**2))
      box(x-r,y+j,1+2*r,1,c)
    }
  }
  function poly(points,c){
    let ys=points.map(p=>p[1])
    for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
      const hits=[]
      for(let i=0;i<points.length;i++){
        const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length]
        if((y1>y)!==(y2>y))hits.push(x1+(y-y1)*(x2-x1)/(y2-y1))
      }
      hits.sort((a,b)=>a-b)
      for(let k=0;k+1<hits.length;k+=2)box(Math.ceil(hits[k]),y,Math.ceil(hits[k+1])-Math.ceil(hits[k]),1,c)
    }
  }
  const stamp=(im,x,y,w=im.width,h=im.height)=>ctx.drawImage(im,round(x),round(y),round(w),round(h))
  function sprite(lines,pal,x=0,y=0){
    lines.forEach((s,j)=>[...s].forEach((ch,i)=>{if(pal[ch])dot(x+i,y+j,pal[ch])}))
  }
  return {ctx,box,dot,line,oval,poly,stamp,sprite}
}
export function surface(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=round(w);canvas.height=round(h)
  draw(pixel(canvas.getContext('2d')),canvas.width,canvas.height)
  return canvas
}
export function register(scene,images){
  for(const [id,im] of Object.entries(images)){
    if(!scene.textures.exists(id))scene.textures.addCanvas(id,im)
    scene.textures.get(id).setFilter(Phaser.Textures.FilterMode.NEAREST)
  }
}
export function hue(a,b,t){
  const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16)
  const at=k=>round(((p>>k)&255)*(1-t)+((q>>k)&255)*t)
  return 'rgb('+at(16)+','+at(8)+','+at(0)+')'
}
