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
export const danceDuration=5000

type Joint={x:number,y:number}
const radian=Math.PI/180
function offset(p:Joint,angle:number,x:number,y:number):Joint{
 const c=Math.cos(angle*radian),s=Math.sin(angle*radian)
 return {x:p.x+c*x-s*y,y:p.y+s*x+c*y}
}
function xy(p:Joint){return p.x+' '+p.y}

// 발에 하중이 실리는 시점과 강도. 양발 사이를 지날 때는 멈추지 않는다.
const steps=[
 [.78,0],[1.22,.88],[1.70,-1],[2.14,.8],[2.54,-.95],
 [2.96,.74],[3.46,-1],[3.88,.84],[4.31,-1],[4.55,-.73],[4.83,-.82]
]
function loadAt(t:number){
 for(let i=1;i<steps.length;i++){
  const [end,b]=steps[i]
  if(t>end)continue
  const [start,a]=steps[i-1]
  return a+(b-a)*ease((t-start)/(end-start))
 }
 return steps[steps.length-1][1]
}

function danceClock(t:number){
 const ramp=(a:number,b:number)=>ease((t-a)/(b-a))
 const pulse=(center:number,width:number)=>ease(1-Math.abs(t-center)/width)
 return {ramp,pulse}
}

// 골반부터 고개까지의 관절을 이어 계산한다. 지연도 시간의 함수라 역재생해도 같은 자세가 된다.
export function danceRig(t:number){
 const {sin,PI}=Math
 const {ramp,pulse}=danceClock(t)
 const glanceAt=(lag:number)=>ramp(1.08+lag,1.76+lag)-ramp(2.4+lag,3.03+lag)+ramp(3.03+lag,3.66+lag)
 const turn=ramp(.39,.94),profile=sin(PI*turn)
 const hop=sin(PI*ramp(.48,.87))
 const land=pulse(.41,.16)+.82*pulse(.94,.15)
 const finish=ramp(4.24,4.56)
 const spread=ramp(.78,1.11)
 const accent=pulse(1.79,.24)+pulse(3.61,.22)+pulse(4.43,.19)
 const weight=loadAt(t)
 const roll=loadAt(t-.045),upper=loadAt(t-.102)
 const bend=spread*(1-loadAt(t+.035)**2)*(1-finish)
 const twist=glanceAt(.105)
 const glance=glanceAt(0)

 // 무릎을 접어 중심을 낮춘 뒤 지지하는 다리 위로 골반을 밀어 올린다.
 const hip={x:170+26*weight-4*twist,y:269+11*bend+11*land-17*hop+6*twist-3*accent}
 const pelvis=-12*roll
 const lumbar=pelvis-8*weight+7*twist
 const waist=offset(hip,lumbar,0,-33)
 const spine=lumbar*.46-14*upper+10*glanceAt(.065)
 const chest=offset(waist,spine,0,-31+3*land+2*bend)
 const shoulders=spine*.34+20*upper-7*twist
 const neck=offset(chest,spine*.7,0,-14)

 // 뒤를 볼 때 골반 → 흉곽 → 경추에 회전량을 분배한다.
 // 고개가 먼저 방향을 찾고, 어깨가 따라오면 목의 상대 회전은 풀린다.
 const shoulderTurn=ramp(.34,.89)
 const hipYaw=180*turn-22*twist+8*roll
 const chestYaw=hipYaw+180*(shoulderTurn-turn)-55*glanceAt(.055)-12*upper
 const neckYaw=180*(ramp(.285,.835)-shoulderTurn)-74*glance+5*twist
 const headYaw=chestYaw+neckYaw
 const balance=loadAt(t-.155)
 const headTilt=.34*shoulders+3*balance+10*glance+9*finish-7*profile
 const nod=3*(loadAt(t-.06)**2-balance**2)-2*accent+3*land
 // 목을 헬멧 안쪽에 고정한다. 고개를 돌릴 때도 하단 테두리가 양쪽 어깨를 덮는다.
 const head=offset(neck,spine*.12+headTilt*.32,2*sin(headYaw*radian),-51+nod*.7)
 return {hip,waist,chest,neck,head,pelvis,shoulders,hipYaw,chestYaw,headYaw,headTilt,
  turn,profile,hop,land,finish,spread,accent,weight,bend,glance}
}

type DanceRig=ReturnType<typeof danceRig>

