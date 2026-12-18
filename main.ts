import {pose,danceDuration} from './dance.ts'
import {createVoices,cry} from './sound.ts'
import {watchUpdates} from './updates.ts'
import {Game,preview} from './game.ts'
import {colors,villains,face,impact,sky} from './graphics.ts'
const el=(id:string)=>document.getElementById(id)!
const canvas=document.querySelector('canvas')!,ctx=canvas.getContext('2d')!
const modal=document.querySelector('dialog')!,msg=document.querySelector('output')!
sky(el('nebula'))
villains.forEach((sprite,i)=>{
 if(!sprite)return
 const url=sprite.toDataURL()
 document.body.style.setProperty('--villain'+i,'url('+url+')')
 document.getElementById('enemy'+i)?.setAttribute('href',url)
})
let g=new Game(),running=false,last=0,serial=0,audio:AudioContext|undefined
let voices:AudioBuffer[]|undefined
let best=Number(localStorage.best||0),total=Number(localStorage.total||0),record=Number(localStorage.record||0)
const horizon=el('horizon') as HTMLVideoElement
function syncVideo(){
 if(!document.body.classList.contains('home')||document.hidden||document.body.classList.contains('quiet')){
  horizon.pause()
 }else{
  horizon.muted=true
  void horizon.play().catch(()=>{}) // 자동 재생이 제한되면 포스터를 표시한다.
 }
}
const checked=(id:string)=>(el(id) as HTMLInputElement).checked
for(const id of ['left','sound','fx']){
 const input=el(id) as HTMLInputElement
 if(id==="fx"&&matchMedia("(prefers-reduced-motion: reduce)").matches)input.checked=false
 if(localStorage[id]!=null)input.checked=localStorage[id]=='true'
 const apply=()=>{localStorage[id]=String(input.checked);document.body.classList.toggle('left',checked('left'));document.body.classList.toggle('quiet',!checked('fx'));syncVideo()}
 input.onchange=apply;apply()
}
function mini(id:number){
 const rows=preview(id)
 return rows.length?'<i style="grid-template-columns:repeat('+rows[0].length+',auto)">'+rows.join('').split('').map(v=>v==='1'?'<b style="background-color:'+colors[id]+';background-image:var(--villain'+id+')"></b>':'<span></span>').join('')+'</i>':''
}
let tick=-1
function drawBoard(){
 const c=canvas.width/10
 ctx.setTransform(c,0,0,c,0,0)
 ctx.clearRect(0,0,10,18)
 g.board.forEach((r,y)=>r.forEach((id,x)=>{
  if(id)ctx.drawImage(face(id,x,y,tick),x,y,1,1)
  else{
   ctx.fillStyle='#978cff10'
   ctx.beginPath();ctx.roundRect(x+.035,y+.035,.93,.93,.15);ctx.fill()
  }
 }))
 const land=g.landing
 const active=colors[g.id]
 if(land>g.y){
  ctx.lineWidth=.045;ctx.strokeStyle=active+'cb';ctx.fillStyle=active+'30'
  g.shape.forEach((r,j)=>r.forEach((v,i)=>{
   if(!v)return
   ctx.beginPath();ctx.roundRect(g.x+i+.065,land+j+.065,.87,.87,.16)
   ctx.fill();ctx.stroke()
  }))
 }
 ctx.shadowColor=active
 ctx.shadowBlur=checked('fx')?c*.38:0
 g.shape.forEach((r,j)=>r.forEach((v,i)=>{
  if(v)ctx.drawImage(face(g.id,i,j,tick),g.x+i,g.y+j,1,1)
 }))
 ctx.shadowBlur=0
}
function draw(){
 drawBoard()
 el('score').textContent=String(g.score).padStart(6,'0')
 el('stats').innerHTML='LV '+g.level+' · ★ '+g.stars+'<br>× '+g.combo+' COMBO'
 el('next').innerHTML=g.queue.map(mini).join('')
 el('saved').innerHTML=mini(g.held)
 ;(el('hold') as HTMLButtonElement).disabled=g.used
 el('pet').style.translate=(g.x-4)+'px'
 canvas.parentElement!.style.setProperty('--glow',g.board[3].some(Boolean)?'#ff5577':colors[g.id])
}
new ResizeObserver(()=>{
 const unit=Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio/10))
 canvas.width=unit*10;canvas.height=unit*18;draw()
}).observe(canvas)
const dance=el('dance')
const danceDelay=550
dance.style.setProperty('--duration',danceDuration+'ms')
dance.style.setProperty('--delay',danceDelay+'ms')
if(import.meta.env?.DEV){
 void import('./dance-preview.ts').then(({setupDancePreview})=>setupDancePreview(dance))
}
function celebrate(){
 running=false
 pointer=-1
 const token=++serial
 const start=performance.now()+danceDelay
 dance.hidden=false
 function animate(now:number){
  if(token!==serial||dance.hidden)return
  pose(Math.max(0,(now-start)/1000))
  requestAnimationFrame(animate)
 }
 animate(performance.now())
 window.setTimeout(()=>{
  if(token!==serial)return
  dance.hidden=true
  last=performance.now()
  running=true
 },danceDelay+danceDuration)
}
function menu(title:string){
 dance.hidden=true
 running=false;serial++
 document.querySelector('h1')!.textContent=title
 document.body.classList.toggle('home',title==='OkTris')
 syncVideo()
 el('best').textContent=best.toLocaleString()
 el('total').textContent=total.toLocaleString()
 el('record').textContent='×'+record
 pointer=-1
 msg.style.opacity='0'
 el('pauseActions').hidden=title!=='일시정지'
 el('start').textContent=g.over?'다시 도전':title==='OkTris'?'게임 시작':'계속하기'
 if(!modal.open)modal.showModal()
}
modal.oncancel=e=>e.preventDefault()
function begin(reset=false){
 if(reset||g.over)g=new Game()
 audio??=new AudioContext();void audio.resume()
 voices??=createVoices(audio)
 document.body.classList.remove('home')
 syncVideo()
 document.querySelector('details')!.open=false
 tick=-1
 modal.close();draw()
 const token=++serial
 let n=3
 function count(){
  if(token!==serial)return
  msg.style.opacity=n?'1':'0';msg.textContent=String(n--)
  if(n>=0)setTimeout(count,450)
  else{last=performance.now();running=true}
 }
 count()
}
el('start').onclick=()=>begin()
el('reset').onclick=()=>begin(true)
el('quit').onclick=()=>{
 g=new Game()
 document.querySelector('details')!.open=false
 menu('OkTris')
 modal.scrollTop=0
 el('start').focus({preventScroll:true})
 refresh?.()
}
function pause(){if(!modal.open)menu('일시정지')}
el('pause').onclick=pause
document.onvisibilitychange=()=>{if(document.hidden)pause();syncVideo()}
let layout=innerWidth
window.addEventListener('resize',()=>{
 if(Math.abs(layout-innerWidth)>20){layout=innerWidth;pause()}
})
function step(drop=0){
 const {x,y,shape,id,score}=g
 const n=g.step()
 last=performance.now()
 if(n<0)return
 total+=n;best=Math.max(best,g.score);record=Math.max(record,g.combo)
 Object.assign(localStorage,{best,total,record})
 if(audio&&checked('sound')&&n&&voices)cry(audio,voices,n,id)
 if(audio&&checked('sound')&&!n){
  const o=audio.createOscillator(),gain=audio.createGain()
  o.frequency.value=145;gain.gain.value=.07
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18)
  o.connect(gain).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)
 }
 if(checked('fx')){
  impact(canvas.parentElement!,x,y,shape,id,g.cleared,drop)
  if(n>=4&&!g.over)celebrate()
  el('pet').animate([
   {transform:'none'},
   {transform:n>1?'translateY(-10%) rotate(-18deg) scale(1.14)':n?'translateY(-12%)':'scale(1.08,.92)'},
   {transform:n?'rotate(12deg)':'none'},
   {transform:'none'}
  ],n?560:190)
  if(n){
   msg.textContent='✦ '+n+'줄  +'+(g.score-score)+' ✦'
   msg.animate([{opacity:0,transform:'scale(.65)'},{opacity:1,transform:'scale(1.12)',offset:.22},
    {opacity:1,offset:.72},{opacity:0,transform:'translateY(-35px)'}],900)
   el('score').animate([{transform:'scale(1.15)',color:'#ffec60'},{transform:'scale(1)'}],480)
  }
 }
}
function action(key:string){
 if(!running)return
 if(key==='ArrowLeft')g.move(-1)
 if(key==='ArrowRight')g.move(1)
 if(key==='ArrowDown')step()
 if(key==='ArrowUp')g.rotate()
 if(key==='c')g.hold()
 if(key===' '){const from=g.y;g.y=g.landing;step(g.y-from)}
 draw()
 if(g.over){menu('게임 종료');refresh?.()}
}
el('drop').onclick=()=>action(' ')
el('hold').onclick=()=>action('c')
document.onkeydown=e=>{if(e.key==='Escape')pause();else if(running){e.preventDefault();action(e.key)}}
let x=0,y=0,moved=false,pointer=-1
// 회전은 pointerup에서 처리한다. iOS의 연속 탭 확대만 게임판 영역에서 막는다.
const playfield=canvas.closest('section')!
playfield.addEventListener('touchend',event=>{
 if(event.cancelable)event.preventDefault()
},{passive:false})
playfield.addEventListener('dblclick',event=>event.preventDefault())
canvas.onpointerdown=e=>{
 if(!running||pointer!==-1)return
 canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;x=e.clientX;y=e.clientY;moved=false
}
canvas.onpointermove=e=>{
 if(pointer!==e.pointerId||!running)return
 const d=canvas.clientWidth/14
 if(d<1)return
 while(Math.abs(e.clientX-x)>=d){const dir=Math.sign(e.clientX-x);action(dir>0?'ArrowRight':'ArrowLeft');x+=dir*d;moved=true}
 while(e.clientY-y>=d&&running){const before=g.y;action('ArrowDown');y+=d;moved=true;if(g.y<=before){pointer=-1;break}}
}
canvas.onpointerup=e=>{if(pointer!==e.pointerId)return;if(!moved)action('ArrowUp');pointer=-1}
canvas.onpointercancel=()=>pointer=-1
function frame(now:number){
 if(running&&checked('fx')&&tick!==Math.floor(now/125)){
  tick=Math.floor(now/125)
  drawBoard()
 }
 if(running&&now-last>=Math.max(95,850*.84**(g.level-1)))action('ArrowDown')
 requestAnimationFrame(frame)
}
menu('OkTris');requestAnimationFrame(frame)
const refresh=watchUpdates(()=>document.body.classList.contains('home')||g.over)
