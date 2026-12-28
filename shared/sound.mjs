// Very short synthesized impact noises. No audio files or music.
export function sounds(){
  let audio,enabled=false
  function enable(){
    if(!audio)audio=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    enabled=!enabled
    return enabled
  }
  function hit(power=.07,speed=1){
    if(!enabled||!audio||audio.state!=='running')return
    const n=Math.floor(audio.sampleRate*.085/speed),b=audio.createBuffer(1,n,audio.sampleRate),v=b.getChannelData(0)
    let t=0
    for(let i=0;i<n;i++){
      t=t*.69+(Math.random()-.5)*.8
      v[i]=t*power*Math.exp(-i/n*8)
    }
    const node=audio.createBufferSource()
    node.buffer=b;node.connect(audio.destination);node.start()
  }
  return {enable,hit}
}
