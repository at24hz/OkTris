// 짧은 '꺄아' 소리를 합성한다. 첫 음절은 높게 치솟고 뒤로 갈수록 떨리며 멀어진다.
export const sampleRate=24000
export function squeal(voice:number){
 const duration=[.43,.36,.51][voice]
 const samples=new Float32Array(Math.round(sampleRate*duration))
 const tau=2*Math.PI
 let phase=0
 for(let i=0;i<samples.length;i++){
  const t=i/sampleRate,u=i/samples.length
  const open=Math.min(1,t/.075)
  const rise=Math.min(1,u/.19)
  const wobble=Math.sin(tau*(10+voice)*t)*.037
  const pitch=[760,925,650][voice]*(.57+.58*rise-.55*u*u+wobble)
  phase+=tau*pitch/sampleRate
  // 모음의 공명 주파수를 움직여 입을 벌리는 소리를 낸다.
  const f1=430+640*open,f2=3000-1220*open
  let wave=0
  for(let h=1;h<=7;h++){
   const hz=h*pitch
   const amplitude=.38/h+.72*Math.exp(-(((hz-f1)/400)**2))+.43*Math.exp(-(((hz-f2)/460)**2))
   wave+=Math.sin(phase*h)*amplitude/Math.sqrt(h)
  }
  const envelope=Math.min(1,t/.012)*(1-u**2)**2
  samples[i]=wave*envelope*.13
 }
 return samples
}

export function createVoices(context:AudioContext){
 return [0,1,2].map(voice=>{
  const data=squeal(voice)
  const buffer=context.createBuffer(1,data.length,sampleRate)
  buffer.getChannelData(0).set(data)
  return buffer
 })
}

export function cry(context:AudioContext,voices:AudioBuffer[],lines:number,id:number){
 const start=context.currentTime+.105
 // 폭발 시점에 맞춰 두세 목소리가 조금씩 어긋나게 겹친다.
 for(let i=0;i<(lines>1?3:2);i++){
  const source=context.createBufferSource()
  source.buffer=voices[(id+i)%voices.length]
  source.playbackRate.value=.94+.02*id+.03*(lines-1)
  source.connect(context.destination)
  source.start(start+i*.078)
 }
}
