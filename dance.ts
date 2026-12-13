// 모찌의 발, 골반, 어깨와 머리를 같은 박자에 맞추되 각 부위가 움직이는 시점을 다르게 둔다.
const parts=new Map<string,Element>()
function part(id:string){
 if(!parts.has(id))parts.set(id,document.getElementById(id)!)
 return parts.get(id)!
}
function place(id:string,x:number,y:number,rotation=0,sx=1,sy=sx){
 part(id).setAttribute('transform',`translate(${x} ${y}) rotate(${rotation}) scale(${sx} ${sy})`)
}
function line(id:string,d:string){
 for(const path of part(id).children)path.setAttribute('d',d)
}
function ease(t:number){
 const u=Math.max(0,Math.min(t,1))
 return u*u*(3-2*u)
}
export function pose(t:number){
 const {sin,cos,PI,abs}=Math
 const turn=ease((t-.30)/.47)
 const glance=ease((t-.91)/.37)*(1-ease((t-2.14)/.30))
 const sweep=ease((t-.68)/.24)
 const beat=2*PI*(t-.68)/.64
 const weight=sin(beat)*sweep
 const lift=sin(PI*turn)
 const dip=6-6*cos(2*beat)+9*glance-13*lift
 const yaw=PI*turn+.59*glance+.26*weight
 const headYaw=PI*ease((t-.24)/.48)+2.91*glance+.115*weight
 const back=Math.max(0,-cos(yaw))
 const hipX=170+19*weight+16*glance,hipY=273+dip
 const neckX=170-7*weight-20*glance+8*lift,neckY=196+dip*.84
 const waistX=hipX*.56+neckX*.44,waistY=hipY-35
 const width=60+3*glance-9*lift
 const bottom=hipY+40
 // 한 벌의 우주복 윤곽이 목부터 골반까지 이어진다.
 part('onesie').setAttribute('d',`M${neckX} ${neckY-19}
 C${neckX-50} ${neckY-19} ${waistX-49} ${waistY-6} ${hipX-width} ${hipY-9}
 C${hipX-width-9} ${bottom-13} ${hipX-38} ${bottom} ${hipX} ${bottom}
 C${hipX+38} ${bottom} ${hipX+width+9} ${bottom-13} ${hipX+width} ${hipY-9}
 C${waistX+49} ${waistY-6} ${neckX+50} ${neckY-19} ${neckX} ${neckY-19}Z`)
 line('belt',`M${waistX-49} ${waistY+4*weight} Q${waistX} ${waistY+16} ${waistX+49} ${waistY-4*weight}`)
 place('badge',waistX+49*sin(yaw),waistY+6,0,.59*Math.max(0,cos(yaw)))
 const tailX=hipX-49*sin(yaw)
 place('puff',tailX,hipY-3+4*sin(beat*2-.7),weight*13,.91*ease(back*2),.91*ease(back*3))
 // 돌아설 때 두 발이 순서대로 땅을 떼고, 착지 후에는 무게 반대편 뒤꿈치만 든다.
 let legs=''
 for(const side of [-1,1]){
  const free=Math.max(0,-side*weight)
  const step=Math.max(0,sin(turn*2*PI*side))
  const footX=170+side*(36+10*turn-14*lift)
  const ankleY=345-17*step-5*free
  place(side<0?'shoeL':'shoeR',footX,ankleY,side*(10*free+14*step),side*(1-.26*lift),1)
  legs+=`M${hipX+side*29} ${hipY+9} Q${footX-15*glance+side*5} ${ankleY-34} ${footX} ${ankleY-14}`
  const startX=neckX+side*(36-24*lift)
  const startY=neckY+25
  const pump=sin(beat+.55)*side
  const handX=neckX+side*(72+10*pump-30*lift)-glance*16
  const handY=neckY+47+23*pump-20*glance
  line(side<0?'nearArm':'farArm',`M${startX} ${startY} Q${neckX+side*81} ${neckY+43} ${handX} ${handY}`)
 }
 line('legs',legs)
 // 머리가 먼저 돌아가며, 얼굴은 헬멧 가장자리 뒤로 넘어간다.
 const look=sin(headYaw),facing=cos(headYaw)
 place('helmet',neckX-12*glance,neckY-47+3*sin(2*beat-.6),4*sin(beat-.4)-8*glance)
 place('helmetBack',-65*look,0,0,1-.4*abs(look),1)
 part('helmetBack').setAttribute('opacity',String(ease(-facing*2)))
 place('expression',64*look,3,0,.48+.52*Math.max(0,facing),1)
 part('expression').setAttribute('opacity',String(ease((facing+.15)/.35)))
 place('gaze',0,-3,0,1,1-.95*Math.exp(-(((t-1.82)/.06)**2)))
 place('pin',67*sin(headYaw+.92),-42,16,.78*ease((cos(headYaw+.92)+.1)*3))
 for(const side of [-1,1]){
  const tilt=side*13+9*sin(beat-.45)+14*lift
  part(side<0?'earL':'earR').setAttribute('transform',`translate(${side*(29-22*abs(look))-17} -110) rotate(${tilt} 17 80)`)
 }
 Array.from(part('hearts').children).forEach((heart,i)=>{
  const p=(t/1.1+i*.25)%1
  const side=i%2?1:-1
  heart.setAttribute('transform',`translate(${170+side*(90+34*sin(p*PI))} ${333-p*224}) rotate(${side*18}) scale(${sin(PI*p)*.84})`)
 })
}
