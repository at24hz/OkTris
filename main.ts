import {Game,preview} from './game.ts'
const el=(id:string)=>document.getElementById(id)!
const canvas=document.querySelector('canvas')!,ctx=canvas.getContext('2d')!
const modal=document.querySelector('dialog')!,msg=document.querySelector('output')!
const colors=['','#62edff','#ff78ba','#b191ff','#67f6bb','#ffbc58','#ffec68','#739aff','#fa7a86','#66ddd6']
let g=new Game(),running=false,last=0,serial=0,audio:AudioContext|undefined
let best=Number(localStorage.best||0),total=Number(localStorage.total||0),record=Number(localStorage.record||0)
const checked=(id:string)=>(el(id) as HTMLInputElement).checked
for(const id of ['left','sound','fx']){
 const input=el(id) as HTMLInputElement
 if(id==="fx"&&matchMedia("(prefers-reduced-motion: reduce)").matches)input.checked=false
 if(localStorage[id]!=null)input.checked=localStorage[id]=='true'
 const apply=()=>{localStorage[id]=String(input.checked);document.body.classList.toggle('left',checked('left'));document.body.classList.toggle('quiet',!checked('fx'))}
 input.onchange=apply;apply()
}
function mini(id:number){
 const rows=preview(id)
 return rows.length?'<i style="grid-template-columns:repeat('+rows[0].length+',auto)">'+rows.join('').split('').map(v=>v==='1'?'<b style="background:'+colors[id]+'"></b>':'<span></span>').join('')+'</i>':''
}
function draw(){
 const c=canvas.width/10
 ctx.setTransform(c,0,0,c,0,0)
 const bg=ctx.createLinearGradient(0,0,0,18)
 bg.addColorStop(0,'#0b0924');bg.addColorStop(1,'#1a113c')
 ctx.fillStyle=bg;ctx.fillRect(0,0,10,18)
 function tile(x:number,y:number,id:number,ghost=false){
  ctx.beginPath();ctx.roundRect(x+.035,y+.035,.93,.93,.2)
  if(!id){ctx.fillStyle='#9085ff10';ctx.fill();return}
  if(ghost){ctx.fillStyle=colors[id]+'24';ctx.fill();ctx.strokeStyle=colors[id]+'ae';ctx.lineWidth=.045;ctx.stroke();return}
  const grad=ctx.createLinearGradient(x,y,x+.22,y+1)
  grad.addColorStop(0,'white');grad.addColorStop(.23,colors[id]);grad.addColorStop(.72,colors[id]);grad.addColorStop(1,'#41167a')
  ctx.fillStyle=grad;ctx.fill()
  ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.roundRect(x+.09,y+.08,.82,.39,.16);ctx.fill()
  ctx.fillStyle='#ffffffd9';ctx.beginPath();ctx.roundRect(x+.15,y+.14,.33,.09,.05);ctx.fill()
 }
 g.board.forEach((r,y)=>r.forEach((v,x)=>tile(x,y,v)))
 const land=g.landing
 g.shape.forEach((r,j)=>r.forEach((v,i)=>{if(v){tile(g.x+i,land+j,g.id,true);tile(g.x+i,g.y+j,g.id)}}))
 el('score').textContent=String(g.score).padStart(6,'0')
 el('stats').innerHTML='LV '+g.level+' · ★ '+g.stars+'<br>× '+g.combo+' COMBO'
 el('next').innerHTML=g.queue.map(mini).join('')
 el('saved').innerHTML=mini(g.held)
 ;(el('hold') as HTMLButtonElement).disabled=g.used
 el('pet').style.translate=(g.x-4)+'px'
 canvas.style.setProperty('--glow',g.board[3].some(Boolean)?'#ff5577':colors[3+g.combo%5])
}
new ResizeObserver(()=>{
 const unit=Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio/10))
 canvas.width=unit*10;canvas.height=unit*18;draw()
}).observe(canvas)
function menu(title:string){
 running=false;serial++
 document.querySelector('h1')!.textContent=title
 document.body.classList.toggle('home',title==='OkTris')
 el('best').textContent=best.toLocaleString()
 el('total').textContent=total.toLocaleString()
 el('record').textContent='×'+record
 pointer=-1
 msg.style.opacity='0'
 el('reset').hidden=title!=='일시정지'
 el('start').textContent=g.over?'다시 도전':title==='OkTris'?'게임 시작':'계속하기'
 modal.showModal()
}
modal.oncancel=e=>e.preventDefault()
function begin(reset=false){
 if(reset||g.over)g=new Game()
 audio??=new AudioContext();void audio.resume()
 document.body.classList.remove('home')
 document.querySelector('details')!.open=false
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
function pause(){if(!modal.open)menu('일시정지')}
el('pause').onclick=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}
let layout=innerWidth
window.addEventListener('resize',()=>{
 if(Math.abs(layout-innerWidth)>20){layout=innerWidth;pause()}
})
function step(){
 const n=g.step()
 last=performance.now()
 if(n<0)return
 total+=n;best=Math.max(best,g.score);record=Math.max(record,g.combo)
 Object.assign(localStorage,{best,total,record})
 if(audio&&checked('sound')){
  const o=audio.createOscillator(),gain=audio.createGain()
  o.frequency.value=n?510+90*n:145;gain.gain.value=.07
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18)
  o.connect(gain).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)
 }
 if(checked('fx')){
  el('pet').animate([{transform:'none'},{transform:n>1?'rotate(360deg)':n?'translateY(-12px)':'scale(1.08,.92)'},{transform:'none'}],n?580:170)
  if(n){
   msg.textContent='✦ '+n+'줄  × '+g.combo+' ✦'
   msg.animate([{opacity:1},{opacity:0,transform:'translateY(-45px)'}],700)
   for(let i=0;i<18;i++){
    const star=document.createElement('span');star.textContent='✦'
    star.style.cssText='position:absolute;pointer-events:none;left:'+(i%2?94:4)+'%;top:70%;color:'+colors[i%9+1]
    canvas.parentElement!.append(star)
    star.animate([{opacity:1},{opacity:0,transform:'translateY(-'+(30+Math.random()*190)+'px) rotate(180deg)'}],650).onfinish=()=>star.remove()
   }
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
 if(key===' '){g.y=g.landing;step()}
 draw()
 if(g.over)menu('게임 종료')
}
el('drop').onclick=()=>action(' ')
el('hold').onclick=()=>action('c')
document.onkeydown=e=>{if(e.key==='Escape')pause();else if(running){e.preventDefault();action(e.key)}}
let x=0,y=0,moved=false,pointer=-1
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
 if(running&&now-last>=Math.max(95,850*.84**(g.level-1)))action('ArrowDown')
 requestAnimationFrame(frame)
}
menu('OkTris');requestAnimationFrame(frame)
if('serviceWorker' in navigator && document.querySelector('script[src*="/assets/"]'))navigator.serviceWorker.register('./sw.js')