// 허리띠 양 끝을 상의와 바지의 공통 연결점으로 사용한다.
function suit(r:DanceRig,t:number){
 const {sin,cos,abs}=Math
 const {hip,waist,chest,pelvis,shoulders,hipYaw,chestYaw,bend,spread,profile}=r
 const beltAngle=.65*pelvis+.35*shoulders
 const side=(s:number)=>{
  const belt=offset(waist,beltAngle,s*(40-4*profile),0)
  const shoulder=offset(chest,shoulders,s*(44-8*abs(sin(chestYaw*radian))),-2)
  const rim=offset(hip,pelvis,s*(59+4*spread-9*profile+2*bend),3)
  return {belt,shoulder,rim}
 }
 const left=side(-1),right=side(1)
 const low=(x:number,y:number)=>xy(offset(hip,pelvis,x,y))
 const top=(x:number,y:number)=>xy(offset(chest,shoulders,x,y))
 const a=xy(left.belt),b=xy(right.belt)
 const beltCurve=xy(offset(waist,beltAngle,0,13))
 part('seat').setAttribute('d',`M${a} C${low(-49,-27)} ${low(-63+9*profile,-17)} ${xy(left.rim)}
 C${low(-63+9*profile,31)} ${low(-36,41)} ${low(0,41)}
 C${low(36,41)} ${low(63-9*profile,31)} ${xy(right.rim)}
 C${low(63-9*profile,-17)} ${low(49,-27)} ${b} Q${beltCurve} ${a}Z`)
 part('jacket').setAttribute('d',`M${a} Q${top(-43,20)} ${xy(left.shoulder)}
 C${top(-40,-34)} ${top(40,-34)} ${xy(right.shoulder)}
 Q${top(43,20)} ${b} Q${beltCurve} ${a}Z`)
 const seamX=-33*sin(chestYaw*radian)
 part('seam').setAttribute('d',`M${top(seamX,-6)} Q${top(seamX,16)} ${xy(offset(waist,beltAngle,-32*sin(hipYaw*radian),5))}`)
 part('seam').setAttribute('opacity',String(ease(-cos(chestYaw*radian)*2)))
 line('belt',`M${a} Q${beltCurve} ${b}`)
 place('badge',waist.x+38*profile,waist.y+6,0,.57*Math.max(0,cos(hipYaw*radian)))

 const follow=loadAt(t-.084)-r.weight
 const tail=offset(hip,pelvis,-48*sin(hipYaw*radian)+14*follow,3+5*follow*r.weight)
 const puff=ease(-cos(hipYaw*radian)*1.6)
 place('puff',tail.x,tail.y,pelvis+10*follow,puff*(.82+.04*bend),puff*(.84-.05*bend+.06*r.accent))
}

// 두 뼈가 만나는 무릎을 발목과 고관절 사이에 둔다. 굽힘 중 화면 밖 방향의 성분은 투영에서 줄어든다.
function kneeAt(thigh:Joint,ankle:Joint,side:number,yaw:number){
 const dx=ankle.x-thigh.x,dy=ankle.y-thigh.y
 const distance=Math.max(1,Math.hypot(dx,dy))
 const depth=Math.sqrt(Math.max(0,40**2-(distance/2)**2))
 const outward=depth*(side*.34+.38*Math.sin(yaw*radian))
 return {x:(ankle.x+thigh.x)/2+dy/distance*outward,y:(ankle.y+thigh.y)/2-dx/distance*outward}
}

