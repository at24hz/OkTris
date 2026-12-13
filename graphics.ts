// 광택과 반사광은 색상별로 한 번만 그려서 게임판과 미리보기에 함께 사용한다.
export const colors=['','#44edff','#ff4a87','#c584ff','#54ffc2','#ff9243','#ffe34d','#608eff']
const shadows=['','#1263c7','#ac1257','#6026c4','#078379','#c53523','#eb7616','#3430b6']
function gem(id:number){
 const tile=document.createElement('canvas')
 tile.width=tile.height=128
 const pen=tile.getContext('2d')!
 pen.scale(1.28,1.28)
 const color=colors[id],shade=shadows[id]
 function fill(y:number,h:number,r:number,stops:string[],x=y,w=h){
  const grad=pen.createLinearGradient(0,y,0,y+h)
  stops.forEach((stop,i)=>grad.addColorStop(i/(stops.length-1),stop))
  pen.fillStyle=grad;pen.beginPath();pen.roundRect(x,y,w,h,r);pen.fill()
 }
 fill(2,96,20,['#ffffff',color,shade,shade])
 fill(5,89,18,[color,shade,color,shade],5,90)
 fill(10,75,15,['#fff',color,color,shade],10,80)
 fill(14,68,13,[color,color,shade,color],12,76)
 pen.fillStyle='#fff5'
 pen.beginPath();pen.moveTo(12,42);pen.quadraticCurveTo(26,60,88,30)
 pen.lineTo(88,24);pen.quadraticCurveTo(83,13,73,13)
 pen.lineTo(25,13);pen.quadraticCurveTo(12,13,12,26);pen.fill()
 pen.fillStyle='#fff3'
 for(const [x,y] of [[4,20],[96,20]]){
  pen.beginPath();pen.moveTo(x,y);pen.lineTo(x,78);pen.lineTo(x<50?13:87,61);pen.fill()
 }
 fill(16,8,4,['#fff','#ffffffbc'],22,28)
 fill(16,7,4,['#fff','#ffffff80'],54,8)
 fill(87,4,2,[color,'#fff6'],30,40)
 pen.fillStyle='white'
 pen.beginPath()
 pen.moveTo(76,55);pen.quadraticCurveTo(76,66,85,67);pen.quadraticCurveTo(76,68,76,79)
 pen.quadraticCurveTo(75,68,67,67);pen.quadraticCurveTo(75,66,76,55);pen.fill()
 return tile
}
export const gems=colors.map((_,id)=>id?gem(id):null)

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

export function impact(board:HTMLElement,x:number,y:number,shape:number[][],id:number,rows:number[],drop:number){
 const unit=board.clientWidth/10
 function burst(kind:string,col:number,row:number,width:number,height:number,color:string,frames:Keyframe[],duration:number){
  const node=document.createElement('div')
  node.className=kind
  Object.assign(node.style,{left:col*10+'%',top:row/18*100+'%',width:width*10+'%',height:height/18*100+'%',color})
  board.append(node)
  const motion=node.animate(frames,{duration,easing:'cubic-bezier(.17,.64,.35,1)'})
  motion.onfinish=motion.oncancel=()=>node.remove()
 }
 for(let col=0;col<shape[0].length;col++){
  const end=y+shape.length-[...shape].reverse().findIndex(r=>r[col])
  if(drop>1)burst('trail',x+col,end-drop,1,drop,colors[id],[
   {opacity:.48,transform:'scaleY(1)'},{opacity:0,transform:'scaleY(.08)'}
  ],260)
  burst('flare',x+col,end-.19,1,.26,colors[id],[{opacity:1},{opacity:0,transform:'scale(1.7,3)'}],280)
 }
 for(const row of rows){
  burst('flare',0,row,10,1,'#abeaff',[
   {opacity:1,transform:'scale(.25,.12)'},{opacity:.73,transform:'scale(1,.9)',offset:.34},{opacity:0,transform:'scale(1,.04)'}
  ],430)
  for(let i=0;i<16;i++){
   const dir=i%2?1:-1
   const dx=dir*(.4+Math.random()*1.9)*unit,dy=(1+Math.random()*3)*unit
   const size=.15+Math.random()*.29
   burst('spark',i*.61,row+.25,size,size,colors[1+i%7],[
    {opacity:1,transform:'translate(0,0) rotate(0)'},
    {opacity:0,transform:'translate('+dx+'px,'+(-dy)+'px) rotate(260deg) scale(.25)'}
   ],480+Math.random()*390)
  }
 }
}
