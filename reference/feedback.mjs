// A short filtered burst of noise for each gesture. No music, recordings,
// downloaded soundfonts or audio data. Start only after a user gesture.
export class Foley{
  constructor(){this.muted=true}
  toggle(){
    if(this.muted){
      this.context??=new AudioContext()
      this.context.resume().catch(()=>{this.muted=true})
    }
    this.muted=!this.muted
    this.play('build')
  }
  play(event){
    if(this.muted||!this.context)return
    const a=this.context
    const [duration,frequency,volume]=({
      collect:[.16,2900,.13],miss:[.09,530,.09],cast:[.18,1450,.1],build:[.09,710,.24],
      repair:[.13,1680,.16],scrap:[.13,460,.14],storm:[1.45,320,.39],blocked:[.12,245,.22],
      finish:[.54,1020,.11],step:[.06,660,.085]
    })[event]||[0,0,0]
    if(!duration)return
    const buf=a.createBuffer(1,Math.ceil(duration*a.sampleRate),a.sampleRate)
    const data=buf.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain()
    filter.type='lowpass';filter.frequency.value=frequency;filter.Q.value=1.6
    src.buffer=buf
    const t=a.currentTime
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+duration*.08)
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    src.connect(filter).connect(gain).connect(a.destination)
    src.start();src.stop(t+duration)
  }
}