function limbs(r:DanceRig,t:number){
 const {sin,cos,PI,max}=Math
 const {hip,chest,turn,profile,hop,spread,finish,weight,pelvis,shoulders,chestYaw}=r
 let legs=''
 for(const side of [-1,1]){
  const left=side<0
  const free=max(0,-side*loadAt(t-.025))
  const step=hop*(1+side*cos(PI*turn))
  const roll=side*(19*free+20*step)
  const pivot=ease((t-.48)/.39)
  const width=1-.28*sin(PI*pivot)
  // 고정된 앞코에서 역으로 발목 위치를 구해 뒤꿈치가 들릴 때 발이 미끄러지지 않게 한다.
  const toe={x:170+side*(63+14*pivot-23*sin(PI*pivot)),y:348-17*step}
  const boot=offset(toe,roll,-side*28*width,-2)
  const ankle=offset(boot,roll,0,-12)
  const thigh=offset(hip,pelvis,side*(26-12*profile),5)
  const knee=kneeAt(thigh,ankle,side,r.hipYaw)
  place(left?'shoeL':'shoeR',boot.x,boot.y,roll,side*width,1)
  legs+=`M${xy(thigh)} L${xy(knee)} L${xy(ankle)}`

  // 어깨에서 팔꿈치, 손목으로 갈수록 박자가 늦어진다. 몸통이 돌아가면 먼 팔은 짧게 보인다.
  const yaw=sin(chestYaw*radian)
  const shoulder=offset(chest,shoulders,side*(36-18*yaw*yaw),side*7*yaw)
  const armSwing=side*loadAt(t-.135)
  const armAngle=side*(32-9*armSwing+12*spread+10*hop-9*side*yaw)
  const elbow=offset(shoulder,-armAngle,0,39)
  const wristAngle=-25+11*side*loadAt(t-.202)-13*finish-9*hop
  const hand=offset(elbow,side*wristAngle,side*(33+4*spread+4*side*yaw),0)
  const near=offset(elbow,-armAngle,0,-7)
  const far=offset(elbow,side*wristAngle,side*7,0)
  line(left?'farArm':'nearArm',`M${xy(shoulder)} L${xy(near)} Q${xy(elbow)} ${xy(far)} L${xy(hand)}`)
  place(left?'handL':'handR',hand.x,hand.y,side*(wristAngle+7*armSwing),side,1)
  if(!left){
   const patch=offset(shoulder,-armAngle,0,12)
   place('patch',patch.x,patch.y,shoulders)
   part('sleeve').setAttribute('opacity',String(ease((yaw-.28)/.46)))
  }
  const mark=left?'swingL':'swingR'
  place(mark,hip.x+side*77,hip.y+8,pelvis,.87)
  part(mark).setAttribute('opacity',String(ease((side*weight-.54)/.44)*(1-finish)))
 }
 line('legs',legs)
 place('danceShadow',170+6*weight,349,0,1-.22*hop,1-.36*hop)
}

export function pose(t:number){
 const {sin,cos,PI,abs,max}=Math
 const rig=danceRig(t)
 suit(rig,t)
 limbs(rig,t)
 const {head,headTilt,glance,land,accent}=rig
 const {ramp,pulse}=danceClock(t)
 const wink=pulse(4.41,.14)
 const headYaw=rig.headYaw*radian
 const look=sin(headYaw),facing=cos(headYaw)
 place('helmet',head.x,head.y,headTilt,.94)
 // 옆면에서는 얼굴과 뒷장식이 헬멧의 양 끝을 지나도록 한다.
 const edge=look**4
 place('headband',0,0,0,1-.2*edge,1)
 place('earpiece',-84*facing,4,0,.46+.54*edge,1)
 part('earpiece').setAttribute('opacity',String(ease((look-.1)/.38)))
 place('helmetBack',-76*look,0,0,1-.4*abs(look),1)
 part('helmetBack').setAttribute('opacity',String(ease((.03-facing)/.23)))
 place('expression',(45+20*edge+32*max(0,-facing))*look,3+2*glance,0,.55+.45*max(0,facing),1)
 part('expression').setAttribute('opacity',String(ease((facing+.34)/.23)))
 place('gaze',-9*look,-4-2*accent,0,1,1-.96*(pulse(.38,.07)+pulse(2.25,.073)))
 place('rightEye',0,0,0,1,1-wink)
 part('wink').setAttribute('opacity',String(wink))
 part('rightEye').setAttribute('opacity',String(1-wink))
 place('pin',66*sin(headYaw+.92),-42,16,.76*ease((facing+.12)*2))
 part('earPink').setAttribute('opacity',String(ease((facing+.2)/.6)))
 for(const side of [-1,1]){
  const flick=loadAt(t-.22-side*.028)-loadAt(t-.106)
  const angle=side*(14+7*land+10*accent)+13*flick+18*sin(PI*ramp(.43,1.03))-8*glance
  const base=side*(29-21*abs(look))-17
  part(side<0?'earL':'earR').setAttribute('transform',`translate(${base} -110) rotate(${angle} 17 80)`)
 }
 const heart=ramp(4.26,4.74)
 place('kiss',282+35*heart,167-44*heart,18*heart,sin(PI*heart)*.92)
 Array.from(part('hearts').children).forEach((heartIcon,i)=>{
  const p=(t/1.56+i*.25)%1
  const side=i%2?1:-1
  heartIcon.setAttribute('transform',`translate(${170+side*(128+24*sin(p*PI))} ${344-p*246}) rotate(${side*18}) scale(${sin(PI*p)*.49})`)
 })
}
