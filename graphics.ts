import type {ClearedRow} from './game.ts'
// 색상별로 기본 표정, 눈 감은 표정, 날아갈 때의 표정을 미리 그린다.
export const colors=['','#44edff','#ff4a87','#c584ff','#54ffc2','#ff9243','#ffe34d','#608eff']
const shadows=['','#1263c7','#ac1257','#6026c4','#078379','#c53523','#eb7616','#3430b6']
type Mood='grin'|'blink'|'panic'
function villain(id:number,mood:Mood){
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const pen=tile.getContext('2d')!
 pen.scale(1.28,1.28)
 pen.lineCap='round';pen.lineJoin='round'
 const color=colors[id],shade=shadows[id],ink='#210e42',white='#fffdf9'
 const panic=mood==='panic'
 function path(d:string,fill:string,stroke='',width=3){
  const p=new Path2D(d)
  if(fill){pen.fillStyle=fill;pen.fill(p)}
  if(stroke){pen.strokeStyle=stroke;pen.lineWidth=width;pen.stroke(p)}
 }
 function oval(x:number,y:number,w:number,h:number,fill:string){
  pen.beginPath();pen.ellipse(x,y,w,h,0,0,Math.PI*2);pen.fillStyle=fill;pen.fill()
 }
 function mirror(draw:()=>void){
  draw();pen.save();pen.translate(100,0);pen.scale(-1,1);draw();pen.restore()
 }
 function eye(x:number,y:number,r:number){
  if(mood==='blink'){
   path('M'+(x-r*.72)+' '+y+'q'+r*.72+' -6 '+r*1.44+' 0','',id===7?white:ink,5)
   return
  }
  oval(x,y,r+2,r+2,ink)
  oval(x,y,r,r,white)
  const px=x+(panic?0:x<50?2:-2)
  oval(px,y+1,r*(panic?.28:.58),r*(panic?.35:.68),ink)
  if(!panic)oval(px-r*.2,y-r*.27,r*.2,r*.2,white)
 }
 const body=pen.createLinearGradient(0,5,0,98)
 body.addColorStop(0,white);body.addColorStop(.21,color);body.addColorStop(.68,color);body.addColorStop(1,shade)
 pen.beginPath();pen.roundRect(3,7,94,90,21)
 pen.fillStyle=body;pen.fill();pen.strokeStyle=shade;pen.lineWidth=4;pen.stroke()
 path('M7 34Q7 11 28 11H72Q93 11 93 32','',white,3)
 path('M10 74Q12 90 31 90H69Q88 90 90 74','',shade,6)
 oval(50,27,37,13,'#ffffff36')
 mirror(()=>oval(19,68,8,4,'#fa338a88'))
 // 각 악당의 실루엣과 장식은 표정이 달라져도 유지한다.
 switch(id){
  case 1: // 외눈박이 정찰 로봇
   mirror(()=>path('M5 39H15V64H5Z',shade,ink))
   path('M50 27V10','',ink,5)
   oval(50,10,9,9,ink);oval(50,9,6,6,'#ff5582')
   oval(50,47,31,26,shade)
   eye(50,46,21)
   break
  case 2: // 뿔 달린 장난꾸러기
   mirror(()=>path('M13 31Q2 20 13 3Q22 18 34 19L31 28Z','#ffdb56',ink,4))
   break
  case 3: // 박쥐
   mirror(()=>{
    path('M10 42L5 5Q28 8 38 26L22 33Z',ink)
    path('M13 15L18 29L27 24Z','#ff91d4')
   })
   path('M39 16L50 23L61 16L50 33Z',white)
   break
  case 4: // 세 눈 슬라임
   path('M36 12Q23 6 24 23M64 12Q77 6 76 23','',shade,5)
   oval(50,29,17,17,shade)
   eye(50,28,12);eye(27,52,13);eye(73,52,13)
   break
  case 5: // 고양이 해적
   mirror(()=>{
    path('M7 34L11 4Q28 7 39 24',color,ink,4)
    path('M15 25L17 13L29 23Z','#f44581')
    path('M6 60L17 62M7 70L17 67','',ink,3)
   })
   path('M7 27L61 45L94 26','',ink,6)
   oval(70,49,18,17,ink)
   path('M63 43L76 55M76 43L63 55','',white,4)
   eye(30,48,14)
   break
  case 6: // 왕관을 쓴 우주 보스
   path('M29 26L24 6L40 14L50 2L61 14L76 6L71 26Z','#ff9648',ink,4)
   path('M42 17L50 9L58 17L50 24Z','#f51988')
   break
  case 7: // 복면 닌자
   path('M9 38Q50 23 91 38Q94 69 71 67H29Q6 69 9 38Z',ink)
   path('M14 21H86','',shade,10)
   path('M39 20L50 9L61 20L50 31Z','#91ffff',ink)
   break
 }
 if([2,3,6,7].includes(id)){
  mirror(()=>{
   eye(30,49,15)
   if(!panic)path(id===3?'M14 40L43 33':'M14 33L43 43','',ink,6)
  })
 }
 if(panic){
  oval(50,77,13,12,ink);oval(50,82,8,4,'#ff5f94')
  path('M86 13Q70 33 86 33Q101 33 86 13Z','#abffff',white,2)
 }else if(id===1){
  path('M38 76H62','',ink,6)
  path('M44 76H48M55 76H57','',white,2)
 }else if(id===5){
  path('M36 69Q43 81 50 69Q57 81 64 69','',ink,5)
 }else{
  path('M30 67Q51 74 70 65Q51 96 30 67Z',ink,ink,3)
  path('M36 69L42 78L46 70M54 70L59 78L64 68',white)
 }
 return tile
}
const sprites=(mood:Mood)=>colors.map((_,id)=>id?villain(id,mood):null)
export const villains=sprites('grin')
const blinking=sprites('blink')
const startled=sprites('panic')
export function face(id:number,x:number,y:number,tick:number){
 const blink=tick>=0&&(tick+13*x+7*y+3*id)%31===0
 return (blink?blinking:villains)[id]!
}

