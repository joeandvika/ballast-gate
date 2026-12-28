// Read a screenshot in a separate blank page. This probes actual composited pixels,
// independently of the candidate's declared state. No image library is required.
import {Divergence} from './oracle.mjs'
export async function checkPixels(p,probe,state,label){
  const image=await p.locator('#world').screenshot({type:'png',animations:'disabled',scale:'css'})
  const spots=await probe.evaluate(async ({source,state})=>{
    const img=new Image()
    img.src=source;await img.decode()
    const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height
    const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0)
    const scale=img.width/1000
    function sample(x,y,r,f){
      const d=Math.max(1,Math.round(r*scale)),n=d*2+1
      const b=ctx.getImageData(Math.round(x*scale)-d,Math.round(y*img.height/650)-d,n,n).data
      let yes=0
      for(let i=0;i<b.length;i+=4)yes+=f(b[i],b[i+1],b[i+2])?1:0
      return Math.round(1000*yes/(n*n))/1000
    }
    const amber=(r,g,b)=>r>148&&r-g>24&&r-b>72
    const pearl=(r,g,b)=>g>155&&b>115&&g-r>46&&b-r>30
    const h=state?.heavy||{x:100,y:72},l=state?.light||{x:900,y:72}
    return {amber:sample(h.x,h.y,13,amber),mint:sample(l.x,l.y,9,pearl),
      stripe:sample(326,422,8,amber),vacant:state?sample(100,72,11,amber):0}
  },{source:'data:image/png;base64,'+image.toString('base64'),state})
  if(spots.amber<.25||spots.mint<.22||spots.vacant>.14||
    (state?.window?spots.stripe>.14:spots.stripe<.13)){
    throw new Divergence(state?.tick||0,'R1',label+' visible pixels disagree with observations '+JSON.stringify(spots))
  }
  return {label,tick:state?.tick||0,ratios:spots}
}
