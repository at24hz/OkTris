/// <reference types="vite/client" />
import {pose,danceDuration} from './dance.ts'
import './dance-preview.css'

export function setupDancePreview(dance:HTMLElement){
 document.querySelector('.menu details')!.insertAdjacentHTML('beforebegin',`<button id="openDance" aria-haspopup="dialog">♫ 모찌 댄스 미리보기</button>`)
 document.body.insertAdjacentHTML('beforeend',`
<dialog id="studio" aria-labelledby="danceTitle">
 <div class="player">
  <div class="stage"></div>
  <div class="controls">
   <div class="playerRow"><h2 id="danceTitle">모찌 댄스 미리보기</h2><button id="closeDance" aria-label="미리보기 닫기">✕</button></div>
   <div class="playerRow"><span id="elapsed"></span><span id="duration"></span></div>
   <input id="seek" type="range" min="0" step="10" value="0" aria-label="춤 재생 위치">
   <div class="playerRow">
    <button id="playDance"></button>
    <label><input type="checkbox" id="loopDance" checked>반복</label>
    <select id="speed" aria-label="재생 속도">
     <option value=".25">0.25배</option><option value=".5">0.5배</option>
     <option value=".75">0.75배</option><option value="1" selected>1배</option>
    </select>
   </div>
  </div>
 </div>
</dialog>`)
 const studio=document.querySelector<HTMLDialogElement>('#studio')!
 const stage=studio.querySelector<HTMLElement>('.stage')!
 const seek=studio.querySelector<HTMLInputElement>('#seek')!
 const speed=studio.querySelector<HTMLSelectElement>('#speed')!
 const loop=studio.querySelector<HTMLInputElement>('#loopDance')!
 const play=studio.querySelector<HTMLButtonElement>('#playDance')!
 const elapsed=studio.querySelector('#elapsed')!
 const marker=document.createComment('dance')
 const seconds=(ms:number)=>(ms/1000).toFixed(2)+'초'
 seek.max=String(danceDuration)
 studio.querySelector('#duration')!.textContent=seconds(danceDuration)
 let animations:Animation[]=[]
 let time=0, last=0, frame=0

 // SVG 관절과 CSS 등장 효과, 음표를 같은 시간으로 이동한다.
 function render(ms:number){
  time=ms
  pose(ms/1000)
  for(const animation of animations)animation.currentTime=ms
  seek.value=String(ms)
  elapsed.textContent=seconds(ms)
  seek.setAttribute('aria-valuetext',seconds(ms))
 }
 function stop(){
  cancelAnimationFrame(frame)
  frame=0
  play.textContent=time===danceDuration?'다시 재생':'재생'
 }
 function tick(now:number){
  const next=time+Math.max(0,now-last)*Number(speed.value)
  last=now
  if(next>=danceDuration&&!loop.checked){
   render(danceDuration)
   stop()
   return
  }
  render(next%danceDuration)
  frame=requestAnimationFrame(tick)
 }
 function start(){
  if(time===danceDuration)render(0)
  last=performance.now()
  play.textContent='일시 정지'
  frame=requestAnimationFrame(tick)
 }
 play.onclick=()=>frame?stop():start()
 seek.oninput=()=>{
  render(seek.valueAsNumber)
  stop()
 }
 document.getElementById('openDance')!.onclick=()=>{
  dance.replaceWith(marker)
  stage.append(dance)
  dance.hidden=false
  studio.showModal()
  animations=dance.getAnimations({subtree:true})
  for(const animation of animations)animation.pause()
  render(0)
  start()
 }
 studio.querySelector<HTMLButtonElement>('#closeDance')!.onclick=()=>studio.close()
 studio.onclose=()=>{
  stop()
  dance.hidden=true
  for(const animation of animations)animation.cancel()
  animations=[]
  marker.replaceWith(dance)
 }
}