// 여러 크기의 잡음으로 우주 먼지와 성운을 생성한다. 화면을 회전해도 같은 별자리를 유지한다.
export function sky(element:HTMLElement){
 const tile=document.createElement('canvas')
 const size=512
 tile.width=tile.height=size
 const pen=tile.getContext('2d')!
 let seed=8297
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const data=pen.createImageData(size,size)
 const field=Float32Array.from({length:65536},random)
 const at=(x:number,y:number)=>field[(x&255)+256*(y&255)]
 function noise(x:number,y:number){
  const i=Math.floor(x),j=Math.floor(y)
  const u=x-i,v=y-j
  return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1))
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let cloud=0
  for(let f=1;f<=64;f*=2)cloud+=(noise(x*f/78,y*f/78)-.5)/Math.sqrt(f)
  const band=Math.sin(x/134+y/86+cloud*1.6)
  const gas=Math.max(0,.5+cloud*.68+band*.34)
  const i=4*(x+size*y)
  data.data[i]=gas*(156+90*band)
  data.data[i+1]=gas*(90-65*band)
  data.data[i+2]=gas*255
  data.data[i+3]=Math.min(148,gas*96)
 }
 pen.putImageData(data,0,0)
 for(let i=0;i<800;i++){
  const x=random()*size,y=random()*size
  pen.fillStyle='rgba(230,249,255,'+(.15+random()*.8)+')'
  pen.beginPath();pen.arc(x,y,.18+random()*.6,0,Math.PI*2);pen.fill()
 }
 element.style.backgroundImage='url('+tile.toDataURL()+')'
}

export function impact(board:HTMLElement,x:number,y:number,shape:number[][],id:number,rows:ClearedRow[],drop:number){
 const unit=board.clientWidth/10
 function burst(kind:string,col:number,row:number,width:number,height:number,color:string,frames:Keyframe[],duration:number,delay=0){
  const node=document.createElement('div')
  node.className=kind
  Object.assign(node.style,{left:col*10+'%',top:row/18*100+'%',width:width*10+'%',height:height/18*100+'%',color})
  board.append(node)
  const motion=node.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.17,.64,.35,1)'})
  motion.onfinish=motion.oncancel=()=>node.remove()
 }
 for(let col=0;col<shape[0].length;col++){
  const end=y+shape.length-[...shape].reverse().findIndex(r=>r[col])
  if(drop>1)burst('trail',x+col,end-drop,1,drop,colors[id],[
   {opacity:.48,transform:'scaleY(1)'},{opacity:0,transform:'scaleY(.08)'}
  ],260)
  burst('flare',x+col,end-.19,1,.26,colors[id],[{opacity:1},{opacity:0,transform:'scale(1.7,3)'}],280)
 }
 for(const {y:row,cells} of rows){
  cells.forEach((villainId,col)=>{
   const actor=document.createElement('canvas')
   actor.className='flying'
   actor.setAttribute('aria-hidden','true')
   actor.width=actor.height=128
   actor.getContext('2d')!.drawImage(startled[villainId]!,0,0)
   actor.style.left=col*10+'%'
   actor.style.top=row/18*100+'%'
   board.append(actor)
   // 처음에는 제자리에서 깜짝 놀란 뒤, 각자 다른 높이와 속도로 포물선을 그린다.
   const side=col<5?-1:1
   const vx=side*(2.4+Math.random()*3.5)
   const height=2.4+Math.random()*3.7
   const spin=side*(340+Math.random()*430)
   const frames:Keyframe[]=[
    {offset:0,transform:'scale(.82,1.05)'},
    {offset:.09,transform:'scale(1.14,.85)'}
   ]
   for(let i=0;i<=16;i++){
    const t=i/16
    const dx=vx*unit*t,dy=unit*(2*t*t-4*height*t*(1-t))
    frames.push({offset:.15+.85*t,opacity:Math.min(1,(1-t)*3),
     transform:'translate('+dx+'px,'+dy+'px) rotate('+spin*t+'deg) scale('+(1.1-.94*t*t)+')'})
   }
   const motion=actor.animate(frames,850+Math.random()*260)
   motion.onfinish=motion.oncancel=()=>actor.remove()
  })
  burst('flare',0,row,10,1,'#abeaff',[
   {opacity:1,transform:'scale(.25,.12)'},{opacity:.73,transform:'scale(1,.9)',offset:.34},{opacity:0,transform:'scale(1,.04)'}
  ],430,135)
  for(let i=0;i<16;i++){
   const dir=i%2?1:-1
   const dx=dir*(.4+Math.random()*1.9)*unit,dy=(1+Math.random()*3)*unit
   const size=.25+Math.random()*.31
   burst('spark',i*.61,row+.25,size,size,colors[1+i%7],[
    {opacity:1,transform:'translate(0,0) rotate(0)'},
    {opacity:0,transform:'translate('+dx+'px,'+(-dy)+'px) rotate(260deg) scale(.25)'}
   ],480+Math.random()*390,135)
  }
 }
}
